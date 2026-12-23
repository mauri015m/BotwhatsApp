const {
    obtenerOCrearUsuario,
    obtenerInventarioUsuario,
    resolverWhatsappIdUnificado
} = require('../servicios/rpgService');
const pool = require('../database/conexion');

const ID_MAY = '111664905113828@lid';
const PREFIJO_ID_MAY = '111664905113828';
const NUMERO_MAY = '5493624252900';

const MAX_RAFAGA_CHALECO = 10;
const MAX_ROBOS_GLOBAL_VICTIMA = 5;
const COOLDOWN_VICTIMA_POST_ROBOS_MS = 2 * 60 * 60 * 1000; // 2 horas

// Clave: `${victimaId}` -> { robosRestantes, cooldownHasta }
const estadoGlobalVictima = new Map();

const CONFIG_ARMAS_KILL = {
    pistola: {
        tipoArma: 'pistola',
        minPct: 0.10,
        maxPct: 0.10,
        clavesBala: ['balas_pistola', 'bala_pistola', 'municion_pistola'],
        nombreBala: 'Balas de Pistola'
    },
    escopeta: {
        tipoArma: 'escopeta',
        minPct: 0.20,
        maxPct: 0.20,
        clavesBala: ['balas_escopeta', 'bala_escopeta', 'municion_escopeta'],
        nombreBala: 'Balas de Escopeta'
    },
    rifle: {
        tipoArma: 'rifle',
        minPct: 0.30,
        maxPct: 0.30,
        clavesBala: ['balas_rifle', 'bala_rifle', 'balas_asalto', 'municion_rifle'],
        nombreBala: 'Balas de Rifle de Asalto'
    }
};

// [tipoArma][nivelChaleco] -> { balasRequeridas, danoDurabilidad }
const MATRIZ_CHALECOS_KILL = {
    pistola: {
        ligero: { balasRequeridas: 2, danoDurabilidad: 1 },
        tactico: { balasRequeridas: 3, danoDurabilidad: 1 },
        blindado: { balasRequeridas: 4, danoDurabilidad: 1 }
    },
    escopeta: {
        ligero: { balasRequeridas: 1, danoDurabilidad: 1 },
        tactico: { balasRequeridas: 2, danoDurabilidad: 1 },
        blindado: { balasRequeridas: 3, danoDurabilidad: 1 }
    },
    rifle: {
        ligero: { balasRequeridas: 1, danoDurabilidad: 2 },
        tactico: { balasRequeridas: 1, danoDurabilidad: 1 },
        blindado: { balasRequeridas: 2, danoDurabilidad: 1 }
    }
};

const ENCABEZADOS_RAFAGA = [
    (a, b, cant, arma) => `🔥 @${a} dejó de ser buena onda y realizó una ráfaga de *${cant} disparos* con *${arma}* contra @${b}.`,
    (a, b, cant, arma) => `⚡ @${a} se cansó de las vueltas y descargó *${cant} tiros* de *${arma}* sobre @${b}.`,
    (a, b, cant, arma) => `💥 ¡Lluvia de plomo! @${a} soltó una ráfaga de *${cant} disparos* (${arma}) directo a la defensa de @${b}.`,
    (a, b, cant, arma) => `🎯 @${a} apuntó sin piedad y metió *${cant} disparos* con *${arma}* contra @${b} para ablandarle el chaleco.`,
    (a, b, cant, arma) => `🚨 ¡Se picó en el gremio! @${a} desató una ráfaga de *${cant} tiros* (${arma}) hacia @${b}.`
];

const EVENTOS_SIN_ARMA = [
    (a, b) => `👊 @${a} no tenía arma y le dio un fuerte golpe a @${b}, dejándolo aturdido.`,
    (a, b) => `🚗 @${a} empujó a @${b} frente a una autopista; el impacto fue brutal.`,
    (a, b) => `🪑 @${a} tomó una silla y golpeó con fuerza a @${b} sin mediar palabra.`,
    (a, b) => `🧱 @${a} lanzó un ladrillo directo hacia @${b}, acertando un golpe limpio.`,
    (a, b) => `🦶 @${a} conectó una patada certera contra @${b} y lo derribó al suelo.`
];

