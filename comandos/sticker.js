module.exports = {
    name: '!sticker',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);
            let mensajeMedia = msg;

            if (msg.hasQuotedMsg) {
                mensajeMedia = await msg.getQuotedMessage();
            }

            if (!mensajeMedia.hasMedia) {
                return msg.reply("❌ Tenés que adjuntar una imagen/video o responder a uno con este comando.");
            }

            const media = await mensajeMedia.downloadMedia();
            if (!media) {
                return msg.reply("❌ WhatsApp bloqueó la descarga. Reenviá la imagen e intentá de nuevo.");
            }

            await chat.sendMessage(media, { sendMediaAsSticker: true });
        } catch (error) {
            console.error("Falla en !sticker:", error);
            msg.reply("❌ Ocurrió un error al intentar crear el sticker.");
        }
    }
}