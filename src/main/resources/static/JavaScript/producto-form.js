const form = document.getElementById("formProducto");
const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const editando = window.location.pathname.includes("EditarProducto");

const campos = [
    "nombreProducto", "descripcion", "precio",
    "stock", "imagen", "idCategoria", "idTienda"
];

async function solicitar(url, opciones = {}) {
    const r = await fetch(url, {
        credentials: "same-origin",
        ...opciones
    });

    if (!r.ok) {
        throw new Error("Error HTTP " + r.status);
    }

    return r.status === 204 ? null : r.json();
}

const categoriaSelect = document.getElementById("categoriaSelect");
const tiendaSelect = document.getElementById("tiendaSelect");

function configurarSelector(select, contenedorId) {
    if (!select) return;

    select.addEventListener("change", () => {
        document.getElementById(contenedorId).hidden =
            select.value !== "nueva";
    });
}

configurarSelector(categoriaSelect, "nuevaCategoria");
configurarSelector(tiendaSelect, "nuevaTienda");

async function cargarOpciones() {
    const [categorias, tiendas] = await Promise.all([
        solicitar("/api/categorias"),
        solicitar("/api/tiendas")
    ]);

    // Limpiamos los selects para evitar que se dupliquen elementos fijos del HTML
    if (categoriaSelect) {
        categoriaSelect.innerHTML = `
            <option value="">Selecciona una categoría</option>
            <option value="nueva">+ Crear nueva categoría</option>
        `;
    }

    if (tiendaSelect) {
        tiendaSelect.innerHTML = `
            <option value="">Selecciona una tienda</option>
            <option value="nueva">+ Crear nueva tienda</option>
        `;
    }

    for (const c of categorias) {
        categoriaSelect.add(
            new Option(c.nombreCategoria, c.id)
        );
    }

    for (const t of tiendas) {
        tiendaSelect.add(
            new Option(t.nombreTienda, t.id)
        );
    }
}

async function obtenerCategoriaId() {
    if (categoriaSelect.value === "nueva") {
        const nombre = document.getElementById("nombreCategoria")
            .value.trim();

        if (!nombre) {
            throw new Error("Ingresa el nombre de la categoría");
        }

        const categoria = await solicitar("/api/admin/categorias", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nombreCategoria: nombre,
                descripcion: document.getElementById(
                    "descripcionCategoria"
                ).value
            })
        });

        return categoria.id;
    }

    if (!categoriaSelect.value) {
        throw new Error("Selecciona una categoría");
    }

    return Number(categoriaSelect.value);
}

async function obtenerTiendaId() {
    if (tiendaSelect.value === "nueva") {
        const nombre = document.getElementById("nombreTienda")
            .value.trim();

        if (!nombre) {
            throw new Error("Ingresa el nombre de la tienda");
        }

        const telefono = document.getElementById(
            "telefonoTienda"
        ).value;

        const tienda = await solicitar("/api/admin/tiendas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nombreTienda: nombre,
                direccion: document.getElementById(
                    "direccionTienda"
                ).value,
                telefono: telefono ? Number(telefono) : null,
                correo: document.getElementById(
                    "correoTienda"
                ).value
            })
        });

        return tienda.id;
    }

    if (!tiendaSelect.value) {
        throw new Error("Selecciona una tienda");
    }

    return Number(tiendaSelect.value);
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const boton = form.querySelector('[type="submit"]');
    boton.disabled = true;

    try {
        const idCategoria = await obtenerCategoriaId();
        const idTienda = await obtenerTiendaId();

        const datos = {
            nombreProducto: form.elements.nombreProducto.value,
            descripcion: form.elements.descripcion.value,
            precio: Number(form.elements.precio.value),
            stock: Number(form.elements.stock.value),
            imagen: form.elements.imagen.value,
            idCategoria,
            idTienda,
            enOferta: document.getElementById("enOferta") ? document.getElementById("enOferta").checked : false
        };

        const url = editando
            ? `/api/admin/productos/${id}`
            : "/api/admin/productos";

        await solicitar(url, {
            method: editando ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        alert(editando
            ? "Producto actualizado correctamente"
            : "Producto, categoría y tienda guardados correctamente"
        );

        window.location.href = "/Paginas/Ropa.html";

    } catch (error) {
        alert("No se pudo guardar: " + error.message);
    } finally {
        boton.disabled = false;
    }
});

async function iniciarFormulario() {
    try {
        await cargarOpciones();

        if (editando) {
            const producto = await solicitar(`/api/productos/${id}`);

            for (const campo of [
                "nombreProducto", "descripcion",
                "precio", "stock", "imagen"
            ]) {
                form.elements[campo].value = producto[campo] ?? "";
            }

            categoriaSelect.value = String(producto.idCategoria);
            tiendaSelect.value = String(producto.idTienda);

            const checkboxOferta = document.getElementById("enOferta");
            if (checkboxOferta) {
                checkboxOferta.checked = producto.enOferta === true;
            }
        }
    } catch (error) {
        alert("Error al cargar el formulario: " + error.message);
    }
}

iniciarFormulario();