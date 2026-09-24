//---------------SECCION !FORMAR PAREJA--------------//

module.exports = {
    name: '!formar',
    execute: async (msg, client, args) => {
        if (args[0] && args[0].toLowerCase() === 'pareja') {
            try {
                const chat = await client.getChatById(msg.from);

                if (!chat.isGroup) {
                    return msg.reply("❌ Cupido solo trabaja en grupos, no en chats privados.");
                }

                if (!chat.participants || chat.participants.length < 2) {
                    return msg.reply("❌ ¡Se necesitan al menos 2 personas en el grupo para formar una pareja!");
                }

                let mezclados = [...chat.participants].sort(() => Math.random() - 0.5);
                const pareja = mezclados.slice(0, 2);

                let menciones = [pareja[0].id._serialized, pareja[1].id._serialized]; 
                const user1 = pareja[0].id.user;
                const user2 = pareja[1].id.user;

                const compatibilidad = Math.floor(Math.random() * 101);
                
                let veredicto = "";

                // Categorías según el nivel de compatibilidad
                if (compatibilidad <= 20) {
                    const frases = [
                        "Toxicidad pura. Es más probable que terminen con una perimetral que en el altar. 🚩",
                        "Tienen menos química que una piedra y un zapato. Aléjense por el bien de todos. 🛑",
                        "El verdadero 'el agua y el aceite'. Si se juntan, el universo explota. 💥",
                        "No se soportan ni en figurita. Mejor cada uno por su lado. 🙅‍♂️"
                    ];
                    veredicto = frases[Math.floor(Math.random() * frases.length)];
                } else if (compatibilidad <= 50) {
                    const frases = [
                        "Friendzone absoluta. Uno de los dos va a salir llorando de acá. 🥶",
                        "Podrían ir a tomar un café, pero el silencio incómodo se va a escuchar a cuadras. ☕",
                        "Son el claro ejemplo de 'me caés bien pero como hermanos'. 🤝",
                        "Hay cariño, pero del que te da tu tía en Navidad. Cero romance. 🎄"
                    ];
                    veredicto = frases[Math.floor(Math.random() * frases.length)];
                } else if (compatibilidad <= 85) {
                    const frases = [
                        "Upa, acá hay tensión no resuelta. Anímense a responderse las historias. 😏",
                        "Hacen linda pareja, yo que ustedes voy reservando una mesa para cenar. 🍷",
                        "Hay chispas. Si se lo proponen, pueden ser la envidia de todo el grupo. ✨",
                        "Se tiran indirectas pero ninguno activa. ¡Den el primer paso! 🫣"
                    ];
                    veredicto = frases[Math.floor(Math.random() * frases.length)];
                } else {
                    const frases = [
                        "¡ALMAS GEMELAS! Dejen de perder el tiempo y cásense de una vez. 💍💒",
                        "Tanta química que la pantalla de mi servidor se está sobrecalentando. 🔥",
                        "El hilo rojo es real y los acaba de atar a los dos juntos. ¡Felicidades! ❤️",
                        "Están destinados. Si no tienen una cita este fin de semana, los obligo yo. 💘"
                    ];
                    veredicto = frases[Math.floor(Math.random() * frases.length)];
                }
                
                const respuesta = `💘 *¡CUPIDO HA HABLADO!* 💘\n\nEl destino unió a:\n@${user1} y @${user2}\n\n🔥 *Compatibilidad amorosa:* ${compatibilidad}%\n\n💬 *Veredicto:* ${veredicto}`;

                await chat.sendMessage(respuesta, { mentions: menciones });
            } catch (error) {
                console.error("Falla en !formar:", error);
                msg.reply("❌ Ocurrió un error al intentar formar la pareja.");
            }
        }
    }
}