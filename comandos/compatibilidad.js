//---------------SECCION !COMPATIBILIDAD--------------//

module.exports = {
    name: '!compatibilidad',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);
            const mentions = await msg.getMentions();

            if (mentions.length === 0) {
                return msg.reply("❌ Tenés que etiquetar a alguien para medir la compatibilidad. Ejemplo: *!compatibilidad @usuario*");
            }

            let user1Id, user1Number, user2Id, user2Number;

            if (mentions.length >= 2) {
                user1Id = mentions[0].id._serialized;
                user1Number = mentions[0].id.user || user1Id.split('@')[0];
                
                user2Id = mentions[1].id._serialized;
                user2Number = mentions[1].id.user || user2Id.split('@')[0];
            } else {
                user1Id = msg.author || msg.from;
                user1Number = user1Id.split('@')[0];
                
                user2Id = mentions[0].id._serialized;
                user2Number = mentions[0].id.user || user2Id.split('@')[0];
            }

            const porcentaje = Math.floor(Math.random() * 101);
            let opciones = [];

            if (porcentaje === 100) {
                opciones = [
                    "🔥 ¡Almas gemelas! Cásense y adopten un perro. Su amor es a prueba de todo.",
                    "🔥 100% compatibles. Tienen tanta química que podrían sobrevivir juntos a un apocalipsis zombie.",
                    "🔥 El verdadero amor existe. Hasta el universo conspira a su favor hoy."
                ];
            } else if (porcentaje >= 90) {
                opciones = [
                    "💖 Hacen linda pareja. Ideal para compartir la cuenta de Netflix y pedir delivery los findes.",
                    "💖 La química es innegable. Podrían viajar de vacaciones sin pelearse ni una sola vez.",
                    "💖 Combinan mejor que el mate y las facturas. ¡Hay futuro acá!"
                ];
            } else if (porcentaje >= 75) {
                opciones = [
                    "✨ Bastante bien. Podrían salir a tomar algo, pero no se presten plata por las dudas.",
                    "✨ Hay buena onda. Como para maratonear una serie juntos un domingo a la tarde.",
                    "✨ Se miran con ganas. Atrévanse a tirar un '¿qué hacemos hoy?' a ver qué pasa."
                ];
            } else if (porcentaje >= 50) {
                opciones = [
                    "👀 Hay futuro, pero requiere más esfuerzo que levantarse a las 6 AM un lunes.",
                    "👀 50/50. Puede salir muy bien, o terminar bloqueándose en todas las redes sociales.",
                    "👀 Promedio. Funcionan bastante bien como amigos, pero hasta ahí nomás."
                ];
            } else if (porcentaje >= 25) {
                opciones = [
                    "🚩 Medio tóxico. Tienen menos coordinación que un grupo de estudiantes haciendo un TP a última hora.",
                    "🚩 Peligro. Si intentan convivir, a la semana uno de los dos cambia la cerradura.",
                    "🚩 Mejor mantener la distancia. Solo interactúen si es estrictamente necesario."
                ];
            } else if (porcentaje >= 10) {
                opciones = [
                    "😬 Incompatibles. Discutirían hasta por qué sabor de helado pedir.",
                    "😬 Juntos son una bomba de tiempo a punto de explotar. Mejor cada uno por su lado.",
                    "😬 Se llevan peor que el agua y el aceite. Ni lo intenten."
                ];
            } else {
                opciones = [
                    "💀 Cero química. Es más probable que un rayo caiga dos veces en el mismo lugar a que terminen juntos.",
                    "💀 Ni con un milagro. Tienen menos onda que un corte de luz a las 3 de la tarde en pleno enero.",
                    "💀 Enemigos naturales. Mírense de lejos y eviten el contacto visual por el bien de todos."
                ];
            }

            const frase = opciones[Math.floor(Math.random() * opciones.length)];
            const respuesta = `📊 *TEST DE COMPATIBILIDAD* 📊\n\n@${user1Number} 💘 @${user2Number}\n\nCompatibilidad: *${porcentaje}%*\n${frase}`;

            await chat.sendMessage(respuesta, { mentions: [user1Id, user2Id] });

        } catch (error) {
            console.error("Falla en !compatibilidad:", error);
            msg.reply("❌ Ocurrió un error al calcular la compatibilidad.");
        }
    }
}