function formatearTiempoRestante(ms) {
    const totalSeg = Math.max(1, Math.ceil(ms / 1000));
    const horas = Math.floor(totalSeg / 3600);
    const minutos = Math.floor((totalSeg % 3600) / 60);
    const segundos = totalSeg % 60;

    if (horas > 0) {
        return `${horas}h ${minutos}m`;
    }
    if (minutos > 0) {
        return `${minutos}m ${segundos}s`;
    }
    return `${segundos}s`;
}

function parseEfecto(efectoJson) {
    if (!efectoJson) return {};
    if (typeof efectoJson === 'object') return efectoJson;
    try {
        return JSON.parse(efectoJson);
    } catch {
        return {};
    }
}

function resolverTipoArma(arma) {
    const efecto = parseEfecto(arma?.efecto_json);
    if (efecto.tipo_arma) return String(efecto.tipo_arma).toLowerCase();
    const txt = `${arma?.clave || ''} ${arma?.nombre || ''}`.toLowerCase();
    if (txt.includes('rifle')) return 'rifle';
    if (txt.includes('escopeta')) return 'escopeta';
    if (txt.includes('pistola')) return 'pistola';
    return null;
}

function resolverNivelChaleco(chaleco) {
    const efecto = parseEfecto(chaleco?.efecto_json);
    if (efecto.nivel_chaleco) return String(efecto.nivel_chaleco).toLowerCase();
    const txt = `${chaleco?.clave || ''} ${chaleco?.nombre || ''}`.toLowerCase();
    if (txt.includes('blindado')) return 'blindado';
    if (txt.includes('tactico') || txt.includes('táctico')) return 'tactico';
    return 'ligero';
}

function esUsuarioMay(tiradorId, tiradorIdRaw, contactoTirador, msgAuthor = '') {
    const candidatos = [
        tiradorId,
        tiradorIdRaw,
        contactoTirador?.id?._serialized,
        msgAuthor
    ].filter(Boolean);

    const coincideId = candidatos.some((id) => {
        const limpio = String(id).toLowerCase().trim();
        const parteInicial = limpio.split('@')[0].split(':')[0];
        return (
            limpio === ID_MAY.toLowerCase() ||
            parteInicial === PREFIJO_ID_MAY ||
            parteInicial === NUMERO_MAY
        );
    });

    if (coincideId) return true;

    const numeroContacto = String(contactoTirador?.number || '').replace(/\D/g, '');
    return numeroContacto === NUMERO_MAY || numeroContacto === PREFIJO_ID_MAY;
}

function extraerCantidadArgumento(args = []) {
    for (const raw of args) {
        const limpio = String(raw || '').trim();
        if (!limpio || limpio.startsWith('@')) continue;
        if (/^\d+$/.test(limpio)) {
            return Number(limpio);
        }
    }
    return 1;
}

async function resolverContactoMencion(client, idUnificado, fallbackContacto = null) {
    const candidatos = [];
    const bases = [
        fallbackContacto?.id?._serialized,
        idUnificado,
        String(idUnificado || '').split(':')[0]
    ].filter(Boolean);

    for (const base of bases) {
        const num = String(base).split('@')[0];
        candidatos.push(base);
        if (num) {
            candidatos.push(`${num}@c.us`, `${num}@lid`);
        }
    }

    if (client) {
        for (const cand of [...new Set(candidatos)]) {
            try {
                const c = await client.getContactById(cand);
                if (c?.id?._serialized) return c;
            } catch {
                // probar siguiente formato
            }
        }
    }

    return fallbackContacto || null;
}

function extraerIdSerializado(contacto, idCanon, idRaw) {
    const cand = contacto?.id?._serialized || idRaw || idCanon || '';
    return String(cand).split(':')[0].trim();
}

function extraerTagMencion(contacto, idUnificado, idRaw) {
    return (
        contacto?.id?.user ||
        String(contacto?.number || '').replace(/\D/g, '') ||
        String(idUnificado || '').split('@')[0].split(':')[0] ||
        String(idRaw || '').split('@')[0].split(':')[0]
    );
}

function construirOpcionesMencion(contactos = []) {
    const ids = [];
    const vistos = new Set();

    for (const c of contactos) {
        if (!c) continue;
        const id = typeof c === 'string'
            ? String(c).split(':')[0].trim()
            : String(c.id?._serialized || '').split(':')[0].trim();
        if (!id || vistos.has(id)) continue;
        vistos.add(id);
        ids.push(id);
    }

    return ids.length ? { mentions: ids } : {};
}

