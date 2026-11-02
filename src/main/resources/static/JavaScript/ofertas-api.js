const catalogoOfertas = document.getElementById("catalogo-db");

function obtenerClaveCarritoOfertas() {
    const usuario = JSON.parse(sessionStorage.getItem("urbanstyle_usuario") || "null");
    const correo = usuario?.correo || usuario?.email || "invitado";
    return "carrito_" + correo;
}

function esUsuarioAdministrador() {
    const usuario = JSON.parse(sessionStorage.getItem("urbanstyle_usuario") || "null");
    if (!usuario) return false;
    return usuario.correo === "admin@urbanstyle.com" || usuario.rol === "admin" || usuario.esAdmin === true;
}

async function cargarOfertasBD() {
    if (!catalogoOfertas) return;

    try {
        const respuesta = await fetch("/api/productos");
        if (!respuesta.ok) throw new Error("No se pudieron cargar las ofertas");

        const productos = await respuesta.json();
        catalogoOfertas.replaceChildren();

        // Filtramos estrictamente los productos que tengan enOferta en true
        const productosEnOferta = productos.filter(p => p.enOferta === true);

        if (productosEnOferta.length === 0) {
            catalogoOfertas.innerHTML = '<p class="text-muted text-center">No hay productos en oferta marcados por el momento.</p>';
            return;
        }

        const adminMode = esUsuarioAdministrador();

        for (const p of productosEnOferta) {
            const card = document.createElement("div");
            card.className = "producto";
            card.style.position = "relative";

            const badgeDescuento = document.createElement("span");
            badgeDescuento.className = "badge bg-danger position-absolute top-0 start-0 m-2 p-2 fw-bold shadow";
            badgeDescuento.textContent = "¡OFERTA!";
            card.appendChild(badgeDescuento);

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
            descripcion.textContent = p.descripcion || "Prenda en oferta especial";
            card.appendChild(descripcion);

            const precio = document.createElement("p");
            precio.innerHTML = `<span class="text-success fw-bold fs-5">S/ ${Number(p.precio).toFixed(2)}</span>`;
            card.appendChild(precio);

            if (adminMode) {
                const divAdmin = document.createElement("div");
                divAdmin.className = "d-flex justify-content-center gap-2 mt-2";

                const btnEditar = document.createElement("a");
                btnEditar.href = `EditarProducto.html?id=${p.id}`;
                btnEditar.className = "btn btn-warning btn-sm fw-bold text-dark px-3";
                btnEditar.textContent = "Editar";

                const btnEliminar = document.createElement("button");
                btnEliminar.type = "button";
                btnEliminar.className = "btn btn-danger btn-sm fw-bold px-3";
                btnEliminar.textContent = "Eliminar";

                btnEliminar.addEventListener("click", async () => {
                    if (confirm(`¿Estás seguro de eliminar el producto "${p.nombreProducto}"?`)) {
                        try {
                            const res = await fetch(`/api/productos/${p.id}`, { method: 'DELETE' });
                            if (res.ok) {
                                alert("Producto eliminado con éxito");
                                cargarOfertasBD();
                            } else {
                                alert("No se pudo eliminar el producto");
                            }
                        } catch (err) {
                            console.error(err);
                            alert("Error al conectar con el servidor");
                        }
                    }
                });

                divAdmin.appendChild(btnEditar);
                divAdmin.appendChild(btnEliminar);
                card.appendChild(divAdmin);
            } else {
                const carritoBtn = document.createElement("button");
                carritoBtn.type = "button";
                carritoBtn.className = "btn btn-primary btn-agregar-carrito";
                carritoBtn.textContent = "Agregar al carrito";

                carritoBtn.addEventListener("click", () => {
                    agregarAlCarritoOferta({
                        id: p.id,
                        nombreProducto: p.nombreProducto,
                        precio: Number(p.precio),
                        imagen: p.imagen || ""
                    });
                });

                card.appendChild(carritoBtn);
            }

            catalogoOfertas.appendChild(card);
        }

    } catch (error) {
        catalogoOfertas.textContent = error.message;
    }
}

function agregarAlCarritoOferta(producto) {
    const clave = obtenerClaveCarritoOfertas();
    let itemsCarrito = JSON.parse(localStorage.getItem(clave)) || [];
    
    const index = itemsCarrito.findIndex(item => item.id === producto.id);

    if (index !== -1) {
        itemsCarrito[index].cantidad = (itemsCarrito[index].cantidad || 1) + 1;
    } else {
        producto.cantidad = 1;
        itemsCarrito.push(producto);
    }

    localStorage.setItem(clave, JSON.stringify(itemsCarrito));
    if (typeof mostrarCarrito === 'function') mostrarCarrito();
    
    if (typeof mostrarNotificacion === 'function') {
        mostrarNotificacion(`Se agregó "${producto.nombreProducto}" al carrito de ofertas`);
    }
}

cargarOfertasBD();