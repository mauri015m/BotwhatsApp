const cron = require('node-cron');
const fs = require('fs');
const path = require('path');

function iniciarColectorAutomatico() {
    const PORT = process.env.PORT || 3000;

    // Se ejecuta al minuto 0 de cada hora (ej: 00:00, 01:00, 02:00...)
    cron.schedule('0 * * * *', async () => {
        const horaActual = new Date().getHours().toString().padStart(2, '0');
        console.log(`⏰ [Colector] Verificando infierno para la hora: ${horaActual}:00...`);

        const dbPath = path.join(__dirname, '../datos/rotacion_infiernos.json');

        if (!fs.existsSync(dbPath)) return;

        try {
            const rotacion = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
            const eventoToca = rotacion[horaActual];

            if (!eventoToca) {
                console.log(`ℹ️ No hay evento programado en la tabla para las ${horaActual}:00.`);
                return;
            }

            const respuesta = await fetch(`http://localhost:${PORT}/api/notificar-infierno`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    evento: eventoToca.evento,
                    duracion: eventoToca.duracion,
                    detalles: eventoToca.detalles
                })
            });

            const resultado = await respuesta.json();

            if (respuesta.ok) {
                console.log('🚀 Alerta de infierno enviada automáticamente:', resultado);
            } else {
                console.error('⚠️ El webhook rechazó o falló al enviar la alerta:', resultado);
            }
        } catch (error) {
            console.error('❌ Error en el colector automático:', error);
        }
    });

    console.log('🔄 Script colector automático de infiernos inicializado.');
}

module.exports = { iniciarColectorAutomatico };