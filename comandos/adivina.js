const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const pool = require('../database/conexion');
const {
    ajustarMonedasUsuario,
    resolverWhatsappIdUnificado
} = require('../servicios/rpgService');

// Ruta donde se guardarán los puntajes
const dbPath = path.join(__dirname, '../datos/datos_adivina.json');

// Economía y anti-spam
const MONEDAS_POR_ACIERTO = 2;
const MAX_PAGOS_DIARIOS_USUARIO = 10;
const MONEDAS_GANADOR_SEMANAL = 50;
const COOLDOWN_JUEGO_SEGUNDOS = 60;

// Base de datos en memoria
let db = { chats: {}, pagosDiarios: {} };
const juegosActivos = new Map();
const ultimoJuegoPorChat = new Map();

function extraerNumeroLimpio(id) {
    return String(id || '').split(':')[0].split('@')[0].trim();
}

function limpiarNombreMostrar(nombre = '') {
    return String(nombre || '').replace(/^~+\s*/, '').trim();
}

async function resolverContactoRanking(client, userId) {
    const limpio = extraerNumeroLimpio(userId);
    const candidatos = [
        String(userId || '').split(':')[0].trim(),
        limpio ? `${limpio}@c.us` : null,
        limpio ? `${limpio}@lid` : null
    ].filter(Boolean);

    if (client) {
        for (const cand of [...new Set(candidatos)]) {
            try {
                const contacto = await client.getContactById(cand);
                if (contacto?.id?._serialized) {
                    const numero = contacto.id.user || extraerNumeroLimpio(contacto.id._serialized) || limpio;
                    return {
                        idMention: String(contacto.id._serialized).split(':')[0].trim(),
                        numero
                    };
                }
            } catch {
                // probar siguiente formato
            }
        }
    }

    return {
        idMention: candidatos[0] || userId,
        numero: limpio
    };
}

function cargarDB() {
    if (fs.existsSync(dbPath)) {
        try {
            const contenido = fs.readFileSync(dbPath, 'utf8');
            if (contenido.trim() === '') {
                db = { chats: {}, pagosDiarios: {} };
            } else {
                const parsed = JSON.parse(contenido);
                db = {
                    chats: parsed.chats || {},
                    pagosDiarios: parsed.pagosDiarios || {}
                };
            }
        } catch (error) {
            console.log('⚠️ El archivo de base de datos estaba dañado, reiniciando puntajes...');
            db = { chats: {}, pagosDiarios: {} };
        }
    }
}

function guardarDB() {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

// Función para limpiar tildes y signos de puntuación (Sistema Anti-Frustración)
const normalizarTexto = (texto) => {
    return String(texto || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s]/gi, '')
        .toLowerCase()
        .trim();
};

