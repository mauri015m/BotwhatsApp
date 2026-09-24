const { MessageMedia } = require('whatsapp-web.js');

module.exports = {
    name: '!rally',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);

            if (!chat.isGroup) {
                return msg.reply("❌ Los rallys solo se piden en el grupo.");
            }
            if (!chat.participants || chat.participants.length === 0) {
                return msg.reply("⚠️ WhatsApp bloqueó la lectura. Escriban un mensaje y reintenten.");
            }

            let texto = "⚔️ *¡RALLY EN CAMINO!* ⚔️\nConéctense y formen tropas respetando siempre el orden. (NO ROBEN ESPACIO GRANJAS)\n\n";
            let menciones = [];

            for (let participante of chat.participants) {
                if (participante.id._serialized === client.info.wid._serialized) continue;

                menciones.push(participante.id._serialized);
                texto += `@${participante.id.user} `;
            }

            // 1. Enviamos el mensaje de texto arrobando a todos
            await chat.sendMessage(texto, { mentions: menciones });

            // 2. Pausa obligatoria
            await new Promise(resolve => setTimeout(resolve, 1500));

            // 3. Audio comentado temporalmente
            try {
                // const media = MessageMedia.fromFilePath('./audios/danger-alarm-sound-effect-meme.mp3');
                // await client.sendMessage(msg.from, media, { sendAudioAsVoice: true });
                // console.log("🔊 (SILENCIADO) Audio de rally detectado pero no enviado.");
            } catch (audioError) {
                console.log("No se pudo cargar el audio del rally:", audioError);
            }

        } catch (error) {
            console.error("Falla de lectura en !rally:", error);
            msg.reply("❌ Error interno al convocar el rally.");
        }
    }
}