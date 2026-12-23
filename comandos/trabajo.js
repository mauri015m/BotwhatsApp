const {
    ESPECIALIDADES,
    gestionarComandoTrabajo,
    finalizarTrabajoPorTimer,
    resolverWhatsappIdUnificado
} = require('../servicios/rpgService');

// Clave: `${usuarioId}` -> timer activo
const timersTrabajo = new Map();

function obtenerEtiquetaUsuario(contacto, autorId, nombre, esGrupo) {
    if (!esGrupo) {
        return nombre;
    }
    const numeroMencion = contacto?.id?.user || contacto?.number || String(autorId || '').split('@')[0];
    return `@${numeroMencion}`;
}

function construirMensajeCompletado(res, etiquetaUsuario) {
    const detalleLineas = res.resultados
        .map((r) => {
            const bonoTexto = r.bonoRubro > 0 ? ` [+${r.bonoRubro} rubro]` : '';
            return `• ${r.accion} → *${r.item}* (${r.rarezaEtiqueta}, +${r.monedas} 🪙${bonoTexto}, +${r.xp} XP)`;
        })
        .join('\n');

    const progresoRubroTexto = res.siguienteInteraccionesRubro
        ? `${res.interaccionesRubro}/${res.siguienteInteraccionesRubro} int.`
        : `${res.interaccionesRubro} int. (Máx.)`;

    let textoFin =
        `💼 *TRABAJO COMPLETADO: ${res.especialidadNombre.toUpperCase()}* (${etiquetaUsuario})\n\n` +
        `${detalleLineas}\n\n` +
        `💰 *Ganancia:* +${res.totalMonedas} monedas | +${res.totalXpGanada} XP\n` +
        `🪙 *Saldo actual:* ${res.monedasActuales} monedas | *XP total:* ${res.xpActual}\n` +
        `🛠️ *Rubro ${res.especialidadNombre}:* Nivel ${res.nivelRubro} (${progresoRubroTexto})\n` +
        `📌 *Hoy en ${res.especialidadNombre}:* ${res.interaccionesRubroHoy}/${res.maxInteraccionesRubroDia} int. | *Intentos totales restantes:* ${res.trabajosRestantesHoy}\n\n` +
        `✅ Ya podés volver a usar \`!trabajo ${res.especialidadKey || ''}\`.`;

    if (res.subioNivelRubro) {
        textoFin += `\n\n🔥 *¡SUBISTE DE NIVEL EN ${res.especialidadNombre.toUpperCase()}! Ahora es Nivel ${res.nivelRubro}.*`;
    }

    if (res.subioNivel) {
        textoFin += `\n🎉 *¡SUBISTE DE NIVEL GENERAL! Ahora sos Nivel ${res.nivelActual}.*`;
    }

    return textoFin;
}

function programarAvisoTrabajo(client, chatId, usuarioId, contacto, nombre, esGrupo, duracionMs) {
    if (timersTrabajo.has(usuarioId)) {
        clearTimeout(timersTrabajo.get(usuarioId));
        timersTrabajo.delete(usuarioId);
    }

    const timer = setTimeout(async () => {
        timersTrabajo.delete(usuarioId);
        try {
            const res = await finalizarTrabajoPorTimer(usuarioId);
            if (!res || !res.completado) return;

            const chat = await client.getChatById(chatId);
            const contactoResuelto = contacto || (client ? await client.getContactById(usuarioId).catch(() => null) : null);
            const etiqueta = obtenerEtiquetaUsuario(contactoResuelto, usuarioId, nombre, esGrupo);
            const opcionesEnvio = esGrupo && contactoResuelto ? { mentions: [contactoResuelto] } : {};

            await chat.sendMessage(construirMensajeCompletado(res, etiqueta), opcionesEnvio);
        } catch (err) {
            console.error('❌ Error al enviar aviso automático de trabajo:', err);
        }
    }, duracionMs);

    timersTrabajo.set(usuarioId, timer);
}

module.exports = {
    name: '!trabajo',
    description: 'Inicia 1 interacción de trabajo por rubro (hasta 5 por rubro / 10 diarias) y avisa al terminar',
    async execute(msg, client, args) {
        try {
            const rawAutorId = msg.author || msg.from;
            const chat = await msg.getChat();
            const esGrupo = Boolean(chat.isGroup);
            const contacto = await msg.getContact();
            const autorId = await resolverWhatsappIdUnificado(rawAutorId, client, contacto);
            const nombre = contacto?.pushname || contacto?.name || contacto?.number || autorId.split('@')[0];
            const etiquetaUsuario = obtenerEtiquetaUsuario(contacto, autorId, nombre, esGrupo);
            const opcionesEnvio = esGrupo && contacto ? { mentions: [contacto] } : {};

            const entrada = args[0]
                ? args[0]
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                : null;

            const res = await gestionarComandoTrabajo(autorId, nombre, entrada, client, contacto);

            if (!res.ok && !res.completado) {
                await msg.reply(res.motivo);
                return;
            }

            if (res.iniciado) {
                const rubrosDisponibles = Object.entries(ESPECIALIDADES)
                    .map(([k, v]) => `\`${k}\` (${v.duracionMinutos}m)`)
                    .join(' · ');

                const textoInicio =
                    `⏳ *TRABAJO INICIADO: ${res.especialidadNombre.toUpperCase()}* (${etiquetaUsuario})\n\n` +
                    `• *Duración:* ${res.duracionMinutos} minutos (1 interacción)\n` +
                    `• *Nivel del rubro:* ${res.nivelRubro} / 5\n` +
                    `• *Hoy en ${res.especialidadNombre}:* ${res.interaccionesRubroHoy}/${res.maxInteraccionesRubroDia} int.\n` +
                    `• *Intentos restantes hoy:* ${res.trabajosRestantesHoy} / 10\n\n` +
                    `Cuando pasen los ${res.duracionMinutos} minutos te aviso automáticamente con la recompensa y se habilita de nuevo.\n` +
                    `_(Rubros: ${rubrosDisponibles})_`;

                await chat.sendMessage(textoInicio, opcionesEnvio);

                programarAvisoTrabajo(
                    client,
                    msg.from,
                    res.whatsappId || autorId,
                    contacto,
                    nombre,
                    esGrupo,
                    res.duracionMs || (res.duracionMinutos * 60 * 1000)
                );
                return;
            }

            if (res.completado) {
                await chat.sendMessage(construirMensajeCompletado(res, etiquetaUsuario), opcionesEnvio);
            }
        } catch (error) {
            console.error('❌ Error en !trabajo:', error);
            await msg.reply('❌ Hubo un error al procesar el trabajo.');
        }
    }
};