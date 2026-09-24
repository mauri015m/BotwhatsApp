//---------------SECCION !CHISTE--------------//
        
module.exports = {
    name: '!chiste',
    execute: async (msg, client, args) => {
        const bancoDeChistes = [
            "¿Qué hace un mudo bailando?¡Una mudanza!",
            "¿Cuál es el baile favorito del tomate? ¡La salsa!",
            "¿Tienen libros sobre el cansancio?— Sí, pero ahora están agotados.",
            "¿Cómo se despiden los químicos?— Ácido un placer.",
            "¿Qué hace una vaca pensando? Leche concentrada.",
            "¿Qué hace una abeja en el gimnasio? ¡Zum-ba!",
            "¿Cuál es el café más peligroso del mundo? El ex-preso.",
            "¿Qué le dice un huevo a la sartén? Me tenés frito.",
            "¿Cómo estornuda un tomate? ¡Keeeétchup!",
            "¿Por qué los pájaros vuelan hacia el sur en invierno? Porque caminar sería demasiado largo.",
            "¿Qué hace un perro con un taladro? Taladrando.",
            "¿Qué hace un astronauta si se aburre? Busca espacio.",
            "¿Por qué el WiFi fue al psicólogo? Porque no encontraba la conexión.",
            "¿Por qué los estadounidenses son malos jugadores de ajedrez? Porque perdieron dos torres.",
            "A mis parientes mayores les gustaba burlarse de mí en las bodas, diciendo:¡Tú serás el siguiente!. Pero dejaron de hacerlo enseguida cuando empecé a hacer lo mismo yo en los funerales.",
            "Su humor era tan negro que le disparaba la policía.",
            "El humor negro es como los esclavos, hoy en día muy pocos tenemos uno.",
            "¿Conoces la frase la basura de un hombre es el tesoro de otro? Maravilloso dicho, horribl e manera de descubrir que fuiste adoptado."
        ];

        const chisteElegido = bancoDeChistes[Math.floor(Math.random() * bancoDeChistes.length)];
        msg.reply(`😂 *Chiste del momento:* \n\n${chisteElegido}`);
    }
} 