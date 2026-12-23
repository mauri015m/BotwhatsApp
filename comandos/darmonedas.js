const {
    ajustarMonedasUsuario,
    resolverWhatsappIdUnificado
} = require('../servicios/rpgService');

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

async function esAutorizado(msg, client, contactoEjecutor, idUnificadoEjecutor) {
    const idsPermitidos = String(process.env.ADMIN_RPG_IDS || '')
        .split(',')
        .map((s) => normalizarId(s))
        .filter(Boolean);

    const numsPermitidos = new Set();
    for (const entry of idsPermitidos) {
        numsPermitidos.add(entry.split('@')[0]);
    }

    const candidatosEjecutor = [
        msg.author,
        msg.from,
        normalizarId(msg.author),
        normalizarId(msg.from),
        idUnificadoEjecutor,
        normalizarId(idUnificadoEjecutor),
        extraerNumero(idUnificadoEjecutor, contactoEjecutor)
    ].filter(Boolean);

    for (const cand of candidatosEjecutor) {
        if (idsPermitidos.includes(cand) || numsPermitidos.has(cand.split('@')[0])) {
            return true;
        }
    }

    // Si no configuraste ADMIN_RPG_IDS en .env, solo permite al propio número del bot (msg.fromMe)
    if (idsPermitidos.length === 0 && msg.fromMe) {
        return true;
    }

    return false;
}

module.exports = {
    name: '!darmonedas',
    description: 'Agrega o quita monedas a un usuario (solo administradores autorizados)',
    async execute(msg, client, args) {
        try {
            const contactoEjecutor = await msg.getContact();
            const rawEjecutorId = msg.author || msg.from;
            const idUnificadoEjecutor = await resolverWhatsappIdUnificado(
                rawEjecutorId,
                client,
                contactoEjecutor
            );

            const autorizado = await esAutorizado(msg, client, contactoEjecutor, idUnificadoEjecutor);
            if (!autorizado) {
                await msg.reply('🔒 Este comando es exclusivo para administración.');
                return;
            }

            const mentions = await msg.getMentions();
            if (!mentions || mentions.length === 0) {
                await msg.reply('⚠️ Etiquetá a un usuario y pasá el monto. Ejemplo: `!darmonedas @usuario 100`');
                return;
            }

            const montoArg = args.find((a) => /^-?\d+$/.test(a));
            const cantidad = Number(montoArg);
            if (!Number.isInteger(cantidad) || cantidad === 0) {
                await msg.reply('⚠️ Indicá una cantidad entera distinta de 0. Ejemplo: `!darmonedas @usuario 100`');
                return;
            }

            const contactoDestino = mentions[0];
            const rawDestinoId = contactoDestino.id._serialized;
            const idDestino = await resolverWhatsappIdUnificado(rawDestinoId, client, contactoDestino);
            const nombreDestino = obtenerNombre(contactoDestino, idDestino);

            const res = await ajustarMonedasUsuario(
                idDestino,
                cantidad,
                nombreDestino,
                client,
                contactoDestino
            );

            if (!res.ok) {
                await msg.reply(res.motivo);
                return;
            }

            const chat = await msg.getChat();
            const esGrupo = Boolean(chat.isGroup);
            const identificadorDestino = contactoDestino?.id?.user || extraerNumero(idDestino, contactoDestino);
            const etiquetaDestino = esGrupo ? `@${identificadorDestino}` : nombreDestino;
            const opcionesEnvio = esGrupo && contactoDestino ? { mentions: [contactoDestino] } : {};

            const accionTexto = res.diferenciaReal >= 0
                ? `recibió *+${res.diferenciaReal} monedas*`
                : `perdió *${res.diferenciaReal} monedas*`;

            await chat.sendMessage(
                `🪙 ${etiquetaDestino} ${accionTexto}.\n` +
                `💰 *Saldo actual:* ${res.monedasActuales} monedas.`,
                opcionesEnvio
            );
        } catch (error) {
            console.error('❌ Error en !darmonedas:', error);
            await msg.reply('❌ Hubo un error al asignar las monedas.');
        }
    }
};