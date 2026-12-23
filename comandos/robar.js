const {
    validarYRegistrarIntentoRobo,
    verificarYConsumirAlarmaRobo,
    resolverRoboSilencioso,
    resolverWhatsappIdUnificado
} = require('../servicios/rpgService');

// Clave: `${chatId}:${identificador}` -> { timer, ladronId, victimaId, contactoLadron, chatId, claves }
const robosActivos = new Map();

function normalizarId(id) {
    return String(id || '').split(':')[0].trim();
}

function extraerNumero(id, contacto = null) {
    return (
        contacto?.id?.user ||
        normalizarId(id).split('@')[0] ||
        String(contacto?.number || '').replace(/\D/g, '')
    );
}

function obtenerNombre(contacto, id) {
    return (
        contacto?.pushname ||
        contacto?.name ||
        contacto?.number ||
        normalizarId(id).split('@')[0]
    );
}

function formatearMencion(contacto, id, esGrupo) {
    if (!esGrupo) {
        return obtenerNombre(contacto, id);
    }
    const identificador = contacto?.id?.user || normalizarId(id).split('@')[0];
    return `@${identificador}`;
}

async function resolverContactoSeguro(client, id, fallbackContacto = null) {
    if (fallbackContacto && fallbackContacto.id?._serialized === id) {
        return fallbackContacto;
    }
    const limpio = normalizarId(id);
    const num = limpio.split('@')[0];
    const candidatos = [id, limpio, num ? `${num}@c.us` : null, num ? `${num}@lid` : null].filter(Boolean);

    if (client) {
        for (const cand of candidatos) {
            try {
                const c = await client.getContactById(cand);
                if (c) return c;
            } catch {
                // probar siguiente formato
            }
        }
    }
    return fallbackContacto || null;
}

function construirClavesVictima(chatId, victimaId, contactoVictima = null) {
    const candidatos = new Set();
    const idLimpio = normalizarId(victimaId);
    const numero = extraerNumero(victimaId, contactoVictima);
    const idUser = contactoVictima?.id?.user ? normalizarId(contactoVictima.id.user) : '';

    for (const base of [victimaId, idLimpio, numero, idUser].filter(Boolean)) {
        const soloNum = base.split('@')[0];
        candidatos.add(`${chatId}:${base}`);
        if (soloNum) {
            candidatos.add(`${chatId}:${soloNum}`);
            candidatos.add(`${chatId}:${soloNum}@c.us`);
            candidatos.add(`${chatId}:${soloNum}@lid`);
        }
    }

    return [...candidatos];
}

function registrarRoboActivo(chatId, victimaId, contactoVictima, datosRobo) {
    const claves = construirClavesVictima(chatId, victimaId, contactoVictima);
    const entrada = { ...datosRobo, claves };
    for (const clave of claves) {
        robosActivos.set(clave, entrada);
    }
    return claves;
}

function limpiarRoboActivo(claves) {
    if (!Array.isArray(claves)) return;
    for (const clave of claves) {
        robosActivos.delete(clave);
    }
}

function buscarRoboEnChat(chatId, autorId, contacto = null) {
    const candidatos = construirClavesVictima(chatId, autorId, contacto);
    for (const clave of candidatos) {
        if (robosActivos.has(clave)) {
            return robosActivos.get(clave);
        }
    }
    return null;
}

async function frustrarRobo(msg, client, robo, autorId, contactoVictima) {
    clearTimeout(robo.timer);
    limpiarRoboActivo(robo.claves);

    const chat = await msg.getChat();
    const esGrupo = Boolean(chat.isGroup);
    const contactoRealVictima = contactoVictima || await msg.getContact().catch(() => null);
    const contactoLadron = robo.contactoLadron || await resolverContactoSeguro(client, robo.ladronId, null);

    const tagVictima = formatearMencion(contactoRealVictima, autorId, esGrupo);
    const tagLadron = formatearMencion(contactoLadron, robo.ladronId, esGrupo);

    const mentions = esGrupo
        ? [contactoRealVictima, contactoLadron].filter(Boolean)
        : [];

    await chat.sendMessage(
        `🚨 ¡${tagVictima} escribió en el grupo y descubrió a ${tagLadron} intentando robarle! *Robo frustrado.*`,
        mentions.length ? { mentions } : {}
    );
}

function verificarActividadRobo(msg, client) {
    if (msg.fromMe || !msg.from) {
        return false;
    }

    const autorId = msg.author || msg.from;
    if (!autorId) {
        return false;
    }

    const roboDirecto = buscarRoboEnChat(msg.from, autorId);
    if (roboDirecto) {
        frustrarRobo(msg, client, roboDirecto, autorId, null).catch((err) => {
            console.error('❌ Error al notificar robo frustrado:', err);
        });
        return true;
    }

    // Resuelve contacto por si WhatsApp alterna entre @lid y @c.us en el mensaje entrante
    msg.getContact()
        .then((contacto) => {
            const roboPorContacto = buscarRoboEnChat(msg.from, autorId, contacto);
            if (!roboPorContacto) return;
            return frustrarRobo(msg, client, roboPorContacto, autorId, contacto);
        })
        .catch((err) => {
            console.error('❌ Error al verificar contacto en robo activo:', err);
        });

    return false;
}

