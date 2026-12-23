const params = new URLSearchParams(window.location.search);
const token = params.get('token');

const bannerEl = document.getElementById('banner-status');
const buffsBarEl = document.getElementById('buffs-bar');
const userNameEl = document.getElementById('user-name');
const userCoinsEl = document.getElementById('user-coins');
const userLevelEl = document.getElementById('user-level');
const catalogoEl = document.getElementById('catalogo-lista');
const inventarioEl = document.getElementById('inventario-lista');
const categoryBarEl = document.getElementById('category-bar');
const brandLogoEl = document.getElementById('brand-logo');
const brandFallbackEl = document.getElementById('brand-fallback');
const modalInfoEl = document.getElementById('modal-info');
const modalInfoTituloEl = document.getElementById('modal-info-titulo');
const modalInfoCuerpoEl = document.getElementById('modal-info-cuerpo');
const btnCerrarInfoEl = document.getElementById('btn-cerrar-info');

let estadoActual = null;
let whatsappIdActual = null;
let categoriaActiva = 'todos';
let timerBuffosInterval = null;

const ETIQUETAS_CATEGORIA = {
    arma: '⚔️ Arma',
    bala: '🔫 Bala',
    chaleco: '🛡️ Chaleco',
    bonificador: '🚨 Bono / Prot.',
    alcancia: '🐷 Alcancía',
    regalo: '🎁 Regalo',
    botin: '🎒 Botín'
};

const ICONOS_CATEGORIA = {
    arma: '⚔️',
    bala: '🔫',
    chaleco: '🛡️',
    bonificador: '🚨',
    alcancia: '🐷',
    regalo: '🎁',
    botin: '🎒'
};

brandFallbackEl.hidden = true;
brandLogoEl.addEventListener('error', () => {
    brandLogoEl.hidden = true;
    brandFallbackEl.hidden = false;
});

function mostrarAviso(texto, esError = false) {
    bannerEl.hidden = false;
    bannerEl.textContent = texto;
    bannerEl.className = `banner-status ${esError ? 'banner-error' : 'banner-ok'}`;
}

function crearElementoTexto(tag, clase, texto) {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    el.textContent = texto;
    return el;
}

function formatearCuentaRegresivaMs(ms) {
    const totalSeg = Math.max(0, Math.floor(Number(ms || 0) / 1000));
    const horas = Math.floor(totalSeg / 3600);
    const minutos = Math.floor((totalSeg % 3600) / 60);
    const segundos = totalSeg % 60;
    const hh = String(horas).padStart(2, '0');
    const mm = String(minutos).padStart(2, '0');
    const ss = String(segundos).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
}

function renderizarBuffos() {
    if (!buffsBarEl || !estadoActual?.buffs) return;

    const ahora = Date.now();
    const xpRestante = Number(estadoActual.buffs.xpExpiraEn || 0) - ahora;
    const monedasRestante = Number(estadoActual.buffs.monedasExpiraEn || 0) - ahora;

    const activos = [];
    if (monedasRestante > 0) {
        activos.push(`🪙 Buffo Monedas (+50%): ${formatearCuentaRegresivaMs(monedasRestante)}`);
    }
    if (xpRestante > 0) {
        activos.push(`⚡ Buffo XP (+100%): ${formatearCuentaRegresivaMs(xpRestante)}`);
    }

    buffsBarEl.textContent = '';
    if (activos.length === 0) {
        buffsBarEl.hidden = true;
        return;
    }

    buffsBarEl.hidden = false;
    activos.forEach((texto) => {
        buffsBarEl.appendChild(crearElementoTexto('span', 'buff-pill', texto));
    });
}

function iniciarContadorBuffos() {
    if (timerBuffosInterval) clearInterval(timerBuffosInterval);
    renderizarBuffos();
    timerBuffosInterval = setInterval(() => {
        renderizarBuffos();
    }, 1000);
}

function abrirModalInfo(item) {
    modalInfoTituloEl.textContent = item.nombre;
    modalInfoCuerpoEl.textContent = '';

    const nivelReq = Number(item.nivel_requerido || 1);
    const lineas = [
        `Categoría: ${ETIQUETAS_CATEGORIA[item.categoria] || item.categoria}`,
        `Rareza: ${item.rareza || 'comun'}`,
        `Nivel requerido: Nv. ${nivelReq}`,
        item.descuento_pct > 0
            ? `Precio base: ${item.precio_base} monedas · Tu precio (${item.descuento_pct}% desc.): ${item.precio_compra} monedas`
            : `Precio: ${item.precio_compra} monedas`,
        `Reventa: ${item.precio_venta} monedas`,
        item.descripcion || ''
    ].filter(Boolean);

    lineas.forEach((linea) => {
        modalInfoCuerpoEl.appendChild(crearElementoTexto('p', '', linea));
    });

    modalInfoEl.hidden = false;
}

