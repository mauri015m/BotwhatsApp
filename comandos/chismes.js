module.exports = {
    name: '!chisme',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);

            // Verificamos que se use en un grupo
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

            // 🤫 MEGA LISTA DE CHISMES (Originales + Nuevos + Picantes/Funables)
            const chismes = [
                // --- LOS CLÁSICOS DEL GREMIO ---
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
                `😳 Se rumorea que @${user1Num} está enamorado/a de la pareja de su mejor amigo/a.`,
                `💔 Se rumorea que @${user1Num} volvió con su ex, pero todavía no se lo cuenta a nadie.`,
                `👀 Se rumorea que @${user1Num} tiene un amante y que @${user2Num} sabe perfectamente quién es.`,
                `💌 Se rumorea que @${user1Num} recibe mensajes de su ex todas las noches.`,
                `🤫 Se rumorea que @${user1Num} terminó su relación por alguien que conoció hace apenas unas semanas.`,
                `👀 Se rumorea que @${user1Num} y @${user2Num} tuvieron algo en el pasado que ninguno de los dos quiere recordar.`,
                `😭 Se rumorea que @${user1Num} llora cada vez que mueren sus tropas.`,
                `👀 Se rumorea que @${user1Num} filtra información de D$G a un gremio enemigo.`,
                `🚽 Se rumorea que @${user1Num} juega hasta en el baño.`,
                `👀 Se rumorea que @${user1Num} tiene una cuenta secreta mucho más fuerte que la que todos conocen.`,
                `🚗 Se rumorea que @${user1Num} vendió su carro para comprar una cuenta.`,

                // --- LOS NUEVOS CHISMES ---
                `👀 Dicen que @${user1Num} está enamorado/a de @${user2Num}, pero tiene tanto miedo al rechazo que prefiere hacerse el/la indiferente.`,
                `📱 @${user1Num} le reclama fidelidad a @${user2Num}, pero debería revisar primero sus propios mensajes privados. 👀`,
                `💔 Se rumorea que @${user1Num} y @${user2Num} terminaron su relación, pero ninguno quiere soltar al otro. ¡Qué novela!`,
                `🗣️ @${user1Num} habla mal de @${user2Num} cada vez que puede, pero cuando lo/la tiene enfrente parece su fan número uno.`,
                `😏 @${user1Num} tiene dos conversaciones abiertas: una con @${user2Num} y otra con su próximo problema. 😂`,
                `💍 Dicen que @${user1Num} está buscando pareja, pero @${user2Num} todavía no sabe que está participando en el casting.`,
                `😒 @${user1Num} le tiene celos a @${user2Num}, aunque insiste en que no siente absolutamente nada.`,
                `🤝 @${user1Num} y @${user2Num} dicen que son solamente amigos. ¡Claro, y yo soy la reina de Inglaterra!`,
                `🕵️‍♂️ @${user1Num} descubrió una infidelidad, pero lo más triste es que @${user2Num} todavía no sabe que ya lo descubrieron.`,
                `❤️‍🩹 @${user1Num} quiere volver con @${user2Num}, pero su orgullo no le permite escribir primero.`,
                `🏳️ @${user1Num} dice que es fiel a su gremio, pero tiene más solicitudes de ingreso enviadas que tropas T4.`,
                `⚔️ @${user1Num} y @${user2Num} se pelean por los rallies, pero sospechamos que el verdadero problema es que ambos quieren ser el favorito del R5.`,
                `🐳 @${user1Num} presume de ser una ballena, pero cuando @${user2Num} lo busca para un duelo desaparece hasta del Reino.`,
                `🏃‍♂️ @${user1Num} abandonó el gremio por problemas con @${user2Num}. Ahora resulta que el problema eran todos, hasta el perro del líder.`,
                `🎁 Dicen que @${user1Num} le da maná a @${user2Num} por amistad. ¡Qué bonita es la solidaridad en este Reino! 😂`,
                `💘 @${user1Num} tiene más romances en Lords Mobile que castillos quemados. ¿A qué hora juega realmente?`,
                `🛡️ @${user1Num} dice que no le tiene miedo a nadie, pero cuando @${user2Num} aparece en el informe de exploración, activa escudo en tiempo récord.`,
                `💪 @${user1Num} y @${user2Num} compiten por ver quién tiene más poder, pero ninguno puede competir en cantidad de excusas para no participar en Barón.`,
                `🚪 @${user1Num} entró al gremio por @${user2Num}, se quedó por un tiempo y ahora amenaza con irse de nuevo. ¡Esto ya parece una telenovela!`,
                `📰 @${user1Num} dice que no le interesa el chisme del Reino, pero sabe quién cambió de gremio, quién quemó a @${user2Num} y quién está enamorado.`,
                `😎 @${user1Num} dice que superó a @${user2Num}, pero cada vez que publica algo, aparece entre los primeros en verlo. ¡Supéralo, cariño!`,
                `😈 @${user1Num} le está siendo infiel a su pareja con @${user2Num}. Lo peor es que todos sospechan, pero se hacen los distraídos.`,
                `⚖️ @${user1Num} y @${user2Num} tienen una relación tan complicada que ni los abogados de divorcio quieren intervenir.`,
                `😠 @${user1Num} asegura que no siente nada por @${user2Num}, pero se pone más celoso/a que guardia de castillo cuando alguien se le acerca.`,
                `🤫 @${user1Num} le contó un secreto a @${user2Num} y ahora lo sabe hasta el vecino que todavía no descargó el juego.`,
                `🎭 @${user1Num} está jugando a dos puntas, y @${user2Num} está a punto de enterarse. ¡Qué difícil debe ser mantener tantos turnos!`,
                `🕊️ @${user1Num} dice que quiere tranquilidad, pero siempre termina buscando a @${user2Num} para discutir.`,
                `🥺 @${user1Num} está enamorado/a de @${user2Num}, pero está esperando que le dé una oportunidad de una vez.`,
                `🚫 @${user1Num} bloqueó a @${user2Num}, pero utiliza la cuenta de un amigo para seguir mirando qué hace. 😂`,
                `⏳ Dicen que @${user1Num} y @${user2Num} tienen algo pendiente, pero ninguno quiere dar el primer paso. ¡Menos orgullo y más acción!`,
                `😡 @${user1Num} está celoso/a porque @${user2Num} le da más atención al chat global que a sus propios compañeros de gremio. ¡Esto ya parece un reality!`,
                `🕵️ @${user1Num} dice que juega por diversión, pero lleva tres días investigando quién lo espió y quién habló mal de él/ella con @${user2Num}.`,
                `🤐 @${user1Num} tiene algo que confesarle a @${user2Num}, pero parece que el gremio entero ya se enteró primero.`,
                `👀 Si @${user1Num} supiera lo que @${user2Num} dice de él/ella cuando no está conectado/a, cambiaría hasta de Reino.`,
                `💣 @${user1Num} y @${user2Num} tienen un enemigo en común: ¡su propio historial de conversaciones!`,
                `🧳 Hay un jugador que está en el gremio equivocado por culpa de un romance que salió mal: @${user1Num}.`,
                `🍿 El verdadero evento del Reino no es Barón ni Paladín, es ver cómo @${user1Num} y @${user2Num} se tiran indirectas por el chat.`,

                // --- CHISMES PICANTES Y FUNABLES ---
                `🌶️ Se filtró que @${user1Num} tiene una carpeta oculta en el celu llena de capturas de @${user2Num}... y no son precisamente de reportes de batalla.`,
                `🚨 ¡FUNABLE! Dicen que @${user1Num} armó un grupo paralelo sin @${user2Num} solo para poder criticarlo/a tranquilo/a.`,
                `🔞 Se rumorea que @${user1Num} manda fotos "de una sola vista" a @${user2Num} cada vez que pierde un rally para que se le pase el enojo.`,
                `🐍 ¡Cuidado! @${user1Num} le jura lealtad a @${user2Num} por privado, pero en el chat de R4 pide que lo/la expulsen todas las semanas.`,
                `📸 Dicen que si se filtra el chat privado entre @${user1Num} y @${user2Num}, los dos terminan cancelados y migrando de país.`,
                `🔥 Se rumorea que @${user1Num} le dijo a su pareja que "estaba trabajando horas extra", pero en realidad estaba haciendo llamada caliente con @${user2Num}.`,
                `💀 ¡Escándalo! @${user1Num} se hizo una cuenta fake para tirarle onda a @${user2Num} y probar si le era fiel... y cayó redondito/a.`,
                `😈 Se rumorea que @${user1Num} y @${user2Num} se conocieron en el gremio, se odiaban a muerte y terminaron mandándose audios a las 3 de la mañana.`,
                `💸 ¡Funable! Dicen que @${user1Num} le pidió plata prestada a @${user2Num} "para una emergencia" y al rato apareció con equipo mítico nuevo.`,
                `👀 Se rumorea que @${user1Num} tiene el chat de @${user2Num} archivado y con clave para que su pareja no lo vea.`,
                `🎭 Dicen que @${user1Num} se hace el/la santo/a en el grupo, pero le tira los perros por privado a medio gremio (empezando por @${user2Num}).`,
                `🚩 ¡Alerta roja! @${user1Num} le dio las coordenadas de @${user2Num} al gremio enemigo solo porque no le respondió un mensaje.`,
                `🍑 Se rumorea que @${user1Num} vende contenido en secreto y su suscriptor número uno es @${user2Num} con una cuenta anónima.`,
                `🍷 Dicen que @${user1Num} toma dos copas y le empieza a mandar mensajes comprometedores a @${user2Num} que al día siguiente borra de la vergüenza.`,
                `🤡 ¡Terrible! @${user1Num} critica a los que son infieles, pero tiene agendado/a a @${user2Num} como "Mecánico 2" en el celular.`,
                `🔇 Se rumorea que @${user1Num} tiene silenciado el grupo del gremio hace 6 meses, pero entra corriendo cada vez que escribe @${user2Num}.`,
                `💣 Dicen que @${user1Num} sabe un secreto tan oscuro de @${user2Num} que podría destruir su reputación con un solo screenshot.`,
                `🥵 Se rumorea que @${user1Num} y @${user2Num} hicieron videollamada "para coordinar la guerra" y terminaron olvidándose hasta del escudo.`,
                `🐀 ¡Ratón nivel Dios! Dicen que @${user1Num} roba cuentas abandonadas de otros gremios y @${user2Num} le ayuda a vaciarles los recursos.`,
                `👀 Se rumorea que @${user1Num} todavía guarda los audios subidos de tono que le mandó @${user2Num} "por si algún día se pelean".`,
                `⚡ ¡Drama total! Dicen que @${user1Num} se metió en la relación de @${user2Num} y ahora se hace el/la desentendido/a en el grupo.`,
                `🕵️‍♀️ Se rumorea que @${user1Num} stalkea las redes sociales de la pareja de @${user2Num} desde una cuenta trucha.`,
                `🛏️ Dicen que @${user1Num} le dice "buenas noches, me voy a dormir" a su pareja, pero se queda hasta las 4 AM chateando con @${user2Num}.`,
                `🔥 ¡Funadísimo! Se rumorea que @${user1Num} se ríe de los chistes de @${user2Num} en el grupo, pero le tira hate por atrás con todo el mundo.`,
                `💋 Dicen que si @${user1Num} y @${user2Num} se llegan a cruzar en la vida real, el gremio se queda sin dos jugadores por una semana.`
            ];

            // Elegimos un chisme al azar de la lista
            const chismeElegido = chismes[Math.floor(Math.random() * chismes.length)];
            
            const respuesta = `🔥 *EL CHISME DEL DÍA* 🔥\n\n${chismeElegido}`;

            // Enviamos el mensaje mencionando a ambos directamente
            await chat.sendMessage(respuesta, { mentions: [user1Id, user2Id] });

        } catch (error) {
            console.error("Falla en !chisme:", error);
            msg.reply("❌ Uy, se me olvidó el chisme. Ocurrió un error.");
        }
    }
};