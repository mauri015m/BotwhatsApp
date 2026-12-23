require('dotenv').config();
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');
const pool = require('./database/conexion');
const { iniciarServidorWebhook } = require('./servicios/webhookServer');
const { iniciarColectorAutomatico } = require('./servicios/colector');
const { iniciarAlertaMonstruos } = require('./servicios/monstruosAuto');
const { registrarActividadChat, resolverWhatsappIdUnificado } = require('./servicios/rpgService');
const { verificarActividadRobo } = require('./comandos/robar');
const { iniciarServidorTienda } = require('./servicios/tiendaServer');
const {
    iniciarEventoBolsaMonedas,
    intentarReclamarBolsa,
    lanzarBolsaEnGrupo
} = require('./servicios/bolsaMonedasService');

let filaMay = 11234542;
const ID_MAY_NUM = '111664905113828';
const TRIGGERS_STICKER_MAY = ['mi amor', 'mi vida', 'paredes'];
let serviciosIniciados = false;
let consolaBolsaActiva = false;
let botListo = false;
let apagando = false;

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--disable-extensions',
            '--disable-background-timer-throttling',
            '--disable-backgrounding-occluded-windows',
            '--disable-renderer-backgrounding'
        ]
    }
});

client.commands = new Map();
const comandosPath = path.join(__dirname, 'comandos');

if (!fs.existsSync(comandosPath)) {
    fs.mkdirSync(comandosPath);
}

const commandFiles = fs.readdirSync(comandosPath).filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
    const comando = require(`./comandos/${file}`);
    client.commands.set(comando.name, comando);
}

function obtenerNumeroContacto(contacto, fallbackId = '') {
    return (
        String(contacto?.number || '').replace(/\D/g, '') ||
        contacto?.id?.user ||
        String(fallbackId || '').split(':')[0].split('@')[0]
    );
}

function obtenerNombreVisible(contacto, fallbackId = '') {
    return (
        String(contacto?.pushname || contacto?.name || '').trim() ||
        obtenerNumeroContacto(contacto, fallbackId)
    );
}

async function obtenerContactoSeguro(clientInstance, id, fallback = null) {
    if (fallback) return fallback;
    try {
        return await clientInstance.getContactById(id);
    } catch {
        return null;
    }
}

function esIdNoUsuario(id) {
    const limpio = String(id || '').split(':')[0].trim();
    return !limpio || limpio.endsWith('@g.us') || limpio.endsWith('@broadcast') || limpio.endsWith('@newsletter');
}

function limpiarNombreGrupo(nombre = '') {
    return String(nombre || '').replace(/^~+\s*/, '').trim();
}

async function resolverMiembroGrupo(chat, clientInstance, rawUserId) {
    const idLimpio = String(rawUserId || '').split(':')[0].trim();
    const numFallback = idLimpio.split('@')[0];

    let participante = null;
    if (chat?.isGroup && Array.isArray(chat.participants)) {
        participante = chat.participants.find((p) => {
            const ser = String(p?.id?._serialized || '').split(':')[0].trim();
            const lid = String(p?.lid?._serialized || p?.id?.lid || '').split(':')[0].trim();
            const user = String(p?.id?.user || '').trim();
            return ser === idLimpio || lid === idLimpio || (numFallback && user === numFallback);
        }) || null;
    }

    const contacto = participante ? null : await obtenerContactoSeguro(clientInstance, idLimpio);
    const idMencion = String(participante?.id?._serialized || contacto?.id?._serialized || idLimpio)
        .split(':')[0]
        .trim();
    const numero = participante?.id?.user || contacto?.id?.user || numFallback;

    let nombreBd = '';
    try {
        const idUnificado = await resolverWhatsappIdUnificado(idLimpio, clientInstance, contacto);
        const candidatos = [...new Set([idLimpio, idMencion, idUnificado].filter(Boolean))];
        if (candidatos.length > 0 && pool) {
            const placeholders = candidatos.map(() => '?').join(',');
            const [filas] = await pool.execute(
                `SELECT u.nombre
                FROM usuarios u
                LEFT JOIN alias_whatsapp a ON a.whatsapp_id = u.whatsapp_id
                WHERE u.whatsapp_id IN (${placeholders}) OR a.alias_id IN (${placeholders})
                LIMIT 1`,
                [...candidatos, ...candidatos]
            );
            nombreBd = limpiarNombreGrupo(filas?.[0]?.nombre || '');
        }
    } catch {
        // continuar con contacto/número
    }

    const nombreContacto = limpiarNombreGrupo(contacto?.pushname || contacto?.name || '');
    const nombreMostrar = nombreBd || nombreContacto || null;

    return { idMencion, numero, nombreMostrar };
}

