const crypto = require('crypto');
const pool = require('../database/conexion');
const {
    DURACION_POCION_MS,
    obtenerOCrearUsuario,
    obtenerInventarioUsuario,
    resolverWhatsappIdUnificado,
    obtenerDescuentoTiendaPorNivel,
    calcularPrecioConDescuento,
    obtenerBuffsActivos,
    activarBuffPocion
} = require('./rpgService');

const DURACION_SESION_MINUTOS = 30;
const DURACION_POCION_XP_MS = 8 * 60 * 60 * 1000;
const PORCENTAJE_REVENTA_GENERAL = 0.80;
const PORCENTAJE_REVENTA_FLORES = 0.60;

function parseEfectoJson(efectoJson) {
    if (!efectoJson) return {};
    if (typeof efectoJson === 'object') return efectoJson;
    try {
        return JSON.parse(efectoJson);
    } catch {
        return {};
    }
}

function obtenerNivelRequeridoItem(item) {
    const efecto = parseEfectoJson(item?.efecto_json);
    const texto = `${item?.clave || ''} ${item?.nombre || ''}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    if (item?.categoria === 'arma') {
        const tipoArma = String(efecto.tipo_arma || '').toLowerCase();
        if (tipoArma === 'rifle' || texto.includes('rifle')) return 3;
        if (tipoArma === 'escopeta' || texto.includes('escopeta')) return 2;
        if (tipoArma === 'pistola' || texto.includes('pistola')) return 1;
    }

    if (item?.categoria === 'chaleco') {
        const tierChaleco = String(efecto.nivel_chaleco || '').toLowerCase();
        if (tierChaleco === 'blindado' || texto.includes('blindado')) return 3;
        if (tierChaleco === 'tactico' || texto.includes('tactico')) return 2;
        if (tierChaleco === 'ligero' || texto.includes('ligero')) return 1;
    }

    return 1;
}

function esFlorORamo(item) {
    const efecto = parseEfectoJson(item?.efecto_json);
    if (efecto.es_flor_o_ramo || efecto.tipo === 'flor' || efecto.tipo === 'ramo') {
        return true;
    }
    const texto = `${item?.clave || ''} ${item?.nombre || ''} ${item?.categoria || ''}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    return /\b(flor|flores|ramo|ramos)\b/.test(texto);
}

function esBuffoUtilizable(item) {
    const efecto = parseEfectoJson(item?.efecto_json);
    return efecto.tipo === 'pocion_xp' || efecto.tipo === 'pocion_monedas' || efecto.es_buffo === true;
}

function calcularPrecioReventa(item) {
    const efecto = parseEfectoJson(item?.efecto_json);
    if (efecto.tipo === 'alcancia' || item?.categoria === 'alcancia') {
        return Number(item?.precio_venta || efecto.valor_recuperable || 80);
    }
    const compra = Math.max(0, Number(item?.precio_compra || 0));
    if (compra <= 0) {
        return Math.max(1, Math.round(Number(item?.precio_venta || 1)));
    }
    const pct = esFlorORamo(item) ? PORCENTAJE_REVENTA_FLORES : PORCENTAJE_REVENTA_GENERAL;
    return Math.max(1, Math.round(compra * pct));
}

function obtenerDescripcionItem(item) {
    const efecto = parseEfectoJson(item?.efecto_json);
    if (efecto.descripcion) return String(efecto.descripcion);

    if (item?.categoria === 'alcancia' || efecto.tipo === 'alcancia') {
        return 'Resguardá monedas comprándolo a 100. Al venderlo recuperás 80 monedas.';
    }
    if (efecto.tipo === 'pocion_xp') {
        return 'Buffo: al usarlo otorga +100% de XP durante 8 horas.';
    }
    if (efecto.tipo === 'pocion_monedas') {
        return 'Buffo: al usarlo otorga +50% de monedas ganadas durante 2 horas.';
    }
    if (esFlorORamo(item)) {
        return 'Ítem de flor/ramo. Su reventa rinde el 60% para incentivar invertir en chalecos y defensa.';
    }
    if (item?.categoria === 'arma') {
        return 'Arma sin durabilidad. Consume munición al disparar y potencia el robo según su tier.';
    }
    if (item?.categoria === 'bala') {
        return 'Munición para armas de fuego. Se consume al disparar y según el chaleco del objetivo.';
    }
    if (item?.categoria === 'chaleco') {
        return 'Rechaza robos mientras tenga durabilidad y aplica consumo de balas y daño según el arma.';
    }
    if (item?.categoria === 'bonificador') {
        return 'Protección o bonificador del gremio.';
    }
    if (item?.categoria === 'regalo') {
        return 'Ítem de regalo o intercambio dentro del gremio.';
    }
    return `Ítem de categoría ${item?.categoria || 'general'}.`;
}

