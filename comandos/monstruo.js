const fs = require('fs');
const path = require('path');
const { MessageMedia } = require('whatsapp-web.js');

const LISTA_MONSTRUOS = [
    'Saberfang', 'Grifo',
    'Necrosis', 'Gorila',
    'Buen Apetito', 'Noceros',
    'Terrospín', 'Titán de Marea',
    'Alaescarcha', 'Alanegra',
    'Rugido Feroz', 'Gladiador Serpiente',
    'Gargantúa', 'Moái Milenario',
    'Guiverno de Jade', 'La Muerte',
    'Araña Infernal', 'Bestia de la Nieve',
    'Ballena Ártica', 'Búho Carroñero',
    'Abeja Reina', 'Megalarva',
    'Caballo de Troya', 'Chamán Vudú'
];

function limpiarTexto(texto) {
    return texto
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

function nombreArchivo(nombre) {
    return limpiarTexto(nombre).replace(/\s+/g, '_');
}

function buscarGuiaHeroes(nombreMonstruo) {
    const base = nombreArchivo(nombreMonstruo);
    const carpeta = path.join(__dirname, '../imagenes/heroes');

    for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
        const ruta = path.join(carpeta, `${base}${ext}`);
        if (fs.existsSync(ruta)) return ruta;
    }
    return null;
}

module.exports = {
    name: '!monstruo',
    execute: async (msg, client, args) => {
        try {
            if (!args.length) {
                const lista = LISTA_MONSTRUOS.map(m => `• ${m}`).join('\n');
                return await msg.reply(
                    `🎯 *Guía de héroes para cacería (F2P y P2P)*\n\n` +
                    `Usá: *!monstruo <nombre>* (ej: \`!monstruo saberfang\`)\n\n` +
                    `*Monstruos disponibles:*\n${lista}`
                );
            }

            const busqueda = limpiarTexto(args.join(' '));

            // Busca coincidencia exacta o parcial
            const monstruoEncontrado = LISTA_MONSTRUOS.find(m =>
                limpiarTexto(m) === busqueda || limpiarTexto(m).includes(busqueda)
            );

            if (!monstruoEncontrado) {
                return await msg.reply(
                    `❌ No encontré ningún monstruo llamado *"${args.join(' ')}"*.\n` +
                    `Escribí *!monstruo* solo para ver la lista completa.`
                );
            }

            const rutaImagen = buscarGuiaHeroes(monstruoEncontrado);

            if (!rutaImagen) {
                console.log(`ℹ️ Falta la guía de héroes: imagenes/heroes/${nombreArchivo(monstruoEncontrado)}.jpg/.png`);
                return await msg.reply(
                    `⚠️ Todavía no está cargada la imagen de héroes para *${monstruoEncontrado}*.`
                );
            }

            const media = MessageMedia.fromFilePath(rutaImagen);
            await client.sendMessage(msg.from, media, {
                caption: `⚔️ *Héroes recomendados (F2P / P2P) para ${monstruoEncontrado}*`
            });

        } catch (error) {
            console.error('Error en !monstruo:', error);
            msg.reply('❌ Hubo un error al buscar la guía del monstruo.');
        }
    }
};