// Temporal para obtener tu ID y pegarlo en ADMIN_RPG_IDS del .env; luego comentá la llamada en client.on('message')
async function logearIdDebug(msg, contacto = null) {
    const autorRaw = msg.author || msg.from;
    const contactoObj = contacto || await msg.getContact().catch(() => null);
    const idUnificado = await resolverWhatsappIdUnificado(autorRaw, client, contactoObj);
    const numero = obtenerNumeroContacto(contactoObj, autorRaw);

    console.log('🔎 [DEBUG ID]', {
        chatId: msg.from,
        author: msg.author || null,
        from: msg.from,
        numero,
        idUnificado,
        nombre: contactoObj?.pushname || contactoObj?.name || null
    });
}

async function enviarAnuncioEstado(texto) {
    if (!botListo || !client.pupPage) return;

    try {
        let destinoId = process.env.ID_GRUPO_GREMIO;
        if (!destinoId) {
            const chats = await client.getChats();
            const grupo = chats.find(c => c.isGroup);
            destinoId = grupo?.id?._serialized || null;
        }
        if (!destinoId) return;

        await Promise.race([
            client.sendMessage(destinoId, texto),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout enviando anuncio de estado')), 4000))
        ]);
    } catch (error) {
        console.error('⚠️ No se pudo enviar el anuncio de estado al chat:', error.message || error);
    }
}

async function manejarCierreGraceful(senal = 'SIGINT') {
    if (apagando) return;
    apagando = true;

    console.log(`\n🛑 Señal ${senal} recibida. Avisando al chat antes de apagar...`);
    await enviarAnuncioEstado(
        '🔴 *BOT APAGADO*\n\nEl bot se desconectó (probablemente por mantenimiento o reinicio). En breve vuelve en línea.'
    );
    process.exit(0);
}

process.on('SIGINT', () => manejarCierreGraceful('SIGINT'));
process.on('SIGTERM', () => manejarCierreGraceful('SIGTERM'));

