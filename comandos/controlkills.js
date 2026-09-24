const xlsx = require('xlsx');
const fs = require('fs');

module.exports = {
    name: '!controlkills',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);

            if (!msg.hasMedia) {
                return msg.reply("❌ Tenés que adjuntar el archivo Excel y escribir *!controlkills* en el comentario del mensaje.");
            }

            const media = await msg.downloadMedia();
            
            if (!media.filename.endsWith('.xlsx') && !media.filename.endsWith('.xls')) {
                return msg.reply("❌ El archivo adjunto no tiene extensión Excel (.xlsx o .xls).");
            }

            const tempFilePath = `./temp_kills_${Date.now()}.xlsx`;
            fs.writeFileSync(tempFilePath, media.data, 'base64');

            const workbook = xlsx.readFile(tempFilePath);
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const data = xlsx.utils.sheet_to_json(sheet);

            const meta = 3000000;
            let top10 = [];
            let deudores = [];

            const exentos = [
                "Bank DSG", "TheBigPapu", "DSG War2", "IX Mauri", "SAM MM", 
                "DSG War1", "Sabi Star", "MiniBaby1123", "PARIS IMP", 
                "DSG War4", "TheHunterX1", "DSG War3"
            ];

            const formatNum = (num) => {
                return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
            };

            // Contador general: Suma todas las Kills Difference de la lista completa
            const totalKillsSemana = data.reduce((acumulador, jugador) => acumulador + (jugador['Kills Difference'] || 0), 0);

            data.sort((a, b) => (b['Kills Difference'] || 0) - (a['Kills Difference'] || 0));

            const limiteTop = Math.min(10, data.length);
            for (let i = 0; i < limiteTop; i++) {
                const jugador = data[i];
                const nombre = jugador['Name'] || 'Desconocido';
                const kills = jugador['Kills Difference'] || 0;
                
                let medalla = "🏅";
                if (i === 0) medalla = "🥇";
                if (i === 1) medalla = "🥈";
                if (i === 2) medalla = "🥉";

                top10.push(`${medalla} *${nombre}:* ${formatNum(kills)}`);
            }

            data.forEach(jugador => {
                const nombre = jugador['Name'] || 'Desconocido';
                const kills = jugador['Kills Difference'] || 0;

                if (kills < meta) {
                    if (!exentos.includes(nombre)) {
                        const faltante = meta - kills;
                        deudores.push(`• *${nombre}*\n  ↳ Hizo: ${formatNum(kills)} ➔ Faltan: *${formatNum(faltante)}*`);
                    }
                }
            });

            // Agregamos el total del gremio debajo de la meta
            let respuesta = `⚔️ *REPORTE SEMANAL DE KILLS* ⚔️\n🎯 *Meta:* ${formatNum(meta)}\n🩸 *Total del gremio:* ${formatNum(totalKillsSemana)}\n\n`;
            
            respuesta += `🏆 *TOP 10 ASESINOS*\n`;
            respuesta += top10.join('\n') + `\n\n`;

            respuesta += `❌ *DEUDORES (${deudores.length})*\n`;
            respuesta += deudores.length > 0 ? deudores.join('\n\n') : "¡Excelente semana! No hay deudores.";

            await chat.sendMessage(respuesta);

            fs.unlinkSync(tempFilePath);

        } catch (error) {
            console.error("Falla en !controlkills:", error);
            msg.reply("❌ Ocurrió un error al procesar el documento.");
        }
    }
}