function obtenerEstadoVictima(victimaId) {
    const entry = estadoGlobalVictima.get(victimaId);
    if (!entry) {
        return { robosRestantes: 0, cooldownRestanteMs: 0 };
    }

    const ahora = Date.now();
    if (entry.cooldownHasta && entry.cooldownHasta > ahora) {
        return {
            robosRestantes: 0,
            cooldownRestanteMs: entry.cooldownHasta - ahora
        };
    }

    if (entry.cooldownHasta && entry.cooldownHasta <= ahora) {
        estadoGlobalVictima.delete(victimaId);
        return { robosRestantes: 0, cooldownRestanteMs: 0 };
    }

    if (entry.robosRestantes > 0) {
        return {
            robosRestantes: entry.robosRestantes,
            cooldownRestanteMs: 0
        };
    }

    estadoGlobalVictima.delete(victimaId);
    return { robosRestantes: 0, cooldownRestanteMs: 0 };
}

function habilitarCupoVictima(victimaId, cantidad = MAX_ROBOS_GLOBAL_VICTIMA) {
    const actual = estadoGlobalVictima.get(victimaId);
    if (actual?.cooldownHasta && actual.cooldownHasta > Date.now()) {
        return;
    }
    if (!actual || actual.robosRestantes <= 0) {
        estadoGlobalVictima.set(victimaId, {
            robosRestantes: cantidad,
            cooldownHasta: 0
        });
    }
}

function consumirRoboVictima(victimaId) {
    const entry = estadoGlobalVictima.get(victimaId);
    if (!entry || entry.robosRestantes <= 0) {
        return { robosRestantes: 0, activoCooldown: false };
    }

    entry.robosRestantes -= 1;
    if (entry.robosRestantes <= 0) {
        entry.robosRestantes = 0;
        entry.cooldownHasta = Date.now() + COOLDOWN_VICTIMA_POST_ROBOS_MS;
        estadoGlobalVictima.set(victimaId, entry);
        return { robosRestantes: 0, activoCooldown: true };
    }

    estadoGlobalVictima.set(victimaId, entry);
    return { robosRestantes: entry.robosRestantes, activoCooldown: false };
}

async function consumirCantidadBala(balaRow, cantidad) {
    const cant = Number(cantidad || 1);
    if (cant <= 0 || !balaRow) {
        return { restante: Number(balaRow?.cantidad || 0), agotada: false };
    }
    const actual = Number(balaRow.cantidad || 0);
    if (actual > cant) {
        const restante = actual - cant;
        await pool.execute(
            'UPDATE inventario SET cantidad = ? WHERE id = ?',
            [restante, balaRow.inv_id]
        );
        balaRow.cantidad = restante;
        return { restante, agotada: false };
    }

    await pool.execute('DELETE FROM inventario WHERE id = ?', [balaRow.inv_id]);
    balaRow.cantidad = 0;
    balaRow._eliminada = true;
    return { restante: 0, agotada: true };
}

async function aplicarDanoChaleco(chalecoRow, dano) {
    const durActual = Number(chalecoRow.durabilidad_restante || chalecoRow.usos_maximos || 10);
    const nuevaDur = Math.max(0, durActual - Number(dano || 1));

    if (nuevaDur > 0) {
        await pool.execute(
            'UPDATE inventario SET durabilidad_restante = ? WHERE id = ?',
            [nuevaDur, chalecoRow.inv_id]
        );
        chalecoRow.durabilidad_restante = nuevaDur;
        return { restante: nuevaDur, roto: false };
    }

    if (Number(chalecoRow.cantidad || 1) > 1) {
        const durSiguiente = Number(chalecoRow.usos_maximos || 10);
        await pool.execute(
            'UPDATE inventario SET cantidad = cantidad - 1, durabilidad_restante = ? WHERE id = ?',
            [durSiguiente, chalecoRow.inv_id]
        );
        chalecoRow.cantidad = Number(chalecoRow.cantidad) - 1;
        chalecoRow.durabilidad_restante = durSiguiente;
        return { restante: 0, roto: true };
    }

    await pool.execute('DELETE FROM inventario WHERE id = ?', [chalecoRow.inv_id]);
    chalecoRow.durabilidad_restante = 0;
    chalecoRow.cantidad = 0;
    chalecoRow._eliminado = true;
    return { restante: 0, roto: true };
}