module.exports = {
    name: '!robar',
    description: 'Intenta robar entre 10% y 30% de las monedas si la víctima no escribe en 30 segundos',
    verificarActividadRobo,
    async execute(msg, client) {
        try {
            const mentions = await msg.getMentions();
            if (!mentions || mentions.length === 0) {
                return msg.reply('⚠️ Debes etiquetar a quién le quieres robar. Ejemplo: *!robar @usuario*');
            }

            const contactoVictima = mentions[0];
            const contactoLadron = await msg.getContact();

            const rawLadronId = contactoLadron?.id?._serialized || msg.author || msg.from;
            const rawVictimaId = contactoVictima.id._serialized;

            const ladronId = await resolverWhatsappIdUnificado(rawLadronId, client, contactoLadron);
            const victimaId = await resolverWhatsappIdUnificado(rawVictimaId, client, contactoVictima);

            if (!ladronId || !victimaId) {
                return msg.reply('⚠️ No se pudo resolver la identidad del ladrón o de la víctima.');
            }

            const ladronNum = extraerNumero(ladronId, contactoLadron);
            const victimaNum = extraerNumero(victimaId, contactoVictima);

            if (ladronNum === victimaNum || normalizarId(ladronId) === normalizarId(victimaId)) {
                return msg.reply('😅 No puedes robarte a ti mismo.');
            }

            const clavesPrevias = construirClavesVictima(msg.from, victimaId, contactoVictima);
            if (clavesPrevias.some((c) => robosActivos.has(c))) {
                return msg.reply('⚠️ Ya hay un intento de robo activo contra esa persona.');
            }

            const ladronNombre = obtenerNombre(contactoLadron, ladronId);
            const victimaNombre = obtenerNombre(contactoVictima, victimaId);

            const validacion = await validarYRegistrarIntentoRobo(
                ladronId,
                ladronNombre,
                victimaId,
                victimaNombre,
                client,
                contactoLadron,
                contactoVictima
            );

            const chat = await client.getChatById(msg.from);
            const esGrupo = Boolean(chat.isGroup);
            const opcionesMencion = esGrupo
                ? { mentions: [contactoLadron, contactoVictima].filter(Boolean) }
                : {};

            const tagLadron = formatearMencion(contactoLadron, ladronId, esGrupo);
            const tagVictima = formatearMencion(contactoVictima, victimaId, esGrupo);

            if (!validacion.ok) {
                return msg.reply(validacion.motivo);
            }

            const idLadronFinal = validacion.ladronId || ladronId;
            const idVictimaFinal = validacion.victimaId || victimaId;

            await chat.sendMessage(
                `🕵️ ${tagLadron} ha iniciado un robo contra ${tagVictima}.\n` +
                `⏳ Si ${tagVictima} no escribe nada en el grupo durante *30 segundos*, perderá entre *10% y 30%* de sus monedas.`,
                opcionesMencion
            );

            let clavesRegistradas = [];
            const timer = setTimeout(async () => {
                limpiarRoboActivo(clavesRegistradas);
                try {
                    const alarma = await verificarYConsumirAlarmaRobo(idLadronFinal, idVictimaFinal, client);
                    if (alarma.protegido) {
                        const detalleCargas = alarma.cargasRestantes > 0
                            ? `cargas restantes: ${alarma.cargasRestantes}`
                            : 'la alarma se agotó';
                        await chat.sendMessage(
                            `🚨 ¡Alarma activada! ${tagVictima} no habló en 30s y su *${alarma.protectorNombre}* bloqueó el robo de ${tagLadron} (${detalleCargas}).`,
                            opcionesMencion
                        );
                        return;
                    }

                    const res = await resolverRoboSilencioso(idLadronFinal, idVictimaFinal, client);
                    if (res.monedasRobadas > 0) {
                        await chat.sendMessage(
                            `💰 ¡Robo completado! ${tagVictima} no habló en 30 segundos y ${tagLadron} le robó *${res.monedasRobadas} monedas*.`,
                            opcionesMencion
                        );
                    } else {
                        await chat.sendMessage(
                            `🪙 ${tagLadron} completó el intento en silencio, pero ${tagVictima} no tenía monedas disponibles.`,
                            opcionesMencion
                        );
                    }
                } catch (err) {
                    console.error('❌ Error al resolver robo tras 30s:', err);
                }
            }, 30 * 1000);

            clavesRegistradas = registrarRoboActivo(msg.from, idVictimaFinal, contactoVictima, {
                timer,
                ladronId: idLadronFinal,
                victimaId: idVictimaFinal,
                contactoLadron,
                chatId: msg.from
            });
        } catch (error) {
            console.error('❌ Error en !robar:', error);
            msg.reply('❌ Hubo un error interno al ejecutar *!robar*.');
        }
    }
};