const { crearSesionTienda } = require('../servicios/tiendaService');
const { resolverWhatsappIdUnificado } = require('../servicios/rpgService');

module.exports = {
    name: '!tienda',
    description: 'Envía un enlace personal de un solo uso al MD para acceder a la tienda web',
    async execute(msg, client) {
        try {
            const rawAutorId = msg.author || msg.from;
            const contacto = await msg.getContact();
            const autorIdUnificado = await resolverWhatsappIdUnificado(rawAutorId, client, contacto);
            const nombre = contacto?.pushname || contacto?.name || contacto?.number || autorIdUnificado.split('@')[0];

            const { token } = await crearSesionTienda(autorIdUnificado, nombre, msg.from, client, contacto);
            const baseUrl = (process.env.URL_TIENDA || 'http://localhost:3001').replace(/\/+$/, '');
            const enlace = `${baseUrl}/tienda?token=${token}`;

            const chatPrivadoId = contacto?.id?._serialized || rawAutorId;

            await client.sendMessage(
                chatPrivadoId,
                `🛒 *TIENDA DE {D$G} FAMILIA GREMIAL*\n\n` +
                `Este enlace es *personal y de un único uso* (expira en 30 minutos):\n` +
                `${enlace}\n\n` +
                `No lo compartas. Al abrirlo se consumirá el acceso y podrás comprar armas, chalecos, protectores y regalos, o vender tu botín.`
            );

            await msg.reply('📩 Te envié el acceso a la tienda gremial por mensaje privado (MD). Es personal y de un solo uso.');
        } catch (error) {
            console.error('❌ Error en !tienda:', error);
            await msg.reply('❌ No se pudo enviar el enlace de la tienda a tu MD.');
        }
    }
};