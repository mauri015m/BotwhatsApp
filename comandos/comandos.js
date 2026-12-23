const CATEGORIAS = {
    rpg: {
        titulo: '⚔️ *RPG Y ECONOMÍA*',
        alias: ['economia', 'eco', 'tienda'],
        lineas: [
            '🪪 *!perfil*: Muestra tu nivel, XP, monedas y trabajos restantes de hoy.',
            '🛠️ *!trabajo [rubro]*: 1 interacción (hasta 5/rubro · 20/día) con nivel de rubro.',
            '🕵️ *!robar @usuario*: Robo silencioso (30s) con cooldown de 30m y alarma condicional.',
            '🔫 *!kill @usuario [1-10]*: Disparo o ráfaga contra chalecos usando balas del pack.',
            '🎁 *!regalar @usuario [ítem]*: Regala un ítem de tu inventario a otro integrante.',
            '🛒 *!tienda*: Genera tu enlace web (30m) con descuentos por nivel y buffos de 2h.',
            '🎒 *!inventario*: Muestra tus ítems, durabilidad y contador de buffos activos.',
            '🪙 *!darmonedas @usuario [±monto]*: _(Admin)_ Agrega o quita monedas.'
        ]
    },
    entretenimiento: {
        titulo: '🎲 *ENTRETENIMIENTO*',
        alias: ['juegos', 'fun', 'social'],
        lineas: [
            '🎬 *!adivina*: Adivina la película por emojis (30s · +2 monedas/acierto).',
            '📊 *!adivina ranking*: Muestra el top semanal (+50 monedas al Top 1).',
            '🎰 *!sorteo [nombre, nombre...]*: Ruleta animada en GIF.',
            '🔮 *!bola8 [pregunta]*: La bola mágica responde.',
            '🎭 *!chiste*: Humor para pasar el rato.',
            '❤️ *!compatibilidad [@user]*: Test de amor grupal.',
            '💘 *!formar pareja*: Cupido elige a dos integrantes.',
            '🏆 *!top [tema | monedas | xp]*: Top 10 del grupo o rankings RPG.',
            '🌈 *!gay [@usuario]*: Medidor de orgullo.',
            '🎌 *!otaku [@usuario]*: Nivel de fanatismo por el anime.',
            '🤫 *!chisme*: Rumores del gremio.',
            '🔫 *!ruleta*: Dispara a un integrante al azar (50/50).',
            '🧑‍💻 *!hackear [@usuario]*: Expone secretos de alguien.',
            '✨ *!horoscopo [signo]*: Predicciones diarias.'
        ]
    },
    utilidades: {
        titulo: '⚙️ *UTILIDADES Y AUDIOS*',
        alias: ['funcionales', 'util', 'audios'],
        lineas: [
            '🖼️ *!sticker*: Respondé a foto/video para crear sticker.',
            '💡 *!consejo*: Un tip aleatorio (o indirecta).',
            '⏰ *!evento [hs] [int] [msj]*: Avisos recurrentes.',
            '🔔 *!recordatorio [min] [msj]*: Alarma programada.',
            '',
            '🎙️ *AUDIOS Y RESPUESTAS AUTOMÁTICAS*',
            '_Reacciona a palabras clave:_ buen dia, buenas noches, hola, amor, feliz cumple, navidad, jajaja, triste, ganamos, miedo, negro, serpiente, were, may...'
        ]
    },
    lords: {
        titulo: '🏰 *LORDS MOBILE*',
        alias: ['lm', 'gremio'],
        lineas: [
            '🗡️ *!rally*: Llama a todos recordando el orden.',
            '🛡️ *!lealtad [@usuario]*: Medidor de traición.',
            '🐉 *!monstruo [nombre]*: Guía de héroes para cazar.',
            '🌾 *!rss*: Guía para pedir recursos a los bancos.',
            '🏹 *!caceria [meta]*: Procesa el Excel (.xlsx) de cacería semanal.',
            '⚔️ *!controlkills*: Procesa el Excel (.xlsx) de kills semanales.',
            '🚨 *!forzar [evento]*: _(Admin)_ Dispara alerta manual de infierno.'
        ]
    }
};

