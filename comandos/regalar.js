const {
    resolverWhatsappIdUnificado,
    transferirRegalo
} = require('../servicios/rpgService');

module.exports = {
    name: '!regalar',
    execute: async (msg, client) => {
        try {
            const chat = await client.getChatById(msg.from);
            const mentions = await msg.getMentions();

            if (mentions.length === 0) {
                return msg.reply(
                    '🎁 Debés etiquetar a alguien y escribir el ítem que querés regalar.\n' +
                    'Ejemplo: *!regalar @usuario pistola* o *!regalar @usuario chaleco*'
                );
            }

            const contactoOrigen = await msg.getContact();
            const contactoDestino = mentions[0];

            const origenIdRaw = contactoOrigen?.id?._serialized || msg.author || msg.from;
            const destinoIdRaw = contactoDestino?.id?._serialized;

            const origenId = await resolverWhatsappIdUnificado(origenIdRaw, client, contactoOrigen);
            const destinoId = await resolverWhatsappIdUnificado(destinoIdRaw, client, contactoDestino);

            const origenNumber =
                contactoOrigen?.id?.user ||
                origenId.split('@')[0].split(':')[0] ||
                origenIdRaw.split('@')[0].split(':')[0];

            const destinoNumber =
                contactoDestino?.id?.user ||
                destinoId.split('@')[0].split(':')[0] ||
                destinoIdRaw.split('@')[0].split(':')[0];

            if (origenId === destinoId || origenNumber === destinoNumber) {
                return msg.reply('⚠️ No podés regalarte un ítem a vos mismo.');
            }

            const textoSinComando = String(msg.body || '')
                .replace(/^!regalar\b/i, '')
                .replace(/@\d+/g, '')
                .trim();

            if (!textoSinComando) {
                return msg.reply(
                    '🎁 Indicá qué ítem querés regalar (armas, chalecos, bonificadores o regalos).\n' +
                    'Ejemplo: *!regalar @usuario escopeta*'
                );
            }

            const nombreOrigen = contactoOrigen?.pushname || contactoOrigen?.name || origenNumber;
            const nombreDestino = contactoDestino?.pushname || contactoDestino?.name || destinoNumber;

            const resultado = await transferirRegalo(
                origenId,
                nombreOrigen,
                destinoId,
                nombreDestino,
                textoSinComando,
                client
            );

            if (!resultado.ok) {
                return msg.reply(resultado.motivo);
            }

            const textoExito =
                `🎁 *¡Regalo enviado!* 🎁\n\n` +
                `@${origenNumber} le regaló *${resultado.itemNombre}* a @${destinoNumber}.`;

            await chat.sendMessage(textoExito, {
                mentions: [contactoOrigen, contactoDestino].filter(Boolean)
            });
        } catch (error) {
            console.error('Falla en !regalar:', error);
            await msg.reply('❌ Ocurrió un error interno al enviar el regalo.');
        }
    }
};