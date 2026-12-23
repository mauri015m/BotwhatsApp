const express = require('express');
const path = require('path');
const {
    obtenerEstadoTienda,
    obtenerDatosPorUsuario,
    comprarItemTienda,
    venderItemInventario,
    usarItemInventario
} = require('./tiendaService');

let servidorActivo = false;
let clienteWhatsapp = null;

const GRUPO_GREMIO_DEFAULT =
    process.env.ID_GRUPO_GREMIO ||
    process.env.GRUPO_GREMIO_ID ||
    '50578197688-1618082002@g.us';

const VENTANA_COMPRA_MS = 4000;
const comprasPendientes = new Map();

function normalizarIdBase(id) {
    return String(id || '').split(':')[0].trim();
}

function limpiarNombreMostrar(nombre = '') {
    return String(nombre || '').replace(/^~+\s*/, '').trim();
}

function notificarCompraEnGrupo(comprador) {
    if (!clienteWhatsapp || !comprador?.whatsappId) {
        return;
    }

    const userId = normalizarIdBase(comprador.whatsappId);
    const numFallback = userId.split('@')[0];
    const nombreMostrar = limpiarNombreMostrar(comprador.nombre) || numFallback;
    const itemNombre = String(comprador.itemNombre || 'ítem').trim();
    const clave = `${userId}::${itemNombre}`;

    const existente = comprasPendientes.get(clave);
    if (existente) {
        clearTimeout(existente.timer);
        existente.cantidad += 1;
        existente.totalMonedas += Number(comprador.precio || 0);
    } else {
        comprasPendientes.set(clave, {
            nombre: nombreMostrar,
            itemNombre,
            cantidad: 1,
            totalMonedas: Number(comprador.precio || 0),
            timer: null
        });
    }

    const entrada = comprasPendientes.get(clave);
    entrada.timer = setTimeout(async () => {
        comprasPendientes.delete(clave);
        try {
            const sufijo = entrada.cantidad > 1 ? ` x${entrada.cantidad}` : '';
            const texto = `🛒 *${entrada.nombre}* adquirió *${entrada.itemNombre}${sufijo}* en la tienda gremial.`;

            const chat = await clienteWhatsapp.getChatById(GRUPO_GREMIO_DEFAULT).catch(() => null);
            if (chat) {
                await chat.sendMessage(texto);
            } else {
                await clienteWhatsapp.sendMessage(GRUPO_GREMIO_DEFAULT, texto);
            }
        } catch (error) {
            console.error('❌ No se pudo enviar el aviso de compra al grupo:', error);
        }
    }, VENTANA_COMPRA_MS);
}

function iniciarServidorTienda(client = null) {
    if (client) {
        clienteWhatsapp = client;
    }

    if (servidorActivo) {
        return;
    }

    const app = express();
    const puerto = Number(process.env.PORT_TIENDA || 3001);
    const carpetaPublica = path.join(__dirname, '..', 'public', 'tienda');

    app.use(express.json());
    app.use('/tienda', express.static(carpetaPublica));

    app.get('/api/tienda/estado', async (req, res) => {
        try {
            const data = await obtenerEstadoTienda(req.query.token);
            if (!data.ok) {
                return res.status(401).json(data);
            }
            return res.json(data);
        } catch (error) {
            console.error('❌ Error en GET /api/tienda/estado:', error);
            return res.status(500).json({ ok: false, motivo: 'Error interno al cargar la tienda.' });
        }
    });

    app.get('/api/tienda/datos', async (req, res) => {
        try {
            const data = await obtenerDatosPorUsuario(req.query.whatsappId, clienteWhatsapp);
            if (!data.ok) {
                return res.status(400).json(data);
            }
            return res.json(data);
        } catch (error) {
            console.error('❌ Error en GET /api/tienda/datos:', error);
            return res.status(500).json({ ok: false, motivo: 'Error interno al actualizar los datos.' });
        }
    });

    app.post('/api/tienda/comprar', async (req, res) => {
        try {
            const { whatsappId, itemId } = req.body || {};
            const data = await comprarItemTienda(whatsappId, itemId, clienteWhatsapp);
            if (!data.ok) {
                return res.status(400).json(data);
            }
            notificarCompraEnGrupo(data.comprador);
            return res.json(data);
        } catch (error) {
            console.error('❌ Error en POST /api/tienda/comprar:', error);
            return res.status(500).json({ ok: false, motivo: 'Error interno al procesar la compra.' });
        }
    });

    app.post('/api/tienda/vender', async (req, res) => {
        try {
            const { whatsappId, invId } = req.body || {};
            const data = await venderItemInventario(whatsappId, invId, clienteWhatsapp);
            if (!data.ok) {
                return res.status(400).json(data);
            }
            return res.json(data);
        } catch (error) {
            console.error('❌ Error en POST /api/tienda/vender:', error);
            return res.status(500).json({ ok: false, motivo: 'Error interno al procesar la venta.' });
        }
    });

    app.post('/api/tienda/usar', async (req, res) => {
        try {
            const { whatsappId, invId } = req.body || {};
            const data = await usarItemInventario(whatsappId, invId, clienteWhatsapp);
            if (!data.ok) {
                return res.status(400).json(data);
            }
            return res.json(data);
        } catch (error) {
            console.error('❌ Error en POST /api/tienda/usar:', error);
            return res.status(500).json({ ok: false, motivo: 'Error interno al usar el ítem.' });
        }
    });

    app.listen(puerto, () => {
        servidorActivo = true;
        console.log(`🛒 Servidor de tienda RPG escuchando en http://localhost:${puerto}/tienda`);
    });
}

module.exports = { iniciarServidorTienda };