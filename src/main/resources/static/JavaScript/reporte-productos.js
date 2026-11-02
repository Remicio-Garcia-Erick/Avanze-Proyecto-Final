const tabla = document.getElementById("tablaProductos");
const buscar = document.getElementById("buscarProducto");
const filtroCategoria = document.getElementById("filtroCategoria");
const filtroEstado = document.getElementById("filtroEstado");
const total = document.getElementById("totalProductos");

let productos = [];
let categorias = [];

async function cargarReporte() {
    try {
        const [resProductos, resCategorias] = await Promise.all([
            fetch("/api/productos"),
            fetch("/api/categorias")
        ]);

        if (!resProductos.ok || !resCategorias.ok) {
            throw new Error("No se pudo consultar PostgreSQL");
        }

        productos = await resProductos.json();
        categorias = await resCategorias.json();

        filtroCategoria.replaceChildren(
            new Option("Todas las categorías", "")
        );

        categorias.forEach(c => {
            filtroCategoria.add(
                new Option(c.nombreCategoria, String(c.id))
            );
        });

        mostrarProductos();

    } catch (error) {
        tabla.innerHTML = "";
        const fila = tabla.insertRow();
        const celda = fila.insertCell();
        celda.colSpan = 5;
        celda.textContent = error.message;
    }
}

function obtenerFiltrados() {
    const texto = buscar.value.toLowerCase().trim();
    const categoria = filtroCategoria.value;
    const estado = filtroEstado.value;

    return productos.filter(p => {
        const coincideNombre =
            (p.nombreProducto || "").toLowerCase().includes(texto);

        const coincideCategoria =
            !categoria || String(p.idCategoria) === categoria;

        const coincideEstado =
            !estado ||
            (estado === "disponible" && Number(p.stock) > 0) ||
            (estado === "agotado" && Number(p.stock) <= 0);

        return coincideNombre && coincideCategoria && coincideEstado;
    });
}

function mostrarProductos() {
    const filtrados = obtenerFiltrados();

    tabla.replaceChildren();

    filtrados.forEach(p => {
        const categoria = categorias.find(
            c => String(c.id) === String(p.idCategoria)
        );

        const fila = tabla.insertRow();

        const productoCelda = fila.insertCell();

        const contenedor = document.createElement("div");
        contenedor.className = "d-flex align-items-center gap-3";

        if (p.imagen) {
            const imagen = document.createElement("img");
            imagen.src = p.imagen;
            imagen.alt = p.nombreProducto || "Producto";
            imagen.className = "imagen-producto";
            contenedor.appendChild(imagen);
        }

        const nombre = document.createElement("span");
        nombre.textContent = p.nombreProducto || "Sin nombre";
        contenedor.appendChild(nombre);

        productoCelda.appendChild(contenedor);

        fila.insertCell().textContent =
            categoria?.nombreCategoria || "Sin categoría";

        fila.insertCell().textContent =
            "S/ " + Number(p.precio || 0).toFixed(2);

        fila.insertCell().textContent = p.stock ?? 0;

        const estadoCelda = fila.insertCell();
        const etiqueta = document.createElement("span");

        const disponible = Number(p.stock) > 0;

        etiqueta.className = disponible
            ? "estado-disponible"
            : "estado-agotado";

        etiqueta.textContent = disponible
            ? "Disponible"
            : "Agotado";

        estadoCelda.appendChild(etiqueta);
    });

    total.textContent = `${filtrados.length} productos encontrados`;
}

buscar.addEventListener("input", mostrarProductos);
filtroCategoria.addEventListener("change", mostrarProductos);
filtroEstado.addEventListener("change", mostrarProductos);

document.getElementById("btnExportarExcel")
    .addEventListener("click", async () => {
        try {
            const respuesta = await fetch(
                "/api/admin/reportes/productos/excel",
                { credentials: "same-origin" }
            );

            if (!respuesta.ok) {
                throw new Error("HTTP " + respuesta.status);
            }

            const archivo = await respuesta.blob();
            const url = URL.createObjectURL(archivo);

            const enlace = document.createElement("a");
            enlace.href = url;
            enlace.download = "reporte_productos.xlsx";

            document.body.appendChild(enlace);
            enlace.click();
            enlace.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

        } catch (error) {
            alert("No se pudo exportar: " + error.message);
        }
    });

cargarReporte();