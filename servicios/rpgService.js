const pool = require('../database/conexion');

const NIVELES = [
    { nivel: 1, xpMin: 0 },
    { nivel: 2, xpMin: 1500 },
    { nivel: 3, xpMin: 4000 },
    { nivel: 4, xpMin: 8000 },
    { nivel: 5, xpMin: 15000 }
];

// Umbrales en cantidad de interacciones completadas por rubro
const NIVELES_RUBRO = [
    { nivel: 1, interaccionesMin: 0, bonoMonedasPorInteraccion: 0, bonoPct: 0 },
    { nivel: 2, interaccionesMin: 50, bonoMonedasPorInteraccion: 1, bonoPct: 0.10 },
    { nivel: 3, interaccionesMin: 120, bonoMonedasPorInteraccion: 2, bonoPct: 0.20 },
    { nivel: 4, interaccionesMin: 180, bonoMonedasPorInteraccion: 3, bonoPct: 0.30 },
    { nivel: 5, interaccionesMin: 250, bonoMonedasPorInteraccion: 4, bonoPct: 0.50 }
];

const DURACION_POCION_MS = 2 * 60 * 60 * 1000; // 2 horas
const PROB_DOBLE_ITEM_NIVEL_5 = 0.30;

const COOLDOWN_XP_SEGUNDOS = 20;
const COOLDOWN_ROBO_SEGUNDOS = 90;
const COOLDOWN_VICTIMA_ROBO_MINUTOS = 30;

const MAX_INTERACCIONES_DIA = 20;
const MAX_INTERACCIONES_RUBRO_DIA = 5;
const INTERACCIONES_POR_TRABAJO = 1;
const XP_POR_INTERACCION = 2;

const RAREZAS_TRABAJO = [
    { rareza: 'comun', etiqueta: 'Común', prob: 0.45, monedas: 1 },
    { rareza: 'poco_comun', etiqueta: 'Poco común', prob: 0.30, monedas: 3 },
    { rareza: 'especial', etiqueta: 'Especial', prob: 0.15, monedas: 5 },
    { rareza: 'raro', etiqueta: 'Raro', prob: 0.07, monedas: 8 },
    { rareza: 'legendario', etiqueta: 'Legendario', prob: 0.03, monedas: 15 }
];

const ESPECIALIDADES = {
    mineria: {
        nombre: 'Minería',
        duracionMinutos: 3,
        acciones: [
            'picaste en una veta profunda',
            'revisaste un túnel derrumbado',
            'golpeaste una roca brillosa',
            'excavaste cerca de un filón húmedo',
            'limpiaste escombros en la galería baja',
            'probaste suerte con el pico en una grieta'
        ],
        itemsPorRareza: {
            comun: ['Piedra gris', 'Arena de cantera', 'Carbón menudo', 'Cascajo'],
            poco_comun: ['Mineral de hierro', 'Cobre bruto', 'Cuarzo lechoso'],
            especial: ['Vetilla de plata', 'Gema tallada', 'Cristal de azufre'],
            raro: ['Pepita de oro', 'Núcleo de magma', 'Rubí en bruto'],
            legendario: ['Corazón de la montaña', 'Diamante estelar', 'Lingote ancestral']
        }
    },
    busqueda: {
        nombre: 'Búsqueda',
        duracionMinutos: 3,
        acciones: [
            'registraste entre los escombros',
            'exploraste un sendero oculto',
            'revisaste un cofre abandonado',
            'removiste hojas secas junto a unas ruinas',
            'inspeccionaste el fondo de un carromato viejo',
            'buscaste entre cajas rotas de un depósito'
        ],
        itemsPorRareza: {
            comun: ['Trapo viejo', 'Hebilla oxidada', 'Nota borrosa', 'Botón gastado'],
            poco_comun: ['Moneda antigua', 'Llave herrumbrada', 'Brújula rota'],
            especial: ['Mapa rasgado', 'Relicario de latón', 'Pergamino sellado'],
            raro: ['Cofre de plata', 'Cáliz olvidado', 'Sello del gremio'],
            legendario: ['Corona perdida', 'Códice sagrado', 'Reliquia del fundidor']
        }
    },
    patrulla: {
        nombre: 'Patrulla',
        duracionMinutos: 5,
        acciones: [
            'recorriste los límites del territorio',
            'inspeccionaste un campamento rival',
            'vigilaste una ruta comercial',
            'revisaste las murallas al caer la tarde',
            'seguiste un rastro sospechoso en el camino',
            'hiciste ronda cerca de la torre de vigía'
        ],
        itemsPorRareza: {
            comun: ['Clavo doblado', 'Correa gastada', 'Estaca astillada', 'Hilo tenso'],
            poco_comun: ['Daga mellada', 'Ración de marcha', 'Insignia de guardia'],
            especial: ['Estandarte rasgado', 'Linterna de aceite', 'Bolsa de suministros'],
            raro: ['Escudo abollado', 'Cuerno de guerra', 'Pólvora refinada'],
            legendario: ['Medallón del comandante', 'Hoja del vigía', 'Estandarte real']
        }
    },
    pesca: {
        nombre: 'Pesca',
        duracionMinutos: 2,
        acciones: [
            'lanzaste el sedal en el río',
            'revisaste una red en la orilla',
            'esperaste en el muelle silencioso',
            'echaste el anzuelo en una poza profunda',
            'tiraste de la cuerda cerca de unos juncos',
            'probaste suerte donde corre más fuerte el agua'
        ],
        itemsPorRareza: {
            comun: ['Alga enredada', 'Caracol vacío', 'Piedra de río', 'Resto de red'],
            poco_comun: ['Mojarra plateada', 'Cangrejo de orilla', 'Perla opaca'],
            especial: ['Bagre gigante', 'Estrellas de mar', 'Ámbar fluvial'],
            raro: ['Anguila eléctrica', 'Pez dorado', 'Concha nacarada'],
            legendario: ['Leviatán joven', 'Perla del abismo', 'Tridente oxidado']
        }
    },
    caza: {
        nombre: 'Caza',
        duracionMinutos: 3,
        acciones: [
            'seguiste huellas entre los árboles',
            'armaste una emboscada en el claro',
            'rastreaste una presa en la espesura',
            'aguardaste en silencio detrás de unos arbustos',
            'revisaste un comedero marcado en el bosque',
            'avanzaste contra el viento por la ladera'
        ],
        itemsPorRareza: {
            comun: ['Pluma caída', 'Hueso viejo', 'Garra rota', 'Piel raspada'],
            poco_comun: ['Cuero curtido', 'Colmillo afilado', 'Carne de monte'],
            especial: ['Astas de ciervo', 'Piel moteada', 'Glándula rara'],
            raro: ['Piel de lobo alfa', 'Colmillo de jabalí', 'Trofeo de caza'],
            legendario: ['Cuerno de bestia mítica', 'Pluma fénix', 'Corazón de fiera']
        }
    }
};

