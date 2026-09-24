 //---------------SECCION !EVENTO (RECURRENTE)--------------//

module.exports = {
    name: '!evento',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);
            const horasTotales = parseInt(args[0]);
            const horasIntervalo = parseInt(args[1]);
            
            if (isNaN(horasTotales) || isNaN(horasIntervalo) || horasIntervalo <= 0) {
                return msg.reply("❌ Formato incorrecto.\nUsá: *!evento [horas_totales] [intervalo_horas] [mensaje]*");
            }
            
            const mensajeRecordatorio = args.slice(2).join(' ');
            if (mensajeRecordatorio.length === 0) return msg.reply("¡Te olvidaste de poner el mensaje!");

            let repeticionesRestantes = Math.floor(horasTotales / horasIntervalo);
            msg.reply(`⏰ ¡Evento programado! Voy a avisar cada ${horasIntervalo} horas sobre: "${mensajeRecordatorio}".\nSonarán ${repeticionesRestantes} avisos en total.`);
            
            const temporizador = setInterval(async () => {
                repeticionesRestantes--; 
                const authorId = msg.author || msg.from;
                const authorUser = authorId.split('@')[0];
                
                let textoRespuesta = `🔔 *¡AVISO DE EVENTO!* 🔔\n\n@${authorUser} 👉 ${mensajeRecordatorio}`;
                textoRespuesta += repeticionesRestantes <= 0 ? `\n\n*(Este es el último aviso programado)*` : `\n\n*(Quedan ${repeticionesRestantes} avisos más)*`;
                
                await chat.sendMessage(textoRespuesta, { mentions: [authorId] });
                
                if (repeticionesRestantes <= 0) clearInterval(temporizador);
            }, horasIntervalo * 60 * 60 * 1000);
        } catch (error) {
            console.error("Falla en !evento:", error);
        }
    }
}