client.on('qr', (qr) => {
    console.log('Escanea este QR con el WhatsApp del bot:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', async () => {
    console.log('¡Bot conectado y modularizado con éxito!');
    console.log('⏳ Sincronizando chats en la memoria interna...');

    try {
        await client.getChats();
        botListo = true;
        console.log('✅ ¡Sincronización completa! Bot listo.');

        if (!serviciosIniciados) {
            for (const comando of client.commands.values()) {
                if (comando.init) comando.init(client);
            }

            iniciarServidorWebhook(client);
            iniciarColectorAutomatico();
            iniciarAlertaMonstruos(client);
            iniciarServidorTienda(client);
            iniciarEventoBolsaMonedas(client);

            serviciosIniciados = true;

            if (!consolaBolsaActiva) {
                consolaBolsaActiva = true;
                process.stdin.setEncoding('utf8');
                process.stdin.on('data', async (data) => {
                    const cmd = String(data || '').trim().toLowerCase();
                    if (cmd === 'bolsa' || cmd === '!bolsa') {
                        console.log('💰 Disparando bolsa de monedas manual desde consola...');
                        await lanzarBolsaEnGrupo(client);
                    }
                });
            }

            await enviarAnuncioEstado(
                '🟢 *BOT ENCENDIDO*\n\n¡Ya estoy en línea y listo para la acción!'
            );
        }
    } catch (error) {
        console.error('Error al sincronizar:', error);
    }
});

client.on('disconnected', (reason) => {
    botListo = false;
    console.error('⚠️ Cliente desconectado:', reason);
    process.exit(1);
});

client.on('auth_failure', (msg) => {
    console.error('❌ Fallo de autenticación:', msg);
    process.exit(1);
});

const bancoAudios = {
    'buen dia': ['buenos-dias-cr7.mp3', 'buenos-dias-amigo-amigazo.mp3', 'buenos-dias-papacito.mp3', 'buenos-dias_gwmM1Fz.mp3', 'chibidoki-rivals-buenos-dias.mp3', 'formatfactorybuenos-dias1.mp3', 'yt1s_4jiS3ks.mp3'],
    'buenas noches': ['cristiano-ronaldo-buenas-noches.mp3', 'buenas-noches-bariloche.mp3', 'snore-mimimimimimi.mp3'],
    'hola': ['burbuja-hola-adios.mp3', 'hola-carlita.mp3', 'holabebequemaspues.mp3', 'zumbi-zumbi-holaaa.mp3'],
    'cumpleaños': ['badbunny-happy-birthday-feliz-cumpleanos.mp3', 'que-los-cumplas-feliz.mp3', 'reg1-happy-birthday-feliz-cumpleanos.mp3', 'cr7-felicitaciones.mp3'],
    'navidad': ['arcangel-jingle-bell-feliz-navidad.mp3', 'feliz-navidad-feliz-navidad.mp3'],
    'viernes': ['los-viernes-de-la-jungla.mp3', 'que-es-viernes.mp3'],
    'jajaja': ['cat-laugh-meme-1.mp3', 'baby-laughing-meme.mp3'],
    'triste': ['naruto-sad-music-instant.mp3', 'sad-meow-song.mp3', 'titanicflutefail-audiotrimmer.mp3', 'tf_nemesis.mp3', 'cut_y2mate_edVi3VK.mp3'],
    'ganamos': ['rocky-victory1.mp3', 'estoy-feliz-hp.mp3', 'formidable-1.mp3'],
    'miedo': ['estaba-paralizado-con-mucho-miedo.mp3'],
    'a': ['anime-ahh.mp3', 'ana-mini-pekka.mp3'],
    'amor': ['romanceeeeeeeeeeeeee.mp3', 'quien-es-ese-hombre-buena.mp3'],
    'golpear': ['punch-gaming-sound-effect-hd_RzlG1GE.mp3'],
    'peruano': ['callate-peruano-culiao.mp3', 'callate-peruano.mp3', 'detectado-peruano.mp3', 'gaspi-peruano.mp3', 'otro-cholo-ptmr.mp3'],
    'se fue': ['y-se-marcho.mp3'],
    'bobo': ['que-miras-bobo-messi.mp3'],
    'gay': ['geyyyy.mp3'],
    'fuera': ['fuera-bicho.mp3'],
    'lo siento': ['lo-siento-wilson.mp3'],
    'wow': ['anime-wow-sound-effect.mp3'],
    'fa': ['fahhhhhhhhhhhhhh.mp3'],
    'bue': ['bueeeee.mp3'],
    'va a jugar': ['va-jugar-o-que.mp3'],
    'cucurella': ['cucu-cucurella-cucu.mp3'],
    'me perdonas': ['meperdonas.mp3'],
    'aura': ['que-es-el-aura.mp3'],
    'mas tarde': ['a-few-moments-later-sponge-bob-sfx-fun.mp3'],
    'impostor': ['among-us-role-reveal-sound.mp3'],
    'lunes': ['hay-alguien-ahi-con-vida-larga.mp3'],
    'fiumba': ['fiumbaa-gaspi-mienta.mp3'],
    'buena data': ['bro-que-buena-informacion-quevedo.mp3'],
    'lotso': ['ese-dia-algo-cambio-dentro-de-lotso.mp3'],
    'fail': ['spongebob-fail.mp3'],
    'javi enojada': ['run-vine-sound-effect.mp3'],
    'sospechoso': ['spiderman-meme-song.mp3', 'dun-dun-dun-sound-effect-brass_8nFBccR.mp3'],
    'troleado': ['whatsapp-audio-2019-09-08-at-225441.mp3'],
    'no creo': ['tmp_5mlk5wd.mp3'],
    'bro': ['movie_1.mp3'],
    'negro': ['rubias.mpeg']
};

client.on('message', async (msg) => {
    if (msg.fromMe) return;

    // ==========================================
    // 0. MOTOR RPG: XP Y DETECTOR DE ROBO EN GRUPO
    // ==========================================
    if (msg.from === process.env.ID_GRUPO_GREMIO) {
        try {
            verificarActividadRobo(msg, client);

            const autorId = msg.author;
            if (!esIdNoUsuario(autorId)) {
                const contacto = await msg.getContact();
                const nombreContacto = contacto?.pushname || contacto?.name || null;

                const resultadoXp = await registrarActividadChat(autorId, nombreContacto, client, contacto);
                if (resultadoXp.subioNivel) {
                    const chat = await msg.getChat();
                    const nombreUsuario = obtenerNombreVisible(contacto, autorId);
                    await chat.sendMessage(
                        `🎉 ¡Felicitaciones *${nombreUsuario}*! Subiste a *Nivel ${resultadoXp.nivelActual}* (${resultadoXp.xpTotal} XP).`
                    );
                }
            }
        } catch (error) {
            console.error('❌ Error al registrar XP del grupo:', error);
        }
    }

    // ==========================================
    // 1. PRIORIDAD ABSOLUTA: EJECUCIÓN DE COMANDOS
    // ==========================================
    if (msg.body.startsWith('!')) {
        const args = msg.body.trim().split(/ +/);
        const commandName = args.shift().toLowerCase();

        if (client.commands.has(commandName)) {
            try {
                await client.commands.get(commandName).execute(msg, client, args);
            } catch (error) {
                console.error(error);
                msg.reply('❌ Hubo un error al ejecutar el comando interno.');
            }
        }
        return;
    }

    // ==========================================
    // 2. DETECCIÓN DE PALABRAS CLAVE (AUDIOS, STICKERS, ETC)
    // ==========================================
    const textoMensaje = msg.body.toLowerCase().trim();

    if (msg.from === process.env.ID_GRUPO_GREMIO) {
        const reclamoProcesado = await intentarReclamarBolsa(msg, client);
        if (reclamoProcesado) return;
    }

    const autorNum = String(msg.author || '').split(':')[0].split('@')[0];
    if (autorNum === ID_MAY_NUM && msg.from === process.env.ID_GRUPO_GREMIO) {
        const textoLimpio = textoMensaje
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');

        const activaSticker = TRIGGERS_STICKER_MAY.some((frase) => {
            const escapada = frase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return new RegExp(`(^|[^a-z0-9])${escapada}([^a-z0-9]|$)`, 'i').test(textoLimpio);
        });

        if (activaSticker) {
            try {
                const stickersParedes = ['paredes.webp', 'paredes2.webp', 'paredes3.webp'];
                const stickerElegido = stickersParedes[Math.floor(Math.random() * stickersParedes.length)];
                const rutaSticker = path.join(__dirname, 'stickers', stickerElegido);

                if (fs.existsSync(rutaSticker)) {
                    const stickerMedia = MessageMedia.fromFilePath(rutaSticker);
                    await client.sendMessage(msg.from, stickerMedia, { sendMediaAsSticker: true });
                } else {
                    console.log(`⚠️ No se encontró el sticker en: ${rutaSticker}`);
                }
            } catch (error) {
                console.error('❌ Error al enviar el sticker de Paredes:', error);
            }
            return;
        }
    }

    const triggersParciales = [
        { regex: /\b(buen día|buenos días)\b/, key: 'buen dia' },
        { regex: /\b(buenas noches)\b/, key: 'buenas noches' },
        { regex: /\b(hola)\b/, key: 'hola' },
        { regex: /\b(amor)\b/, key: 'amor' },
        { regex: /\b(feliz cumplea[ñn]os|feliz cumple)\b/, key: 'cumpleaños' },
        { regex: /\b(feliz navidad)\b/, key: 'navidad' },
        { regex: /\b(negro)\b/, key: 'negro' }
    ];

    let audioKey = null;

    for (const trigger of triggersParciales) {
        if (trigger.regex.test(textoMensaje)) {
            audioKey = trigger.key;
            break;
        }
    }

    if (!audioKey && bancoAudios[textoMensaje]) {
        audioKey = textoMensaje;
    }

    if (audioKey) {
        const listaAudios = bancoAudios[audioKey];
        const audioElegido = listaAudios[Math.floor(Math.random() * listaAudios.length)];

        try {
            const rutaAudio = `./audios/${audioElegido}`;
            const media = MessageMedia.fromFilePath(rutaAudio);
            await client.sendMessage(msg.from, media);
        } catch (error) {
            console.log(`Error al procesar la solicitud del audio ${audioElegido}:`, error);
        }
        return;
    }

    if (/\bsam\b/i.test(textoMensaje)) {
        try {
            await msg.reply("Este esclavo se encuentra bajo propiedad de PARIS, búsquese otro.");
        } catch (error) {
            console.error("Fallo al enviar el mensaje de propiedad de Paris:", error);
        }
        return;
    }

    if (/\b(may)\b/.test(textoMensaje)) {
        try {
            const numeroFormateado = filaMay.toLocaleString('es-AR');
            const mensajeFila = `Por el momento May se encuentra ocupada, su lugar en la fila para ser atentido es la posicion ${numeroFormateado} aguarde un momento y sera respondido a la brevedad.`;

            await msg.reply(mensajeFila);
            filaMay++;
        } catch (error) {
            console.error("Fallo al enviar el mensaje de fila de May:", error);
        }
        return;
    }

    if (textoMensaje.includes('serpiente') || textoMensaje.includes('cola') || textoMensaje.includes('trencito')) {
        try {
            const chat = await msg.getChat();
            const usuarioId = msg.author || msg.from;
            const contacto = await obtenerContactoSeguro(client, usuarioId, await msg.getContact().catch(() => null));
            const nombreUsuario = obtenerNombreVisible(contacto, usuarioId);

            const letra = `🐍 *¡ATENCIÓN EL GRUPO!* 🐍\n\n` +
                `Soy una serpiente que anda por el bosque\n` +
                `buscando una parte de su cola...\n\n` +
                `¿Quiere ser usted, *${nombreUsuario}*, una parte de mi cola? 🚂`;

            await chat.sendMessage(letra);

            const audioPath = './audios/serpiente.mp3';
            if (fs.existsSync(audioPath)) {
                const audio = MessageMedia.fromFilePath(audioPath);
                await client.sendMessage(msg.from, audio);
            } else {
                console.log("Falta el archivo serpiente.mp3 en la carpeta audios.");
            }
        } catch (error) {
            console.error("Fallo al enviar serpiente:", error);
        }
        return;
    }

    if (/\b(were)\b/.test(textoMensaje)) {
        try {
            const stickersWere = [
                'were.png', 'were1.png', 'were2.png',
                'were3.png', 'were4.png', 'were5.png',
                'were6.png', 'were7.png', 'were8.png'
            ];

            const stickerElegido = stickersWere[Math.floor(Math.random() * stickersWere.length)];
            const stickerMedia = MessageMedia.fromFilePath(`./stickers/${stickerElegido}`);
            await client.sendMessage(msg.from, stickerMedia, { sendMediaAsSticker: true });
        } catch (error) {
            console.error("Falta guardar alguna de las imágenes were en la carpeta stickers.", error);
        }
        return;
    }
});

// ==========================================
// MÓDULO DE BIENVENIDA Y DESPEDIDA
// ==========================================

client.on('group_join', async (notification) => {
    try {
        const chat = await notification.getChat();

        for (const user of notification.recipientIds) {
            const { idMencion, numero, nombreMostrar } = await resolverMiembroGrupo(chat, client, user);
            const etiqueta = nombreMostrar ? `*${nombreMostrar}* (@${numero})` : `@${numero}`;
            const mensaje =
                `¡Un ${etiqueta} salvaje apareció en el grupo! 🌿🐾\n` +
                `Prepará las tropas y bienvenido al gremio.\n` +
                `📌 ¡IMPORTANTE! Por favor, coloca tu nombre de juego en la etiqueta de miembro del grupo, para que todos podamos identificarte fácilmente.`;

            await chat.sendMessage(mensaje, idMencion ? { mentions: [idMencion] } : {});

            const audioPath = './audios/bienvenido.mp3';
            if (fs.existsSync(audioPath)) {
                const audio = MessageMedia.fromFilePath(audioPath);
                await client.sendMessage(chat.id._serialized, audio);
            }
        }
    } catch (error) {
        console.error("Fallo al dar la bienvenida:", error);
    }
});

client.on('group_leave', async (notification) => {
    try {
        const chat = await notification.getChat();

        for (const user of notification.recipientIds) {
            const { idMencion, numero, nombreMostrar } = await resolverMiembroGrupo(chat, client, user);
            const etiqueta = nombreMostrar ? `*${nombreMostrar}* (@${numero})` : `@${numero}`;
            const mensaje =
                `✈️ ${etiqueta} abandonó el gremio (o lo fletaron).\n` +
                `F en el chat, sus recursos ahora son nuestros. 🪦`;

            await chat.sendMessage(mensaje, idMencion ? { mentions: [idMencion] } : {});
        }
    } catch (error) {
        console.error("Fallo al despedir:", error);
    }
});

client.initialize();