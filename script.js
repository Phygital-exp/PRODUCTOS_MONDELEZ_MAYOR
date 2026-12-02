// ------------------------------------
// CONFIGURACIÓN
// ------------------------------------
// URL pública del proxy en Railway (rama Proxy)
const PROXY_URL = "https://productosmondelezmayor-production.up.railway.app";
const PRODUCTOS_URL = `${PROXY_URL}/api/mondelez/productos-mayor`;
const CLIENTE = "MONDELEZ";
const MAX_RESULTS = 20;

// Nombres de columna para cada campo (se buscan sin importar mayúsculas)
const FIELD_MAP = {
    nombre: ["PRODUCTO"],
    codigo: ["SAP"],
    unidadesDisplay: ["UNIDADES_X_DISPLAY"],
    displayCaja: ["DISPLAY_X_CAJA"],
    precioBase: ["PRECIO_BASE_IVA"],
    pvp: ["PVP"],
};

const FORMATO_PESOS = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

let productos = [];
let fuse = null;

// ------------------------------------
// UTILIDADES
// ------------------------------------
function getField(row, keys) {
    const lowerMap = {};
    for (const k of Object.keys(row)) lowerMap[k.toLowerCase()] = row[k];
    for (const key of keys) {
        const value = lowerMap[key.toLowerCase()];
        const text = value === undefined || value === null ? "" : String(value).trim();
        if (text !== "" && text.toUpperCase() !== "NA") {
            return text;
        }
    }
    return "";
}

function mapProducto(row) {
    const producto = {};
    for (const [campo, keys] of Object.entries(FIELD_MAP)) {
        producto[campo] = getField(row, keys);
    }
    return producto;
}

// El backend puede devolver un arreglo o un objeto que lo contiene
function extractRows(data) {
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object") {
        for (const key of ["result", "data", "results", "rows", "items"]) {
            if (Array.isArray(data[key])) return data[key];
        }
    }
    return [];
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Si el valor no es numérico se muestra tal cual llega
function formatPrecio(valor) {
    const numero = Number(valor);
    return Number.isFinite(numero) ? FORMATO_PESOS.format(numero) : valor;
}

function setStatus(html, type = "") {
    const status = document.getElementById("status");
    status.className = `status ${type}`.trim();
    status.innerHTML = html;
}

// ------------------------------------
// CARGA DE PRODUCTOS
// ------------------------------------
async function loadProductos() {
    const searchInput = document.getElementById("searchInput");
    searchInput.disabled = true;
    searchInput.placeholder = "Cargando productos...";
    setStatus("Cargando productos...");

    try {
        const response = await fetch(PRODUCTOS_URL);
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error((data && data.error) || `Error ${response.status}`);
        }

        productos = extractRows(data).map(mapProducto);

        if (productos.length === 0) {
            searchInput.placeholder = "Sin productos";
            setStatus(
                `<span class="material-icons">info</span>De momento no hay productos disponibles.`,
                "empty"
            );
            return;
        }

        fuse = new Fuse(productos, {
            keys: [
                { name: "nombre", weight: 0.7 },
                { name: "codigo", weight: 0.3 },
            ],
            threshold: 0.35,
            ignoreLocation: true,
        });

        searchInput.disabled = false;
        searchInput.placeholder = "Buscar por producto o SAP...";
        searchInput.focus();
        setStatus(`${productos.length} productos cargados.`);
    } catch (err) {
        console.error("❌ Error cargando productos:", err);
        searchInput.placeholder = "No se pudieron cargar los productos";
        setStatus(
            `<span class="material-icons">error_outline</span>No se pudieron cargar los productos. Intente de nuevo más tarde.`,
            "error"
        );
    }
}

// ------------------------------------
// BÚSQUEDA
// ------------------------------------
function handleInput() {
    const query = document.getElementById("searchInput").value.trim();
    const results = document.getElementById("results");

    if (!fuse || query.length < 2) {
        results.innerHTML = "";
        return;
    }

    const found = fuse.search(query, { limit: MAX_RESULTS }).map(r => r.item);

    if (found.length === 0) {
        results.innerHTML = `<div class="status empty">No se encontraron resultados para "${escapeHtml(query)}".</div>`;
        return;
    }

    results.innerHTML = found.map(renderProducto).join("");
}

function renderProducto(producto, index) {
    const copyIcon = text =>
        `<span class="material-icons copy-icon" title="Copiar" data-copy="${escapeHtml(text)}" onclick="copyText(this)">content_copy</span>`;

    const items = [];
    if (producto.codigo) items.push(`<li><span class="material-icons icon-tipo">tag</span><strong>SAP:</strong> ${escapeHtml(producto.codigo)}${copyIcon(producto.codigo)}</li>`);
    if (producto.unidadesDisplay) items.push(`<li><span class="material-icons icon-tipo">grid_view</span><strong>Unidades por display:</strong> ${escapeHtml(producto.unidadesDisplay)}</li>`);
    if (producto.displayCaja) items.push(`<li><span class="material-icons icon-tipo">inventory_2</span><strong>Displays por caja:</strong> ${escapeHtml(producto.displayCaja)}</li>`);
    if (producto.precioBase) items.push(`<li><span class="material-icons icon-tipo">payments</span><strong>Precio base IVA:</strong> ${escapeHtml(formatPrecio(producto.precioBase))}</li>`);
    if (producto.pvp) items.push(`<li><span class="material-icons icon-tipo">sell</span><strong>PVP:</strong> ${escapeHtml(formatPrecio(producto.pvp))}</li>`);

    return `
        <div class="result-item producto" style="animation-delay: ${index * 0.03}s">
            <h3><span class="material-icons icon-tipo">shopping_bag</span>${escapeHtml(producto.nombre || "Producto sin nombre")}</h3>
            <div class="tags"><span class="tag">${escapeHtml(CLIENTE)}</span></div>
            <ul>${items.join("")}</ul>
        </div>`;
}

function copyText(el) {
    const text = el.dataset.copy;
    navigator.clipboard.writeText(text).then(() => {
        el.textContent = "check";
        setTimeout(() => { el.textContent = "content_copy"; }, 1200);
    }).catch(err => console.error("No se pudo copiar:", err));
}

// ------------------------------------
// MODO OSCURO
// ------------------------------------
function toggleDarkMode() {
    const enabled = document.getElementById("darkModeToggle").checked;
    document.body.classList.toggle("dark-mode", enabled);
    document.getElementById("darkModeLabel").textContent = enabled ? "☀️ Modo claro" : "🌙 Modo oscuro";
    try { localStorage.setItem("darkMode", enabled ? "1" : "0"); } catch (e) { /* sin almacenamiento */ }
}

(function initDarkMode() {
    let saved = null;
    try { saved = localStorage.getItem("darkMode"); } catch (e) { /* sin almacenamiento */ }
    if (saved === "1") {
        document.getElementById("darkModeToggle").checked = true;
        toggleDarkMode();
    }
})();

// Cargar los productos al abrir la página
loadProductos();