// Buffos activos en memoria: whatsappId -> { xpExpiraEn, monedasExpiraEn }
const buffsActivosPorUsuario = new Map();

function normalizarIdBase(id) {
    return String(id || '').split(':')[0].trim();
}

function esIdNoUsuario(id) {
    const limpio = normalizarIdBase(id);
    return !limpio || limpio.endsWith('@g.us') || limpio.endsWith('@broadcast') || limpio.endsWith('@newsletter');
}

async function buscarAliasEnDb(aliasId) {
    if (!aliasId) return null;
    try {
        const [filas] = await pool.execute(
            'SELECT whatsapp_id FROM alias_whatsapp WHERE alias_id = ? LIMIT 1',
            [aliasId]
        );
        return filas[0]?.whatsapp_id || null;
    } catch {
        return null;
    }
}

async function registrarAliasEnDb(aliasId, whatsappId) {
    if (!aliasId || !whatsappId || aliasId === whatsappId) return;
    if (esIdNoUsuario(aliasId) || esIdNoUsuario(whatsappId)) return;
    try {
        await pool.execute(
            `INSERT INTO alias_whatsapp (alias_id, whatsapp_id)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE whatsapp_id = VALUES(whatsapp_id)`,
            [aliasId, whatsappId]
        );
    } catch {
        // Ignorar si aún no existe la tabla en entornos de prueba
    }
}

async function resolverWhatsappIdUnificado(whatsappId, client = null, contacto = null) {
    const raw = normalizarIdBase(whatsappId);
    if (esIdNoUsuario(raw)) return '';

    const aliasDirecto = await buscarAliasEnDb(raw);
    if (aliasDirecto && !esIdNoUsuario(aliasDirecto)) {
        return aliasDirecto;
    }

    const contactObj = contacto || (client ? await client.getContactById(raw).catch(() => null) : null);
    if (contactObj) {
        const serializado = normalizarIdBase(contactObj.id?._serialized || '');
        if (serializado && !esIdNoUsuario(serializado)) {
            const aliasSerial = await buscarAliasEnDb(serializado);
            if (aliasSerial && !esIdNoUsuario(aliasSerial)) {
                await registrarAliasEnDb(raw, aliasSerial);
                return aliasSerial;
            }
        }

        const num = String(contactObj.number || '').replace(/\D/g, '');
        if (num) {
            const canonico = `${num}@c.us`;
            await registrarAliasEnDb(raw, canonico);
            if (serializado && serializado !== canonico) {
                await registrarAliasEnDb(serializado, canonico);
            }
            return canonico;
        }

        if (serializado) {
            return serializado;
        }
    }

    return raw;
}

function obtenerBuffsActivos(whatsappId) {
    const id = normalizarIdBase(whatsappId);
    const actual = buffsActivosPorUsuario.get(id);
    if (!actual) {
        return { xpExpiraEn: 0, monedasExpiraEn: 0 };
    }

    const ahora = Date.now();
    const xpExpiraEn = actual.xpExpiraEn > ahora ? actual.xpExpiraEn : 0;
    const monedasExpiraEn = actual.monedasExpiraEn > ahora ? actual.monedasExpiraEn : 0;

    if (!xpExpiraEn && !monedasExpiraEn) {
        buffsActivosPorUsuario.delete(id);
        return { xpExpiraEn: 0, monedasExpiraEn: 0 };
    }

    const limpio = { xpExpiraEn, monedasExpiraEn };
    buffsActivosPorUsuario.set(id, limpio);
    return limpio;
}

function activarBuffPocion(whatsappId, tipoBuff, duracionMs = DURACION_POCION_MS) {
    const id = normalizarIdBase(whatsappId);
    const actual = obtenerBuffsActivos(id);
    const ahora = Date.now();
    const dur = Math.max(1000, Number(duracionMs || DURACION_POCION_MS));

    if (tipoBuff === 'xp') {
        const base = Math.max(ahora, Number(actual.xpExpiraEn || 0));
        actual.xpExpiraEn = base + dur;
    } else {
        const base = Math.max(ahora, Number(actual.monedasExpiraEn || 0));
        actual.monedasExpiraEn = base + dur;
    }

    buffsActivosPorUsuario.set(id, actual);
    return { ...actual };
}

function obtenerDescuentoTiendaPorNivel(nivel, categoria = '') {
    const nv = Number(nivel || 1);
    const cat = String(categoria || '').toLowerCase();
    const esArmaOBala = cat === 'arma' || cat === 'bala' || cat === 'municion';

    if (nv >= 5) return 0.20;
    if (nv === 4) return esArmaOBala ? 0.10 : 0;
    if (nv === 3) return 0.07;
    if (nv === 2) return esArmaOBala ? 0.05 : 0;
    return 0;
}

