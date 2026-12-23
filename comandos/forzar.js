const fetch = require('node-fetch');

module.exports = {
    name: '!forzar',
    execute: async (msg, client, args) => {
        // Verificamos que manden al menos el nombre del evento
        if (args.length === 0) {
            return msg.reply('⚠️ Uso incorrecto. Tenés que poner el nombre del evento. Ej: `!forzar Caza de Monstruos`');
        }

        // Juntamos todos los argumentos para formar el nombre del evento y detalles
        const eventoForzado = args.join(' ');

        try {
            // Hacemos el POST a nuestro propio servidor local de webhooks
            const respuesta = await fetch('http://localhost:3000/api/notificar-infierno', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    evento: eventoForzado,
                    duracion: '60 minutos',
                    detalles: '¡Alerta forzada manualmente desde el chat!'
                })
            });

            const resultado = await respuesta.json();

            if (resultado.success) {
                await msg.reply('✅ Alerta de infierno forzada y enviada al grupo con éxito.');
            } else {
                await msg.reply('❌ El servidor respondió, pero hubo un error al procesarlo.');
            }
        } catch (error) {
            console.error('Error al forzar el infierno:', error);
            msg.reply('❌ No se pudo conectar con el servidor interno de webhooks.');
        }
    }
};