const INFO_COMANDOS = {
    // RPG
    perfil: {
        titulo: '🪪 !perfil',
        uso: '!perfil',
        detalle: 'Muestra tu nivel RPG (1 a 5), XP acumulada, saldo de monedas y cuántos intentos de trabajo te quedan hoy.'
    },
    trabajo: {
        titulo: '🛠️ !trabajo [rubro]',
        uso: '!trabajo mineria | busqueda | patrulla | pesca | caza',
        detalle:
            'Inicia una interacción de trabajo en el rubro elegido. Al terminar el tiempo, el bot te avisa automáticamente con el botín, las monedas y la XP ganada.\n' +
            '• Límite diario: 20 intentos totales (máximo 5 por cada rubro).\n' +
            '• Niveles de rubro (1 a 5): suman bonus a las ganancias y en nivel 5 tenés 30% de chance de sacar doble ítem.'
    },
    robar: {
        titulo: '🕵️ !robar @usuario',
        uso: '!robar @usuario',
        detalle:
            'Intenta robar entre 10% y 30% de las monedas de otro integrante si no escribe nada en el grupo durante 30 segundos.\n' +
            '• Si la víctima escribe antes de los 30s, el robo se frustra y NO se gasta su alarma.\n' +
            '• Si no habla y tiene una Alarma Antirrobos, la alarma bloquea el robo y gasta 1 uso.\n' +
            '• Cooldowns: 90s para volver a robar y 30m de protección para la víctima.'
    },
    kill: {
        titulo: '🔫 !kill @usuario [cantidad]',
        uso: '!kill @usuario  |  !kill @usuario 5',
        detalle:
            'Ataca a otro integrante usando tu arma equipada y balas de tu inventario (las armas no se desgastan).\n' +
            '• Sin arma: solo ataque físico de broma, sin robo.\n' +
            '• Contra chaleco: las balas se consumen según el arma y el nivel del chaleco. Podés tirar ráfagas de 2 a 10 tiros si tiene chaleco.\n' +
            '• Sin chaleco (o al romperlo): roba 10% (pistola), 20% (escopeta) o 30% (rifle). Máximo 5 robos seguidos sobre la misma víctima antes de un cooldown de 2h.'
    },
    regalar: {
        titulo: '🎁 !regalar @usuario [ítem]',
        uso: '!regalar @usuario pistola  |  !regalar @usuario chaleco',
        detalle: 'Transfiere 1 unidad de un ítem de tu inventario (armas, chalecos, bonificadores o regalos) a otro integrante.'
    },
    tienda: {
        titulo: '🛒 !tienda',
        uso: '!tienda',
        detalle:
            'Te genera un enlace personal (válido por 30 minutos) para abrir la tienda web del gremio.\n' +
            '• Podés comprar armas, packs de 10 balas, chalecos, alarmas, alcancía, regalos y pociones.\n' +
            '• Según tu nivel general de XP obtenés descuentos automáticos.\n' +
            '• Desde tu inventario web podés activar buffos (XP +100% / Monedas +50% por 2h) y revender ítems.'
    },
    inventario: {
        titulo: '🎒 !inventario',
        uso: '!inventario',
        detalle:
            'Muestra tu saldo de monedas, los ítems de tienda que tenés guardados, la durabilidad restante de chalecos/alarmas y el tiempo restante de tus buffos activos.'
    },
    darmonedas: {
        titulo: '🪙 !darmonedas @usuario [±monto]',
        uso: '!darmonedas @usuario 100  |  !darmonedas @usuario -50',
        detalle: 'Comando exclusivo para administradores autorizados (`ADMIN_RPG_IDS`). Suma o descuenta monedas respetando el saldo mínimo 0.'
    },

    // Lords Mobile
    rally: {
        titulo: '🗡️ !rally',
        uso: '!rally',
        detalle: 'Envía un aviso al grupo llamando a todos para coordinar el rally y recordar el orden correspondiente.'
    },
    lealtad: {
        titulo: '🛡️ !lealtad [@usuario]',
        uso: '!lealtad  |  !lealtad @usuario',
        detalle: 'Mide el porcentaje de lealtad (o traición) hacia el gremio de la persona etiquetada o de quien envía el comando.'
    },
    monstruo: {
        titulo: '🐉 !monstruo [nombre]',
        uso: '!monstruo <nombre>',
        detalle: 'Muestra la guía rápida de héroes recomendados para cazar el monstruo de Lords Mobile que indiques.'
    },
    rss: {
        titulo: '🌾 !rss',
        uso: '!rss',
        detalle: 'Muestra la guía con el formato correcto para pedir recursos (comida, piedra, madera, mineral u oro) a los bancos del gremio.'
    },
    caceria: {
        titulo: '🏹 !caceria [meta]',
        uso: 'Adjuntá un .xlsx y escribí !caceria 56',
        detalle: 'Procesa el archivo Excel de cacería, arma el Top 10 y lista deudores respetando la lista de exentos.'
    },
    controlkills: {
        titulo: '⚔️ !controlkills',
        uso: 'Adjuntá un .xlsx y escribí !controlkills',
        detalle: 'Procesa el Excel de kills semanales, calcula el total del gremio, Top 10 y deudores bajo la meta.'
    },
    forzar: {
        titulo: '🚨 !forzar [evento]',
        uso: '!forzar Caza de Monstruos',
        detalle: 'Envía una alerta manual de infierno al webhook local (`localhost:3000/api/notificar-infierno`).'
    },

    // Entretenimiento
    adivina: {
        titulo: '🎬 !adivina',
        uso: '!adivina  |  !adivina ranking',
        detalle:
            'Inicia una ronda de 30 segundos para adivinar una película por emojis (cooldown de 60s entre rondas).\n' +
            '• Acierto: +1 punto y +2 monedas (se potencia con Poción de Monedas, máx. 10 pagos/día).\n' +
            '• Cierre semanal (domingos 20:00): el Top 1 gana +50 monedas y se reinicia el ranking.'
    },
    sorteo: {
        titulo: '🎰 !sorteo',
        uso: '!sorteo nombre1, nombre2, nombre3',
        detalle: 'Arma una ruleta animada en GIF y elige un ganador al azar entre los nombres que separes por comas.'
    },
    bola8: {
        titulo: '🔮 !bola8',
        uso: '!bola8 <pregunta>',
        detalle: 'Responde cualquier pregunta de sí/no al azar al estilo de la bola mágica.'
    },
    chiste: {
        titulo: '🎭 !chiste',
        uso: '!chiste',
        detalle: 'Cuenta un chiste aleatorio para cortar el aburrimiento en el grupo.'
    },
    compatibilidad: {
        titulo: '❤️ !compatibilidad [@usuario]',
        uso: '!compatibilidad @usuario',
        detalle: 'Calcula un porcentaje aleatorio de compatibilidad amorosa con la persona que etiquetes.'
    },
    'formar pareja': {
        titulo: '💘 !formar pareja',
        uso: '!formar pareja',
        detalle: 'Elige dos integrantes al azar del grupo y los empareja.'
    },
    pareja: {
        titulo: '💘 !formar pareja',
        uso: '!formar pareja',
        detalle: 'Elige dos integrantes al azar del grupo y los empareja.'
    },
    top: {
        titulo: '🏆 !top [tema | monedas | xp]',
        uso: '!top <tema>  |  !top monedas  |  !top xp',
        detalle: 'Genera un ranking Top 10 aleatorio del grupo o consulta los rankings RPG reales (con premio diario de +12 monedas al #1 a las 23:59).'
    },
    gay: {
        titulo: '🌈 !gay [@usuario]',
        uso: '!gay  |  !gay @usuario',
        detalle: 'Medidor humorístico de porcentaje para vos o para la persona etiquetada.'
    },
    otaku: {
        titulo: '🎌 !otaku [@usuario]',
        uso: '!otaku  |  !otaku @usuario',
        detalle: 'Mide el nivel de fanatismo por el anime de quien elijas.'
    },
    chisme: {
        titulo: '🤫 !chisme',
        uso: '!chisme',
        detalle: 'Suelta un rumor o chisme aleatorio del gremio.'
    },
    ruleta: {
        titulo: '🔫 !ruleta',
        uso: '!ruleta',
        detalle: 'Ruleta rusa con 50/50 de probabilidad para dispararle a un integrante al azar.'
    },
    hackear: {
        titulo: '🧑‍💻 !hackear [@usuario]',
        uso: '!hackear @usuario',
        detalle: 'Broma que simula hackear a un compañero y exponer "secretos" aleatorios.'
    },
    horoscopo: {
        titulo: '✨ !horoscopo [signo]',
        uso: '!horoscopo <signo>',
        detalle: 'Muestra la predicción diaria para el signo zodiacal que indiques.'
    },

    // Utilidades
    sticker: {
        titulo: '🖼️ !sticker',
        uso: 'Respondé a una foto o video corto con !sticker',
        detalle: 'Convierte la imagen o video al que respondas en un sticker de WhatsApp.'
    },
    consejo: {
        titulo: '💡 !consejo',
        uso: '!consejo',
        detalle: 'Envía un consejo aleatorio (o una indirecta) al chat.'
    },
    evento: {
        titulo: '⏰ !evento',
        uso: '!evento [horas] [intervalo] [mensaje]',
        detalle: 'Programa avisos automáticos recurrentes en el grupo para no olvidarse de eventos o actividades.'
    },
    recordatorio: {
        titulo: '🔔 !recordatorio',
        uso: '!recordatorio [minutos] [mensaje]',
        detalle: 'Crea una alarma puntual que te avisa en el chat después de los minutos indicados.'
    }
};