function calcularPrecioConDescuento(precioBase, nivel, categoria = '') {
    const base = Math.max(0, Math.round(Number(precioBase || 0)));
    if (base <= 0) return 0;
    const desc = obtenerDescuentoTiendaPorNivel(nivel, categoria);
    if (desc <= 0) return base;
    return Math.max(1, Math.round(base * (1 - desc)));
}

function obtenerFechaHoyLocal() {
    const ahora = new Date();
    const y = ahora.getFullYear();
    const m = String(ahora.getMonth() + 1).padStart(2, '0');
    const d = String(ahora.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatearTiempoRestante(ms) {
    const totalSeg = Math.max(1, Math.ceil(ms / 1000));
    const minutos = Math.floor(totalSeg / 60);
    const segundos = totalSeg % 60;
    if (minutos <= 0) {
        return `${segundos}s`;
    }
    return `${minutos}m ${segundos}s`;
}

function calcularNivel(xpTotal) {
    let nivelActual = 1;
    for (const entrada of NIVELES) {
        if (xpTotal >= entrada.xpMin) {
            nivelActual = entrada.nivel;
        }
    }
    return nivelActual;
}

function obtenerSiguienteNivelInfo(xpTotal) {
    for (let i = 0; i < NIVELES.length; i++) {
        if (xpTotal < NIVELES[i].xpMin) {
            return NIVELES[i];
        }
    }
    return null;
}

function calcularInfoRubro(interaccionesCompletadas) {
    let actual = NIVELES_RUBRO[0];
    let siguiente = null;

    for (let i = 0; i < NIVELES_RUBRO.length; i++) {
        if (interaccionesCompletadas >= NIVELES_RUBRO[i].interaccionesMin) {
            actual = NIVELES_RUBRO[i];
            siguiente = NIVELES_RUBRO[i + 1] || null;
        }
    }

    return {
        nivelRubro: actual.nivel,
        bonoMonedasPorInteraccion: actual.bonoMonedasPorInteraccion,
        bonoPct: actual.bonoPct,
        siguienteInteraccionesMin: siguiente ? siguiente.interaccionesMin : null
    };
}

async function obtenerOCrearUsuario(whatsappId, nombre = null, client = null, contacto = null) {
    if (esIdNoUsuario(whatsappId)) {
        return null;
    }

    const idUnificado = await resolverWhatsappIdUnificado(whatsappId, client, contacto);
    if (!idUnificado || esIdNoUsuario(idUnificado)) {
        return null;
    }

    const idAlterno = normalizarIdBase(whatsappId);

    if (idAlterno && idAlterno !== idUnificado && !esIdNoUsuario(idAlterno)) {
        const [filasAlt] = await pool.execute(
            'SELECT * FROM usuarios WHERE whatsapp_id = ? LIMIT 1',
            [idAlterno]
        );
        const [filasMain] = await pool.execute(
            'SELECT * FROM usuarios WHERE whatsapp_id = ? LIMIT 1',
            [idUnificado]
        );

        if (filasAlt.length > 0 && filasMain.length === 0) {
            await pool.execute(
                `INSERT IGNORE INTO usuarios (
                    whatsapp_id, nombre, monedas, xp, nivel, fecha_actividad,
                    trabajos_hoy, interacciones_hoy, trabajo_activo_rubro,
                    trabajo_inicia_en, trabajo_finaliza_en, ultimo_mensaje_grupo_at,
                    ultimo_xp_at, ultimo_robo_at, ultimo_robo_recibido_at
                )
                SELECT ?, COALESCE(?, nombre), monedas, xp, nivel, fecha_actividad,
                    trabajos_hoy, interacciones_hoy, trabajo_activo_rubro,
                    trabajo_inicia_en, trabajo_finaliza_en, ultimo_mensaje_grupo_at,
                    ultimo_xp_at, ultimo_robo_at, ultimo_robo_recibido_at
                FROM usuarios WHERE whatsapp_id = ?`,
                [idUnificado, nombre, idAlterno]
            );
            await pool.execute('UPDATE inventario SET whatsapp_id = ? WHERE whatsapp_id = ?', [idUnificado, idAlterno]);
            await pool.execute('UPDATE progreso_rubros SET whatsapp_id = ? WHERE whatsapp_id = ?', [idUnificado, idAlterno]);
            await pool.execute('DELETE FROM usuarios WHERE whatsapp_id = ?', [idAlterno]);
        } else if (filasAlt.length > 0 && filasMain.length > 0) {
            const alt = filasAlt[0];
            const main = filasMain[0];
            const xpFusionada = main.xp + alt.xp;
            await pool.execute(
                `UPDATE usuarios
                SET monedas = monedas + ?,
                    xp = ?,
                    nivel = ?,
                    nombre = COALESCE(?, nombre)
                WHERE whatsapp_id = ?`,
                [alt.monedas, xpFusionada, calcularNivel(xpFusionada), nombre, idUnificado]
            );
            await pool.execute('DELETE FROM usuarios WHERE whatsapp_id = ?', [idAlterno]);
        }
    }

    await pool.execute(
        `INSERT INTO usuarios (whatsapp_id, nombre)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE
            nombre = COALESCE(VALUES(nombre), nombre)`,
        [idUnificado, nombre]
    );

    const [filas] = await pool.execute(
        'SELECT * FROM usuarios WHERE whatsapp_id = ? LIMIT 1',
        [idUnificado]
    );
    return filas[0];
}

async function ajustarMonedasUsuario(whatsappId, cantidad, nombre = null, client = null, contacto = null) {
    const monto = Number(cantidad);
    if (!Number.isInteger(monto) || monto === 0) {
        return {
            ok: false,
            motivo: '⚠️ La cantidad de monedas debe ser un número entero distinto de 0.'
        };
    }

    const usuario = await obtenerOCrearUsuario(whatsappId, nombre, client, contacto);
    if (!usuario) {
        return { ok: false, motivo: '⚠️ Usuario no válido.' };
    }

    const id = usuario.whatsapp_id;
    const buffs = obtenerBuffsActivos(id);
    const montoEfectivo = monto > 0 && buffs.monedasExpiraEn > 0
        ? Math.max(1, Math.round(monto * 1.5))
        : monto;

    const nuevasMonedas = Math.max(0, Number(usuario.monedas || 0) + montoEfectivo);
    const diferenciaReal = nuevasMonedas - Number(usuario.monedas || 0);

    await pool.execute(
        'UPDATE usuarios SET monedas = ? WHERE whatsapp_id = ?',
        [nuevasMonedas, id]
    );

    return {
        ok: true,
        whatsappId: id,
        nombre: usuario.nombre || nombre || id.split('@')[0],
        diferenciaReal,
        monedasActuales: nuevasMonedas
    };
}

async function normalizarDiaUsuario(usuario) {
    const hoy = obtenerFechaHoyLocal();
    const fechaDb = usuario.fecha_actividad
        ? new Date(usuario.fecha_actividad).toISOString().slice(0, 10)
        : null;

    if (fechaDb !== hoy) {
        await pool.execute(
            `UPDATE usuarios
            SET fecha_actividad = ?, trabajos_hoy = 0, interacciones_hoy = 0
            WHERE whatsapp_id = ?`,
            [hoy, usuario.whatsapp_id]
        );
        return {
            ...usuario,
            fecha_actividad: hoy,
            trabajos_hoy: 0,
            interacciones_hoy: 0
        };
    }

    return usuario;
}

async function registrarActividadChat(whatsappId, nombre = null, client = null, contacto = null) {
    const usuario = await obtenerOCrearUsuario(whatsappId, nombre, client, contacto);
    if (!usuario) {
        return { xpGanada: 0, subioNivel: false, nivelActual: 1, xpTotal: 0 };
    }

    const id = usuario.whatsapp_id;
    const ahora = new Date();

    await pool.execute(
        'UPDATE usuarios SET ultimo_mensaje_grupo_at = ? WHERE whatsapp_id = ?',
        [ahora, id]
    );

    if (usuario.ultimo_xp_at) {
        const segundosTranscurridos = (ahora.getTime() - new Date(usuario.ultimo_xp_at).getTime()) / 1000;
        if (segundosTranscurridos < COOLDOWN_XP_SEGUNDOS) {
            return {
                xpGanada: 0,
                subioNivel: false,
                nivelActual: usuario.nivel,
                xpTotal: usuario.xp
            };
        }
    }

    const buffs = obtenerBuffsActivos(id);
    const xpGanada = buffs.xpExpiraEn > 0 ? 2 : 1;
    const nuevaXp = usuario.xp + xpGanada;
    const nuevoNivel = calcularNivel(nuevaXp);
    const subioNivel = nuevoNivel > usuario.nivel;

    await pool.execute(
        'UPDATE usuarios SET xp = ?, nivel = ?, ultimo_xp_at = ? WHERE whatsapp_id = ?',
        [nuevaXp, nuevoNivel, ahora, id]
    );

    return {
        xpGanada,
        subioNivel,
        nivelAnterior: usuario.nivel,
        nivelActual: nuevoNivel,
        xpTotal: nuevaXp
    };
}

function sortearRareza() {
    const r = Math.random();
    let acumulado = 0;
    for (const entrada of RAREZAS_TRABAJO) {
        acumulado += entrada.prob;
        if (r <= acumulado) {
            return entrada;
        }
    }
    return RAREZAS_TRABAJO[0];
}

function elegirItemRubro(rubroKey, rareza) {
    const esp = ESPECIALIDADES[rubroKey] || ESPECIALIDADES.mineria;
    const poolItems = esp.itemsPorRareza[rareza] || ESPECIALIDADES.mineria.itemsPorRareza.comun;
    return poolItems[Math.floor(Math.random() * poolItems.length)];
}

function sortearAccionesSinRepetir(acciones, cantidad) {
    const copia = [...acciones];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia.slice(0, cantidad);
}

async function guardarItemEnInventario(whatsappId, rubroKey, nombreItem, rareza, precioVenta, cantidad = 1) {
    const cant = Math.max(1, Number(cantidad || 1));
    const baseClave = `${rubroKey}_${rareza}_${nombreItem}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .slice(0, 55);

    await pool.execute(
        `INSERT INTO catalogo_items (clave, nombre, categoria, rareza, precio_compra, precio_venta, usos_maximos, activo)
        VALUES (?, ?, 'botin', ?, 0, ?, 0, FALSE)
        ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
        [baseClave, nombreItem, rareza, precioVenta]
    );

    const [[itemRow]] = await pool.execute(
        'SELECT id FROM catalogo_items WHERE clave = ? LIMIT 1',
        [baseClave]
    );

    const [invRows] = await pool.execute(
        'SELECT id, cantidad FROM inventario WHERE whatsapp_id = ? AND item_id = ? LIMIT 1',
        [whatsappId, itemRow.id]
    );

    if (invRows.length > 0) {
        await pool.execute(
            'UPDATE inventario SET cantidad = cantidad + ? WHERE id = ?',
            [cant, invRows[0].id]
        );
    } else {
        await pool.execute(
            'INSERT INTO inventario (whatsapp_id, item_id, cantidad, durabilidad_restante, equipado) VALUES (?, ?, ?, 0, FALSE)',
            [whatsappId, itemRow.id, cant]
        );
    }
}

async function obtenerProgresoRubro(whatsappId, rubroKey) {
    const [filas] = await pool.execute(
        'SELECT * FROM progreso_rubros WHERE whatsapp_id = ? AND rubro = ? LIMIT 1',
        [whatsappId, rubroKey]
    );

    if (filas.length > 0) {
        return filas[0];
    }

    return {
        whatsapp_id: whatsappId,
        rubro: rubroKey,
        trabajos_completados: 0,
        nivel_rubro: 1
    };
}

const conteoDiarioPorRubro = new Map();

function obtenerConteoRubroHoyMemoria(whatsappId, rubroKey) {
    const clave = `${obtenerFechaHoyLocal()}:${whatsappId}:${rubroKey}`;
    return conteoDiarioPorRubro.get(clave) || 0;
}

function incrementarConteoRubroHoyMemoria(whatsappId, rubroKey) {
    const clave = `${obtenerFechaHoyLocal()}:${whatsappId}:${rubroKey}`;
    const nuevo = (conteoDiarioPorRubro.get(clave) || 0) + 1;
    conteoDiarioPorRubro.set(clave, nuevo);
    return nuevo;
}

async function completarTrabajoActivo(whatsappId, usuario, rubroKey) {
    const id = usuario.whatsapp_id || whatsappId;
    const esp = ESPECIALIDADES[rubroKey] || ESPECIALIDADES.mineria;
    const progresoPrevio = await obtenerProgresoRubro(id, rubroKey);
    const interaccionesPrevias = progresoPrevio.trabajos_completados;
    const infoRubroPrevio = calcularInfoRubro(interaccionesPrevias);
    const accionesElegidas = sortearAccionesSinRepetir(esp.acciones, INTERACCIONES_POR_TRABAJO);
    const buffs = obtenerBuffsActivos(id);

    const resultados = [];
    let totalMonedas = 0;
    let totalXpGanada = 0;

    for (let i = 0; i < INTERACCIONES_POR_TRABAJO; i++) {
        const rarezaInfo = sortearRareza();
        const itemNombre = elegirItemRubro(rubroKey, rarezaInfo.rareza);
        const accionTexto = accionesElegidas[i];

        const dobleItem = infoRubroPrevio.nivelRubro >= 5 && Math.random() < PROB_DOBLE_ITEM_NIVEL_5;
        const cantidadItem = dobleItem ? 2 : 1;

        const baseMonedas = rarezaInfo.monedas + infoRubroPrevio.bonoMonedasPorInteraccion;
        const monedasConRubro = Math.max(1, Math.round(baseMonedas * (1 + infoRubroPrevio.bonoPct)));
        const monedasInteraccion = buffs.monedasExpiraEn > 0
            ? Math.max(1, Math.round(monedasConRubro * 1.5))
            : monedasConRubro;

        const xpConRubro = Math.max(1, Math.round(XP_POR_INTERACCION * (1 + infoRubroPrevio.bonoPct)));
        const xpInteraccion = buffs.xpExpiraEn > 0
            ? Math.max(2, xpConRubro * 2)
            : xpConRubro;

        await guardarItemEnInventario(id, rubroKey, itemNombre, rarezaInfo.rareza, rarezaInfo.monedas, cantidadItem);

        totalMonedas += monedasInteraccion;
        totalXpGanada += xpInteraccion;

        resultados.push({
            interaccion: i + 1,
            accion: accionTexto,
            item: cantidadItem > 1 ? `${itemNombre} x2` : itemNombre,
            rarezaEtiqueta: rarezaInfo.etiqueta,
            monedas: monedasInteraccion,
            bonoRubro: infoRubroPrevio.bonoMonedasPorInteraccion,
            xp: xpInteraccion
        });
    }

    const nuevasInteraccionesRubro = progresoPrevio.trabajos_completados + INTERACCIONES_POR_TRABAJO;
    const infoRubroNuevo = calcularInfoRubro(nuevasInteraccionesRubro);
    const subioNivelRubro = infoRubroNuevo.nivelRubro > infoRubroPrevio.nivelRubro;

    await pool.execute(
        `INSERT INTO progreso_rubros (whatsapp_id, rubro, trabajos_completados, nivel_rubro)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            trabajos_completados = VALUES(trabajos_completados),
            nivel_rubro = VALUES(nivel_rubro)`,
        [id, rubroKey, nuevasInteraccionesRubro, infoRubroNuevo.nivelRubro]
    );

    const nuevaXp = usuario.xp + totalXpGanada;
    const nuevasMonedas = usuario.monedas + totalMonedas;
    const nuevoNivel = calcularNivel(nuevaXp);
    const subioNivel = nuevoNivel > usuario.nivel;
    const nuevasInteraccionesHoy = Math.min(
        MAX_INTERACCIONES_DIA,
        usuario.interacciones_hoy + INTERACCIONES_POR_TRABAJO
    );

    await pool.execute(
        `UPDATE usuarios
        SET monedas = ?,
            xp = ?,
            nivel = ?,
            interacciones_hoy = ?,
            trabajo_activo_rubro = NULL,
            trabajo_inicia_en = NULL,
            trabajo_finaliza_en = NULL
        WHERE whatsapp_id = ?`,
        [nuevasMonedas, nuevaXp, nuevoNivel, nuevasInteraccionesHoy, id]
    );

    const usadasEnRubroHoy = obtenerConteoRubroHoyMemoria(id, rubroKey);

    return {
        completado: true,
        whatsappId: id,
        especialidadKey: rubroKey,
        especialidadNombre: esp.nombre,
        resultados,
        totalMonedas,
        totalXpGanada,
        monedasActuales: nuevasMonedas,
        xpActual: nuevaXp,
        nivelActual: nuevoNivel,
        subioNivel,
        nivelRubro: infoRubroNuevo.nivelRubro,
        subioNivelRubro,
        interaccionesRubro: nuevasInteraccionesRubro,
        siguienteInteraccionesRubro: infoRubroNuevo.siguienteInteraccionesMin,
        interaccionesRubroHoy: usadasEnRubroHoy,
        maxInteraccionesRubroDia: MAX_INTERACCIONES_RUBRO_DIA,
        interaccionesRestantesHoy: Math.max(0, MAX_INTERACCIONES_DIA - nuevasInteraccionesHoy),
        trabajosRestantesHoy: Math.max(0, MAX_INTERACCIONES_DIA - nuevasInteraccionesHoy)
    };
}

async function finalizarTrabajoPorTimer(whatsappId) {
    const baseUsuario = await obtenerOCrearUsuario(whatsappId);
    if (!baseUsuario) return null;
    const usuario = await normalizarDiaUsuario(baseUsuario);
    if (!usuario.trabajo_activo_rubro) {
        return null;
    }
    return await completarTrabajoActivo(usuario.whatsapp_id, usuario, usuario.trabajo_activo_rubro);
}

async function gestionarComandoTrabajo(whatsappId, nombre = null, opcionEntrada = null, client = null, contacto = null) {
    const baseUsuario = await obtenerOCrearUsuario(whatsappId, nombre, client, contacto);
    if (!baseUsuario) {
        return { ok: false, enCurso: false, motivo: '⚠️ Usuario no válido.' };
    }
    const usuario = await normalizarDiaUsuario(baseUsuario);
    const id = usuario.whatsapp_id;
    const ahora = new Date();

    if (usuario.trabajo_activo_rubro && usuario.trabajo_finaliza_en) {
        const finMs = new Date(usuario.trabajo_finaliza_en).getTime();
        const ahoraMs = ahora.getTime();

        if (ahoraMs < finMs) {
            const espActiva = ESPECIALIDADES[usuario.trabajo_activo_rubro] || { nombre: usuario.trabajo_activo_rubro };
            return {
                ok: false,
                enCurso: true,
                motivo:
                    `⏳ Todavía estás realizando *${espActiva.nombre}*.\n` +
                    `Tiempo restante: *${formatearTiempoRestante(finMs - ahoraMs)}*.`
            };
        }

        return await completarTrabajoActivo(id, usuario, usuario.trabajo_activo_rubro);
    }

    const interaccionesUsadasHoy = Math.max(usuario.trabajos_hoy, usuario.interacciones_hoy);
    if (interaccionesUsadasHoy >= MAX_INTERACCIONES_DIA) {
        return {
            ok: false,
            enCurso: false,
            motivo: `Ya usaste tus *${MAX_INTERACCIONES_DIA} intentos de trabajo* de hoy. Volvé mañana para trabajar de nuevo.`
        };
    }

    const rubroKey = opcionEntrada && opcionEntrada !== 'reclamar' ? opcionEntrada : 'mineria';
    if (!ESPECIALIDADES[rubroKey]) {
        const listaRubros = Object.keys(ESPECIALIDADES).join(', ');
        return {
            ok: false,
            enCurso: false,
            motivo: `⚠️ Rubro no válido. Probá con: *${listaRubros}*.\nEjemplo: \`!trabajo caza\``
        };
    }

    const esp = ESPECIALIDADES[rubroKey];
    const usadasEnRubroHoy = obtenerConteoRubroHoyMemoria(id, rubroKey);
    if (usadasEnRubroHoy >= MAX_INTERACCIONES_RUBRO_DIA) {
        return {
            ok: false,
            enCurso: false,
            motivo:
                `⚠️ Ya completaste el máximo de *${MAX_INTERACCIONES_RUBRO_DIA} interacciones* hoy en *${esp.nombre}*.\n` +
                `Todavía te quedan *${MAX_INTERACCIONES_DIA - interaccionesUsadasHoy}* intentos disponibles para usar en otros rubros.`
        };
    }

    const duracionMs = esp.duracionMinutos * 60 * 1000;
    const finalizaEn = new Date(ahora.getTime() + duracionMs);
    const nuevosIntentosHoy = interaccionesUsadasHoy + 1;
    const nuevoConteoRubroHoy = incrementarConteoRubroHoyMemoria(id, rubroKey);

    await pool.execute(
        `UPDATE usuarios
        SET trabajos_hoy = ?,
            trabajo_activo_rubro = ?,
            trabajo_inicia_en = ?,
            trabajo_finaliza_en = ?
        WHERE whatsapp_id = ?`,
        [nuevosIntentosHoy, rubroKey, ahora, finalizaEn, id]
    );

    const progresoRubro = await obtenerProgresoRubro(id, rubroKey);
    const infoRubro = calcularInfoRubro(progresoRubro.trabajos_completados);

    return {
        ok: true,
        iniciado: true,
        whatsappId: id,
        especialidadKey: rubroKey,
        especialidadNombre: esp.nombre,
        duracionMinutos: esp.duracionMinutos,
        duracionMs,
        nivelRubro: infoRubro.nivelRubro,
        interaccionesRubroHoy: nuevoConteoRubroHoy,
        maxInteraccionesRubroDia: MAX_INTERACCIONES_RUBRO_DIA,
        trabajosRestantesHoy: Math.max(0, MAX_INTERACCIONES_DIA - nuevosIntentosHoy)
    };
}

async function obtenerTopUsuarios(limite = 10) {
    const limiteNum = Math.max(1, Math.min(50, Number(limite) || 10));

    const [porMonedas] = await pool.query(
        `SELECT whatsapp_id, nombre, monedas, nivel, xp
        FROM usuarios
        WHERE whatsapp_id NOT LIKE '%@g.us'
        ORDER BY monedas DESC, xp DESC
        LIMIT ${limiteNum}`
    );

    const [porXp] = await pool.query(
        `SELECT whatsapp_id, nombre, monedas, nivel, xp
        FROM usuarios
        WHERE whatsapp_id NOT LIKE '%@g.us'
        ORDER BY xp DESC, monedas DESC
        LIMIT ${limiteNum}`
    );

    return { porMonedas, porXp };
}

async function obtenerInventarioUsuario(whatsappId) {
    const id = await resolverWhatsappIdUnificado(whatsappId);
    const [filas] = await pool.execute(
        `SELECT inv.id AS inv_id,
            inv.cantidad,
            inv.durabilidad_restante,
            inv.equipado,
            cat.id AS item_id,
            cat.clave,
            cat.nombre,
            cat.categoria,
            cat.rareza,
            cat.precio_compra,
            cat.precio_venta,
            cat.usos_maximos,
            cat.efecto_json
        FROM inventario inv
        INNER JOIN catalogo_items cat ON cat.id = inv.item_id
        WHERE inv.whatsapp_id = ?
        ORDER BY FIELD(cat.categoria, 'arma', 'bala', 'chaleco', 'bonificador', 'alcancia', 'regalo', 'botin'), cat.nombre ASC`,
        [id]
    );
    return filas;
}

async function consumirUnidadInventario(invRow) {
    if (invRow.durabilidad_restante > 1) {
        const nuevaDur = invRow.durabilidad_restante - 1;
        await pool.execute(
            'UPDATE inventario SET durabilidad_restante = ? WHERE id = ?',
            [nuevaDur, invRow.inv_id]
        );
        return nuevaDur;
    }

    if (invRow.cantidad > 1) {
        await pool.execute(
            'UPDATE inventario SET cantidad = cantidad - 1, durabilidad_restante = ? WHERE id = ?',
            [invRow.usos_maximos || 0, invRow.inv_id]
        );
        return 0;
    }

    await pool.execute('DELETE FROM inventario WHERE id = ?', [invRow.inv_id]);
    return 0;
}

async function transferirRegalo(origenId, origenNombre, destinoId, destinoNombre, textoBusqueda, client = null) {
    const uOrigen = await obtenerOCrearUsuario(origenId, origenNombre, client);
    const uDestino = await obtenerOCrearUsuario(destinoId, destinoNombre, client);
    if (!uOrigen || !uDestino) {
        return { ok: false, motivo: '⚠️ Usuario no válido para transferir.' };
    }
    const idOrigen = uOrigen.whatsapp_id;
    const idDestino = uDestino.whatsapp_id;

    const termino = textoBusqueda
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

    const inventario = await obtenerInventarioUsuario(idOrigen);
    const itemElegido = inventario.find((it) => {
        if (it.categoria === 'botin' || Number(it.cantidad || 0) <= 0) {
            return false;
        }
        const nomNorm = it.nombre
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
        return nomNorm.includes(termino) || it.clave.includes(termino);
    });

    if (!itemElegido) {
        return {
            ok: false,
            motivo: '🎁 No tenés ese ítem en tu inventario (podés regalar armas, balas, chalecos, bonificadores y regalos).'
        };
    }

    let efecto = {};
    try {
        efecto = typeof itemElegido.efecto_json === 'string'
            ? JSON.parse(itemElegido.efecto_json || '{}')
            : (itemElegido.efecto_json || {});
    } catch {
        efecto = {};
    }

    const esBala = itemElegido.categoria === 'bala';
    const tamanoPack = Math.max(1, Number(efecto.cantidad_pack || 10));
    const cantidadTransferida = esBala ? tamanoPack : 1;
    const cantidadOrigen = Number(itemElegido.cantidad || 0);

    if (cantidadOrigen < cantidadTransferida) {
        return {
            ok: false,
            motivo: `🔫 Necesitás al menos *${cantidadTransferida} ${itemElegido.nombre}* para regalar un pack (tenés ${cantidadOrigen}).`
        };
    }

    const durabilidadTransferida =
        cantidadOrigen > cantidadTransferida
            ? Number(itemElegido.usos_maximos || 0)
            : Number(itemElegido.durabilidad_restante || itemElegido.usos_maximos || 0);

    if (cantidadOrigen > cantidadTransferida) {
        await pool.execute(
            'UPDATE inventario SET cantidad = cantidad - ? WHERE id = ?',
            [cantidadTransferida, itemElegido.inv_id]
        );
    } else {
        await pool.execute('DELETE FROM inventario WHERE id = ?', [itemElegido.inv_id]);
    }

    const [destRows] = await pool.execute(
        'SELECT id, durabilidad_restante FROM inventario WHERE whatsapp_id = ? AND item_id = ? LIMIT 1',
        [idDestino, itemElegido.item_id]
    );

    if (destRows.length > 0) {
        const nuevaDurDestino = Math.max(
            Number(destRows[0].durabilidad_restante || 0),
            durabilidadTransferida
        );
        await pool.execute(
            'UPDATE inventario SET cantidad = cantidad + ?, durabilidad_restante = ? WHERE id = ?',
            [cantidadTransferida, nuevaDurDestino, destRows[0].id]
        );
    } else {
        await pool.execute(
            'INSERT INTO inventario (whatsapp_id, item_id, cantidad, durabilidad_restante, equipado) VALUES (?, ?, ?, ?, FALSE)',
            [idDestino, itemElegido.item_id, cantidadTransferida, durabilidadTransferida]
        );
    }

    return {
        ok: true,
        itemNombre: itemElegido.nombre,
        cantidadTransferida,
        precioVenta: itemElegido.precio_venta
    };
}

function buscarProtectorRobo(inventario = []) {
    return inventario.find((it) => {
        if (it.categoria !== 'bonificador') {
            return false;
        }
        const efecto = typeof it.efecto_json === 'string'
            ? JSON.parse(it.efecto_json || '{}')
            : (it.efecto_json || {});
        return efecto.tipo === 'protector_robo' && Number(it.cantidad || 0) > 0;
    }) || null;
}

async function validarYRegistrarIntentoRobo(ladronId, ladronNombre, victimaId, victimaNombre, client = null, contactoLadron = null, contactoVictima = null) {
    const ladron = await obtenerOCrearUsuario(ladronId, ladronNombre, client, contactoLadron);
    const victima = await obtenerOCrearUsuario(victimaId, victimaNombre, client, contactoVictima);
    if (!ladron || !victima) {
        return { ok: false, motivo: '⚠️ No se pudo validar el usuario para el robo.' };
    }

    const idLadron = ladron.whatsapp_id;
    const idVictima = victima.whatsapp_id;
    const ahora = new Date();

    if (ladron.ultimo_robo_at) {
        const segLadron = (ahora.getTime() - new Date(ladron.ultimo_robo_at).getTime()) / 1000;
        if (segLadron < COOLDOWN_ROBO_SEGUNDOS) {
            return {
                ok: false,
                motivo: `⏳ Debes esperar *${Math.ceil(COOLDOWN_ROBO_SEGUNDOS - segLadron)}s* antes de intentar otro robo.`
            };
        }
    }

    if (victima.ultimo_robo_recibido_at) {
        const msTranscurridos = ahora.getTime() - new Date(victima.ultimo_robo_recibido_at).getTime();
        const cooldownVictimaMs = COOLDOWN_VICTIMA_ROBO_MINUTOS * 60 * 1000;
        if (msTranscurridos < cooldownVictimaMs) {
            const restanteTexto = formatearTiempoRestante(cooldownVictimaMs - msTranscurridos);
            return {
                ok: false,
                motivo: `🛡️ Esa persona fue objetivo de un robo hace poco. Debes esperar *${restanteTexto}* para volver a intentarlo.`
            };
        }
    }

    // Registra el cooldown al iniciar el intento (aunque se frustre, dispare alarma o no robe nada)
    await pool.execute(
        'UPDATE usuarios SET ultimo_robo_at = ? WHERE whatsapp_id = ?',
        [ahora, idLadron]
    );
    await pool.execute(
        'UPDATE usuarios SET ultimo_robo_recibido_at = ? WHERE whatsapp_id = ?',
        [ahora, idVictima]
    );

    return {
        ok: true,
        ladronId: idLadron,
        victimaId: idVictima
    };
}

async function verificarYConsumirAlarmaRobo(ladronId, victimaId, client = null) {
    const uLadron = await obtenerOCrearUsuario(ladronId, null, client);
    const uVictima = await obtenerOCrearUsuario(victimaId, null, client);
    if (!uLadron || !uVictima) return { protegido: false };

    const idLadron = uLadron.whatsapp_id;
    const idVictima = uVictima.whatsapp_id;
    const ahora = new Date();

    const invVictima = await obtenerInventarioUsuario(idVictima);
    const protector = buscarProtectorRobo(invVictima);

    if (!protector) {
        return { protegido: false };
    }

    const cargasRestantes = await consumirUnidadInventario(protector);
    await pool.execute(
        'UPDATE usuarios SET ultimo_robo_at = ? WHERE whatsapp_id = ?',
        [ahora, idLadron]
    );
    await pool.execute(
        'UPDATE usuarios SET ultimo_robo_recibido_at = ? WHERE whatsapp_id = ?',
        [ahora, idVictima]
    );

    return {
        protegido: true,
        protectorNombre: protector.nombre,
        cargasRestantes
    };
}

async function resolverRoboSilencioso(ladronId, victimaId, client = null) {
    const uLadron = await obtenerOCrearUsuario(ladronId, null, client);
    const uVictima = await obtenerOCrearUsuario(victimaId, null, client);
    if (!uLadron || !uVictima) return { ok: false, monedasRobadas: 0 };

    const idLadron = uLadron.whatsapp_id;
    const idVictima = uVictima.whatsapp_id;
    const ahora = new Date();

    await pool.execute(
        'UPDATE usuarios SET ultimo_robo_at = ? WHERE whatsapp_id = ?',
        [ahora, idLadron]
    );
    await pool.execute(
        'UPDATE usuarios SET ultimo_robo_recibido_at = ? WHERE whatsapp_id = ?',
        [ahora, idVictima]
    );

    if (uVictima.monedas <= 0) {
        return {
            ok: true,
            monedasRobadas: 0
        };
    }

    const porcentaje = 0.10 + Math.random() * 0.20;
    const monedasRobadas = Math.min(
        uVictima.monedas,
        Math.max(1, Math.floor(uVictima.monedas * porcentaje))
    );

    await pool.execute(
        'UPDATE usuarios SET monedas = monedas - ? WHERE whatsapp_id = ?',
        [monedasRobadas, idVictima]
    );
    await pool.execute(
        'UPDATE usuarios SET monedas = monedas + ? WHERE whatsapp_id = ?',
        [monedasRobadas, idLadron]
    );

    return {
        ok: true,
        monedasRobadas
    };
}

module.exports = {
    NIVELES,
    NIVELES_RUBRO,
    ESPECIALIDADES,
    DURACION_POCION_MS,
    MAX_INTERACCIONES_DIA,
    MAX_INTERACCIONES_RUBRO_DIA,
    INTERACCIONES_POR_TRABAJO,
    resolverWhatsappIdUnificado,
    registrarAliasEnDb,
    obtenerBuffsActivos,
    activarBuffPocion,
    obtenerDescuentoTiendaPorNivel,
    calcularPrecioConDescuento,
    calcularNivel,
    obtenerSiguienteNivelInfo,
    calcularInfoRubro,
    obtenerOCrearUsuario,
    ajustarMonedasUsuario,
    registrarActividadChat,
    gestionarComandoTrabajo,
    finalizarTrabajoPorTimer,
    obtenerTopUsuarios,
    obtenerInventarioUsuario,
    consumirUnidadInventario,
    transferirRegalo,
    validarYRegistrarIntentoRobo,
    verificarYConsumirAlarmaRobo,
    resolverRoboSilencioso
};