async function crearSesionTienda(whatsappId, nombre = null, chatOrigen = null, client = null, contacto = null) {
    const usuario = await obtenerOCrearUsuario(whatsappId, nombre, client, contacto);
    const idUnificado = usuario.whatsapp_id;

    await pool.execute('DELETE FROM sesiones_tienda WHERE expira_en <= NOW()');

    const token = crypto.randomBytes(24).toString('hex');
    const expiraEn = new Date(Date.now() + DURACION_SESION_MINUTOS * 60 * 1000);

    await pool.execute(
        'INSERT INTO sesiones_tienda (token, whatsapp_id, expira_en) VALUES (?, ?, ?)',
        [token, idUnificado, expiraEn]
    );

    return { token, expiraEn, chatOrigen, whatsappId: idUnificado };
}

async function validarSesion(token) {
    if (!token || typeof token !== 'string') {
        return null;
    }

    const tokenLimpio = token.trim();

    const [filas] = await pool.execute(
        `SELECT s.token, s.whatsapp_id, s.expira_en, u.nombre, u.monedas, u.nivel, u.xp
        FROM sesiones_tienda s
        INNER JOIN usuarios u ON u.whatsapp_id = s.whatsapp_id
        WHERE s.token = ? AND s.expira_en > NOW()
        LIMIT 1`,
        [tokenLimpio]
    );
    return filas[0] || null;
}

async function construirPayloadTienda(whatsappId, nombreFallback = null, client = null) {
    const usuarioSync = await obtenerOCrearUsuario(whatsappId, nombreFallback, client);
    const idUnificado = usuarioSync.whatsapp_id;

    const [[usuario]] = await pool.execute(
        'SELECT whatsapp_id, nombre, monedas, nivel, xp FROM usuarios WHERE whatsapp_id = ? LIMIT 1',
        [idUnificado]
    );

    if (!usuario) {
        return {
            ok: false,
            motivo: 'Usuario no encontrado en la base de datos. Pedí un enlace con !tienda.'
        };
    }

    const nivelUsuario = Number(usuario.nivel || 1);
    const buffs = obtenerBuffsActivos(idUnificado);

    const [catalogoRaw] = await pool.execute(
        `SELECT id, clave, nombre, categoria, rareza, precio_compra, precio_venta, usos_maximos, efecto_json
        FROM catalogo_items
        WHERE activo = TRUE AND precio_compra > 0
        ORDER BY FIELD(categoria, 'arma', 'bala', 'chaleco', 'bonificador', 'alcancia', 'regalo'), precio_compra ASC`
    );

    const catalogo = catalogoRaw.map((item) => {
        const precioBase = Number(item.precio_compra || 0);
        const precioFinal = calcularPrecioConDescuento(precioBase, nivelUsuario, item.categoria);
        const descuentoPct = Math.round(obtenerDescuentoTiendaPorNivel(nivelUsuario, item.categoria) * 100);
        const nivelRequerido = obtenerNivelRequeridoItem(item);

        return {
            ...item,
            precio_base: precioBase,
            precio_compra: precioFinal,
            descuento_pct: descuentoPct,
            nivel_requerido: nivelRequerido,
            bloqueado_por_nivel: nivelUsuario < nivelRequerido,
            precio_venta: calcularPrecioReventa(item),
            descripcion: obtenerDescripcionItem(item),
            puede_usar: esBuffoUtilizable(item)
        };
    });

    const inventarioRaw = await obtenerInventarioUsuario(idUnificado);
    const inventario = inventarioRaw
        .filter((inv) => inv.categoria !== 'botin' && Number(inv.precio_compra || 0) > 0)
        .map((inv) => {
            const precioBase = Number(inv.precio_compra || 0);
            const precioFinal = calcularPrecioConDescuento(precioBase, nivelUsuario, inv.categoria);
            const descuentoPct = Math.round(obtenerDescuentoTiendaPorNivel(nivelUsuario, inv.categoria) * 100);
            const nivelRequerido = obtenerNivelRequeridoItem(inv);

            return {
                ...inv,
                precio_base: precioBase,
                precio_compra: precioFinal,
                descuento_pct: descuentoPct,
                nivel_requerido: nivelRequerido,
                bloqueado_por_nivel: false,
                precio_venta: calcularPrecioReventa(inv),
                descripcion: obtenerDescripcionItem(inv),
                puede_usar: esBuffoUtilizable(inv)
            };
        });

    return {
        ok: true,
        usuario: {
            whatsappId: usuario.whatsapp_id,
            nombre: usuario.nombre || nombreFallback || usuario.whatsapp_id.split('@')[0],
            monedas: Number(usuario.monedas || 0),
            nivel: nivelUsuario,
            xp: Number(usuario.xp || 0)
        },
        buffs,
        catalogo,
        inventario
    };
}

