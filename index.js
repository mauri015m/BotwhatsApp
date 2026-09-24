const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    },
    webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wwebjs/html/main/2.2412.54.html'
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

client.on('qr', (qr) => {
    console.log('Escanea este QR con el WhatsApp del bot:');
    qrcode.generate(qr, {small: true});
});

client.on('ready', async () => {
    console.log('¡Bot conectado y modularizado con éxito!');
    console.log('⏳ Sincronizando chats en la memoria interna...');
    
    try {
        await client.getChats(); 
        console.log('✅ ¡Sincronización completa! Bot listo.');
    } catch (error) {
        console.error('Error al sincronizar:', error);
    }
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
    'rally': ['danger-alarm-sound-effect-meme.mp3'],
    'negro': ['rubias.mpeg']
};

client.on('message', async (msg) => {
    if (msg.fromMe) return;

    const textoMensaje = msg.body.toLowerCase().trim();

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

    // 2. Banco de audios (SILENCIADO)
    if (audioKey) {
        const listaAudios = bancoAudios[audioKey];
        const audioElegido = listaAudios[Math.floor(Math.random() * listaAudios.length)];

        try {
            // const rutaAudio = `./audios/${audioElegido}`;
            // const media = MessageMedia.fromFilePath(rutaAudio);
            // await client.sendMessage(msg.from, media, { sendAudioAsVoice: true });
            //console.log(`🔊 (SILENCIADO) Audio ${audioElegido} detectado pero no enviado.`);
        } catch (error) {
            console.log(`Error al procesar la solicitud del audio ${audioElegido}:`, error);
        }
        return; 
    }

    // ==========================================
    // AUDIOS AUTOMÁTICOS (SIN PREFIJO !)
    // ==========================================
    if (textoMensaje.includes('serpiente') || textoMensaje.includes('cola') || textoMensaje.includes('trencito')) {
        try {
            const chat = await msg.getChat();
            const usuarioId = msg.author || msg.from;
            const numeroUsuario = usuarioId.split('@')[0];
            
            const letra = `🐍 *¡ATENCIÓN EL GRUPO!* 🐍\n\n` +
                        `Soy una serpiente que anda por el bosque\n` +
                        `buscando una parte de su cola...\n\n` +
                        `¿Quiere ser usted, @${numeroUsuario}, una parte de mi cola? 🚂`;
            
            await chat.sendMessage(letra, { mentions: [usuarioId] });

            // const audioPath = './audios/serpiente.mp3'; 
            // if (fs.existsSync(audioPath)) {
            //     const audio = MessageMedia.fromFilePath(audioPath);
            //     await client.sendMessage(msg.from, audio, { sendAudioAsVoice: true });
            // }
           // console.log("🔊 (SILENCIADO) Audio de serpiente no enviado.");
        } catch (error) {
            console.error("Fallo al enviar serpiente:", error);
        }
        return; 
    }

    // ==========================================
    // STICKERS AUTOMÁTICOS
    // ==========================================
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

    // ==========================================
    // EJECUCIÓN DE COMANDOS (CON PREFIJO !)
    // ==========================================
    if (!msg.body.startsWith('!')) return;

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
}); 

// ==========================================
// MÓDULO DE BIENVENIDA Y DESPEDIDA
// ==========================================

client.on('group_join', async (notification) => {
    try {
        const chat = await notification.getChat();
        
        for (let user of notification.recipientIds) {
            const userNumber = user.split('@')[0];
            const mensaje = `¡Un @${userNumber} salvaje apareció en el grupo! 🌿🐾\nPrepará las tropas y bienvenido al gremio.`;
            
            await chat.sendMessage(mensaje, { mentions: [user] });

            // const audioPath = './audios/bienvenido.mp3';
            // if (fs.existsSync(audioPath)) {
            //     const audio = MessageMedia.fromFilePath(audioPath);
            //     await client.sendMessage(chat.id._serialized, audio, { sendAudioAsVoice: true });
            // }
            //console.log("🔊 (SILENCIADO) Audio de bienvenida no enviado.");
        }
    } catch (error) {
        console.error("Fallo al dar la bienvenida:", error);
    }
});

client.on('group_leave', async (notification) => {
    try {
        const chat = await notification.getChat();
        
        for (let user of notification.recipientIds) {
            const userNumber = user.split('@')[0];
            const mensaje = `✈️ @${userNumber} abandonó el gremio (o lo fletaron).\nF en el chat, sus recursos ahora son nuestros. 🪦`;
            
            await chat.sendMessage(mensaje, { mentions: [user] });
        }
    } catch (error) {
        console.error("Fallo al despedir:", error);
    }
});

client.initialize();