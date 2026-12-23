const {
    obtenerOCrearUsuario,
    obtenerSiguienteNivelInfo,
    resolverWhatsappIdUnificado,
    MAX_INTERACCIONES_DIA
} = require('../servicios/rpgService');

function extraerNumeroLimpio(id, contacto = null) {
    return (
        contacto?.id?.user ||
        String(id || '').split(':')[0].split('@')[0].trim() ||
        String(contacto?.number || '').replace(/\D/g, '')
    );
}

module.exports = {
    name: '!perfil',
    description: 'Muestra el perfil RPG del usuario (nivel, XP, monedas y trabajos diarios)',
    async execute(msg, client) {
        try {
            const contacto = await msg.getContact();
            const autorRaw = contacto?.id?._serialized || msg.author || msg.from;
            const idUnificado = await resolverWhatsappIdUnificado(autorRaw, client, contacto);
            if (!idUnificado) {
                return await msg.reply('⚠️ No se pudo identificar tu usuario.');
            }

            const numeroMostrar = extraerNumeroLimpio(idUnificado, contacto);
            const nombre = contacto?.pushname || contacto?.name || numeroMostrar;

            const usuario = await obtenerOCrearUsuario(idUnificado, nombre, client, contacto);
            if (!usuario) {
                return await msg.reply('⚠️ No se pudo cargar tu perfil en la base de datos.');
            }

            const siguiente = obtenerSiguienteNivelInfo(usuario.xp);
            const usadosHoy = Math.max(
                Number(usuario.trabajos_hoy || 0),
                Number(usuario.interacciones_hoy || 0)
            );
            const trabajosDisponibles = Math.max(0, MAX_INTERACCIONES_DIA - usadosHoy);

            const progresoTexto = siguiente
                ? `${usuario.xp} / ${siguiente.xpMin} XP (Nivel ${siguiente.nivel})`
                : `${usuario.xp} XP (Nivel máximo)`;

            const texto =
                `🪪 *PERFIL DE @${numeroMostrar}*\n\n` +
                `⭐ *Nivel:* ${usuario.nivel} / 5\n` +
                `✨ *Experiencia:* ${progresoTexto}\n` +
                `🪙 *Monedas:* ${usuario.monedas}\n` +
                `💼 *Trabajos hoy:* ${trabajosDisponibles} / ${MAX_INTERACCIONES_DIA} disponibles`;

            const chat = await msg.getChat();
            await chat.sendMessage(texto, { mentions: contacto ? [contacto] : [] });
        } catch (error) {
            console.error('❌ Error en !perfil:', error);
            await msg.reply('❌ No se pudo cargar tu perfil.');
        }
    }
};