async function robarPorcentajeEntero(atacanteId, victimaId, minPct = 0.10, maxPct = 0.20) {
    const [filas] = await pool.execute(
        'SELECT monedas FROM usuarios WHERE whatsapp_id = ? LIMIT 1',
        [victimaId]
    );
    const saldoVictima = filas[0]?.monedas || 0;
    if (saldoVictima <= 0) {
        return 0;
    }

    const pct = minPct === maxPct ? minPct : (minPct + Math.random() * (maxPct - minPct));
    const robadas = Math.min(saldoVictima, Math.max(1, Math.floor(saldoVictima * pct)));

    await pool.execute(
        'UPDATE usuarios SET monedas = monedas - ? WHERE whatsapp_id = ?',
        [robadas, victimaId]
    );
    await pool.execute(
        'UPDATE usuarios SET monedas = monedas + ? WHERE whatsapp_id = ?',
        [robadas, atacanteId]
    );

    return robadas;
}

module.exports = {
    name: '!kill',
    execute: async (msg, client, args = []) => {
        try {
            const chat = await client.getChatById(msg.from);
            const mentions = await msg.getMentions();

            if (mentions.length === 0) {
                return msg.reply('❌ Debes etiquetar a tu objetivo. Ejemplo: *!kill @usuario*');
            }

            const cantidadSolicitada = extraerCantidadArgumento(args);
            if (!Number.isInteger(cantidadSolicitada) || cantidadSolicitada < 1 || cantidadSolicitada > MAX_RAFAGA_CHALECO) {
                return msg.reply(`⚠️ Indicá una cantidad válida entre *1* y *${MAX_RAFAGA_CHALECO}*.`);
            }

            const contactoTiradorRaw = await msg.getContact();
            const contactoVictimaRaw = mentions[0];

            const tiradorIdRaw = contactoTiradorRaw?.id?._serialized || msg.author || msg.from;
            const victimaIdRaw = contactoVictimaRaw.id._serialized;

            const tiradorId = await resolverWhatsappIdUnificado(tiradorIdRaw, client, contactoTiradorRaw);
            const victimaId = await resolverWhatsappIdUnificado(victimaIdRaw, client, contactoVictimaRaw);

            if (!tiradorId || !victimaId) {
                return msg.reply('⚠️ No se pudo resolver la identidad del tirador o del objetivo.');
            }

            const contactoTirador = await resolverContactoMencion(client, tiradorId, contactoTiradorRaw);
            const contactoVictima = await resolverContactoMencion(client, victimaId, contactoVictimaRaw);

            const tiradorNumber = extraerTagMencion(contactoTirador, tiradorId, tiradorIdRaw);
            const victimaNumber = extraerTagMencion(contactoVictima, victimaId, victimaIdRaw);

            if (tiradorNumber === victimaNumber || tiradorId === victimaId) {
                return msg.reply('Para jugar con tu propia suerte usa *!ruleta*. Elige a otro objetivo.');
            }

            const nombreTirador = contactoTirador?.pushname || contactoTirador?.name || tiradorNumber;
            const nombreVictima = contactoVictima?.pushname || contactoVictima?.name || victimaNumber;

            const uTirador = await obtenerOCrearUsuario(tiradorId, nombreTirador, client, contactoTirador);
            const uVictima = await obtenerOCrearUsuario(victimaId, nombreVictima, client, contactoVictima);
            if (!uTirador || !uVictima) {
                return msg.reply('⚠️ No se pudieron registrar ambos jugadores en la base.');
            }

            const idTiradorCanon = uTirador.whatsapp_id;
            const idVictimaCanon = uVictima.whatsapp_id;

            const idTiradorMention = extraerIdSerializado(contactoTiradorRaw, idTiradorCanon, tiradorIdRaw);
            const idVictimaMention = extraerIdSerializado(contactoVictimaRaw, idVictimaCanon, victimaIdRaw);
            const tagTirador = idTiradorMention ? `@${idTiradorMention.split('@')[0]}` : `@${tiradorNumber}`;
            const tagVictima = idVictimaMention ? `@${idVictimaMention.split('@')[0]}` : `@${victimaNumber}`;

            const invTirador = await obtenerInventarioUsuario(idTiradorCanon);
            const invVictima = await obtenerInventarioUsuario(idVictimaCanon);

            let chaleco = invVictima.find(
                (item) => item.categoria === 'chaleco' && Number(item.durabilidad_restante || item.cantidad || 0) > 0
            ) || null;

            if (cantidadSolicitada > 1 && !chaleco) {
                return msg.reply(
                    `🛡️ La ráfaga de *${cantidadSolicitada}* tiros solo está disponible cuando ${tagVictima} tiene un chaleco equipado.`
                );
            }

            const armaReal = invTirador.find((item) => item.categoria === 'arma' && Number(item.cantidad || 0) > 0);
            const esMay = esUsuarioMay(idTiradorCanon, tiradorIdRaw, contactoTirador, msg.author);
            const arma = armaReal || (esMay ? { nombre: 'Ataque especial de May', sinConsumo: true } : null);

            const opcionesMencion = construirOpcionesMencion([idTiradorMention, idVictimaMention]);

            if (!arma) {
                const evento = EVENTOS_SIN_ARMA[Math.floor(Math.random() * EVENTOS_SIN_ARMA.length)];
                const textoSinArma =
                    `${evento(tagTirador.slice(1), tagVictima.slice(1))}\n\n` +
                    `⚠️ _Sin arma equipada: solo hubo ataque físico sin robo de monedas._`;

                await chat.sendMessage(textoSinArma, opcionesMencion);
                return;
            }

            const tipoArma = !arma.sinConsumo ? resolverTipoArma(arma) : null;
            let cfgArma = null;
            let balaRow = null;

            if (!arma.sinConsumo) {
                cfgArma = tipoArma ? CONFIG_ARMAS_KILL[tipoArma] : null;

                if (cfgArma) {
                    balaRow = invTirador.find((it) =>
                        (it.categoria === 'bala' || it.categoria === 'municion' || cfgArma.clavesBala.includes(String(it.clave || '').toLowerCase())) &&
                        Number(it.cantidad || 0) > 0
                    ) || null;

                    const balasDisponibles = Number(balaRow?.cantidad || 0);
                    let balasRequeridasTotales = 0;

                    if (chaleco) {
                        const tierChaleco = resolverNivelChaleco(chaleco);
                        const regla = MATRIZ_CHALECOS_KILL[tipoArma]?.[tierChaleco] || { balasRequeridas: 1, danoDurabilidad: 1 };
                        const durActual = Number(chaleco.durabilidad_restante || chaleco.usos_maximos || 10);
                        const golpesParaRomper = Math.ceil(durActual / regla.danoDurabilidad);
                        const tirosMaximos = Math.min(cantidadSolicitada, golpesParaRomper);

                        balasRequeridasTotales = tirosMaximos * regla.balasRequeridas;

                        if (!balaRow || balasDisponibles < balasRequeridasTotales) {
                            return msg.reply(
                                `🔫 Tenés *${balasDisponibles} ${cfgArma.nombreBala}*, pero necesitás *${balasRequeridasTotales}* para disparar contra el *${chaleco.nombre}* de ${tagVictima} (hasta *${tirosMaximos}* tiros).`
                            );
                        }
                    } else if (!balaRow || balasDisponibles < 1) {
                        return msg.reply(
                            `🔫 Tenés *${arma.nombre}*, pero no tenés *${cfgArma.nombreBala}*. Comprá balas en la tienda.`
                        );
                    }
                }
            }

            // Ráfaga múltiple contra chaleco (se detiene al romper el chaleco)
            if (cantidadSolicitada > 1 && chaleco) {
                const tierChaleco = resolverNivelChaleco(chaleco);
                const regla = MATRIZ_CHALECOS_KILL[tipoArma]?.[tierChaleco] || { balasRequeridas: 1, danoDurabilidad: 1 };
                const nombreChalecoInicial = chaleco.nombre;

                let tirosRealizados = 0;
                let aciertos = 0;
                let fallos = 0;
                let balasGastadas = 0;
                let danoTotalChaleco = 0;
                let chalecoRotoEnRafaga = false;

                for (let i = 0; i < cantidadSolicitada; i++) {
                    const chalecoActivo = chaleco && !chaleco._eliminado && Number(chaleco.durabilidad_restante || 0) > 0;
                    if (!chalecoActivo) break;

                    const costoDisparo = (!arma.sinConsumo && cfgArma) ? regla.balasRequeridas : 0;

                    if (!arma.sinConsumo && balaRow && costoDisparo > 0) {
                        if (Number(balaRow.cantidad || 0) < costoDisparo) break;
                        await consumirCantidadBala(balaRow, costoDisparo);
                        balasGastadas += costoDisparo;
                    }

                    tirosRealizados++;

                    const falloOEvade = Math.random() < 0.10;
                    if (falloOEvade) {
                        fallos++;
                        continue;
                    }

                    aciertos++;

                    if (!arma.sinConsumo) {
                        const durAntes = Number(chaleco.durabilidad_restante || 0);
                        const estadoCh = await aplicarDanoChaleco(chaleco, regla.danoDurabilidad);
                        danoTotalChaleco += Math.min(durAntes, regla.danoDurabilidad);
                        if (estadoCh.roto) {
                            chalecoRotoEnRafaga = true;
                            habilitarCupoVictima(idVictimaCanon, MAX_ROBOS_GLOBAL_VICTIMA);
                            break;
                        }
                    }
                }

                const durFinal = chaleco && !chaleco._eliminado ? Number(chaleco.durabilidad_restante || 0) : 0;
                const encabezado = ENCABEZADOS_RAFAGA[Math.floor(Math.random() * ENCABEZADOS_RAFAGA.length)](
                    tagTirador.slice(1),
                    tagVictima.slice(1),
                    tirosRealizados,
                    arma.nombre
                );

                let resumen =
                    `${encabezado}\n\n` +
                    `• *Impactos:* ${aciertos} acertados · ${fallos} fallidos/esquivados\n` +
                    `• *Balas gastadas:* ${balasGastadas}${cfgArma ? ` (${cfgArma.nombreBala})` : ''}\n` +
                    `• *Chaleco (${nombreChalecoInicial}):* -${danoTotalChaleco} durabilidad` +
                    (chalecoRotoEnRafaga
                        ? ` *(¡CHALECO ROTO! Ráfaga detenida para no gastar balas de más)*`
                        : ` *(restante: ${durFinal})*`);

                if (chalecoRotoEnRafaga) {
                    resumen += `\n🔓 Chaleco destruido: hay hasta *${MAX_ROBOS_GLOBAL_VICTIMA} robos* disponibles con *!kill* sobre ${tagVictima}.`;
                }

                await chat.sendMessage(resumen, opcionesMencion);
                return;
            }

            // Disparo simple (1 tiro)
            let balasNecesarias = 0;
            let danoChaleco = 1;

            if (!arma.sinConsumo && cfgArma) {
                if (chaleco) {
                    const tierChaleco = resolverNivelChaleco(chaleco);
                    const regla = MATRIZ_CHALECOS_KILL[tipoArma]?.[tierChaleco] || { balasRequeridas: 1, danoDurabilidad: 1 };
                    balasNecesarias = regla.balasRequeridas;
                    danoChaleco = regla.danoDurabilidad;
                } else {
                    balasNecesarias = 1;
                }
            }

            const falloOEvade = Math.random() < 0.10;
            let textoArmaFinal = arma.sinConsumo
                ? `*(${arma.nombre} · sin gastar arma)*`
                : `*(${arma.nombre} · sin desgaste de arma)*`;

            if (!arma.sinConsumo && balaRow && balasNecesarias > 0) {
                const estadoBala = await consumirCantidadBala(balaRow, balasNecesarias);
                textoArmaFinal += ` · *-${balasNecesarias} ${cfgArma.nombreBala}* (restan: ${estadoBala.restante})`;
            }

            let respuesta = '';

            if (falloOEvade) {
                const fallosYEvasiones = [
                    `💨 *Click...* 💨\n\n${tagTirador} jaló el gatillo hacia ${tagVictima}, pero el arma se trabó. ${tagVictima} salió ileso. 🔫`,
                    `💨 *¡DESVIADO!* 💨\n\nEl disparo de ${tagTirador} pasó lejos de ${tagVictima} sin causarle daño. 😅`,
                    `🕶️ *¡ESQUIVE ESTILO MATRIX!* 🕶️\n\n${tagTirador} disparó contra ${tagVictima}, pero ${tagVictima} se inclinó a tiempo y esquivó el disparo limpiamente.`,
                    `⚡ *¡REFLEJOS RÁPIDOS!* ⚡\n\nLa bala pasó rozando a ${tagVictima}, que reaccionó al instante y esquivó el ataque sin recibir daño.`,
                    `🌀 *¡EVASIÓN PERFECTA!* 🌀\n\n${tagVictima} calculó el movimiento y esquivó el tiro de ${tagTirador} con total limpieza.`
                ];
                respuesta = `${fallosYEvasiones[Math.floor(Math.random() * fallosYEvasiones.length)]}\n${textoArmaFinal}`;
            } else {
                const exitos = [
                    `💥 *¡IMPACTO!* 💥\n\n${tagTirador} apuntó directo a ${tagVictima} y disparó sin dudar. El ataque fue contundente. 🩸`,
                    `🎯 *¡BLANCO SEGURO!* 🎯\n\n${tagTirador} disparó con precisión y acertó de lleno en ${tagVictima}. 💀`,
                    `🔫 *¡A QUEMARROPA!* 🔫\n\n${tagTirador} acorraló a ${tagVictima} y descargó su arma en el acto. 💥`,
                    `🏹 *¡TIRO LIMPIO!* 🏹\n\nDesde la distancia, ${tagTirador} calculó el disparo e impactó sobre ${tagVictima}. 🍷`,
                    `🗡️ *¡ATAQUE SORPRESA!* 🗡️\n\n${tagTirador} tomó desprevenido a ${tagVictima} y ejecutó el ataque. 🏥`
                ];
                respuesta = `${exitos[Math.floor(Math.random() * exitos.length)]}\n${textoArmaFinal}`;

                if (chaleco && !arma.sinConsumo) {
                    const estadoChaleco = await aplicarDanoChaleco(chaleco, danoChaleco);
                    if (estadoChaleco.roto) {
                        habilitarCupoVictima(idVictimaCanon, MAX_ROBOS_GLOBAL_VICTIMA);
                        respuesta += `\n🛡️ ¡El *${chaleco.nombre}* de ${tagVictima} se rompió (-${danoChaleco} dur)! Hay hasta *${MAX_ROBOS_GLOBAL_VICTIMA} robos* con *!kill* sobre ${tagVictima}.`;
                    } else {
                        respuesta += `\n🛡️ El *${chaleco.nombre}* de ${tagVictima} rechazó el robo (-${danoChaleco} dur · durabilidad restante: ${estadoChaleco.restante}).`;
                    }
                } else if (!chaleco && !arma.sinConsumo) {
                    const estadoCupo = obtenerEstadoVictima(idVictimaCanon);

                    if (estadoCupo.cooldownRestanteMs > 0) {
                        respuesta += `\n⏳ Límite de *${MAX_ROBOS_GLOBAL_VICTIMA} robos* alcanzado sobre ${tagVictima}. Cooldown restante: *${formatearTiempoRestante(estadoCupo.cooldownRestanteMs)}*.`;
                    } else {
                        if (estadoCupo.robosRestantes <= 0) {
                            habilitarCupoVictima(idVictimaCanon, MAX_ROBOS_GLOBAL_VICTIMA);
                        }

                        const consumo = consumirRoboVictima(idVictimaCanon);
                        const minPct = cfgArma ? cfgArma.minPct : 0.10;
                        const maxPct = cfgArma ? cfgArma.maxPct : 0.20;
                        const robadas = await robarPorcentajeEntero(idTiradorCanon, idVictimaCanon, minPct, maxPct);
                        const pctEtiqueta = cfgArma ? `${Math.round(minPct * 100)}%` : '10%–20%';

                        if (robadas > 0) {
                            respuesta += `\n💰 Le robó *${robadas} monedas* (${pctEtiqueta}) · *Robos restantes sobre ${tagVictima}:* ${consumo.robosRestantes}/${MAX_ROBOS_GLOBAL_VICTIMA}.`;
                        } else {
                            respuesta += `\n🪙 ${tagVictima} no tenía monedas para robar *(robos restantes sobre ${tagVictima}: ${consumo.robosRestantes}/${MAX_ROBOS_GLOBAL_VICTIMA})*.`;
                        }

                        if (consumo.activoCooldown) {
                            respuesta += `\n⏳ Límite de *${MAX_ROBOS_GLOBAL_VICTIMA} robos* sobre ${tagVictima} completado: cooldown de *2h* activado.`;
                        }
                    }
                }
            }

            await chat.sendMessage(respuesta, opcionesMencion);
        } catch (error) {
            console.error('Falla en !kill:', error);
            msg.reply('❌ Ocurrió un error interno al ejecutar *!kill*.');
        }
    }
};