module.exports = {
    name: '!horoscopo',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);

            if (!args[0]) {
                return msg.reply("🔮 Te faltó decirme el signo. Usá: *!horoscopo [signo]*");
            }

            const signoLimpio = args[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            
            const signosDiccionario = {
                'aries': 'Aries',
                'tauro': 'Tauro',
                'geminis': 'Géminis',
                'cancer': 'Cáncer',
                'leo': 'Leo',
                'virgo': 'Virgo',
                'libra': 'Libra',
                'escorpio': 'Escorpio',
                'sagitario': 'Sagitario',
                'capricornio': 'Capricornio',
                'acuario': 'Acuario',
                'piscis': 'Piscis'
            };

            if (!signosDiccionario[signoLimpio]) {
                return msg.reply("❌ Ese signo no existe. Escribí uno válido.");
            }

            const nombreSignoOficial = signosDiccionario[signoLimpio];

            const hoy = new Date();
            const fechaString = `${hoy.getFullYear()}-${hoy.getMonth() + 1}-${hoy.getDate()}`;
            
            const semilla = fechaString + signoLimpio;
            let hash = 0;
            for (let i = 0; i < semilla.length; i++) {
                hash = (hash << 5) - hash + semilla.charCodeAt(i);
                hash |= 0; 
            }
            const randomDiario = Math.abs(hash);

            const amorDb = [
                "Hoy es un día para dar el primer paso. No te quedes esperando.",
                "Cuidado con los malentendidos, pensá dos veces antes de enviar ese mensaje.",
                "Una persona del pasado podría reaparecer. Mantené la guardia alta.",
                "La conexión con tu entorno está en su mejor momento, aprovechá para socializar.",
                "El amor propio es tu prioridad hoy. Ponete esa ropa con la que te sentís bien y disfrutá tu espacio.",
                "Hay cierta tensión en el ambiente. Evitá discusiones innecesarias en el grupo o en casa.",
                "Alguien te está mirando de reojo, pero vos estás más enfocado en tus propios asuntos.",
                "Ese visto clavado no es personal, a veces la gente también tiene una vida ocupada.",
                "Excelente jornada para invitar a alguien a tomar unos mates o un tereré y charlar de la vida.",
                "Cupido está con mala puntería hoy. Mejor esquivá cualquier intento de coqueteo y concentrate en lo tuyo.",
                "Un detalle inesperado te va a sacar una sonrisa. Valorá las pequeñas cosas.",
                "Estás atrayendo buenas energías. Alguien nuevo podría entrar a tu círculo de confianza."
            ];
            
            const dineroDb = [
                "Evitá gastos innecesarios, se viene un pago imprevisto en los próximos días.",
                "Buena racha para los negocios, para pedir un favor o buscar nuevas oportunidades.",
                "Ese proyecto que tenías pausado, o ese código que te daba error, empieza a mostrar señales de vida.",
                "Ojo con las compras impulsivas en internet.",
                "Día ideal para organizar tus finanzas y empezar a tachar deudas.",
                "La suerte está de tu lado. Podrías recibir un ingreso que no estabas esperando.",
                "El universo dice que no es el mejor momento para suscribirse a más plataformas. Aguantá con lo que tenés.",
                "Una idea de emprendimiento te va a dar vueltas en la cabeza. Anotala, tiene futuro.",
                "Cuidá la billetera, hoy tenés el impulso de gastar en juegos o microtransacciones que realmente no necesitás.",
                "Se aproxima una buena oportunidad académica o laboral, estate atento a las notificaciones.",
                "Día clave para invertir en tu educación o en herramientas que te hagan crecer profesionalmente.",
                "Cuidado con prestar plata hoy, es muy probable que no la vuelvas a ver en un buen tiempo."
            ];
            
            const saludDb = [
                "Tanta pantalla te está pasando factura. Salí a caminar y aflojá la vista.",
                "Tu energía está por las nubes, aprovechá para hacer eso que venís posponiendo.",
                "Cuidado con el estrés, tomate 10 minutos para respirar y desconectar el cerebro.",
                "Dormí más horas, tu cuerpo te está pidiendo un buen descanso a gritos.",
                "Excelente vitalidad, ideal para arrancar un nuevo hábito saludable.",
                "Cuidado con los excesos o comidas pesadas. Tu estómago te pide tregua hoy.",
                "La postura frente a la PC te está matando la espalda. Enderezate un poco, por favor.",
                "El clima pesado te puede jugar una mala pasada. Mantenete hidratado y a la sombra.",
                "Estás consumiendo demasiada información tóxica. Hacé un detox de redes sociales por hoy.",
                "Un poco de ejercicio no te vendría mal. Aunque sea levantate a buscar agua más seguido.",
                "Cuidado con los cambios bruscos de temperatura o las lluvias sorpresa al salir.",
                "Hoy es un buen día para mimarte. Escuchá música, relajá y andá a dormir temprano."
            ];
            
            const coloresDb = ["Rojo", "Azul", "Verde", "Amarillo", "Blanco", "Negro", "Violeta", "Naranja", "Gris", "Celeste"];

            const prediccionAmor = amorDb[randomDiario % amorDb.length];
            const prediccionDinero = dineroDb[(randomDiario + 1) % dineroDb.length];
            const prediccionSalud = saludDb[(randomDiario + 2) % saludDb.length];
            const colorSuerte = coloresDb[(randomDiario + 3) % coloresDb.length];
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