function normalizarTexto(entrada = '') {
    return String(entrada || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/^!+/, '')
        .trim();
}

function normalizarCategoria(entrada = '') {
    const limpio = normalizarTexto(entrada);
    if (!limpio) return null;
    if (CATEGORIAS[limpio]) return limpio;

    for (const [clave, cfg] of Object.entries(CATEGORIAS)) {
        if (cfg.alias.includes(limpio)) {
            return clave;
        }
    }
    return null;
}

function buscarInfoComando(args = []) {
    if (!args.length) return null;

    const sinInfo = args.filter((a) => normalizarTexto(a) !== 'info');
    const frase = normalizarTexto(sinInfo.join(' '));
    const primero = normalizarTexto(sinInfo[0]);

    if (INFO_COMANDOS[frase]) return INFO_COMANDOS[frase];
    if (INFO_COMANDOS[primero]) return INFO_COMANDOS[primero];

    return null;
}

module.exports = {
    name: '!comandos',
    execute: async (msg, client, args = []) => {
        try {
            if (!args.length) {
                const menu =
                    `✨ 🤖 *CENTRAL DE COMANDOS* 🤖 ✨\n` +
                    `════════════════════\n\n` +
                    `Elegí una categoría:\n` +
                    `• \`!comandos rpg\` — perfil, trabajo, robo, kill, regalos, tienda e inventario\n` +
                    `• \`!comandos entretenimiento\` — juegos, tops y medidores\n` +
                    `• \`!comandos utilidades\` — stickers, eventos, recordatorios y audios\n` +
                    `• \`!comandos lords\` — rally, lealtad, monstruos, RSS y reportes\n\n` +
                    `💡 _¿Dudas con alguno? Usá \`!comandos <nombre> info\` (ej: \`!comandos robar info\`)._\n` +
                    `_Atajos: economia, juegos, funcionales, lm._`;

                await msg.reply(menu);
                return;
            }

            const pideInfoExplicito = args.some((a) => normalizarTexto(a) === 'info');

            if (pideInfoExplicito) {
                const info = buscarInfoComando(args);
                if (info) {
                    const textoInfo =
                        `📖 *AYUDA DE COMANDO*\n` +
                        `════════════════════\n\n` +
                        `*${info.titulo}*\n` +
                        `📌 *Uso:* \`${info.uso}\`\n\n` +
                        `${info.detalle}\n\n` +
                        `_Volvé con \`!comandos\` para ver las categorías._`;

                    await msg.reply(textoInfo);
                    return;
                }

                await msg.reply(
                    `❓ No encontré información para ese comando.\n` +
                    `Probá con \`!comandos\` para ver la lista completa.`
                );
                return;
            }

            const categoriaKey = normalizarCategoria(args[0]);
            if (categoriaKey) {
                const cat = CATEGORIAS[categoriaKey];
                const texto =
                    `✨ 🤖 *CENTRAL DE COMANDOS* 🤖 ✨\n` +
                    `════════════════════\n\n` +
                    `${cat.titulo}\n` +
                    `${cat.lineas.join('\n')}\n\n` +
                    `💡 _Para más detalle: \`!comandos <nombre> info\`._\n` +
                    `_Volvé con \`!comandos\` para ver todas las categorías._`;

                await msg.reply(texto);
                return;
            }

            const infoDirecta = buscarInfoComando(args);
            if (infoDirecta) {
                const textoInfo =
                    `📖 *AYUDA DE COMANDO*\n` +
                    `════════════════════\n\n` +
                    `*${infoDirecta.titulo}*\n` +
                    `📌 *Uso:* \`${infoDirecta.uso}\`\n\n` +
                    `${infoDirecta.detalle}\n\n` +
                    `_Volvé con \`!comandos\` para ver las categorías._`;

                await msg.reply(textoInfo);
                return;
            }

            await msg.reply(
                `❓ No reconozco esa categoría o comando.\n` +
                `Usá \`!comandos\` para ver las opciones o \`!comandos <comando> info\` para ver el detalle.`
            );
        } catch (error) {
            console.error('Falla en !comandos:', error);
            msg.reply('❌ Hubo un error al cargar la lista de comandos.');
        }
    }
};