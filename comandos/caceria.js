
const xlsx = require('xlsx'); 

module.exports = {
    name: '!caceria',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);

            let mensajeMedia = msg;
            if (msg.hasQuotedMsg) {
                mensajeMedia = await msg.getQuotedMessage();
            }

            if (!mensajeMedia.hasMedia) {
                return msg.reply("❌ Debes adjuntar el archivo Excel de cacería o responder a uno con este comando.");
            }

            let media;
            try {
                media = await mensajeMedia.downloadMedia();
            } catch (descargaError) {
                console.error("Fallo al descargar Excel:", descargaError);
                return msg.reply("❌ WhatsApp bloqueó la descarga. El archivo expiró o está corrupto, envíalo de nuevo.");
            }
            
            if (!media || !media.filename || !media.filename.endsWith('.xlsx')) {
                return msg.reply("❌ Por favor, envíame un archivo Excel válido (.xlsx).");
            }

            const exentos = [
                "Bank DSG", "TheBigPapu", "DSG War2", "IX Mauri", "SAM MM", 
                "DSG War1", "Sabi Star", "MiniBaby1123", "PARIS IMP", 
                "DSG War4", "TheHunterX1", "DSG War3"
            ];

            const metaPuntos = args[0] && !isNaN(args[0]) ? parseInt(args[0]) : 56;
            msg.reply(`📊 Procesando el reporte de cacería... (Meta: ${metaPuntos} pts)`);

            const workbook = xlsx.read(media.data, { type: 'base64' });
            const data = xlsx.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);

            const filaTotal = data.find(row => row.Name === 'Total');
            const totalCazadas = filaTotal ? filaTotal.Hunt : 0;

            const jugadores = data.filter(row => row.Name && row.Name !== 'Total');

            let ordenados = [...jugadores].sort((a, b) => (b['Points (Hunt)'] || 0) - (a['Points (Hunt)'] || 0));
            const top10 = ordenados.slice(0, 10);
            
            // Acá aplicamos la lista de exentos para que no caigan en deudores
            const deudores = ordenados.filter(row => {
                const puntos = row['Points (Hunt)'] || 0;
                return puntos < metaPuntos && !exentos.includes(row.Name);
            });

            const medallas = ["🥇", "🥈", "🥉", "4.", "5.", "6.", "7.", "8.", "9.", "10."];

            let respuesta = `🔥 *REPORTE SEMANAL DE CACERÍA* 🔥\n\n`;
            respuesta += `🎯 *Total cazado por el gremio:* ${totalCazadas}\n\n`;
            
            respuesta += `🏆 *TOP 10 MEJORES CAZADORES*\n`;
            top10.forEach((j, i) => {
                respuesta += `${medallas[i]} ${j.Name}: ${j['Points (Hunt)']} pts\n`;
            });
            
            respuesta += `\n💀 *DEUDORES (Menos de ${metaPuntos} pts)*\n`;
            
            if (deudores.length === 0) {
                respuesta += `¡Todos cumplieron la cuota! 🎉\n`;
            } else {
                deudores.forEach(d => {
                    const puntosActuales = d['Points (Hunt)'] || 0;
                    const puntosFaltantes = metaPuntos - puntosActuales;
                    respuesta += `- ${d.Name}: ${puntosActuales} pts *(Faltaron ${puntosFaltantes} pts)*\n`;
                });
            }

            await chat.sendMessage(respuesta);

        } catch (error) {
            console.error("Falla de lectura en !caceria:", error);
            msg.reply("❌ Error interno al leer el Excel.");
        }
    }
}