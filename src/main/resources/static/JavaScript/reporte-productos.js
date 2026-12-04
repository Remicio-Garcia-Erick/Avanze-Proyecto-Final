let productosReporte = [];

document.addEventListener("DOMContentLoaded", () => {
    cargarReporteProductos();

    document.getElementById("buscarProducto")?.addEventListener("input", renderizarTablaReporte);
    document.getElementById("filtroCategoria")?.addEventListener("change", renderizarTablaReporte);
    document.getElementById("filtroEstado")?.addEventListener("change", renderizarTablaReporte);
    document.getElementById("btnExportarExcel")?.addEventListener("click", exportarReporteExcel);
});

async function cargarReporteProductos() {
    const tbody = document.getElementById("tablaProductos");
    try {
        const resp = await fetch("/api/productos");
        if (!resp.ok) throw new Error("No se pudieron cargar los productos.");
        productosReporte = await resp.json();
        llenarCategoriasFiltro();
        renderizarTablaReporte();
    } catch (err) {
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center text-danger">${err.message}</td></tr>`;
        }
    }
}

function llenarCategoriasFiltro() {
    const select = document.getElementById("filtroCategoria");
    if (!select) return;

    const categorias = new Set();
    productosReporte.forEach((p) => {
        const cat = p.nombreCategoria || resolverCategoriaPorId(p.idCategoria);
        if (cat) categorias.add(cat);
    });

    select.innerHTML = '<option value="">Todas las categorías</option>';
    categorias.forEach((cat) => {
        const opt = document.createElement("option");
        opt.value = cat.toLowerCase();
        opt.textContent = cat;
        select.appendChild(opt);
    });
}

function resolverCategoriaPorId(idCat) {
    if (idCat === 1 || idCat === "1") return "Hombre";
    if (idCat === 2 || idCat === "2") return "Mujer";
    if (idCat === 3 || idCat === "3") return "Niños";
    return "General";
}

function renderizarTablaReporte() {
    const tbody = document.getElementById("tablaProductos");
    const totalTexto = document.getElementById("totalProductos");
    if (!tbody) return;

    const texto = (document.getElementById("buscarProducto")?.value || "").toLowerCase().trim();
    const catFiltro = (document.getElementById("filtroCategoria")?.value || "").toLowerCase().trim();
    const estadoFiltro = (document.getElementById("filtroEstado")?.value || "").toLowerCase().trim();

    const filtrados = productosReporte.filter((p) => {
        const nombre = (p.nombreProducto || p.nombre || "").toLowerCase();
        const tienda = (p.tiendaGamarra || "").toLowerCase();
        const categoria = (p.nombreCategoria || resolverCategoriaPorId(p.idCategoria)).toLowerCase();
        const stock = Number(p.stock ?? 0);
        const estado = stock > 0 ? "disponible" : "agotado";

        if (texto && !nombre.includes(texto) && !tienda.includes(texto)) return false;
        if (catFiltro && categoria !== catFiltro) return false;
        if (estadoFiltro && estado !== estadoFiltro) return false;
        return true;
    });

    tbody.innerHTML = "";
    if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay productos que coincidan con el filtro.</td></tr>';
    } else {
        filtrados.forEach((p) => {
            const stock = Number(p.stock ?? 0);
            const disponible = stock > 0;
            const nombre = p.nombreProducto || p.nombre || "Producto";
            const categoria = p.nombreCategoria || resolverCategoriaPorId(p.idCategoria);
            const precio = Number(p.precio ?? 0).toFixed(2);

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>
                    <div class="d-flex align-items-center gap-2">
                        ${p.imagen ? `<img src="${p.imagen}" alt="${nombre}" class="imagen-producto">` : ""}
                        <div>
                            <div class="fw-bold">${nombre}</div>
                            <small class="text-muted">${p.tiendaGamarra || "Gamarra Central"}</small>
                        </div>
                    </div>
                </td>
                <td>${categoria}</td>
                <td>S/ ${precio}</td>
                <td>${stock}</td>
                <td><span class="${disponible ? "estado-disponible" : "estado-agotado"}">${disponible ? "Disponible" : "Agotado"}</span></td>
            `;
            tbody.appendChild(tr);
        });
    }

    if (totalTexto) {
        totalTexto.textContent = `Total de productos mostrados: ${filtrados.length} de ${productosReporte.length}`;
    }
}

async function exportarReporteExcel() {
    try {
        const resp = await fetch("/api/productos/exportar-excel");
        if (!resp.ok) throw new Error("No se pudo generar el archivo Excel.");
        const blob = await resp.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "reporte_productos_urbanstyle.xlsx";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    } catch (err) {
        alert(err.message);
    }
}