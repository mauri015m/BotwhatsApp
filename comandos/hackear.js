module.exports = {
    name: '!hackear',
    execute: async (msg, client, args) => {
        try {
            const chat = await client.getChatById(msg.from);
            const mentions = await msg.getMentions();

            if (mentions.length === 0) {
                return msg.reply("❌ ¡Tenés que etiquetar al objetivo!\nEjemplo: *!hackear @usuario*");
            }

            const victima = mentions[0];
            const victimaId = victima.id._serialized;
            const victimaNum = victima.id.user || victimaId.split('@')[0];

            await chat.sendMessage(`💻 *INICIANDO PROTOCOLO DE HACKEO* 💻\n\nFijando objetivo: @${victimaNum}...\n[██████░░░░] 60% Bypaseando firewall y leyendo chats privados...`, { mentions: [victimaId] });

            setTimeout(async () => {
                // 🔑 LISTA AMPLIADA DE CONTRASEÑAS
                const contraseñas = [
                    "amoamimami123", "extrañoamiaex", "123456", "elpepe", "pancito", 
                    "admin123", "quieronovio", "password", "soylindo123", 
                    "heladogratis", "teamoamor", "12345678", "gatitos123",
                    "t1tropasmaster", "escudo24hs", "ballenatriste", "ganemosbaron",
                    "mipasswordesfacil", "contraseña1", "aguante_may", "no_me_quemen",
                    "diosdelaguerra", "cero_tropas", "oro_gratis_2026", "ayuda_r4"
                ];
                
                // 💳 LISTA AMPLIADA DE SUSCRIPCIONES
                const suscripciones = [
                    "Tinder Premium (0 matches este año)",
                    "Suscripción VIP a club de fans de patas sudadas",
                    "Foro: 'Cómo recuperar a mi ex en 10 días'",
                    "OnlyFans de Shrek",
                    "Páginas de dudosa procedencia (Categoría: Milfs)",
                    "Curso online de seducción (Nivel: Fracasado)",
                    "Club de fans secreto de Chayanne",
                    "YouTube Premium (pagado con la tarjeta de la abuela)",
                    "WinRAR (es la única persona en el mundo que lo compró)",
                    "App Premium de Astrología para ver su compatibilidad con su ex",
                    "Spotify Premium (solo escucha audios de motivación personal)",
                    "Badoo Premium (buscando un milagro desesperadamente)",
                    "PedidosYa Plus (porque pide comida chatarra 5 veces a la semana)",
                    "Curso de 'Cómo ser un macho alfa' de un gurú de dudosa reputación",
                    "Suscripción a Disney+ (solo para ver Violetta en secreto)",
                    "App de ejercicios en casa (abierta por última vez en enero de 2021)",
                    "Página de amarres, tarot y magia blanca online (renovación automática)",
                    "Revista digital de chismes de famosos de los 90s",
                    "Foro de debate: 'Por qué la Tierra es plana y nos mienten'",
                    "Pase VIP de Lords Mobile pagado con ahorros ocultos de la billetera virtual",
                    "Alarma automática que le avisa 5 minutos antes de que expire el escudo",
                    "Suscripción mensual a 'Guías de cómo no estamparse contra una trampa'",
                    "Canal de Telegram pirata para ver películas en pésima calidad",
                    "Plataforma de streaming trucha que se corta cada 5 minutos",
                    "Grupo de autoayuda para adictos a gastar gemas en aceleradores"
                ];

                // 📁 LISTA AMPLIADA DE ARCHIVOS OCULTOS
                const archivosOcultos = [
                    "1.5 GB de fotos comprometedoras de pies 🦶",
                    "Capturas de WhatsApp llorándole a su ex a las 3 AM 😭",
                    "Audios cantando 'Soy una serpiente' en la ducha 🐍",
                    "Mensajes guardados de su ex que todavía lee mientras llora de noche 💔",
                    "Fotos de potes de helado vacíos comidos de madrugada 🍦",
                    "Historial de búsquedas: '¿Cómo chamuyar sin dar cringe?' 😬",
                    "Carpeta 'Trabajo Práctico' que en realidad está llena de memes 📁",
                    "Historial de Netflix lleno de novelas turcas románticas 📺",
                    "Audios de voz practicando cómo pedir comida por teléfono 📞",
                    "Búsquedas: '¿Cómo saber si le gusto o solo es amable?' 🤡",
                    "Fotos con Photoshop mal hecho para fingir que va al gimnasio 💪",
                    "Capturas de indirectas que nunca se animó a subir a sus estados 📱",
                    "Un Excel con excusas inventadas para cancelar planes a última hora 📝",
                    "100 intentos de selfie intentando marcar la mandíbula frente al espejo 📸",
                    "Notas de texto con discusiones imaginarias que ganó en la ducha 🚿",
                    "Capturas de pantalla de los estados de su crush de hace dos años 👀",
                    "Un Excel titulado 'Mis Deudas' que tiene más de 500 páginas 💸",
                    "Borradores de TikTok haciendo bailes que nunca se animó a subir 💃",
                    "Fotos editadas con Paint donde se puso al lado de su amor platónico 🖼️",
                    "Historial de Google: '¿Por qué mi perro me ignora y prefiere a mi mamá?' 🐶",
                    "Videos llorando con canciones de fondo 🎶",
                    "Fotos de comidas quemadas que intentó hacer pasar por 'gourmet' 🍳",
                    "Historial de YouTube: 'Música triste para llorar bajo la lluvia (10 horas)' 🌧️",
                    "Un bloc de notas con excusas preparadas por si lo queman en Lords Mobile 🏰",
                    "Capturas de pantalla de cuando tuvo más de 100k de poder por primera vez 🥲",
                    "Carpeta secreta titulada 'Estrategias de Barón' que solo tiene memes de Gatos 🐱",
                    "Borrador de carta de renuncia dramática dirigida a los R4 del gremio 📜",
                    "Historial con tutoriales de YouTube de 'Cómo activar el escudo antes del impacto' ⏱️",
                    "Fotos de su cara de terror cuando vio que le venía un rally lleno de T5 😱"
                ];
                
                const ipAleatoria = `192.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 255)}`;

                const randomPass = contraseñas[Math.floor(Math.random() * contraseñas.length)];
                const randomSub = suscripciones[Math.floor(Math.random() * suscripciones.length)];
                const randomFile = archivosOcultos[Math.floor(Math.random() * archivosOcultos.length)];

                const hackResult = `✅ *ACCESO CONCEDIDO - DATOS EXTRAÍDOS* ✅\n\n` +
                                   `👤 *Objetivo:* @${victimaNum}\n` +
                                   `🌐 *Dirección IP:* ${ipAleatoria}\n` +
                                   `🔑 *Última contraseña:* ${randomPass}\n` +
                                   `💳 *Suscripciones Activas:* ${randomSub}\n\n` +
                                   `📁 *Análisis de Archivos Ocultos:*\n` +
                                `⚠️ _Se encontraron ${randomFile}_\n\n` +
                                `📲 _Subiendo todos estos datos al grupo para su burla pública... Completado._`;

                await chat.sendMessage(hackResult, { mentions: [victimaId] });
            }, 3500);

        } catch (error) {
            console.error("Falla en !hackear:", error);
            msg.reply("❌ Error 404: El firewall de la víctima es demasiado fuerte (o el bot se rompió).");
        }
    }
}