btnCerrarInfoEl.addEventListener('click', () => {
    modalInfoEl.hidden = true;
});

modalInfoEl.addEventListener('click', (evento) => {
    if (evento.target === modalInfoEl) {
        modalInfoEl.hidden = true;
    }
});

function crearVisualItem(item) {
    const mediaBox = crearElementoTexto('div', 'item-media', '');
    const icono = ICONOS_CATEGORIA[item.categoria] || '✨';
    const fallbackIcon = crearElementoTexto('span', 'item-icon-fallback', icono);
    fallbackIcon.hidden = true;

    const img = document.createElement('img');
    img.className = 'item-img';
    img.alt = item.nombre;
    img.src = item.clave ? `imagenes/${item.clave}.png` : '';
    img.addEventListener('error', () => {
        img.hidden = true;
        fallbackIcon.hidden = false;
    });

    mediaBox.appendChild(img);
    mediaBox.appendChild(fallbackIcon);
    return mediaBox;
}

function refrescarSecciones() {
    if (!estadoActual) return;

    const monedas = Number(estadoActual.usuario?.monedas || 0);
    const nivelUsuario = Number(estadoActual.usuario?.nivel || 1);

    const catalogoFiltrado = (estadoActual.catalogo || []).filter((item) => {
        if (categoriaActiva === 'todos') return true;
        return item.categoria === categoriaActiva;
    });

    catalogoEl.textContent = '';
    if (catalogoFiltrado.length === 0) {
        catalogoEl.appendChild(crearElementoTexto('p', 'empty-msg', 'No hay ítems en esta categoría.'));
    } else {
        catalogoFiltrado.forEach((item) => {
            const nivelReq = Number(item.nivel_requerido || 1);
            const bloqueadoNivel =
                item.bloqueado_por_nivel !== undefined
                    ? Boolean(item.bloqueado_por_nivel)
                    : nivelUsuario < nivelReq;

            const card = crearElementoTexto('article', 'item-card', '');
            const header = crearElementoTexto('div', 'item-header', '');
            header.appendChild(crearElementoTexto('span', 'item-name', item.nombre));
            header.appendChild(
                crearElementoTexto('span', 'item-badge', ETIQUETAS_CATEGORIA[item.categoria] || item.categoria)
            );

            const meta = crearElementoTexto('div', 'item-meta', '');
            const priceLine = crearElementoTexto('div', 'price-line', '');
            priceLine.appendChild(crearElementoTexto('span', 'item-price', `Precio: ${item.precio_compra} monedas`));
            if (Number(item.descuento_pct || 0) > 0) {
                priceLine.appendChild(crearElementoTexto('span', 'price-base', `${item.precio_base}`));
                priceLine.appendChild(crearElementoTexto('span', 'discount-badge', `-${item.descuento_pct}%`));
            }
            meta.appendChild(priceLine);

            if (nivelReq > 1 || bloqueadoNivel) {
                meta.appendChild(
                    crearElementoTexto(
                        'span',
                        '',
                        bloqueadoNivel ? `🔒 Requiere Nivel ${nivelReq}` : `Nivel requerido: Nv. ${nivelReq}`
                    )
                );
            }

            if (item.usos_maximos > 0) {
                meta.appendChild(crearElementoTexto('span', '', `Usos / Durabilidad: ${item.usos_maximos}`));
            }
            meta.appendChild(crearElementoTexto('span', '', `Reventa: ${item.precio_venta} monedas`));
            if (item.descripcion) {
                meta.appendChild(crearElementoTexto('p', 'item-desc', item.descripcion));
            }

            const actions = crearElementoTexto('div', 'card-actions', '');
            const textoBoton = bloqueadoNivel ? `Req. Nv. ${nivelReq}` : 'Comprar';
            const btnComprar = crearElementoTexto('button', 'btn-action', textoBoton);
            btnComprar.disabled = monedas < item.precio_compra || bloqueadoNivel;
            btnComprar.addEventListener('click', () => manejarCompra(item.id));

            const btnInfo = crearElementoTexto('button', 'btn-secondary', 'Info');
            btnInfo.addEventListener('click', () => abrirModalInfo(item));

            actions.appendChild(btnComprar);
            actions.appendChild(btnInfo);

            card.appendChild(crearVisualItem(item));
            card.appendChild(header);
            card.appendChild(meta);
            card.appendChild(actions);
            catalogoEl.appendChild(card);
        });
    }

    const inventarioFiltrado = (estadoActual.inventario || []).filter((inv) => {
        if (categoriaActiva === 'todos') return true;
        return inv.categoria === categoriaActiva;
    });

    inventarioEl.textContent = '';
    if (inventarioFiltrado.length === 0) {
        inventarioEl.appendChild(
            crearElementoTexto('p', 'empty-msg', 'No tenés ítems en esta sección de tu inventario.')
        );
    } else {
        inventarioFiltrado.forEach((inv) => {
            const card = crearElementoTexto('article', 'item-card', '');
            const header = crearElementoTexto('div', 'item-header', '');
            header.appendChild(crearElementoTexto('span', 'item-name', `${inv.nombre} x${inv.cantidad}`));
            header.appendChild(
                crearElementoTexto('span', 'item-badge', ETIQUETAS_CATEGORIA[inv.categoria] || inv.categoria)
            );

            const meta = crearElementoTexto('div', 'item-meta', '');
            if (inv.durabilidad_restante > 0) {
                meta.appendChild(crearElementoTexto('span', '', `Durabilidad / Usos: ${inv.durabilidad_restante}`));
            }
            const valorVenta = Math.max(1, Number(inv.precio_venta || 1));
            meta.appendChild(crearElementoTexto('span', 'item-price', `Vender por: +${valorVenta} monedas`));

            const actions = crearElementoTexto('div', 'card-actions', '');

            if (inv.puede_usar) {
                const btnUsar = crearElementoTexto('button', 'btn-use', 'Usar');
                btnUsar.addEventListener('click', () => manejarUso(inv.inv_id));
                actions.appendChild(btnUsar);
            }

            const btnVender = crearElementoTexto('button', 'btn-action', 'Vender 1');
            btnVender.addEventListener('click', () => manejarVenta(inv.inv_id));

            const btnInfo = crearElementoTexto('button', 'btn-secondary', 'Info');
            btnInfo.addEventListener('click', () => abrirModalInfo(inv));

            actions.appendChild(btnVender);
            actions.appendChild(btnInfo);

            card.appendChild(crearVisualItem(inv));
            card.appendChild(header);
            card.appendChild(meta);
            card.appendChild(actions);
            inventarioEl.appendChild(card);
        });
    }
}

