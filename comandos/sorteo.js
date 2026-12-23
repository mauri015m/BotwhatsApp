const { MessageMedia } = require('whatsapp-web.js');
const fs = require('fs');

module.exports = {
    name: '!sorteo',
    execute: async (msg, client, args) => {
        try {
            // Unimos todos los argumentos que llegaron después de "!sorteo"
            const textoNombres = args.join(' ');
            
            if (!textoNombres) {
                return msg.reply('⚠️ Faltan los participantes. Usalo así:\n*!sorteo Mauri, Leonidas, May, Matachotos*');
            }

            // Separamos por comas y limpiamos la lista
            const participantes = textoNombres.split(',')
                .map(nombre => nombre.trim())
                .filter(nombre => nombre.length > 0);

            if (participantes.length < 2) {
                return msg.reply('❌ ¡Necesito al menos 2 nombres separados por coma para que haya pelea!');
            }

            const chat = await msg.getChat();
            
           // 1. Buscamos y enviamos el video de la ruleta
            const videoPath = './videos/ruleta.mp4';
            
            if (fs.existsSync(videoPath)) {
                const media = MessageMedia.fromFilePath(videoPath);
                // Enviamos el video como GIF animado
                await chat.sendMessage(media, { 
                    caption: `🎰 *¡RULETA ACTIVADA!* 🎰\n\nParticipantes: ${participantes.join(' - ')}\n\nGirando... 🎲`,
                    sendVideoAsGif: true 
                });
            } else {
                await chat.sendMessage(`🎰 *¡RULETA ACTIVADA!* 🎰\n\nParticipantes: ${participantes.join(' - ')}\n\n(Girando ruleta invisible...) 🎲`);
            }
            
            // 2. El truco de magia: La pausa (3 segundos)
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // 3. Selección matemática del ganador y anuncio final
            const ganador = participantes[Math.floor(Math.random() * participantes.length)];
            await msg.reply(`🎉 ¡TENEMOS UN GANADOR! 🎉\n\nEl premio se lo lleva: 👑 *${ganador.toUpperCase()}* 👑`);

        } catch (error) {
            console.error("Fallo interno en el sorteo:", error);
            msg.reply('❌ Se trabó el bolillero. Intenten de nuevo.');
        }
    }
}