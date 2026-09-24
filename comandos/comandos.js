module.exports = {
    name: '!comandos',
    execute: async (msg, client, args) => {
        try {
            const lista = `✨ 🤖 *CENTRAL DE COMANDOS* 🤖 ✨\n` +
                        ` ════════════════════\n\n` +
                          `🏰 *LORDS MOBILE*\n` +
                          `🗡️ *!rally*: Llama a todos recordando el orden.\n` +
                          `🛡️ *!lealtad [@usuario]*: Medidor de traición.\n` +
                          `🐉 *!monstruo [nombre]*: Guía de héroes para cazar.\n` +
                          `🌾 *!rss*: Guía para pedir recursos a los bancos.\n\n` +
                        ` ════════════════════\n\n` +
                          `🎲 *ENTRETENIMIENTO*\n` +
                          `🔮 *!bola8 [pregunta]*: La bola mágica responde.\n` +
                          `🎭 *!chiste*: Humor para pasar el rato.\n` +
                          `❤️ *!compatibilidad [@user]*: Test de amor grupal.\n` +
                          `💘 *!formar pareja*: Cupido elige a dos integrantes.\n` +
                          `🏆 *!top [tema]*: Top 10 aleatorio del grupo.\n` +
                          `🌈 *!gay [@usuario]*: Medidor de orgullo.\n` +
                          `🎌 *!otaku [@usuario]*: Nivel de fanatismo por el anime.\n` +
                          `🤫 *!chisme*: Enterate de los rumores más turbios.\n` +
                          `🔫 *!ruleta*: Dispara a un integrante al azar (50/50).\n` +
                          `🔪 *!kill [@usuario]*: Disparale a un compañero.\n` +
                          `🧑‍💻 *!hackear [@usuario]*: Expone los secretos de alguien.\n` +
                          `✨ *!horoscopo [signo]*: Predicciones diarias.\n\n` +
                        ` ════════════════════\n\n` +
                          `⚙️ *UTILIDAD*\n` +
                          `🖼️ *!sticker*: Respondé a foto/video para sticker.\n` +
                          `💡 *!consejo*: Un tip aleatorio para la vida.\n` +
                          `⏰ *!evento [hs] [int] [msj]*: Avisos recurrentes.\n` +
                          `🔔 *!recordatorio [min] [msj]*: Alarma programada.\n\n` +
                        ` ════════════════════\n\n` +
                          `🎙️ *AUDIOS AUTOMÁTICOS*\n` +
                        `_El bot reacciona solo a palabras clave en el chat como:_\n` +
                        `🗣️ _buen dia, buenas noches, hola, amor, feliz cumple, navidad, jajaja, triste, ganamos, miedo, negro, serpiente..._`;

            await msg.reply(lista);

        } catch (error) {
            console.error("Falla en !comandos:", error);
        }
    }
}