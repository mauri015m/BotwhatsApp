module.exports = {
    name: '!chisme',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);

            // Verificamos que se use en un grupo, si no no hay a quién difamar
            if (!chat.isGroup) {
                return msg.reply("❌ ¡Los chismes son solo para los grupos! Acá en privado no hay gracia.");
            }

            const participantes = chat.participants;
            
            if (participantes.length < 3) {
                return msg.reply("❌ Faltan personas en este grupo para armar un buen chisme.");
            }

            // Elegimos dos personas distintas al azar
            let random1 = participantes[Math.floor(Math.random() * participantes.length)];
            let random2 = participantes[Math.floor(Math.random() * participantes.length)];
            
            // Nos aseguramos de que no salga la misma persona dos veces
            while (random1.id._serialized === random2.id._serialized) {
                random2 = participantes[Math.floor(Math.random() * participantes.length)];
            }

            const user1Id = random1.id._serialized;
            const user1Num = user1Id.split('@')[0];

            const user2Id = random2.id._serialized;
            const user2Num = user2Id.split('@')[0];

            // 🤫 LISTA DE CHISMES
            const chismes = [
                `👀 Se rumorea que @${user1Num} se besa a escondidas con @${user2Num} en los rallies.`,
                `🫣 Se rumorea que @${user1Num} ataca vetas y después se hace el inocente en el chat.`,
                `⚔️ Se rumorea que @${user1Num} ataca campamentos solo para completar las kills semanales.`,
                `😏 Se rumorea que @${user1Num} y @${user2Num} tienen conversaciones privadas que nadie puede conocer.`,
                `💋 Se rumorea que @${user1Num} y @${user2Num} tuvieron una cita virtual después del Barón.`,
                `👀 Se rumorea que @${user1Num} está enamorado/a de @${user2Num} pero todavía no se atreve a confesarlo.`,
                `🐀 Se rumorea que @${user1Num} pide 1b de cada rss por mensaje privado al banco para no figurar.`,
                `💎 Se rumorea que @${user1Num} gasta más plata en packs de gemas que en comida.`,
                `🏃 Se rumorea que @${user1Num} ve un rally a gordo y mágicamente "se queda sin conexión".`,
                `🛡️ Se rumorea que @${user1Num} duerme sin escudo, pero @${user2Num} le cuida el castillo toda la noche por amor.`,
                `🐌 Se rumorea que @${user1Num} manda 1 tropa T1 a los rallys para mirar el reporte por miedo a perder tropas.`,
                `🤑 Se rumorea que @${user1Num} soborna a los R4 con fotos patas para que no lo expulsen por deudor en cacería.`,
                `🕵️ Se rumorea que @${user1Num} es en realidad una cuenta espía del gremio enemigo, pero @${user2Num} lo encubre.`,
                `🔥 Se rumorea que a @${user1Num} le quemaron todas las tropas y @${user2Num} se burló en silencio, además le hizo un sticker.`,
                `🤡 Se rumorea que @${user1Num} finge ser mujer para que @${user2Num} le pase recursos gratis.`,
                `🧑‍🌾 Se rumorea que @${user1Num} hace kvk recolectando vetas.`,
                `🫩 Se rumorea que @${user1Num} cuando inicia Barón se hace el dormido.`, 
                `👀 Se rumorea que @${user1Num} le mira las nalgas a were.`,
                `🔥 Se rumorea que @${user1Num} espera a que el target esté ardiendo para recién unirse al rally.`,
                `💳 Se rumorea que @${user1Num} le roba la tarjeta a su mamá para comprar diamantes.`,
                `🎉 Se rumorea que @${user1Num} manda a su hermanito a hacer la Fiesta de Gremio.`,
                `🏰 Se rumorea que @${user1Num} todavía no sabe cómo tumbar una fortaleza.`,
                `🐎 Se rumorea que @${user1Num} ni sabe cuáles héroes son de caballería.`,
                `💀 Se rumorea que @${user1Num} tumba muralla con líder.`,
                `🐴 Se rumorea que @${user1Num} manda full T4 a los rallies como si fueran T5.`,
                `🧱 Se rumorea que @${user1Num} no sabe qué monstruitos ni héroes van en muro.`,
                `🫠 Se rumorea que @${user1Num} cree que Estafador sirve de líder.`,
                `👀 Se rumorea que @${user1Num} pregunta "¿qué mando?" después de 3 años jugando.`,
                `💀 Se rumorea que @${user1Num} es quien acelera el timer.`,
                `🐀 Se rumorea que @${user1Num} ataca en solo al target cuando hay rally armado.`,
                `🤦 Se rumorea que @${user1Num} aún cree que estampa rally con 20m de tropas.`,
                `🏳️‍🌈 Se rumorea que @${user1Num} le dice "bro" a @${user2Num} pero en realidad quiere decirle "mi amor".`,
                `🏰 Se rumorea que @${user1Num} y @${user2Num} ponen sus dos castillos juntitos y dicen que es "por estrategia".`,
                `💌 Se rumorea que @${user1Num} y @${user2Num} se mandan mensajes privados de amor después de cada rally.`,
                `🌹 Se rumorea que @${user1Num} deja una novia en cada gremio al que va.`,
                `🤥 Se rumorea que @${user1Num} es más mentiroso que político en campaña.`,
                `💳 Se rumorea que @${user1Num} esconde las compras de packs de su mujer.`,
                `🌙 Se rumorea que @${user1Num} juega a escondidas cuando su pareja se queda dormida.`,
                `📱 Se rumorea que @${user1Num} borra el historial de WhatsApp después de hablar con @${user2Num}.`,
                `👀 Se rumorea que @${user1Num} está saliendo con dos personas del gremio y ninguna sabe de la otra.`,
                `💋 Se rumorea que @${user1Num} se besó con @${user2Num} y ambos acordaron fingir que nunca pasó.`,
                `😳 Se rumorea que @${user1Num} está enamorado/a de la pareja de su mejor amigo/a.`,
                `💔 Se rumorea que @${user1Num} volvió con su ex, pero todavía no se lo cuenta a nadie.`,
                `👀 Se rumorea que @${user1Num} tiene un amante y que @${user2Num} sabe perfectamente quién es.`,
                `💌 Se rumorea que @${user1Num} recibe mensajes de su ex todas las noches.`,
                `🤫 Se rumorea que @${user1Num} terminó su relación por alguien que conoció hace apenas unas semanas.`,
                `💋 Se rumorea que @${user1Num} y @${user2Num} dicen ser "solo amigos", pero nadie les cree.`,
                `👀 Se rumorea que @${user1Num} y @${user2Num} tuvieron algo en el pasado que ninguno de los dos quiere recordar.`,
                `😭 Se rumorea que @${user1Num} llora cada vez que mueren sus tropas.`,
                `👀 Se rumorea que @${user1Num} filtra información de D$G a un gremio enemigo.`,
                `🚽 Se rumorea que @${user1Num} juega hasta en el baño.`,
                `👀 Se rumorea que @${user1Num} tiene una cuenta secreta mucho más fuerte que la que todos conocen.`,
                `🚗 Se rumorea que @${user1Num} vendió su carro para comprar una cuenta.`
            ];

            // Elegimos un chisme al azar de la lista
            const chismeElegido = chismes[Math.floor(Math.random() * chismes.length)];
            
            const respuesta = `🔥 *EL CHISME DEL DÍA* 🔥\n\n${chismeElegido}`;

            // Enviamos el mensaje mencionando a ambos directamente
            await chat.sendMessage(respuesta, { mentions: [user1Id, user2Id] });

        } catch (error) {
            console.error("Falla en !chismes:", error);
            msg.reply("❌ Uy, se me olvidó el chisme. Ocurrió un error.");
        }
    }
}