async function obtenerEstadoTienda(token) {
    const sesion = await validarSesion(token);
    if (!sesion) {
        return {
            ok: false,
            motivo: 'Enlace inválido o expirado. Pedí uno nuevo con !tienda en WhatsApp.'
        };
    }

    return construirPayloadTienda(sesion.whatsapp_id, sesion.nombre);
}

async function obtenerDatosPorUsuario(whatsappId, client = null) {
    if (!whatsappId || typeof whatsappId !== 'string') {
        return {
            ok: false,
            motivo: 'Usuario no identificado. Generá un enlace con !tienda.'
        };
    }

    const idResuelto = await resolverWhatsappIdUnificado(whatsappId.trim(), client);
    return construirPayloadTienda(idResuelto, null, client);
}

async function comprarItemTienda(whatsappId, itemId, client = null) {
    if (!whatsappId || typeof whatsappId !== 'string') {
        return { ok: false, motivo: 'Usuario no identificado. Generá un enlace con !tienda.' };
    }

    const usuarioBase = await obtenerOCrearUsuario(whatsappId.trim(), null, client);
    const usuarioId = usuarioBase.whatsapp_id;

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [[usuario]] = await conn.execute(
            'SELECT nombre, monedas, nivel FROM usuarios WHERE whatsapp_id = ? FOR UPDATE',
            [usuarioId]
        );

        if (!usuario) {
            await conn.rollback();
            return { ok: false, motivo: 'Usuario no encontrado en la base de datos.' };
        }

        const [items] = await conn.execute(
            'SELECT * FROM catalogo_items WHERE id = ? AND activo = TRUE AND precio_compra > 0 LIMIT 1',
            [Number(itemId)]
        );

        if (!items.length) {
            await conn.rollback();
            return { ok: false, motivo: 'El ítem no está disponible en la tienda.' };
        }

        const item = items[0];
        const nivelUsuario = Number(usuario.nivel || 1);
        const nivelRequerido = obtenerNivelRequeridoItem(item);

        if (nivelUsuario < nivelRequerido) {
            await conn.rollback();
            return {
                ok: false,
                motivo: `Necesitás ser Nivel ${nivelRequerido} para comprar ${item.nombre} (actualmente sos Nivel ${nivelUsuario}).`
            };
        }

        const precioFinal = calcularPrecioConDescuento(item.precio_compra, nivelUsuario, item.categoria);

        if (usuario.monedas < precioFinal) {
            await conn.rollback();
            return { ok: false, motivo: 'No tenés monedas suficientes para comprar este ítem.' };
        }

        const efecto = parseEfectoJson(item.efecto_json);
        const esArmaSinDurabilidad = item.categoria === 'arma' || Boolean(efecto.sin_durabilidad);
        const unidadesACargar = item.categoria === 'bala'
            ? Math.max(1, Number(efecto.cantidad_pack || 10))
            : 1;
        const durabilidadInicial = esArmaSinDurabilidad ? 0 : Math.max(0, Number(item.usos_maximos || 0));

        const nuevoSaldo = usuario.monedas - precioFinal;
        await conn.execute(
            'UPDATE usuarios SET monedas = ? WHERE whatsapp_id = ?',
            [nuevoSaldo, usuarioId]
        );

        const [invExistente] = await conn.execute(
            'SELECT id, cantidad FROM inventario WHERE whatsapp_id = ? AND item_id = ? LIMIT 1',
            [usuarioId, item.id]
        );

        if (invExistente.length > 0) {
            await conn.execute(
                'UPDATE inventario SET cantidad = cantidad + ?, durabilidad_restante = ? WHERE id = ?',
                [unidadesACargar, durabilidadInicial, invExistente[0].id]
            );
        } else {
            await conn.execute(
                'INSERT INTO inventario (whatsapp_id, item_id, cantidad, durabilidad_restante, equipado) VALUES (?, ?, ?, ?, FALSE)',
                [usuarioId, item.id, unidadesACargar, durabilidadInicial]
            );
        }

        await conn.commit();
        return {
            ok: true,
            mensaje: `Compraste ${item.nombre} por ${precioFinal} monedas.`,
            monedas: nuevoSaldo,
            comprador: {
                whatsappId: usuarioId,
                nombre: usuario.nombre || usuarioId.split('@')[0],
                itemNombre: item.nombre,
                categoria: item.categoria,
                precio: precioFinal
            }
        };
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
}

