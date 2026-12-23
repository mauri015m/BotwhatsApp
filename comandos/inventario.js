const {
    obtenerOCrearUsuario,
    obtenerInventarioUsuario,
    resolverWhatsappIdUnificado,
    obtenerBuffsActivos
} = require('../servicios/rpgService');

const ETIQUETA_CATEGORIA = {
    arma: '⚔️ Arma',
    bala: '🔫 Bala',
    chaleco: '🛡️ Chaleco',
    bonificador: '✨ Bonificador',
    alcancia: '🐷 Alcancía',
    regalo: '🎁 Regalo'
};

function formatearRestanteMs(ms) {
    const totalSeg = Math.max(0, Math.floor(Number(ms || 0) / 1000));
    const horas = Math.floor(totalSeg / 3600);
    const minutos = Math.floor((totalSeg % 3600) / 60);
    const segundos = totalSeg % 60;

    if (horas > 0) {
        return `${horas}h ${minutos}m ${segundos}s`;
    }
    if (minutos > 0) {
        return `${minutos}m ${segundos}s`;
    }
    return `${segundos}s`;
}

function construirBloqueBuffos(buffs) {
    if (!buffs) return '';
    const ahora = Date.now();
    const xpRestante = Number(buffs.xpExpiraEn || 0) - ahora;
    const monedasRestante = Number(buffs.monedasExpiraEn || 0) - ahora;

    const lineas = [];
    if (monedasRestante > 0) {
        lineas.push(`🪙 Monedas (+50%): *${formatearRestanteMs(monedasRestante)}*`);
    }
    if (xpRestante > 0) {
        lineas.push(`⚡ XP (+100%): *${formatearRestanteMs(xpRestante)}*`);
    }

    if (lineas.length === 0) return '';
    return `🧪 *Buffos activos:*\n${lineas.join('\n')}\n\n`;
}

module.exports = {
    name: '!inventario',
    execute: async (msg, client) => {
        try {
            const chat = await client.getChatById(msg.from);
            const contacto = await msg.getContact();

            const idRaw = contacto?.id?._serialized || msg.author || msg.from;
            const idUnificado = await resolverWhatsappIdUnificado(idRaw, client, contacto);
            const numeroMostrar =
                contacto?.id?.user ||
                idUnificado.split('@')[0].split(':')[0] ||
                idRaw.split('@')[0].split(':')[0];

            const nombreMostrar =
                contacto?.pushname ||
                contacto?.name ||
                numeroMostrar;

            const usuario = await obtenerOCrearUsuario(idUnificado, nombreMostrar, client, contacto);
            if (!usuario) {
                await msg.reply('⚠️ No se pudo identificar tu usuario para consultar el inventario.');
                return;
            }

            const buffs = obtenerBuffsActivos(usuario.whatsapp_id);
            const bloqueBuffos = construirBloqueBuffos(buffs);

            const inventarioRaw = await obtenerInventarioUsuario(usuario.whatsapp_id);

            const itemsVisibles = inventarioRaw.filter(
                (item) => item.categoria !== 'botin' && Number(item.cantidad || 0) > 0
            );

            if (itemsVisibles.length === 0) {
                const textoVacio =
                    `🎒 *Inventario de @${numeroMostrar}*\n` +
                    `💰 Monedas: *${Number(usuario.monedas || 0)}*\n\n` +
                    bloqueBuffos +
                    `No tenés ítems de tienda en tu inventario todavía. Usá *!tienda* para comprar.`;
                await chat.sendMessage(textoVacio, {
                    mentions: contacto ? [contacto] : []
                });
                return;
            }

            const lineas = itemsVisibles.map((item) => {
                const catTexto = ETIQUETA_CATEGORIA[item.categoria] || `📦 ${item.categoria}`;
                const durTexto =
                    Number(item.usos_maximos || 0) > 0
                        ? ` · Durabilidad: *${item.durabilidad_restante}/${item.usos_maximos}*`
                        : '';
                return `• *${item.nombre}* (${catTexto}) x${item.cantidad}${durTexto}`;
            });

            const respuesta =
                `🎒 *Inventario de @${numeroMostrar}*\n` +
                `💰 Monedas: *${Number(usuario.monedas || 0)}*\n\n` +
                bloqueBuffos +
                lineas.join('\n');

            await chat.sendMessage(respuesta, {
                mentions: contacto ? [contacto] : []
            });
        } catch (error) {
            console.error('Falla en !inventario:', error);
            await msg.reply('❌ Ocurrió un error interno al consultar el inventario.');
        }
    }
};