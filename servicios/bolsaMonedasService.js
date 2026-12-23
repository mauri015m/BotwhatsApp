const {
    resolverWhatsappIdUnificado,
    obtenerOCrearUsuario,
    ajustarMonedasUsuario
} = require('./rpgService');

const GRUPO_BOLSA_DEFAULT =
    process.env.ID_GRUPO_GREMIO ||
    process.env.GRUPO_GREMIO_ID ||
    '50578197688-1618082002@g.us';

const MIN_HORAS = 3;
const MAX_HORAS = 5;
const MIN_MONEDAS_BOLSA = 5;
const MAX_MONEDAS_BOLSA = 15;
const DURACION_RECLAMO_MS = 3 * 60 * 1000;
const LONGITUD_CODIGO = 6;
const CARACTERES_CODIGO = 'abcdefghkmnpqrstuvwxyz';

let clienteWhatsapp = null;
let timerProximaBolsa = null;
let timerExpiracionBolsa = null;
let bolsaActiva = null;
let reclamandoEnCurso = false;

function sortearIntervaloMs() {
    const minMs = MIN_HORAS * 60 * 60 * 1000;
    const maxMs = MAX_HORAS * 60 * 60 * 1000;
    return Math.floor(minMs + Math.random() * (maxMs - minMs + 1));
}

function sortearMontoBolsa() {
    return Math.floor(MIN_MONEDAS_BOLSA + Math.random() * (MAX_MONEDAS_BOLSA - MIN_MONEDAS_BOLSA + 1));
}

function generarCodigoAleatorio(longitud = LONGITUD_CODIGO) {
    let codigo = '';
    for (let i = 0; i < longitud; i++) {
        codigo += CARACTERES_CODIGO[Math.floor(Math.random() * CARACTERES_CODIGO.length)];
    }
    return codigo;
}

function normalizarCandidatoCodigo(texto) {
    return String(texto || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z]/g, '')
        .trim();
}

function esReclamoValido(texto, bolsa) {
    if (!bolsa || !bolsa.codigo) return false;
    return normalizarCandidatoCodigo(texto) === bolsa.codigo;
}

function limpiarTimers() {
    if (timerProximaBolsa) {
        clearTimeout(timerProximaBolsa);
        timerProximaBolsa = null;
    }
    if (timerExpiracionBolsa) {
        clearTimeout(timerExpiracionBolsa);
        timerExpiracionBolsa = null;
    }
}

async function lanzarBolsaEnGrupo() {
    if (!clienteWhatsapp || bolsaActiva) {
        programarProximaBolsa();
        return;
    }

    const monedas = sortearMontoBolsa();
    const codigo = generarCodigoAleatorio();

    bolsaActiva = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        monedas,
        codigo,
        creadaEn: Date.now()
    };

    const mensaje =
        `💰 *¡Se encontró una bolsa con monedas!* 💰\n\n` +
        `Hay *${monedas} monedas* tiradas en el grupo.\n` +
        `El primero en escribir el código *\`${codigo}\`* se la lleva.`;

    try {
        const chat = await clienteWhatsapp.getChatById(GRUPO_BOLSA_DEFAULT).catch(() => null);
        if (chat) {
            await chat.sendMessage(mensaje);
        } else {
            await clienteWhatsapp.sendMessage(GRUPO_BOLSA_DEFAULT, mensaje);
        }
    } catch (error) {
        console.error('❌ Error al enviar el aviso de bolsa de monedas:', error);
        bolsaActiva = null;
        programarProximaBolsa();
        return;
    }

    timerExpiracionBolsa = setTimeout(() => {
        if (bolsaActiva && !reclamandoEnCurso) {
            bolsaActiva = null;
        }
        programarProximaBolsa();
    }, DURACION_RECLAMO_MS);
}

function programarProximaBolsa() {
    if (timerProximaBolsa) {
        clearTimeout(timerProximaBolsa);
    }

    const esperaMs = sortearIntervaloMs();
    timerProximaBolsa = setTimeout(() => {
        lanzarBolsaEnGrupo().catch((err) => {
            console.error('❌ Error en ciclo de bolsa de monedas:', err);
            programarProximaBolsa();
        });
    }, esperaMs);
}

function iniciarEventoBolsaMonedas(client) {
    if (client) {
        clienteWhatsapp = client;
    }
    if (!clienteWhatsapp) return;

    limpiarTimers();
    programarProximaBolsa();
}

async function intentarReclamarBolsa(msg, client = null) {
    if (!bolsaActiva || reclamandoEnCurso) {
        return false;
    }

    if (msg.from !== GRUPO_BOLSA_DEFAULT) {
        return false;
    }

    if (!esReclamoValido(msg.body, bolsaActiva)) {
        return false;
    }

    reclamandoEnCurso = true;

    try {
        const bolsaTomada = bolsaActiva;
        bolsaActiva = null;

        if (timerExpiracionBolsa) {
            clearTimeout(timerExpiracionBolsa);
            timerExpiracionBolsa = null;
        }

        const activeClient = client || clienteWhatsapp;
        const chat = await activeClient.getChatById(msg.from);
        const contactoRaw = await msg.getContact().catch(() => null);

        const idRaw = contactoRaw?.id?._serialized || msg.author || msg.from;
        const idUnificado = await resolverWhatsappIdUnificado(idRaw, activeClient, contactoRaw);
        const contactoMencion =
            (contactoRaw?.id?._serialized ? contactoRaw : null) ||
            (idUnificado ? await activeClient.getContactById(idUnificado).catch(() => null) : null) ||
            contactoRaw;

        const numeroMostrar =
            contactoMencion?.id?.user ||
            idUnificado.split('@')[0].split(':')[0] ||
            idRaw.split('@')[0].split(':')[0];

        const nombreMostrar =
            contactoMencion?.pushname ||
            contactoMencion?.name ||
            numeroMostrar;

        await obtenerOCrearUsuario(idUnificado, nombreMostrar, activeClient, contactoMencion);
        const resultado = await ajustarMonedasUsuario(
            idUnificado,
            bolsaTomada.monedas,
            nombreMostrar,
            activeClient,
            contactoMencion
        );

        if (!resultado.ok) {
            reclamandoEnCurso = false;
            programarProximaBolsa();
            return true;
        }

        const textoGanador =
            `🎉 *¡Bolsa reclamada!* 🎉\n\n` +
            `@${numeroMostrar} acertó el código *${bolsaTomada.codigo}* primero y se llevó *+${bolsaTomada.monedas} monedas*.\n` +
            `💰 Saldo actual: *${resultado.monedasActuales}* monedas.`;

        await chat.sendMessage(textoGanador, {
            mentions: contactoMencion ? [contactoMencion] : []
        });

        programarProximaBolsa();
        return true;
    } catch (error) {
        console.error('❌ Error al reclamar bolsa de monedas:', error);
        programarProximaBolsa();
        return true;
    } finally {
        reclamandoEnCurso = false;
    }
}

module.exports = {
    iniciarEventoBolsaMonedas,
    intentarReclamarBolsa,
    lanzarBolsaEnGrupo
};