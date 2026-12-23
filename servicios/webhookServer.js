const express = require('express');

function iniciarServidorWebhook(client) {
    const app = express();
    app.use(express.json());

    const PORT = process.env.PORT || 3000;

    app.post('/api/notificar-infierno', async (req, res) => {
        const { evento, duracion, detalles, chatId } = req.body;

        if (!evento) {
            return res.status(400).json({ error: 'Falta el nombre del evento' });
        }

        const destinoChatId = chatId || process.env.ID_GRUPO_GREMIO;
        if (!destinoChatId) {
            return res.status(400).json({ error: 'No se configuró ID_GRUPO_GREMIO ni chatId' });
        }

        const mensajeAlerta = `🚨 *¡NUEVO INFIERNO EN LORDS MOBILE!* 🚨\n\n` +
                              `⚔️ *Evento:* ${evento}\n` +
                              `⏳ *Duración:* ${duracion || '60 minutos'}\n` +
                              `💡 *Detalles:* ${detalles || '¡Alistar tropas y recursos!'}\n\n` +
                              `_Abran el juego antes de que se pasen de largo._`;

        try {
            await client.sendMessage(destinoChatId, mensajeAlerta);
            return res.status(200).json({ success: true, message: 'Alerta enviada al grupo con éxito' });
        } catch (error) {
            console.error('Error al enviar la alerta de infierno por WhatsApp:', error);
            res.status(500).json({ error: 'No se pudo enviar el mensaje' });

            // Si Puppeteer perdió la pestaña, forzamos cierre para que PM2 lo reinicie
            const msgError = error.message || '';
            if (msgError.includes('detached Frame') || msgError.includes('Target closed') || msgError.includes('Session closed')) {
                console.error('🔄 Sesión de Chrome rota. Reiniciando el bot...');
                setTimeout(() => process.exit(1), 1000);
            }
        }
    });

    app.listen(PORT, () => {
        console.log(`🌐 Servidor de Webhooks escuchando en el puerto ${PORT}`);
    });
}

module.exports = { iniciarServidorWebhook };