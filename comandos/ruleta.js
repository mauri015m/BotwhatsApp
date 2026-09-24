module.exports = {
    name: '!ruleta',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);

            // Verificamos que el comando se esté usando en un grupo
            if (!chat.isGroup) {
                return msg.reply("❌ Este comando solo tiene gracia si se usa en un grupo.");
            }

            // Obtenemos la lista de todos los integrantes del grupo
            const participantes = chat.participants;
            
            // Elegimos a una persona al azar
            const randomUser = participantes[Math.floor(Math.random() * participantes.length)];
            const victimaId = randomUser.id._serialized;
            const victimaNumber = randomUser.id.user || victimaId.split('@')[0];

            // Probabilidad 50/50 exacta
            const roll = Math.random();
            let respuesta = "";

            if (roll < 0.50) {
                respuesta = `🎲 *LA RULETA DEL DESTINO* 🎲\n\nEl tambor gira para todo el gremio y se detiene apuntando a... @${victimaNumber}\n\n💥 *¡BAM!* 💥\n¡FUE LETAL! 💀 El gremio repartirá tus recursos, descansa en paz.`;
            } else {
                respuesta = `🎲 *LA RULETA DEL DESTINO* 🎲\n\nEl tambor gira para todo el gremio y se detiene apuntando a... @${victimaNumber}\n\n💨 *Click...* 💨\n¡Falsa alarma! La recámara estaba vacía. Hoy zafaste de milagro. 🎰`;
            }

            // Enviamos el mensaje etiquetando a la víctima elegida al azar
            await chat.sendMessage(respuesta, { mentions: [victimaId] });

        } catch (error) {
            console.error("Falla en !ruleta:", error);
            msg.reply("❌ El arma se atascó. Ocurrió un error interno al girar el tambor.");
        }
    }
}