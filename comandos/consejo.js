//---------------SECCION !CONSEJO--------------//

module.exports = {
    name: '!consejo',
    execute: async (msg, client, args) => {
        const bancoDeConsejos = [
            "Aprende a decir no: Proteger tu tiempo y energía es vital para evitar el agotamiento emocional.",
            "Evita tomar decisiones enojado: Respira profundamente durante al menos diez segundos antes de responder a una situación difícil.",
            "Sé amable contigo mismo: No te juzgues con más dureza de lo que juzgarías a tu mejor amigo.",
            "Optimiza tu descanso: Mantén horarios regulares de sueño y aleja las pantallas al menos 30 minutos antes de dormir.",
            "Mantente hidratado: Lleva siempre contigo una botella de agua para recordar beber líquido constantemente durante el día.",
            "Aplica la regla de los dos minutos: Si una actividad pendiente toma menos de dos minutos, hazla inmediatamente en lugar de agendarla.",
            "Escribe tus pendientes: Vaciar tu mente en papel o en una aplicación reduce los niveles de ansiedad y el estrés del subconsciente.",
            "Sé tú mismo sin importarte lo que otros piensen de ti.",
            "Apunta siempre alto en tus aspiraciones.",
            "Acostúmbrate a hacer cosas que te disgusten.",
            "Nunca pierdas la esperanza.",
            "Menos es más: Aplica esta regla para casi todo aquello sobre lo que tengas dudas en relación a la cantidad ideal.",
            "Evita a la gente tóxica: Esa gente que sólo sabe quejarse y ver las cosas por su lado negativo.",
            "Se lo más sociable que puedas: La timidez no te traerá nada bueno. Conoce nuevas personas, habla con ellas, descubre sus aficiones y aspiraciones.",
            "Lucha por algo que realmente te merezca la pena.",
            "Determina con claridad tus prioridades en la vida.",
            "Sé detallista con los que te quieren.",
            "Trata a los demás como te gustaría ser tratado.",
            "Vive en el ahora: Olvídate del pasado. No pienses en el futuro. Lo único que realmente importa es el ahora.",
            "Escucha para comprender, no para responder: Evita planear tu respuesta mientras la otra persona todavía está hablando.",
            "Valida las emociones de los demás: Antes de dar un consejo, reconoce lo que la otra persona siente.",
            "Pide aclaraciones si dudas: Asumir intenciones ajenas suele ser la causa principal de los malos entendidos.",
            "Lee un artículo o página al día: El conocimiento constante y acumulado genera grandes cambios a largo plazo.",
            "Acepta el error como un dato: Equivocarse no es un fracaso, sino una señal de lo que debes corregir.",
            "Consulta con tu almohada: Si la decisión es importante, duerme antes de actuar; el sueño procesa las emociones.",
            "Cambia de entorno: Si te bloqueas, camina por un lugar diferente para estimular nuevas conexiones neuronales.",
            "Abúrrete de vez en cuando: Deja la mente en blanco sin mirar pantallas; el aburrimiento es el motor de la creatividad.",
            "Celebra los micro-avances: Reconocer el progreso diario, por pequeño que sea, mantiene alta la motivación a largo plazo.",
            "No te tomes nada como algo personal: Las acciones de los demás son un reflejo de su propia realidad, no de tu valor.",
            "Identifica tus picos de energía: Descubre si eres más productivo por la mañana o por la noche y pon ahí tus tareas difíciles.",
            "Aprende a identificar tus vampiros energéticos: Limita el tiempo que pasas con personas o actividades que te dejan exhausto.",
            "Duerme una siesta corta si la necesitas: Veinte minutos de descanso a mitad del día resetean tu cerebro sin romper el ciclo nocturno.",
            "Compárate solo con tu versión de ayer: Medir tu éxito usando la vida de los demás es una trampa injusta para ti.",
            "Cambia el (tengo que) por el (elijo hacer): Modificar tu lenguaje interno te devuelve el control sobre tus responsabilidades.",
            "Invierte en experiencias, no solo en objetos: Los recuerdos y los viajes aportan más felicidad a largo plazo que los bienes materiales.",
            "Busca mentores en las áreas que deseas mejorar: Aprender de la experiencia de otros te ahorra años de errores y frustraciones.",
            "Aprende una palabra nueva cada semana: Usarla en tus conversaciones enriquece tu vocabulario y mantiene el cerebro joven y ágil.",
            "Evita el exceso de información: Elige solo dos o tres fuentes de noticias fiables y limita su consumo a un momento específico del día.",
            "Agradece en lugar de pedir perdón Cambia el: Disculpa por llegar tarde, por un: Gracias por esperarme, transforma la culpa en gratitud.",
            "No compres por impulso en internet: Deja los artículos en el carrito de compras durante 48 horas antes de pagar para enfriar la emoción",     
            "Aprende a delegar tareas: No cargues con todo el peso; confía en las capacidades de tu equipo o de tu familia para aliviar tu carga."
        ];

        const consejoElegido = bancoDeConsejos[Math.floor(Math.random() * bancoDeConsejos.length)];
        msg.reply(`🔮 *Consejo del día:* ${consejoElegido}`);
    }
}
