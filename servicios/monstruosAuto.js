const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
const { MessageMedia } = require('whatsapp-web.js');

// Ciclo exacto de 12 días tomando como Día 0 el Domingo 6 de diciembre de 2026
const FECHA_BASE = new Date(2026, 11, 6); // Mes 11 = diciembre en JS (0-indexado)

const ROTACION_MONSTRUOS = [
    ['Saberfang', 'Grifo'],                  // Día 0 (6 dic) -> dia_0.jpg
    ['Necrosis', 'Gorila'],                  // Día 1 (7 dic) -> dia_1.jpg
    ['Buen Apetito', 'Noceros'],             // Día 2 (8 dic) -> dia_2.jpg
    ['Terrospín', 'Titán de Marea'],         // Día 3 (9 dic) -> dia_3.jpg
    ['Alaescarcha', 'Alanegra'],             // Día 4 (10 dic) -> dia_4.jpg
    ['Rugido Feroz', 'Gladiador Serpiente'], // Día 5 (11 dic) -> dia_5.jpg
    ['Gargantúa', 'Moái Milenario'],         // Día 6 (12 dic) -> dia_6.jpg
    ['Guiverno de Jade', 'La Muerte'],       // Día 7 (13 dic) -> dia_7.jpg
    ['Araña Infernal', 'Bestia de la Nieve'],// Día 8 (14 dic) -> dia_8.jpg
    ['Ballena Ártica', 'Búho Carroñero'],    // Día 9 (15 dic) -> dia_9.jpg
    ['Abeja Reina', 'Megalarva'],            // Día 10 (16 dic) -> dia_10.jpg
    ['Caballo de Troya', 'Chamán Vudú']      // Día 11 (17 dic) -> dia_11.jpg
];

function obtenerIndiceDia(diasOffset = 0) {
    // Ajuste por reinicio del servidor a las 02:00 AM
    const horaServidor = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const fechaObjetivo = new Date(
        horaServidor.getFullYear(),
        horaServidor.getMonth(),
        horaServidor.getDate() + diasOffset
    );
    const msPorDia = 1000 * 60 * 60 * 24;
    const diffDias = Math.round((fechaObjetivo - FECHA_BASE) / msPorDia);

    return ((diffDias % 12) + 12) % 12;
}

function obtenerMonstruosPorOffset(diasOffset = 0) {
    const indice = obtenerIndiceDia(diasOffset);
    return ROTACION_MONSTRUOS[indice];
}

function buscarPlacaDia(indice) {
    const carpeta = path.join(__dirname, '../imagenes/monstruos');

    for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
        const ruta = path.join(carpeta, `dia_${indice}${ext}`);
        if (fs.existsSync(ruta)) return ruta;
    }
    return null;
}

function iniciarAlertaMonstruos(client) {
    // Se ejecuta todos los días a las 02:00 (post-reset del servidor) y a las 12:00 (hora de tu PC)
    cron.schedule('0 2,12 * * *', async () => {
        const chatId = process.env.ID_GRUPO_GREMIO;
        if (!chatId) {
            console.error('⚠️ No está configurado ID_GRUPO_GREMIO en el archivo .env');
            return;
        }

        try {
            const indiceHoy = obtenerIndiceDia(0);
            const hoy = ROTACION_MONSTRUOS[indiceHoy];
            const manana = obtenerMonstruosPorOffset(1);

            const mensajeCabecera =
                `🐉 *ROTACIÓN DE MONSTRUOS DE HOY* 🐉\n\n` +
                `⚔️ *Hoy:* ${hoy[0]} y ${hoy[1]}\n` +
                `📅 *Mañana:* ${manana[0]} y ${manana[1]}`;

            await client.sendMessage(chatId, mensajeCabecera);

            const rutaPlaca = buscarPlacaDia(indiceHoy);
            if (rutaPlaca) {
                const media = MessageMedia.fromFilePath(rutaPlaca);
                await client.sendMessage(chatId, media);
            } else {
                console.log(`ℹ️ Falta la placa del día: imagenes/monstruos/dia_${indiceHoy}.jpg/.png`);
            }

            const ejemplo = hoy[0].toLowerCase();
            const mensajePie =
                `💡 *¿No sabés qué héroes usar?*\n` +
                `Escribí *!monstruo ${ejemplo}* (o el nombre de cualquier monstruo) para ver la formación F2P y P2P recomendada.`;

            await client.sendMessage(chatId, mensajePie);

            const hora = new Date().getHours().toString().padStart(2, '0');
            console.log(`🐉 Alerta automática de monstruos enviada (${hora}:00 hs) - Placa dia_${indiceHoy}.`);
        } catch (error) {
            console.error('❌ Error al enviar la alerta automática de monstruos:', error);
        }
    });

    console.log('🐉 Servicio automático de rotación de monstruos inicializado (02:00 y 12:00 hs).');
}

module.exports = { iniciarAlertaMonstruos };