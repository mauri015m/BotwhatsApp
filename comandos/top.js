//---------------SECCION !TOP--------------//

const cron = require('node-cron');
const {
    obtenerTopUsuarios,
    ajustarMonedasUsuario
} = require('../servicios/rpgService');

const CHAT_GREMIO_ID = process.env.ID_GRUPO_GREMIO || '50578197688-1618082002@g.us';
const PREMIO_DIARIO_TOP_MONEDAS = 12;

const FRASES_LATERALES = {
    0: [
        " - _Abre la lista arriba de todo._ 👑",
        " - _Primer lugar asegurado._ 🏆",
        " - _Marcando el ritmo desde el puesto 1._ ⭐",
        " - _El primero en caer en esta lista._ 🎯"
    ],
    1: [
        " - _Justo detrás del primero._ 😂",
        " - _En el segundo escalón de la lista._ 😅",
        " - _A un paso del primer puesto._ 👀",
        " - _Segundo lugar, sin escapatoria._ 🔥"
    ],
    2: [
        " - _Cierra los tres primeros lugares._ 😎",
        " - _En el tercer puesto de la tabla._ 🥉",
        " - _Tercer lugar bien ganado._ 😏",
        " - _Completa el trío de arriba._ ✨"
    ]
};

function limpiarNombreMostrar(nombre = '') {
    return String(nombre || '').replace(/^~+\s*/, '').trim();
}

function elegirFraseLateral(index) {
    const opciones = FRASES_LATERALES[index];
    if (!opciones || opciones.length === 0) {
        return "";
    }
    return opciones[Math.floor(Math.random() * opciones.length)];
}

function formatearFilaRpg(fila, indice, modo) {
    const medallas = ["🥇", "🥈", "🥉"];
    const prefijo = medallas[indice] || `*${indice + 1}.*`;
    const etiqueta = limpiarNombreMostrar(fila.nombre) || fila.whatsapp_id.split('@')[0].split(':')[0];

    if (modo === 'xp') {
        return `${prefijo} *${etiqueta}* — *${fila.xp} XP* (Nv. ${fila.nivel} · ${fila.monedas} 🪙)`;
    }

    return `${prefijo} *${etiqueta}* — *${fila.monedas} 🪙* (Nv. ${fila.nivel} · ${fila.xp} XP)`;
}

module.exports = {
    name: '!top',

    init: (client) => {
        cron.schedule('59 23 * * *', async () => {
            try {
                const { porMonedas } = await obtenerTopUsuarios(1);
                const lider = porMonedas?.[0];

                if (!lider || Number(lider.monedas || 0) <= 0) {
                    return;
                }

                const resPremio = await ajustarMonedasUsuario(
                    lider.whatsapp_id,
                    PREMIO_DIARIO_TOP_MONEDAS,
                    lider.nombre || null,
                    client
                );

                if (!resPremio.ok) return;

                const chat = await client.getChatById(CHAT_GREMIO_ID);
                const numero = lider.whatsapp_id.split('@')[0].split(':')[0];
                const nombre = limpiarNombreMostrar(lider.nombre) || numero;

                await chat.sendMessage(
                    `👑 *CIERRE DIARIO · TOP MONEDAS* 👑\n\n` +
                    `El líder del día fue *${nombre}* con *${lider.monedas} 🪙*.\n` +
                    `💰 Premio por defender el #1: *+${resPremio.diferenciaReal} monedas* (saldo actual: *${resPremio.monedasActuales} 🪙*).`,
                    { mentions: [lider.whatsapp_id] }
                );
            } catch (error) {
                console.error('❌ Error en cierre diario de !top monedas:', error);
            }
        });
    },

    execute: async (msg, client, args) => {
        try {
            const primerArg = (args[0] || '').toLowerCase().trim();

            // Rankings RPG reales por monedas o XP
            if (primerArg === 'monedas' || primerArg === 'coins' || primerArg === 'xp' || primerArg === 'nivel') {
                const modo = (primerArg === 'xp' || primerArg === 'nivel') ? 'xp' : 'monedas';
                const { porMonedas, porXp } = await obtenerTopUsuarios(10);
                const lista = modo === 'xp' ? porXp : porMonedas;

                if (!lista || lista.length === 0) {
                    return msg.reply("📊 Todavía no hay jugadores registrados en el ranking RPG.");
                }

                const titulo = modo === 'xp'
                    ? "✨ *TOP 10 XP Y NIVEL · {D$G} FAMILIA GREMIAL* ✨"
                    : "🪙 *TOP 10 MONEDAS · {D$G} FAMILIA GREMIAL* 🪙";

                const cuerpo = lista
                    .map((fila, index) => formatearFilaRpg(fila, index, modo))
                    .join('\n');

                const extraPie = modo === 'monedas'
                    ? `\n👑 _Premio diario al #1 (23:59): +${PREMIO_DIARIO_TOP_MONEDAS} monedas._`
                    : '';

                const respuestaRpg =
                    `${titulo}\n` +
                    ` ════════════════════\n\n` +
                    `${cuerpo}\n\n` +
                    ` ════════════════════\n` +
                    `⚔️ _Datos en tiempo real del gremio._${extraPie}`;

                return msg.reply(respuestaRpg);
            }

            // Top 10 aleatorio clásico del grupo
            const chat = await client.getChatById(msg.from);

            if (!chat.isGroup) {
                return msg.reply("❌ El Top 10 es un chisme exclusivo de los grupos.");
            }

            const participantes = chat.participants;
            if (participantes.length < 10) {
                return msg.reply("❌ Necesitamos al menos 10 personas en este grupo para armar un buen top.");
            }

            const tema = args.length > 0 ? args.join(' ').toUpperCase() : "PERSONAJES MISTERIOSOS";
            const mezclados = [...participantes].sort(() => Math.random() - 0.5);
            const elegidos = mezclados.slice(0, 10);

            const menciones = [];
            let respuesta = `🏆 *TOP 10: ${tema} DEL GRUPO* 🏆\n` +
                ` ════════════════════\n\n`;

            const medallas = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];

            elegidos.forEach((participante, index) => {
                const userId = participante.id._serialized;
                const userNum = participante.id.user || userId.split('@')[0].split(':')[0];

                menciones.push(userId);
                const comentario = elegirFraseLateral(index);

                respuesta += `${medallas[index]} *@${userNum}*${comentario}\n`;
            });

            respuesta += `\n ════════════════════\n` +
                `🎙️ _Demandas y quejas al MD del bot._`;

            await chat.sendMessage(respuesta, { mentions: menciones });
        } catch (error) {
            console.error("Falla en !top:", error);
            msg.reply("❌ Ocurrió un error armando el Top 10. La corrupción llegó al bot.");
        }
    }
};