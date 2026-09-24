
    //---------------SECCION !BOLA8--------------//
    
module.exports = {
    name: '!bola8',
    execute: async (msg, client, args) => {
        
        const pregunta = args.join(' ');

        if (pregunta.length === 0) {
            return msg.reply("🎱 ¡Tenés que hacerme una pregunta!\nEjemplo: *!bola8 ¿Vamos a ganar el rally de hoy?*");
        }

        const respuestasBola8 = [
            "Sí, totalmente.", "No, ni lo sueñes.", "Puede ser...",
            "No lo creo.", "Definitivamente sí.", "Preguntá de nuevo más tarde, estoy descansando.",
            "Mis fuentes mágicas dicen que no.", "Es muy probable.",
            "Dudoso... muy dudoso.", "Mejor no te lo digo ahora."
        ];

        const respuestaElegida = respuestasBola8[Math.floor(Math.random() * respuestasBola8.length)];
        msg.reply(`🎱 *La Bola 8 mágica dice:*\n\n${respuestaElegida}`);
    }
}