async function venderItemInventario(whatsappId, invId, client = null) {
    if (!whatsappId || typeof whatsappId !== 'string') {
        return { ok: false, motivo: 'Usuario no identificado. Generá un enlace con !tienda.' };
    }

    const usuarioBase = await obtenerOCrearUsuario(whatsappId.trim(), null, client);
    const usuarioId = usuarioBase.whatsapp_id;

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [filas] = await conn.execute(
            `SELECT inv.id AS inv_id, inv.item_id, inv.cantidad, inv.durabilidad_restante, cat.nombre, cat.categoria, cat.precio_compra, cat.precio_venta, cat.usos_maximos, cat.efecto_json
            FROM inventario inv
            INNER JOIN catalogo_items cat ON cat.id = inv.item_id
            WHERE inv.id = ? AND inv.whatsapp_id = ?
            LIMIT 1
            FOR UPDATE`,
            [Number(invId), usuarioId]
        );

        if (!filas.length) {
            await conn.rollback();
            return { ok: false, motivo: 'No tenés ese ítem en tu inventario.' };
        }

        let registro = filas[0];
        if (registro.categoria === 'botin' || Number(registro.precio_compra || 0) <= 0) {
            await conn.rollback();
            return { ok: false, motivo: 'Los ítems obtenidos en el trabajo ya se pagan al trabajar y no se revenden en la tienda.' };
        }

        const efecto = parseEfectoJson(registro.efecto_json);
        const esCerdito = registro.categoria === 'alcancia' || efecto.tipo === 'alcancia';
        const esChaleco = registro.categoria === 'chaleco';
        const esBala = !esCerdito && registro.categoria === 'bala';
        const tamanoPack = Math.max(1, Number(efecto.cantidad_pack || 10));
        const cantidadActual = Number(registro.cantidad || 0);

        if (esBala && cantidadActual < tamanoPack) {
            await conn.rollback();
            return {
                ok: false,
                motivo: `No podés revender balas a medias (necesitás un pack completo de ${tamanoPack}).`
            };
        }

        const usosMax = Number(registro.usos_maximos || 0);
        let durRestante =
            registro.durabilidad_restante === null || registro.durabilidad_restante === undefined
                ? usosMax
                : Number(registro.durabilidad_restante);

        if (esChaleco && usosMax > 0 && durRestante < usosMax) {
            const [filasIntactas] = await conn.execute(
                `SELECT inv.id AS inv_id, inv.item_id, inv.cantidad, inv.durabilidad_restante, cat.nombre, cat.categoria, cat.precio_compra, cat.precio_venta, cat.usos_maximos, cat.efecto_json
                FROM inventario inv
                INNER JOIN catalogo_items cat ON cat.id = inv.item_id
                WHERE inv.whatsapp_id = ? AND inv.item_id = ? AND inv.cantidad > 0 AND inv.durabilidad_restante >= ?
                ORDER BY inv.id ASC
                LIMIT 1
                FOR UPDATE`,
                [usuarioId, registro.item_id, usosMax]
            );
            if (filasIntactas.length > 0) {
                registro = filasIntactas[0];
                durRestante = Number(registro.durabilidad_restante ?? usosMax);
            }
        }

        const cantidadRegistro = Number(registro.cantidad || 0);
        if (!esCerdito && !esChaleco && usosMax > 0 && durRestante < usosMax) {
            await conn.rollback();
            return { ok: false, motivo: 'No podés revender un ítem que ya fue usado.' };
        }

        const ganancia = calcularPrecioReventa(registro);
        const unidadesADescontar = esBala ? tamanoPack : 1;

        if (cantidadRegistro > unidadesADescontar) {
            const nuevaDur = esChaleco && usosMax > 0 && durRestante < usosMax ? usosMax : durRestante;
            await conn.execute(
                'UPDATE inventario SET cantidad = cantidad - ?, durabilidad_restante = ? WHERE id = ?',
                [unidadesADescontar, nuevaDur, registro.inv_id]
            );
        } else {
            await conn.execute('DELETE FROM inventario WHERE id = ?', [registro.inv_id]);
        }

        const [[usuario]] = await conn.execute(
            'SELECT monedas FROM usuarios WHERE whatsapp_id = ? FOR UPDATE',
            [usuarioId]
        );

        const nuevoSaldo = usuario.monedas + ganancia;
        await conn.execute(
            'UPDATE usuarios SET monedas = ? WHERE whatsapp_id = ?',
            [nuevoSaldo, usuarioId]
        );

        await conn.commit();
        return {
            ok: true,
            mensaje: esBala
                ? `Vendiste un pack de ${tamanoPack} ${registro.nombre} por +${ganancia} monedas.`
                : `Vendiste ${registro.nombre} por +${ganancia} monedas.`,
            monedas: nuevoSaldo
        };
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
}

