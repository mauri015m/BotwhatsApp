//---------------SECCION !RECORDATORIO--------------//

module.exports = {
    name: '!recordatorio',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);
            const minutos = parseInt(args[0]);
            
            if (isNaN(minutos)) return msg.reply("❌ Formato incorrecto.\nUsá: *!recordatorio [minutos] [mensaje]*\nEjemplo: *!recordatorio 30 Rally contra Fortaleza nv 6*");
            
            const mensajeRecordatorio = args.slice(1).join(' ');
            if (mensajeRecordatorio.length === 0) return msg.reply("¡Te olvidaste de poner qué querés que te recuerde!");

            msg.reply(`⏰ ¡Anotado! Voy a avisar en ${minutos} minutos sobre: "${mensajeRecordatorio}"`);
            
            setTimeout(async () => {
                const authorId = msg.author || msg.from;
                const authorUser = authorId.split('@')[0];
                const respuesta = `🔔 *¡TIEMPO CUMPLIDO!* 🔔\n\n@${authorUser}, acá está tu recordatorio:\n👉 ${mensajeRecordatorio}`;
                
                await chat.sendMessage(respuesta, { mentions: [authorId] });
            }, minutos * 60 * 1000);
        } catch (error) {
            console.error("Falla en !recordatorio:", error);
        }
    }
}