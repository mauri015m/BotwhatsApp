module.exports = {
    name: '!lealtad',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);
            const mentions = await msg.getMentions();

            let targetIdRaw;
            let targetNumber;

            if (mentions.length > 0) {
                targetIdRaw = mentions[0].id._serialized;
                targetNumber = mentions[0].id.user || targetIdRaw.split('@')[0].split(':')[0];
            } else {
                targetIdRaw = msg.author || msg.from;
                targetNumber = targetIdRaw.split('@')[0].split(':')[0];
            }

            const porcentaje = Math.floor(Math.random() * 101);
            let frase = "";

            if (porcentaje >= 90) {
                const opciones = [
                    "🛡️ Lealtad absoluta. Daría la vida por el líder y defiende la fortaleza hasta sin tropas.",
                    "👑 Un héroe sin capa. Duerme con el celular prendido esperando la alerta de rally.",
                    "💎 Gasta más plata en los cofres del gremio que en su propia comida. Lealtad ciega.",
                    "⚔️ Se tatuó el logo del gremio en el pecho. No lo sacas de acá ni con orden de desalojo.",
                    "🛡️ Si el líder le pide que tire las T5 al fuego, lo hace sin preguntar. Soldado de primera línea.",
                    "💖 Su nivel de compromiso es tan alto que puso al gremio en su currículum vitae.",
                    "🦁 Es el primero en felicitar en los cumpleaños y el último en irse a dormir en los eventos. Pura lealtad.",
                    "🚀 No importa la hora, si alguien necesita recursos o ayuda, ahí está firme como estatua.",
                    "🏰 Defiende los intereses del gremio mejor que su propio honor. Se merece un aumento de rango ya mismo."
                ];
                frase = opciones[Math.floor(Math.random() * opciones.length)];
            } else if (porcentaje >= 70) {
                const opciones = [
                    "🤝 Soldado fiel. Siempre está en los rallys y dona recursos sin dudarlo.",
                    "🔥 Es de los que mandan T5 sin preguntar a qué vamos. Se le quiere bastante.",
                    "🎉 Entra, hace los puntos de Fiesta de Gremio, ayuda y no molesta. Un tipazo/a.",
                    "🫡 Leal, pero si le queman un domingo a las 3 AM capaz tira el celular y desinstala.",
                    "☕ Aporta al grupo, lee los chismes con el cafecito, pero mantiene un perfil bajo y seguro.",
                    "🦾 Cuando las papas queman siempre aparece, aunque a veces tarde un ratito en leer el grupo.",
                    "💙 Se pone la camiseta del equipo. No es quien más habla, pero sus actos demuestran su fidelidad.",
                    "🌟 Es como ese familiar que no ves seguido pero sabés que si lo llamás, esta presente.",
                    "🏹 Buena gente, aporta lo suyo y defiende al grupo, siempre y cuando no le toquen sus horas de sueño.",
                    "🛡️ Se puede confiar ciegamente, aunque a veces prefiere ir a farmear tranquilo antes que pelear."
                ];
                frase = opciones[Math.floor(Math.random() * opciones.length)];
            } else if (porcentaje >= 40) {
                const opciones = [
                    "💰 Mercenario/a. Está acá por los cofres y los regalos. Si otro ofrece más gemas, arma las valijas.",
                    "🎁 Su lealtad depende estrictamente de cuántos monstruos nivel 3 maten por día.",
                    "🐀 Solo saluda por el chat cuando le pide recursos al banco. Interesado/a total.",
                    "🧳 Hoy te jura amor eterno, mañana amanece en el gremio enemigo 'para visitar a un amigo'.",
                    "⚖️ 50/50. Te ayuda si le conviene, pero si ve que la cosa se pone fea, finge demencia y no contesta.",
                    "👻 Modo fantasma: aparece mágicamente cuando hay recompensas para reclamar y vuelve a desaparecer.",
                    "💸 Lealtad a la venta al mejor postor. Hoy somos hermanos, mañana depende del botín.",
                    "🤷‍♂️ Hace lo mínimo e indispensable para que no le expulsen. Experto/a en sobrevivir sin esfuerzo.",
                    "🎭 Tiene una lealtad de cristal. Al primer reto de un R4, se ofende y amenaza con irse.",
                    "🛒 Viene al gremio como quien va al supermercado: agarra lo que necesita, no saluda a nadie y se va."
                ];
                frase = opciones[Math.floor(Math.random() * opciones.length)];
            } else if (porcentaje >= 15) {
                const opciones = [
                    "👀 Sospechoso/a. Lee el chat pero nunca participa. Probablemente sea una cuenta espía.",
                    "🏨 Usa el gremio de hotel. Entra a dormir con escudo de 24hs y no aporta ni una piedra.",
                    "🤐 En los KvK casualmente siempre 'se le corta el WiFi'. Falsa lealtad.",
                    "📸 Mucho cuidado, andan diciendo que saca capturas del chat y las pasa por privado a los enemigos.",
                    "🕵️‍♂️ Tiene más misterio que novela policial. Nadie sabe qué hace, cuándo entra, ni con quién habla.",
                    "🐍 Camaleón táctico. Te da la razón en el grupo, pero por privado le habla a la competencia.",
                    "🚷 Aporta tan poco que el sistema ya lo considera un NPC. Cero compromiso emocional.",
                    "🕳️ Es un agujero negro de recursos: pide de todo, no da nada y encima se queja de la gestión.",
                    "🚨 Alerta roja. Tiene un pie adentro y otro afuera. En cualquier momento aparece con otra etiqueta.",
                    "🤡 Finge compromiso, pero todos sabemos que si invaden la colmena, se va a hacer el dormido/a."
                ];
                frase = opciones[Math.floor(Math.random() * opciones.length)];
            } else {
                const opciones = [
                    "🐍 Traición inminente. Seguro ya está negociando pasar las coordenadas a otra alianza.",
                    "🚪 Tiene las valijas hechas y el chat abierto rogándole al líder del gremio enemigo que le acepte.",
                    "🔪 Si ve un rally en contra tuyo, se une al enemigo para asegurar las kills. Judas total.",
                    "🤑 Vende a su propia familia por un cofre mítico. Deberían expulsarle antes de que los queme a todos.",
                    "☠️ Peor que el enemigo es el traidor que come en tu mesa. Expulsión directa y sin escalas.",
                    "🚮 Su lealtad es tan tóxica que hasta los rivales desconfían. Un peligro andante para el grupo.",
                    "💣 Es una bomba de tiempo. Está esperando el peor momento posible para abandonar el barco y hundirlos.",
                    "🩸 No tiene sangre en las venas. Te sonríe en el chat mientras quema tus campamentos.",
                    "🕸️ Lleva meses tejiendo una red de engaños. Es el villano principal de esta temporada.",
                    "🐀 La definición gráfica de 'rata de alcantarilla'. Huyan antes de que les robe hasta los escudos de 4 horas."
                ];
                frase = opciones[Math.floor(Math.random() * opciones.length)];
            }

            const respuesta = `⚖️ *MEDIDOR DE LEALTAD* ⚖️\n\nEl compromiso de @${targetNumber} con el gremio es de: *${porcentaje}%*\n\n${frase}`;

            await chat.sendMessage(respuesta, { mentions: [targetIdRaw] });

        } catch (error) {
            console.error("Falla en !lealtad:", error);
            msg.reply("❌ Ocurrió un error al calcular la lealtad. El medidor explotó por tanta traición.");
        }
    }
}