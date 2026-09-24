module.exports = {
    name: '!rss',
    execute: async (msg, client, args) => {
        try {
            const respuesta = `¿Cómo Pedir Rss?\n\n` +
                            `Acercarse a cualquier banco y escribir su comando correspondiente.\n\n` +
                            `*COMANDOS:*\n\n` +
                              `🏦 *DSG War1* → 1Adminrss\n` +
                              `🏦 *DSG War2* → 2Adminrss\n` +
                              `🏦 *DSG War3* → 3Adminrss\n` +
                              `🏦 *DSG War4* → 4Adminrss\n\n` +
                            `*EJ:* 1adminrss 50m 0 0 0 0 I_PARIS\n\n` +
                              `⚠️ *IMPORTANTE:* Los rss son exclusivamente para curar tropas de rallys y hacer misiones fdg.\n\n` +
                            `Si desean colaborar con un full bank mensaje a PARIS 🫰🏻✨`;

            await msg.reply(respuesta);

        } catch (error) {
            console.error("Falla en !rss:", error);
            msg.reply("❌ Ocurrió un error al mostrar la información de recursos.");
        }
    }
}