// 🎬 Base de datos de casi 100 películas con Emojis + Pistas
const peliculas = [
    { emojis: '🚢🧊🥶💏🚪🎻', nombre: 'titanic', pista: 'Un barco gigante choca contra un iceberg y no hay espacio para dos en una puerta.' },
    { emojis: '👦👓⚡🪄🦉🏰', nombre: 'harry potter', pista: 'Un niño descubre que es mago y tiene una cicatriz en forma de rayo en la frente.' },
    { emojis: '🕷️🕸️👨🏻📸🏙️', nombre: 'spiderman', pista: 'Un joven es picado por un insecto radiactivo y empieza a balancearse por Nueva York.' },
    { emojis: '🦁👑🐗🦊🌅🐒', nombre: 'el rey leon', pista: 'Un cachorro es exiliado por su malvado tío, pero regresa cantando Hakuna Matata.' },
    { emojis: '🏴‍☠️🚢🐒⚓☠️🧭', nombre: 'piratas del caribe', pista: 'Un capitán excéntrico busca recuperar su amado barco, el Perla Negra.' },
    { emojis: '🦇👨🏻🌃🚗🤡🔦', nombre: 'batman', pista: 'Un millonario se viste de murciélago para combatir el crimen en su oscura ciudad.' },
    { emojis: '🐼🥋🍜🐯🐉', nombre: 'kung fu panda', pista: 'Un oso torpe y comelón es elegido por accidente como el Guerrero Dragón.' },
    { emojis: '👽🚲🌕☝️📞', nombre: 'et', pista: 'Un niño esconde a un extraterrestre en su casa y vuelan en bicicleta buscando un teléfono.' },
    { emojis: '🦖🦕🚗🏃‍♂️🚁🦟', nombre: 'jurassic park', pista: 'Un parque de diversiones sale muy mal cuando los dinosaurios escapan de sus jaulas.' },
    { emojis: '🤡🎈🎈🎈🌧️⛵', nombre: 'it', pista: 'Un payaso diabólico aterroriza a un grupo de niños en un pueblo, usando globos rojos.' },
    { emojis: '👨‍🚀🌌🛸⏳🌽', nombre: 'interstellar', pista: 'Un grupo de astronautas viaja a través de un agujero de gusano para salvar a la humanidad.' },
    { emojis: '🍫🏭🎩🎫🐿️', nombre: 'charlie y la fabrica de chocolate', pista: 'Un niño pobre encuentra un boleto dorado oculto en una golosina.' },
    { emojis: '🤠🚀🧸👢🐍', nombre: 'toy story', pista: 'Los juguetes cobran vida cuando los humanos se dan vuelta.' },
    { emojis: '🐠🔍🌊🦈🐢', nombre: 'buscando a nemo', pista: 'Un padre cruza el océano entero para rescatar a su hijo secuestrado por buzos.' },
    { emojis: '💊🕶️💻☎️🔫', nombre: 'matrix', pista: 'Un hacker descubre que el mundo es una simulación por computadora y debe elegir entre dos pastillas.' },
    { emojis: '🟢👹🫏🏰🧅🐉', nombre: 'shrek', pista: 'Un ogro gruñón rescata a una princesa de un castillo custodiado por una dragona.' },
    { emojis: '💍🌋🧙‍♂️🧝‍♂️👁️', nombre: 'el señor de los anillos', pista: 'Un grupo de valientes emprende un largo viaje para destruir una joya maligna en un volcán.' },
    { emojis: '🛡️🔨⚡🦸‍♂️💎👽', nombre: 'los vengadores', pista: 'Varios superhéroes se unen por primera vez para defender la Tierra.' },
    { emojis: '🔵👽🌳🏹🐉', nombre: 'avatar', pista: 'Un humano en silla de ruedas controla un cuerpo alienígena azul en el planeta Pandora.' },
    { emojis: '⚔️🌌🤖🚀🌚', nombre: 'star wars', pista: 'Un joven granjero, un contrabandista y una princesa luchan contra un imperio galáctico.' },
    { emojis: '🚗⏰⚡🛹🎸', nombre: 'volver al futuro', pista: 'Un adolescente viaja al pasado en un auto modificado y debe hacer que sus padres se enamoren.' },
    { emojis: '🤖🕶️🏍️🔫🔥👍', nombre: 'terminator', pista: 'Un cyborg asesino viaja en el tiempo para eliminar a la madre del líder de la resistencia.' },
    { emojis: '🕴️🔫🐎🍷🌹', nombre: 'el padrino', pista: 'La historia de poder y traición de una familia de la mafia italoamericana en Nueva York.' },
    { emojis: '🏃‍♂️🍫🏓🪶🦐', nombre: 'forrest gump', pista: 'Un hombre noble relata su increíble vida en una parada de autobús mientras come bombones.' },
    { emojis: '⚔️🛡️🏟️👎🐅', nombre: 'gladiador', pista: 'Un general romano es traicionado y se convierte en luchador de la arena para vengar a su familia.' },
    { emojis: '🎈🏠👴👦🐶🐦', nombre: 'up', pista: 'Un anciano ata miles de globos a su casa para viajar a Sudamérica.' },
    { emojis: '🎸💀🌼🐕‍🦺👵', nombre: 'coco', pista: 'Un niño viaja a la colorida Tierra de los Muertos para descubrir la historia de su familia.' },
    { emojis: '🧠😊😢😡🤢😨', nombre: 'intensamente', pista: 'Cinco emociones controlan la mente de una niña desde un centro de mando en su cabeza.' },
    { emojis: '🌊⛵🌺🐔🪝', nombre: 'moana', pista: 'Una joven navega por el océano junto a un semidiós tatuado para salvar a su isla.' },
    { emojis: '❄️👸⛄🏰🦌', nombre: 'frozen', pista: 'Una princesa busca a su hermana mayor, que congeló el reino por accidente.' },
    { emojis: '🧞‍♂️🪔🐒🐅🐪', nombre: 'aladdin', pista: 'Un joven callejero encuentra una lámpara mágica con un genio azul.' },
    { emojis: '🌹👸👹☕🕰️', nombre: 'la bella y la bestia', pista: 'Una joven se enamora de un príncipe maldecido que vive en un castillo con muebles que hablan.' },
    { emojis: '🐉⚔️👩‍🎤🦗🐎', nombre: 'mulan', pista: 'Una joven se disfraza de hombre para tomar el lugar de su padre enfermo en el ejército.' },
    { emojis: '🦍🌴👦🐆🏕️', nombre: 'tarzan', pista: 'Un hombre criado por gorilas descubre a otros humanos en la selva.' },
    { emojis: '🐻🐍👦🐅🔥', nombre: 'el libro de la selva', pista: 'Un niño humano es criado por lobos y se hace amigo de un oso holgazán.' },
    { emojis: '🍎👸🏰⛏️🪞', nombre: 'blancanieves', pista: 'Una princesa come una fruta envenenada cuidada por siete mineros.' },
    { emojis: '👠🎃🐁👗🕛', nombre: 'cenicienta', pista: 'Una joven pierde un zapato de cristal a la medianoche.' },
    { emojis: '🧜‍♀️🦀🌊🍴🐠', nombre: 'la sirenita', pista: 'Una princesa del mar hace un trato peligroso para tener piernas humanas.' },
    { emojis: '🎃💀🎄🐕👻', nombre: 'el extraño mundo de jack', pista: 'El Rey Calabaza decide que él se encargará de la Navidad este año.' },
    { emojis: '🚪👁️👹👧🧦', nombre: 'monsters inc', pista: 'Dos criaturas asustan niños para generar energía, hasta que una niña se cuela en su mundo.' },
    { emojis: '🦸‍♂️🦸‍♀️👶🏃‍♂️🛡️', nombre: 'los increibles', pista: 'Una familia de superhéroes encubiertos debe salir de su retiro para salvar el mundo.' },
    { emojis: '🚗🏁🏆🌵🚜', nombre: 'cars', pista: 'Un auto de carreras arrogante se queda atrapado en un pueblo del desierto.' },
    { emojis: '🐀👨‍🍳🍲🥖🗼', nombre: 'ratatouille', pista: 'Un pequeño roedor con paladar refinado ayuda a un joven a cocinar en París.' },
    { emojis: '🤖🌱🗑️🚀🪳', nombre: 'wall e', pista: 'Un pequeño robot solitario limpia la Tierra y se enamora de una sonda espacial.' },
    { emojis: '🏹🐻👩🦰🎯🐎', nombre: 'valiente', pista: 'Una princesa escocesa convierte a su madre en un oso por accidente.' },
    { emojis: '🐰🦊🚓🦥🍩', nombre: 'zootopia', pista: 'Una coneja policía y un zorro estafador resuelven un misterio.' },
    { emojis: '🎤🐷🦍🐨🐘', nombre: 'sing', pista: 'Un koala organiza un concurso de canto de animales para salvar su teatro.' },
    { emojis: '🦹‍♂️👧👧👧🚀🌙', nombre: 'mi villano favorito', pista: 'Un genio malvado adopta a tres huérfanas como parte de su plan maestro.' },
    { emojis: '🟡🍌👓🎸🇬🇧', nombre: 'Los minions', pista: 'Pequeñas criaturas amarillas buscan al villano más grande del mundo para servirle.' },
    { emojis: '🤖❤️🔥🚀🍔', nombre: 'iron man', pista: 'Un millonario construye una poderosa armadura voladora en una cueva.' },
    { emojis: '🛡️🇺🇸💪🧊❄️', nombre: 'capitan america', pista: 'Un joven recibe un suero experimental y se convierte en el primer gran héroe con un escudo.' },
    { emojis: '🔨⚡👱‍♂️🌈🐍', nombre: 'thor', pista: 'El dios del trueno es desterrado a la Tierra por su padre.' },
    { emojis: '🐈‍⬛🙅🏿‍♂️👑🌿🐾', nombre: 'black panther', pista: 'El rey debe regresar a su nación africana para defender su trono.' },
    { emojis: '🧙‍♂️🌀⏱️👁️🥼', nombre: 'doctor strange', pista: 'Un cirujano arrogante pierde la movilidad de sus manos y descubre el mundo de la magia.' },
    { emojis: '🦝🌳📼🎧🛸', nombre: 'guardianes de la galaxia', pista: 'Un grupo de criminales espaciales inadaptados se unen para salvar el universo.' },
    { emojis: '🐜👨🔍🔋🏃‍♂️', nombre: 'ant man', pista: 'Un hábil ladrón roba un traje especial que le permite encogerse y controlar hormigas.' },
    { emojis: '⚔️🔴😂🦄🌮', nombre: 'deadpool', pista: 'Un mercenario con un sentido del humor negro busca venganza.' },
    { emojis: '🐺🔪😠🚬🇨🇦', nombre: 'wolverine', pista: 'Un mutante solitario con garras de adamantium y un pasado que no recuerda.' },
    { emojis: '👻🏚️✝️👏👗', nombre: 'el conjuro', pista: 'Un matrimonio de investigadores paranormales ayuda a una familia aterrorizada.' },
    { emojis: '🎎👻👧🪑🩸', nombre: 'annabelle', pista: 'Una muñeca de porcelana poseída causa terror a una joven pareja.' },
    { emojis: '🛏️🤮✝️🥶⛪', nombre: 'el exorcista', pista: 'Dos sacerdotes intentan liberar a una niña que ha sido poseída por un demonio.' },
    { emojis: '🪓🚪👯‍♀️❄️🚲', nombre: 'el resplandor', pista: 'Un escritor enloquece mientras cuida un gigantesco hotel aislado por la nieve.' },
    { emojis: '🔪🚿👁️🏨👵', nombre: 'psicosis', pista: 'Una mujer se hospeda en un solitario motel administrado por un joven y su "madre".' },
    { emojis: '🎃🔪👨‍🔧🏃‍♀️🛣️', nombre: 'halloween', pista: 'Un asesino silencioso con máscara blanca escapa y persigue jóvenes en octubre.' },
    { emojis: '🏒🔪🏕️🛶🪓', nombre: 'viernes 13', pista: 'Un asesino con máscara de hockey aterroriza un campamento de verano.' },
    { emojis: '🧤🔪😴🔥👕', nombre: 'pesadilla en la calle elm', pista: 'Un hombre con un guante de cuchillas ataca a adolescentes mientras duermen.' },
    { emojis: '🧩🚲🩸⛓️📼', nombre: 'saw', pista: 'Varias personas despiertan en sádicas trampas mortales y deben lastimarse para sobrevivir.' },
    { emojis: '😱📞🔪🍿📺', nombre: 'scream', pista: 'Un asesino con máscara de fantasma aterroriza adolescentes haciéndoles preguntas de cine.' },
    { emojis: '🔪🧸🩸⚡🔋', nombre: 'chucky', pista: 'El alma de un asesino queda atrapada en el cuerpo de un popular muñeco.' },
    { emojis: '🎲🐒🦏🥁🌴', nombre: 'jumanji', pista: 'Un antiguo juego de mesa mágico trae la selva y sus peligros al mundo real.' },
    { emojis: '🤠🪤🐍🎒🗺️', nombre: 'indiana jones', pista: 'Un arqueólogo viaja por el mundo buscando reliquias y enfrentando villanos.' },
    { emojis: '🕵️‍♂️🚁💥🧗‍♂️🏍️', nombre: 'mision imposible', pista: 'Un espía internacional realiza las acrobacias más extremas para evitar catástrofes.' },
    { emojis: '🚗💨👨‍👨‍👩‍👧‍👦🔧', nombre: 'rapidos y furiosos', pista: 'Conductores de carreras callejeras se convierten en un equipo de acción que salva al mundo.' },
    { emojis: '🤵🍸🔫🚘🎰', nombre: 'james bond', pista: 'Un elegante agente secreto británico, conocido como el 007.' },
    { emojis: '🐶🔫🕴️✏️🪙', nombre: 'john wick', pista: 'El asesino a sueldo más temido del mundo busca venganza por su perro.' },
    { emojis: '🟢🎅🎄🐕😠', nombre: 'el grinch', pista: 'Un ser peludo y amargado que odia la Navidad intenta arruinársela a un pueblo entero.' },
    { emojis: '🍄👨🏻‍🔧🐢⭐🏰', nombre: 'super mario bros', pista: 'Dos hermanos plomeros de Brooklyn viajan por una tubería a un reino mágico.' },
    { emojis: '👱‍♀️🎀👠🩷🚗', nombre: 'barbie', pista: 'Una muñeca perfecta debe viajar al mundo real para solucionar sus extraños problemas humanos.' },
    { emojis: '🎩💣💥🕰️☢️', nombre: 'oppenheimer', pista: 'Un brillante científico lidera un proyecto secreto para crear el arma más destructiva de la historia.' },
    { emojis: '🏜️🐛👁️🔵🗡️', nombre: 'dune', pista: 'Un joven viaja a un planeta desértico lleno de especias y gusanos gigantes bajo la arena.' },
    { emojis: '🦈🌊🚁⚓😨', nombre: 'megalodon', pista: 'Un tiburón prehistórico gigantesco aterroriza a un equipo de rescate en el océano.' },
    { emojis: '👧🐇🎩☕⏱️', nombre: 'alicia en el pais de las maravillas', pista: 'Una niña sigue a un conejo blanco y cae en un mundo de fantasía lleno de locura.' },
    { emojis: '👦🧚‍♀️🏴‍☠️🐊✨', nombre: 'peter pan', pista: 'Un niño que se niega a crecer viaja a una isla mágica y se enfrenta a un capitán pirata.' },
    { emojis: '👩🏻‍🦳👗🐶🚗🖤', nombre: 'cruella', pista: 'La historia de origen de una diseñadora de moda brillante pero algo desquiciada, obsesionada con los perros.' },
    { emojis: '🤡🚬🔫🕺🏙️', nombre: 'joker', pista: 'Un comediante fracasado e ignorado por la sociedad pierde la cordura y se convierte en villano.' },
    { emojis: '🚗💥🏜️🔥🎸', nombre: 'mad max', pista: 'En un futuro post-apocalíptico, un hombre huye en una frenética persecución de autos por el desierto.' },
    { emojis: '🥋👦👨🏻‍🦳🚗🪰', nombre: 'karate kid', pista: 'Un maestro enseña a un joven a defenderse limpiando autos y pintando cercas.' },
    { emojis: '👻🚫🔫🚗🚨', nombre: 'los cazafantasmas', pista: 'Un grupo de científicos con mochilas de protones captura entes paranormales en Nueva York.' },
    { emojis: '🕶️👔👽🔫🛸', nombre: 'hombres de negro', pista: 'Agentes secretos de traje vigilan la actividad extraterrestre en la Tierra y borran memorias.' },
    { emojis: '🐺💰📈💊🛥️', nombre: 'el lobo de wall street', pista: 'Un corredor de bolsa vive una vida de fraudes, excesos y mucho dinero.' },
    { emojis: '👨🏾‍🦲🐕🦠🏙️🧟‍♂️', nombre: 'soy leyenda', pista: 'El último hombre vivo en la ciudad busca una cura para un virus mutante junto a su pastor alemán.' },
    { emojis: '🥊🥩🏃‍♂️🏆', nombre: 'rocky', pista: 'Un boxeador desconocido de Filadelfia tiene la oportunidad de su vida para pelear por el título mundial.' },
    { emojis: '🏝️🏐🧔🌊🔥', nombre: 'naufrago', pista: 'Un hombre sobrevive años en una isla desierta con la única compañía de una pelota de voleibol.' },
    { emojis: '👧🧵👁️🐈‍⬛🚪', nombre: 'coraline', pista: 'Una niña encuentra una puerta secreta a un mundo paralelo donde todos tienen botones en lugar de ojos.' },
    { emojis: '🧠💔🚂❄️🗑️', nombre: 'eterno resplandor de una mente sin recuerdos', pista: 'Una pareja decide borrar médicamente todos los recuerdos que tienen del otro tras terminar.' }
];