async function usarItemInventario(whatsappId, invId, client = null) {
    if (!whatsappId || typeof whatsappId !== 'string') {
        return { ok: false, motivo: 'Usuario no identificado. Generá un enlace con !tienda.' };
    }

    const usuarioBase = await obtenerOCrearUsuario(whatsappId.trim(), null, client);
    const usuarioId = usuarioBase.whatsapp_id;

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [filas] = await conn.execute(
            `SELECT inv.id AS inv_id, inv.cantidad, inv.durabilidad_restante, cat.nombre, cat.categoria, cat.precio_compra, cat.precio_venta, cat.usos_maximos, cat.efecto_json
            FROM inventario inv
            INNER JOIN catalogo_items cat ON cat.id = inv.item_id
            WHERE inv.id = ? AND inv.whatsapp_id = ?
            LIMIT 1
            FOR UPDATE`,
            [Number(invId), usuarioId]
        );

        if (!filas.length) {
            await conn.rollback();
            return { ok: false, motivo: 'No tenés ese ítem en tu inventario.' };
        }

        const registro = filas[0];
        const efecto = parseEfectoJson(registro.efecto_json);

        if (!esBuffoUtilizable(registro)) {
            await conn.rollback();
            return { ok: false, motivo: 'Solo los buffos se pueden activar con el botón Usar.' };
        }

        if (registro.cantidad > 1) {
            await conn.execute(
                'UPDATE inventario SET cantidad = cantidad - 1 WHERE id = ?',
                [registro.inv_id]
            );
        } else {
            await conn.execute('DELETE FROM inventario WHERE id = ?', [registro.inv_id]);
        }

        const [[usuario]] = await conn.execute(
            'SELECT monedas FROM usuarios WHERE whatsapp_id = ? FOR UPDATE',
            [usuarioId]
        );

        const tipoBuff = efecto.tipo === 'pocion_xp' ? 'xp' : 'monedas';
        const duracionBuffMs = tipoBuff === 'xp' ? DURACION_POCION_XP_MS : DURACION_POCION_MS;
        const estadoBuff = activarBuffPocion(usuarioId, tipoBuff, duracionBuffMs);
        const expiraEn = tipoBuff === 'xp' ? estadoBuff.xpExpiraEn : estadoBuff.monedasExpiraEn;
        const bonoTexto = tipoBuff === 'xp' ? '+100%' : '+50%';
        const horasTexto = tipoBuff === 'xp' ? '8 horas' : '2 horas';

        await conn.commit();
        return {
            ok: true,
            tipoBuff,
            expiraEn,
            mensaje: `Activaste ${registro.nombre} (${bonoTexto} durante ${horasTexto}).`,
            monedas: Number(usuario.monedas || 0)
        };
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
}

module.exports = {
    crearSesionTienda,
    obtenerEstadoTienda,
    obtenerDatosPorUsuario,
    comprarItemTienda,
    venderItemInventario,
    usarItemInventario
};