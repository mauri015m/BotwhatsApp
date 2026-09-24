module.exports = {
    name: '!otaku',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);
            const mentions = await msg.getMentions();

            let targetId;
            let targetNumber;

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
                    "⛩️ ¡Nivel Dios! Tu sangre es 90% ramen y 10% sudor porque te bañás una vez por quincena. Conocés a todas las waifus pero la luz del sol te hace daño.",
                    "⛩️ Otaku definitivo. Te abrigás hasta el cuello en pleno verano con tal de no salir de tu cuarto. El contacto humano te asusta más que un jefe final.",
                    "⛩️ 100% confirmado. Tenés la PC solo para ver anime y jugar gachas todo el día. ¿Agarrar una pala? Ni en figurita."
                ];
            } else if (porcentaje >= 90) {
                opciones = [
                    "🎌 Nivel altísimo. Tu rutina es: dormir, ver anime, no bañarte y repetir. Tu almohada tiene más abrazos que tus familiares.",
                    "🎌 ¡Hokage del grupo! Esquivás la ducha con la misma agilidad que esquivás tus responsabilidades diarias.",
                    "🎌 Ya estás a un paso de correr como Naruto por la calle. Usás palabras en japonés de la nada y das un poquito de vergüenza ajena."
                ];
            } else if (porcentaje >= 75) {
                opciones = [
                    "🌸 Bastante metido. Otaku respetable, aunque tu cuarto tiene un olorcito a encierro sospechoso. Abrí la ventana un rato, por favor.",
                    "🌸 Usás foto de perfil de anime y te ofendés si le dicen 'dibujitos chinos'. Al menos todavía usás desodorante.",
                    "🌸 Lloraste más con la muerte de un personaje 2D que con tus propios problemas. Estás al límite."
                ];
            } else if (porcentaje >= 50) {
                opciones = [
                    "👀 Mitad y mitad. Consumís anime de temporada pero todavía sabés cómo interactuar con seres humanos reales.",
                    "👀 Otaku de clóset. Te hacés el normal, pero tenés una lista oculta de series por ver. Por suerte el jabón todavía es tu amigo.",
                    "👀 Balanceado. Disfrutás de una buena pelea animada, pero si te invitan a salir, vas. Tenés vida social."
                ];
            } else if (porcentaje >= 25) {
                opciones = [
                    "🤔 Nostálgico. Solo mirás Dragon Ball y lo que daban en la tele de chico. Si te hablan en japonés pensás que te están insultando.",
                    "🤔 Apenas rozás la cultura. Con suerte ubicás a Pikachu y te creés que Zelda es el del gorrito verde.",
                    "🤔 Otaku nivel turista. Mirás una serie al año, doblada al español, y te dormís a la mitad."
                ];
            } else if (porcentaje >= 10) {
                opciones = [
                    "🤨 Ves a alguien haciendo cosplay y cruzás de vereda por instinto de supervivencia. Cero interés.",
                    "🤨 Pensás que el anime es solo para gente que no madura. Vos preferís mirar la pared.",
                    "🤨 Solo conocés a Goku por los memes. Tu nivel de japonización es completamente nulo."
                ];
            } else if (porcentaje > 0) {
                opciones = [
                    "🚫 Normie total. Tu contacto más cercano con Japón es cuando pedís delivery de sushi.",
                    "🚫 Si la serie no tiene actores de verdad, no la mirás. Le tenés alergia a los subtítulos y a los dibujitos.",
                    "🚫 Ni a palos. Pensás que 'manga' es solamente la parte de la remera."
                ];
            } else {
                opciones = [
                    "🗿 0% Otaku. Vos te bañás todos los días, tocás el pasto y tenés vida social activa. Un héroe.",
                    "🗿 Inmune. Tu nivel de normalidad es tan alto que asusta. El encierro definitivamente no es lo tuyo.",
                    "🗿 Anti-Otaku por naturaleza. Sos la persona a la que los otakus le tienen miedo en la calle."
                ];
            }

            const frase = opciones[Math.floor(Math.random() * opciones.length)];
            const respuesta = `⛩️ *OTAKU-METRO* ⛩️\n\nEl nivel de @${targetNumber} es de: *${porcentaje}%*\n${frase}`;

            await chat.sendMessage(respuesta, { mentions: [targetId] });

        } catch (error) {
            console.error("Falla en !otaku:", error);
            msg.reply("❌ Ocurrió un error al calcular el nivel otaku.");
        }
    }
}