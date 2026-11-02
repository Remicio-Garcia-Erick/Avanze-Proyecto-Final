const catalogo = document.getElementById("catalogo-db");

function obtenerClaveCarrito() {
    const usuario = JSON.parse(sessionStorage.getItem("urbanstyle_usuario") || "null");
    const correo = usuario?.correo || usuario?.email || "invitado";
    return "carrito_" + correo;
}

async function cargarCatalogo() {
    if (!catalogo) return;

    const usuario = JSON.parse(
        sessionStorage.getItem("urbanstyle_usuario") || "null"
    );

    const esAdmin = usuario?.rol === "ADMIN";

    try {
        const respuesta = await fetch("/api/productos");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el catálogo");
        }

        const productos = await respuesta.json();
        catalogo.replaceChildren();

        if (esAdmin) {
            const agregar = document.createElement("a");
            agregar.href = "/Paginas/AgregarProducto.html";
            agregar.className = "btn btn-success mb-3 btn-agregar-producto";
            agregar.textContent = "+ Agregar producto";
            catalogo.appendChild(agregar);
        }

        for (const p of productos) {
            const card = document.createElement("div");
            
            let catClase = p.categoria ? p.categoria.toLowerCase() : "todos";
            card.className = `producto ${catClase}`;
            card.dataset.precio = p.precio;
            card.dataset.tipo = p.tipo ? p.tipo.toLowerCase() : "";

            if (p.imagen) {
                const img = document.createElement("img");
                img.src = p.imagen;
                img.alt = p.nombreProducto || "Producto";
                img.style.width = "100%";
                card.appendChild(img);
            }

            const nombre = document.createElement("h3");
            nombre.textContent = p.nombreProducto;
            card.appendChild(nombre);

            const descripcion = document.createElement("p");
            descripcion.className = "descripcion-producto";
            descripcion.textContent = p.descripcion || "Sin descripción disponible";
            card.appendChild(descripcion);

            const precio = document.createElement("p");
            precio.textContent = "S/ " + Number(p.precio).toFixed(2);
            card.appendChild(precio);

            if (esAdmin) {
                const editar = document.createElement("a");
                editar.href = `/Paginas/EditarProducto.html?id=${p.id}`;
                editar.className = "btn btn-warning m-1";
                editar.textContent = "Editar";

                const eliminar = document.createElement("button");
                eliminar.className = "btn btn-danger m-1";
                eliminar.textContent = "Eliminar";

                eliminar.addEventListener("click", () => {
                    eliminarProducto(p.id);
                });

                card.append(editar, eliminar);

            } else {
                const carritoBtn = document.createElement("button");
                carritoBtn.type = "button";
                carritoBtn.className = "btn btn-primary btn-agregar-carrito";
                carritoBtn.textContent = "Agregar al carrito";

                carritoBtn.addEventListener("click", () => {
                    agregarAlCarrito({
                        id: p.id,
                        nombreProducto: p.nombreProducto,
                        precio: Number(p.precio),
                        imagen: p.imagen || ""
                    });
                });

                card.appendChild(carritoBtn);
            }

            catalogo.appendChild(card);
        }

    } catch (error) {
        catalogo.textContent = error.message;
    }
}

async function eliminarProducto(id) {
    if (!confirm("¿Seguro que deseas eliminar este producto?")) {
        return;
    }

    try {
        const respuesta = await fetch(
            `/api/admin/productos/${id}`,
            {
                method: "DELETE",
                credentials: "same-origin"
            }
        );

        if (!respuesta.ok) {
            throw new Error("Error HTTP " + respuesta.status);
        }

        alert("Producto eliminado correctamente");
        cargarCatalogo();

    } catch (error) {
        alert("No se pudo eliminar: " + error.message);
    }
}

function agregarAlCarrito(producto) {
    const clave = obtenerClaveCarrito();
    let itemsCarrito = JSON.parse(localStorage.getItem(clave)) || [];
    
    const index = itemsCarrito.findIndex(item => item.id === producto.id);

    if (index !== -1) {
        itemsCarrito[index].cantidad = (itemsCarrito[index].cantidad || 1) + 1;
    } else {
        producto.cantidad = 1;
        itemsCarrito.push(producto);
    }

    localStorage.setItem(clave, JSON.stringify(itemsCarrito));
    mostrarCarrito();
    
    if (typeof mostrarNotificacion === 'function') {
        mostrarNotificacion(`Se agregó "${producto.nombreProducto}" al carrito`);
    }
}

function mostrarCarrito() {
    const lista = document.getElementById("lista-carrito");
    const totalSpan = document.getElementById("carrito-total");
    if (!lista) return;

    const clave = obtenerClaveCarrito();
    let items = JSON.parse(localStorage.getItem(clave)) || [];

    if (items.length === 0) {
        lista.innerHTML = '<p class="text-muted text-center">El carrito está vacío.</p>';
        if (totalSpan) totalSpan.textContent = "S/ 0.00";
        return;
    }

    lista.innerHTML = "";
    let total = 0;

    items.forEach((item, index) => {
        const cantidad = item.cantidad || 1;
        const subtotal = Number(item.precio) * cantidad;
        total += subtotal;

        const div = document.createElement("div");
        div.className = "list-group-item d-flex justify-content-between align-items-center mb-2 shadow-sm rounded";
        div.innerHTML = `
            <div>
                <h6 class="mb-0 fw-bold">${item.nombreProducto}</h6>
                <small class="text-muted">S/ ${Number(item.precio).toFixed(2)} c/u</small>
            </div>
            <div class="d-flex align-items-center gap-1">
                <button class="btn btn-sm btn-outline-secondary px-2 py-0" onclick="cambiarCantidad(${index}, -1)">-</button>
                <span class="fw-bold px-1">${cantidad}</span>
                <button class="btn btn-sm btn-outline-secondary px-2 py-0" onclick="cambiarCantidad(${index}, 1)">+</button>
                <button class="btn btn-sm btn-danger ms-2 py-0 px-2" onclick="eliminarDelCarrito(${index})">✕</button>
            </div>
        `;
        lista.appendChild(div);
    });

    if (totalSpan) {
        totalSpan.textContent = "S/ " + total.toFixed(2);
    }
}

function cambiarCantidad(index, cambio) {
    const clave = obtenerClaveCarrito();
    let items = JSON.parse(localStorage.getItem(clave)) || [];
    if (items[index]) {
        items[index].cantidad = (items[index].cantidad || 1) + cambio;
        if (items[index].cantidad <= 0) {
            items.splice(index, 1);
        }
        localStorage.setItem(clave, JSON.stringify(items));
        mostrarCarrito();
    }
}

function eliminarDelCarrito(index) {
    const clave = obtenerClaveCarrito();
    let items = JSON.parse(localStorage.getItem(clave)) || [];
    items.splice(index, 1);
    localStorage.setItem(clave, JSON.stringify(items));
    mostrarCarrito();
}

cargarCatalogo();
mostrarCarrito();