module.exports = {
    name: '!adivina',

    init: (client) => {
        cargarDB();

        cron.schedule('0 20 * * 0', async () => {
            console.log('Ejecutando cierre de semana de adivinanzas...');

            for (const [chatId, puntajes] of Object.entries(db.chats)) {
                if (Object.keys(puntajes).length === 0) continue;

                let top1Id = null;
                let maxPuntos = 0;

                for (const [userId, puntos] of Object.entries(puntajes)) {
                    if (puntos > maxPuntos) {
                        maxPuntos = puntos;
                        top1Id = userId;
                    }
                }

                if (top1Id) {
                    try {
                        const chat = await client.getChatById(chatId);
                        const resueltoTop = await resolverContactoRanking(client, top1Id);

                        // Premio semanal en monedas RPG
                        let textoPremio = '';
                        const resPremio = await ajustarMonedasUsuario(
                            top1Id,
                            MONEDAS_GANADOR_SEMANAL,
                            null,
                            client
                        ).catch((err) => {
                            console.error('❌ Error al otorgar premio semanal de !adivina:', err);
                            return { ok: false };
                        });

                        if (resPremio.ok) {
                            textoPremio = `\n💰 Premio semanal: *+${resPremio.diferenciaReal} monedas* (saldo actual: ${resPremio.monedasActuales}).`;
                        }

                        await chat.sendMessage(
                            `🏆 *¡FIN DE LA SEMANA CINEFILA!* 🏆\n\n` +
                            `El ganador indiscutible de esta semana fue @${resueltoTop.numero} con *${maxPuntos} aciertos*.${textoPremio}\n\n` +
                            `¡Los puntajes se han reiniciado! Empieza una nueva temporada. 🎬`,
                            { mentions: [resueltoTop.idMention] }
                        );
                    } catch (error) {
                        console.error('Error al enviar ganador semanal:', error);
                    }
                }
            }
            db.chats = {};
            db.pagosDiarios = {};
            guardarDB();
        });
    },

    execute: async (msg, client, args = []) => {
        const chatId = msg.from;

        if (!db.chats[chatId]) {
            db.chats[chatId] = {};
        }

        if (args[0] === 'ranking') {
            const chat = await msg.getChat();

            const fuentes = [db.chats[chatId] || {}];
            if (chat.isGroup) {
                for (const [claveChat, tabla] of Object.entries(db.chats)) {
                    if (claveChat !== chatId && claveChat.endsWith('@lid') && tabla && typeof tabla === 'object') {
                        fuentes.push(tabla);
                    }
                }
            }

            const consolidado = new Map();
            const idsParaNombre = new Set();

            for (const tabla of fuentes) {
                for (const [userId, puntosRaw] of Object.entries(tabla)) {
                    const puntos = Number(puntosRaw || 0);
                    if (puntos <= 0) continue;

                    const unificado = await resolverWhatsappIdUnificado(userId, client).catch(() => userId);
                    const numBase = extraerNumeroLimpio(unificado || userId);

                    if (userId) idsParaNombre.add(String(userId).split(':')[0].trim());
                    if (unificado) idsParaNombre.add(String(unificado).split(':')[0].trim());
                    if (numBase) {
                        idsParaNombre.add(`${numBase}@c.us`);
                        idsParaNombre.add(`${numBase}@lid`);
                    }

                    const actual = consolidado.get(numBase) || {
                        numBase,
                        puntos: 0
                    };
                    actual.puntos += puntos;
                    consolidado.set(numBase, actual);
                }
            }

            const rankingOrdenado = [...consolidado.values()].sort((a, b) => b.puntos - a.puntos);
            if (rankingOrdenado.length === 0) {
                return msg.reply('📊 Todavía nadie sumó puntos esta semana. ¡Jueguen una partida!');
            }

            const nombresPorNumero = new Map();
            if (pool && idsParaNombre.size > 0) {
                try {
                    const listaIds = [...idsParaNombre];
                    const placeholders = listaIds.map(() => '?').join(',');
                    const [filasUsuarios] = await pool.execute(
                        `SELECT whatsapp_id, nombre FROM usuarios WHERE whatsapp_id IN (${placeholders})`,
                        listaIds
                    );

                    for (const row of filasUsuarios) {
                        const nombreLimpio = limpiarNombreMostrar(row?.nombre);
                        if (!nombreLimpio) continue;
                        nombresPorNumero.set(extraerNumeroLimpio(row.whatsapp_id), nombreLimpio);
                    }

                    const [filasAlias] = await pool.execute(
                        `SELECT a.alias_id, a.whatsapp_id, u.nombre
                         FROM alias_whatsapp a
                         LEFT JOIN usuarios u ON u.whatsapp_id = a.whatsapp_id
                         WHERE a.alias_id IN (${placeholders}) OR a.whatsapp_id IN (${placeholders})`,
                        [...listaIds, ...listaIds]
                    );

                    for (const row of filasAlias) {
                        const nombreLimpio = limpiarNombreMostrar(row?.nombre);
                        if (!nombreLimpio) continue;
                        const numAlias = extraerNumeroLimpio(row.alias_id);
                        const numCanon = extraerNumeroLimpio(row.whatsapp_id);
                        if (numAlias && !nombresPorNumero.has(numAlias)) nombresPorNumero.set(numAlias, nombreLimpio);
                        if (numCanon && !nombresPorNumero.has(numCanon)) nombresPorNumero.set(numCanon, nombreLimpio);
                    }
                } catch (err) {
                    console.error('⚠️ No se pudieron cargar nombres de usuarios para !adivina ranking:', err.message);
                }
            }

            let textoRanking = '🏆 *RANKING CINEFILO SEMANAL* 🏆\n\n';
            for (const fila of rankingOrdenado) {
                const nombreVisible = nombresPorNumero.get(fila.numBase) || fila.numBase;
                textoRanking += `• *${nombreVisible}*: ${fila.puntos} puntos\n`;
            }

            return chat.sendMessage(textoRanking);
        }

        if (juegosActivos.has(chatId)) {
            return msg.reply('⚠️ Ya hay un juego en curso. ¡Adivinen la película o esperen a que termine el tiempo!');
        }

        const ahora = Date.now();
        const ultimo = ultimoJuegoPorChat.get(chatId) || 0;
        const segTranscurridos = (ahora - ultimo) / 1000;
        if (segTranscurridos < COOLDOWN_JUEGO_SEGUNDOS) {
            const faltan = Math.ceil(COOLDOWN_JUEGO_SEGUNDOS - segTranscurridos);
            return msg.reply(`⏳ Esperá *${faltan}s* antes de iniciar otra ronda de *!adivina*.`);
        }

        const peliElegida = peliculas[Math.floor(Math.random() * peliculas.length)];
        juegosActivos.set(chatId, true);
        ultimoJuegoPorChat.set(chatId, ahora);

        const chat = await msg.getChat();

        await chat.sendMessage(
            `🎬 *¡ADIVINA LA PELÍCULA!* 🎬\n\n` +
            `¿Qué película es esta?\n${peliElegida.emojis}\n\n` +
            `💡 *Pista:* ${peliElegida.pista}\n` +
            `💰 *Premio:* +${MONEDAS_POR_ACIERTO} monedas al primero en acertar (máx. ${MAX_PAGOS_DIARIOS_USUARIO}/día).\n\n` +
            `⏳ Tienen *30 segundos* para escribir el nombre en el chat.`
        );

        let timeoutId;

        const detectorRespuestas = async (respuestaMsg) => {
            if (respuestaMsg.from !== chatId || respuestaMsg.fromMe) return;

            const textoUsuario = normalizarTexto(respuestaMsg.body);
            const nombrePelicula = normalizarTexto(peliElegida.nombre);

            if (textoUsuario === nombrePelicula) {
                clearTimeout(timeoutId);
                client.removeListener('message', detectorRespuestas);
                juegosActivos.delete(chatId);

                const rawUserId = respuestaMsg.author || respuestaMsg.from;
                const contacto = await respuestaMsg.getContact().catch(() => null);
                const userIdUnificado = await resolverWhatsappIdUnificado(rawUserId, client, contacto);
                const numeroUsuario = contacto?.id?.user || extraerNumeroLimpio(userIdUnificado);
                const nombreUsuario = contacto?.pushname || contacto?.name || numeroUsuario;

                db.chats[chatId][userIdUnificado] = (db.chats[chatId][userIdUnificado] || 0) + 1;

                const hoy = new Date().toISOString().slice(0, 10);
                db.pagosDiarios = db.pagosDiarios || {};
                db.pagosDiarios[hoy] = db.pagosDiarios[hoy] || {};
                const pagosHoyUsuario = db.pagosDiarios[hoy][userIdUnificado] || 0;

                let lineaMonedas = '';
                if (pagosHoyUsuario < MAX_PAGOS_DIARIOS_USUARIO) {
                    const resMonedas = await ajustarMonedasUsuario(
                        userIdUnificado,
                        MONEDAS_POR_ACIERTO,
                        nombreUsuario,
                        client,
                        contacto
                    ).catch((err) => {
                        console.error('❌ Error al acreditar monedas en !adivina:', err);
                        return { ok: false };
                    });

                    if (resMonedas.ok) {
                        db.pagosDiarios[hoy][userIdUnificado] = pagosHoyUsuario + 1;
                        lineaMonedas = `\n💰 Ganaste *+${resMonedas.diferenciaReal} monedas* (${pagosHoyUsuario + 1}/${MAX_PAGOS_DIARIOS_USUARIO} premios diarios · saldo: ${resMonedas.monedasActuales}).`;
                    }
                } else {
                    lineaMonedas = `\n🪙 Ya cobraste tus *${MAX_PAGOS_DIARIOS_USUARIO}* premios diarios de !adivina (seguís sumando puntos para el ranking).`;
                }

                guardarDB();

                const idMentionAcierto = String(contacto?.id?._serialized || rawUserId || userIdUnificado)
                    .split(':')[0]
                    .trim();

                await chat.sendMessage(
                    `🎉 ¡CORRECTO! 🎉\n\n` +
                    `La película era *${peliElegida.nombre.toUpperCase()}*.\n\n` +
                    `🏆 @${numeroUsuario} sumó 1 punto (Total: ${db.chats[chatId][userIdUnificado]} puntos).${lineaMonedas}`,
                    { mentions: [idMentionAcierto] }
                );
            }
        };

        client.on('message', detectorRespuestas);

        timeoutId = setTimeout(async () => {
            client.removeListener('message', detectorRespuestas);
            if (juegosActivos.has(chatId)) {
                juegosActivos.delete(chatId);
                await chat.sendMessage(
                    `⏰ ¡Tiempo agotado! ⏰\n\n` +
                    `Nadie logró adivinarla. 🤐\n` +
                    `El nombre de la película seguirá siendo un misterio para no quemarla.\n\n` +
                    `¡Tiren otro !adivina para intentar con una nueva!`
                );
            }
        }, 30000);
    }
};