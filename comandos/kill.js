const matrixBuffs = new Set();

module.exports = {
    name: '!kill',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);
            const mentions = await msg.getMentions();

            if (mentions.length === 0) {
                return msg.reply("❌ Tenés que etiquetar a tu víctima. Ejemplo: *!kill @usuario*");
            }

            const tiradorIdRaw = msg.author || msg.from;
            const tiradorNumber = tiradorIdRaw.split('@')[0].split(':')[0];

            const victimaIdRaw = mentions[0].id._serialized;
            const victimaNumber = mentions[0].id.user || victimaIdRaw.split('@')[0].split(':')[0];

            if (tiradorNumber === victimaNumber) {
                return msg.reply("Para jugar con tu propia vida mejor usá *!ruleta*. ¡Elegí a otro!");
            }

            let respuesta = "";
            const roll = Math.random(); 

            // 1. Verificamos usando el número puro (BUFF ACTIVO)
            if (matrixBuffs.has(tiradorNumber)) {
                const venganzas = [
                    `🕶️ *¡VENGANZA ESTILO MATRIX!* 🕶️\n\n@${tiradorNumber} desenfundó el arma que había robado, frenó el tiempo y disparó con precisión milimétrica.\nLa bala le dio directo a @${victimaNumber}. ¡Una ejecución perfecta y letal! 💀🩸`,
                    `🔥 *¡KARMA INSTANTÁNEO!* 🔥\n\nCon la furia del esquive anterior, @${tiradorNumber} no le dio tiempo a @${victimaNumber} ni de respirar. Un tiro limpio en la frente. ¡BOOM! 💥🪦`,
                    `🎯 *¡DISPARO IMPOSIBLE!* 🎯\n\n@${tiradorNumber} disparó haciendo rebotar la bala en tres paredes. @${victimaNumber} intentó correr pero fue inútil. ¡Ejecutado a la perfección! 🩸`
                ];
                respuesta = venganzas[Math.floor(Math.random() * venganzas.length)];
                
                matrixBuffs.delete(tiradorNumber); 
            } else {
                // 2. Probabilidades estándar
                if (roll < 0.50) { // 50% Éxito
                    const exitos = [
                        `💥 *¡BAM!* 💥\n\n@${tiradorNumber} le apuntó sin piedad a @${victimaNumber}, apretó el gatillo y el escenario se cubrió de rojo... 🩸\n¡FUE LETAL! El grupo velará tus restos.`,
                        `💥 *¡HEADSHOT!* 💥\n\n@${tiradorNumber} no dudó un segundo. Disparó a sangre fría y @${victimaNumber} cayó al piso antes de darse cuenta. 💀`,
                        `🔫 *¡A QUEMARROPA!* 🔫\n\n@${tiradorNumber} acorraló a @${victimaNumber} en un callejón sin salida y vació el cargador. No quedó ni el polvo. 💨`,
                        `🎯 *¡FRANCOTIRADOR!* 🎯\n\nDesde un edificio a 3 kilómetros, @${tiradorNumber} calculó el viento y disparó. La bala impactó justo en la cabeza de @${victimaNumber}. Un arte. 🍷`,
                        `🔪 *¡POR LA ESPALDA!* 🔪\n\nMientras @${victimaNumber} estaba distraído, @${tiradorNumber} se acercó sigilosamente y lo aniquiló. 🏥`
                    ];
                    respuesta = exitos[Math.floor(Math.random() * exitos.length)];
                } else if (roll < 0.80) { // 30% Fallo
                    const fallos = [
                        `💨 *Click...* 💨\n\n@${tiradorNumber} le apuntó a @${victimaNumber} y apretó el gatillo... ¡Falsa alarma! El arma se encasquilló. Te salvaste de milagro. 🔫`,
                        `💨 *¡FIIUUM!* 💨\n\n@${tiradorNumber} disparó pero tiene menos puntería que un Stormtrooper. @${victimaNumber} se ríe en su cara. 😂`,
                        `🛡️ *¡CHALECO ANTIBALAS!* 🛡️\n\n@${tiradorNumber} acertó en el pecho, pero @${victimaNumber} llevaba puesto un chaleco de Kevlar. Le dolió, pero sigue respirando. 😮‍💨`,
                        `🤡 *¡FAIL ÉPICO!* 🤡\n\n@${tiradorNumber} intentó disparar pero se tropezó con un cable y se le cayó el arma. @${victimaNumber} lo mira con lástima. 🤦`,
                        `🕊️ *¡MILAGRO!* 🕊️\n\nLa bala de @${tiradorNumber} rebotó en un poste, le pegó a una paloma y cayó al piso. @${victimaNumber} sigue vivito y coleando. 🐦`
                    ];
                    respuesta = fallos[Math.floor(Math.random() * fallos.length)];
                } else { // 20% Esquive Matrix
                    const esquives = [
                        `🕶️ *¡ESQUIVE A LO MATRIX!* 🕶️\n\n@${tiradorNumber} disparó a quemarropa, pero @${victimaNumber} se inclinó hacia atrás esquivando la bala en cámara lenta, le pegó una patada voladora y le robó el arma.\n\n🔥 *¡@${victimaNumber} ahora tiene 100% de letalidad en su próximo !kill!* 🔥`,
                        `🥷 *¡REFLEJOS DE NINJA!* 🥷\n\nLa bala iba directo a la cabeza, pero @${victimaNumber} la atrapó con los dedos, sonrió y miró fijamente a @${tiradorNumber}.\n\n🔥 *¡@${victimaNumber} se quedó con el arma y no va a fallar su próximo tiro!* 🔥`,
                        `🦸‍♂️ *¡REFLEJO SOBREHUMANO!* 🦸‍♂️\n\nAntes de que @${tiradorNumber} jalara el gatillo, @${victimaNumber} se teletransportó detrás suyo y lo desarmó con una llave de judo.\n\n🔥 *¡@${victimaNumber} tiene venganza asegurada en su próximo !kill!* 🔥`
                    ];
                    respuesta = esquives[Math.floor(Math.random() * esquives.length)];
                    
                    // Guardamos el número puro de la víctima
                    matrixBuffs.add(victimaNumber); 
                }
            }

            // Enviamos el mensaje mencionando los IDs originales
            await chat.sendMessage(respuesta, { mentions: [tiradorIdRaw, victimaIdRaw] });

        } catch (error) {
            console.error("Falla en !kill:", error);
            msg.reply("❌ El arma se atascó. Ocurrió un error interno.");
        }
    }
}