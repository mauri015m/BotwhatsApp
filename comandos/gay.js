//---------------SECCION !GAY--------------//

module.exports = {
    name: '!gay',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);
            const mentions = await msg.getMentions();

            let targetId;
            let targetNumber;

            // Extraemos puramente los strings (textos) del ID para cumplir con la nueva versión de la librería
            if (mentions.length > 0) {
                targetId = mentions[0].id._serialized;
                targetNumber = mentions[0].id.user || targetId.split('@')[0];
            } else {
                targetId = msg.author || msg.from;
                targetNumber = targetId.split('@')[0];
            }

            const porcentaje = Math.floor(Math.random() * 101);
            let opciones = [];

            if (porcentaje === 100) {
                opciones = [
                    "🌈 ¡Nivel Dios! Ya podés fundar tu propio boliche. Brillás más que el RGB de tu setup gamer.",
                    "🌈 Más Gay que atacar con puras tropas T1. ¡Reina indiscutida del gremio!",
                    "🌈 100% confirmado. Te brillan los ojos cuando ves a los héroes masculinos del Lords Mobile."
                ];
            } else if (porcentaje >= 90) {
                opciones = [
                    "💅 ¡Reina absoluta! Ese clóset ya es un monoambiente decorado. Tirás muchísima pluma.",
                    "💅 Estás a un paso de cambiar la foto de perfil por un arcoíris. ¡Soltate nomás!",
                    "💅 Tu nivel de divismo es tan alto que merecés tu propio rango honorífico en la alianza."
                ];
            } else if (porcentaje >= 75) {
                opciones = [
                    "✨ Bastante suelto... Tirás más indirectas que un gremio pidiendo recursos de madrugada.",
                    "✨ Hay mucha tensión acumulada ahí. Esos mensajes a las 3 AM en el chat te delatan.",
                    "✨ Estás coqueteando con el peligro y la verdad es que te encanta llamar la atención."
                ];
            } else if (porcentaje >= 50) {
                opciones = [
                    "👀 Mitad y mitad. Sos como un cargador universal, conectás en cualquier puerto.",
                    "👀 50/50. Depende de cómo te pegue el sol y si te agarran con la guardia baja.",
                    "👀 Bi-victorioso. En la guerra y en el amor, no discriminás facción alguna."
                ];
            } else if (porcentaje >= 25) {
                opciones = [
                    "🤔 Hay ciertas dudas. Un par de copas de más el finde y quién te dice...",
                    "🤔 A veces se te escapa un sticker medio raro en el grupo, pero te hacés el desentendido.",
                    "🤔 Hetero flexible. Si hay suficientes gemas o recursos de por medio, sos capaz de negociar."
                ];
            } else if (porcentaje >= 10) {
                opciones = [
                    "🤨 Te hacés el rudo pero a veces mirás de reojo. Apenas una curiosidad inofensiva.",
                    "🤨 90% macho pecho peludo, 10% ganas de que te abracen por la espalda.",
                    "🤨 Solo dudás cuando el que te ataca tiene muchísimo más poder que vos."
                ];
            } else if (porcentaje > 0) {
                opciones = [
                    "🚫 Hetero clásico, pero dicen que hasta el más macho tiene su punto débil.",
                    "🚫 Casi invicto. Hubo un desliz visual una vez, pero afortunadamente nadie tiene pruebas.",
                    "🚫 Muy seguro de lo tuyo. A menos que te ofrezcan la membresía VIP gratis."
                ];
            } else {
                opciones = [
                    "🗿 Más hetero que comer asado un domingo. 100% blindado contra cualquier flechazo.",
                    "🗿 Cero dudas. Sos un muro nivel 25, completamente impenetrable.",
                    "🗿 Tu heterosexualidad está más protegida que un castillo con escudo de 14 días."
                ];
            }

            const frase = opciones[Math.floor(Math.random() * opciones.length)];
            
            // Pasamos un arreglo de strings (targetId) como requiere la actualización de whatsapp-web.js
            const respuesta = `🌈 *GAYÓMETRO* 🌈\n\nEl nivel de @${targetNumber} es de: *${porcentaje}%*\n${frase}`;

            await chat.sendMessage(respuesta, { mentions: [targetId] });

        } catch (error) {
            console.error("Falla en !gay:", error);
            msg.reply("❌ Ocurrió un error al calcular el gayómetro.");
        }
    }
}