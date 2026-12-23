module.exports = {
    name: '!horóscopo',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);

            if (!args[0]) {
                return msg.reply("🔮 Te faltó decirme el signo. Usá: *!horoscopo [signo]*");
            }

            const signoLimpio = args[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            
            const signosDiccionario = {
                'aries': 'Aries', 'tauro': 'Tauro', 'geminis': 'Géminis', 'cancer': 'Cáncer',
                'leo': 'Leo', 'virgo': 'Virgo', 'libra': 'Libra', 'escorpio': 'Escorpio',
                'sagitario': 'Sagitario', 'capricornio': 'Capricornio', 'acuario': 'Acuario', 'piscis': 'Piscis'
            };

            if (!signosDiccionario[signoLimpio]) {
                return msg.reply("❌ Ese signo no existe. Escribí uno válido.");
            }

            const nombreSignoOficial = signosDiccionario[signoLimpio];

            // Semilla diaria única por signo para que no cambie durante el día
            const hoy = new Date();
            const fechaString = `${hoy.getFullYear()}-${hoy.getMonth() + 1}-${hoy.getDate()}`;
            
            const semilla = fechaString + signoLimpio;
            let hash = 0;
            for (let i = 0; i < semilla.length; i++) {
                hash = (hash << 5) - hash + semilla.charCodeAt(i);
                hash |= 0; 
            }
            const randomDiario = Math.abs(hash);

            // --- GENERADOR DE AMOR --- (10 x 10 x 10 = 1,000 combinaciones)
            const amorSujeto = [
                "Los astros indican que hoy", "La energía de Venus resalta que", "Cupido anda rondando y",
                "El universo conspira para que", "Tu magnetismo personal está por las nubes, así que",
                "Hay una alineación extraña, lo que significa que", "Las cartas del destino muestran que",
                "Una luna favorable sugiere que", "Tu aura está muy receptiva hoy, por lo tanto",
                "Las vibras cósmicas te advierten que"
            ];
            const amorAccion = [
                "una persona de tu pasado intentará contactarte", "alguien de tu círculo cercano te mirará con otros ojos",
                "vas a recibir un mensaje que te dejará pensando", "tu relación actual necesitará un poco más de diálogo",
                "te vas a cruzar con alguien que cambiará tu perspectiva", "sentirás la necesidad de aislarte un poco",
                "habrá cierta tensión o malentendidos en el aire", "descubrirás un secreto que te tenían guardado",
                "es un momento ideal para invitar unos mates o un tereré", "tu encanto natural abrirá puertas inesperadas"
            ];
            const amorConsejo = [
                "así que mantené la mente abierta.", "pero no te confíes demasiado pronto.",
                "por lo tanto, pensá dos veces antes de responder.", "así que animate a dar el primer paso.",
                "pero recordá que tu paz mental es la prioridad.", "así que dejá que las cosas fluyan sin forzarlas.",
                "por ende, no tomes decisiones apresuradas hoy.", "así que mostrate tal cual sos, sin filtros.",
                "pero poné límites si sentís que te invaden.", "así que preparate para una linda sorpresa."
            ];

            // --- GENERADOR DE DINERO --- (1,000 combinaciones)
            const dineroSujeto = [
                "En el plano financiero,", "Mercurio retrógrado o directo, la realidad es que", 
                "Tus números de hoy marcan que", "Las finanzas astrológicas indican que",
                "Tu zona de la abundancia está activa, lo que significa que", "El karma económico dice que",
                "En cuanto a tu billetera,", "Los astros del trabajo sugieren que",
                "Tu suerte financiera hoy dicta que", "Las energías de Júpiter apuntan a que"
            ];
            const dineroAccion = [
                "se viene un gasto que no tenías en el radar", "una oportunidad de negocio brillante pasará frente a ti",
                "alguien te pedirá plata prestada", "vas a encontrar dinero donde no lo esperabas",
                "tu esfuerzo en ese proyecto empezará a dar frutos", "sentirás el impulso de hacer una compra innecesaria por internet",
                "un pago que venía demorado por fin se liberará", "es un buen momento para pedir un favor o cobrar una deuda",
                "una inversión riesgosa podría tentarte", "el trabajo en equipo te traerá beneficios económicos"
            ];
            const dineroConsejo = [
                "así que cuidá el bolsillo y evitá derrochar.", "por lo tanto, invertí con inteligencia.",
                "pero aprendé a decir que no si no te sobra.", "así que ahorrá esa plata para el futuro.",
                "pero no te duermas en los laureles, seguí esforzándote.", "así que cerrá las aplicaciones de compras por hoy.",
                "por ende, usá ese ingreso para tapar agujeros.", "así que hablá con seguridad y reclamá lo tuyo.",
                "pero consultá con alguien que sepa antes de meterte.", "así que mantené buenas relaciones con tu entorno."
            ];

            // --- GENERADOR DE SALUD --- (1,000 combinaciones)
            const saludSujeto = [
                "Sobre tu bienestar físico,", "Tu energía vital señala que", "El tarot de la salud marca que",
                "Tus defensas hoy muestran que", "El estrés acumulado indica que", "Tu cuerpo físico te está diciendo que",
                "En cuanto a tu estado de ánimo,", "Las estrellas advierten que", "El horóscopo de tu cuerpo revela que",
                "Tu ciclo de descanso sugiere que"
            ];
            const saludAccion = [
                "necesitás desconectarte urgente de las pantallas", "estás en tu punto máximo de vitalidad",
                "tu espalda y cuello te pasarán factura", "necesitás consumir más agua y menos cafeína",
                "un pequeño malestar podría molestarte por la tarde", "te sentirás con ganas de arrancar un nuevo deporte",
                "tu sistema digestivo pedirá comida más liviana", "la falta de horas de sueño te pondrá de mal humor",
                "tu mente estará muy acelerada y ansiosa", "sentirás una paz interior poco común"
            ];
            const saludConsejo = [
                "así que salí a dar una vuelta y respirá aire puro.", "por lo tanto, aprovechá para moverte duro hoy.",
                "así que mejorá tu postura en la silla urgente.", "pero no te automediques, si duele de verdad, consultá.",
                "así que comé algo sano y dejá los excesos.", "por ende, andá a dormir temprano esta noche.",
                "así que hacé unos ejercicios de estiramiento.", "pero tomate 10 minutos para relajar la mente.",
                "así que bajá un cambio y no te exijas de más.", "por lo tanto, disfrutá el momento y relajate."
            ];

            const coloresDb = ["Rojo pasión", "Azul marino", "Verde esmeralda", "Amarillo mostaza", "Blanco paz", "Negro elegante", "Violeta místico", "Naranja vibrante", "Gris plata", "Celeste cielo", "Turquesa", "Bordó"];

            // Armamos las combinaciones usando distintos desplazamientos (+1, +2, +3) para que no se repitan los índices
            const prediccionAmor = `${amorSujeto[randomDiario % amorSujeto.length]} ${amorAccion[(randomDiario + 1) % amorAccion.length]} ${amorConsejo[(randomDiario + 2) % amorConsejo.length]}`;
            const prediccionDinero = `${dineroSujeto[(randomDiario + 3) % dineroSujeto.length]} ${dineroAccion[(randomDiario + 4) % dineroAccion.length]} ${dineroConsejo[(randomDiario + 5) % dineroConsejo.length]}`;
            const prediccionSalud = `${saludSujeto[(randomDiario + 6) % saludSujeto.length]} ${saludAccion[(randomDiario + 7) % saludAccion.length]} ${saludConsejo[(randomDiario + 8) % saludConsejo.length]}`;
            
            const colorSuerte = coloresDb[(randomDiario + 9) % coloresDb.length];
            const numeroSuerte = (randomDiario % 99) + 1;

            const authorId = msg.author || msg.from;
            const authorUser = authorId.split('@')[0];

            const respuesta = `🔮 *HORÓSCOPO DIARIO: ${nombreSignoOficial.toUpperCase()}* 🔮\n\n` +
                            `@${authorUser}, esto deparan los astros para hoy:\n\n` +
                              `❤️ *Amor:* ${prediccionAmor}\n\n` +
                              `💰 *Dinero:* ${prediccionDinero}\n\n` +
                              `🏥 *Salud:* ${prediccionSalud}\n\n` +
                              `🎨 *Color:* ${colorSuerte} | 🔢 *Número:* ${numeroSuerte}`;

            await chat.sendMessage(respuesta, { mentions: [authorId] });

        } catch (error) {
            console.error("Falla en !horoscopo:", error);
            msg.reply("❌ Ocurrió un error interno al armar el mensaje.");
        }
    }
}