function renderizarEstado(data) {
    estadoActual = data;
    whatsappIdActual = data.usuario?.whatsappId || whatsappIdActual;

    userNameEl.textContent = data.usuario.nombre;
    userCoinsEl.textContent = `${data.usuario.monedas} monedas`;
    userLevelEl.textContent = `Nv. ${data.usuario.nivel} · ${data.usuario.xp} XP`;

    iniciarContadorBuffos();
    refrescarSecciones();
}

async function refrescarDatosUsuario() {
    if (!whatsappIdActual) return;

    try {
        const resp = await fetch(`/api/tienda/datos?whatsappId=${encodeURIComponent(whatsappIdActual)}`);
        const data = await resp.json();
        if (resp.ok && data.ok) {
            renderizarEstado(data);
        }
    } catch (err) {
        console.error('Error refrescando datos de tienda:', err);
    }
}

categoryBarEl.addEventListener('click', (evento) => {
    const boton = evento.target.closest('.cat-btn');
    if (!boton) return;

    categoriaActiva = boton.dataset.cat || 'todos';
    categoryBarEl.querySelectorAll('.cat-btn').forEach((b) => {
        b.classList.toggle('active', b === boton);
    });

    refrescarSecciones();
});

async function cargarTienda() {
    if (!token) {
        mostrarAviso('Falta el token de acceso. Pedí tu enlace con !tienda en WhatsApp.', true);
        return;
    }

    try {
        const resp = await fetch(`/api/tienda/estado?token=${encodeURIComponent(token)}`);
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
            mostrarAviso(data.motivo || 'No se pudo cargar la tienda.', true);
            return;
        }
        renderizarEstado(data);
    } catch (err) {
        mostrarAviso('Error de conexión con el servidor de la tienda.', true);
    }
}

async function manejarCompra(itemId) {
    try {
        const resp = await fetch('/api/tienda/comprar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ whatsappId: whatsappIdActual, itemId })
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
            mostrarAviso(data.motivo || 'No se pudo completar la compra.', true);
            return;
        }
        mostrarAviso(data.mensaje, false);
        await refrescarDatosUsuario();
    } catch (err) {
        mostrarAviso('Error al enviar la compra.', true);
    }
}

async function manejarUso(invId) {
    try {
        const resp = await fetch('/api/tienda/usar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ whatsappId: whatsappIdActual, invId })
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
            mostrarAviso(data.motivo || 'No se pudo usar el ítem.', true);
            return;
        }
        mostrarAviso(data.mensaje, false);
        await refrescarDatosUsuario();
    } catch (err) {
        mostrarAviso('Error al usar el ítem.', true);
    }
}

async function manejarVenta(invId) {
    try {
        const resp = await fetch('/api/tienda/vender', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ whatsappId: whatsappIdActual, invId })
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
            mostrarAviso(data.motivo || 'No se pudo completar la venta.', true);
            return;
        }
        mostrarAviso(data.mensaje, false);
        await refrescarDatosUsuario();
    } catch (err) {
        mostrarAviso('Error al enviar la venta.', true);
    }
}

cargarTienda();