 //---------------SECCION !TOP--------------//

module.exports = {
    name: '!top',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);

            if (!chat.isGroup) {
                return msg.reply("❌ El Top 10 es un chisme exclusivo de los grupos.");
            }

            const participantes = chat.participants;
            if (participantes.length < 10) {
                return msg.reply("❌ Necesitamos al menos 10 personas en este grupo para armar un buen top.");
            }

            // Si el usuario no escribe un tema, le ponemos uno por defecto
            const tema = args.length > 0 ? args.join(' ').toUpperCase() : "PERSONAJES MISTERIOSOS";

            // Mezclamos a todos y sacamos 10 al azar
            let mezclados = [...participantes].sort(() => Math.random() - 0.5);
            const elegidos = mezclados.slice(0, 10);

            let menciones = [];
            let respuesta = `🏆 *TOP 10: ${tema} DEL GRUPO* 🏆\n` +
                            ` ════════════════════\n\n`;

            const medallas = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];
            
            // Frases graciosas para los 3 primeros
            const comentariosPodio = [
                " - _¡El rey indiscutido!_ 👑",
                " - _Casi, pero te falta nivel._ 😂",
                " - _Entró al podio de milagro._ 🥉"
            ];

            // Armamos la lista
            elegidos.forEach((participante, index) => {
                const userId = participante.id._serialized;
                const userNum = participante.id.user || userId.split('@')[0].split(':')[0]; // Limpiamos el ID por las dudas
                
                menciones.push(userId);

                let comentario = "";
                if (index === 0) comentario = comentariosPodio[0];
                if (index === 1) comentario = comentariosPodio[1];
                if (index === 2) comentario = comentariosPodio[2];

                respuesta += `${medallas[index]} *@${userNum}*${comentario}\n`;
            });

            respuesta += `\n ════════════════════\n` +
                        `🎙️ _Demandas y quejas al MD del bot._`;

            // Mandamos el mensaje etiquetando a todos los de la lista
            await chat.sendMessage(respuesta, { mentions: menciones });

        } catch (error) {
            console.error("Falla en !top:", error);
            msg.reply("❌ Ocurrió un error armando el Top 10. La corrupción llegó al bot.");
        }
    }
}