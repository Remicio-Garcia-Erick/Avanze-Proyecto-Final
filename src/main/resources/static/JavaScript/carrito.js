const CLAVE_CARRITO = "urbanstyle_carrito";

function obtenerCarrito() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
  } catch (e) {
    return [];
  }
}

function guardarCarrito(items) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
  renderizarCarrito();
}

function agregarAlCarrito(producto) {
  const items = obtenerCarrito();
  const stockMax = producto.stock != null ? Number(producto.stock) : 99;
  const existente = items.find(i => Number(i.idProducto) === Number(producto.idProducto));
  if (existente) {
    if (existente.cantidad + 1 <= stockMax) {
      existente.cantidad += 1;
    }
  } else {
    if (stockMax > 0) {
      items.push({
        idProducto: producto.idProducto,
        nombreProducto: producto.nombreProducto,
        precio: Number(producto.precio),
        imagen: producto.imagen || "/Imagenes/hombre.png",
        stock: stockMax,
        cantidad: 1
      });
    }
  }
  guardarCarrito(items);
}

function cambiarCantidadCarrito(idProducto, cambio) {
  const items = obtenerCarrito();
  const idx = items.findIndex(i => Number(i.idProducto) === Number(idProducto));
  if (idx === -1) return;
  const nuevaCant = items[idx].cantidad + cambio;
  if (nuevaCant <= 0) {
    items.splice(idx, 1);
  } else if (nuevaCant <= items[idx].stock) {
    items[idx].cantidad = nuevaCant;
  }
  guardarCarrito(items);
}

function quitarDelCarrito(idProducto) {
  const items = obtenerCarrito().filter(i => Number(i.idProducto) !== Number(idProducto));
  guardarCarrito(items);
}

function renderizarCarrito() {
  const listaEl = document.getElementById("carritoItems");
  const totalEl = document.getElementById("carritoTotal");
  if (!listaEl || !totalEl) return;

  const items = obtenerCarrito();
  let total = 0;

  if (items.length === 0) {
    listaEl.innerHTML = "<p class='text-muted'>Tu carrito esta vacio.</p>";
    totalEl.textContent = "0.00";
    return;
  }

  listaEl.innerHTML = items.map(item => {
    const subtotal = Number(item.precio) * Number(item.cantidad);
    total += subtotal;
    return `
      <div class="d-flex justify-content-between align-items-center border-bottom py-2">
        <div class="d-flex align-items-center gap-2">
          <img src="${item.imagen}" width="48" height="48" style="object-fit:cover;">
          <div>
            <div class="fw-bold">${item.nombreProducto}</div>
            <small>S/ ${Number(item.precio).toFixed(2)} c/u — Subtotal: S/ ${subtotal.toFixed(2)}</small>
          </div>
        </div>
        <div class="d-flex align-items-center gap-1">
          <button type="button" class="btn btn-sm btn-outline-secondary" onclick="cambiarCantidadCarrito(${item.idProducto}, -1)">-</button>
          <span class="px-2">${item.cantidad}</span>
          <button type="button" class="btn btn-sm btn-outline-secondary" onclick="cambiarCantidadCarrito(${item.idProducto}, 1)">+</button>
          <button type="button" class="btn btn-sm btn-outline-danger ms-1" onclick="quitarDelCarrito(${item.idProducto})">x</button>
        </div>
      </div>
    `;
  }).join("");

  totalEl.textContent = total.toFixed(2);
}

function actualizarCamposMetodoPago() {
  const metodo = document.getElementById("metodoPago");
  const extra = document.getElementById("camposMetodoPago");
  if (!metodo || !extra) return;

  if (metodo.value === "YAPE" || metodo.value === "PLIN") {
    extra.innerHTML = `
      <input type="text" id="referenciaPago" class="form-control mt-2" placeholder="Numero de celular o codigo de operacion ${metodo.value}">
    `;
  } else {
    extra.innerHTML = `
      <input type="text" id="referenciaPago" class="form-control mt-2" placeholder="Ultimos 4 digitos o referencia de tarjeta">
    `;
  }
}

async function enviarPedido() {
  const items = obtenerCarrito();
  if (items.length === 0) return;

  const metodoPago = document.getElementById("metodoPago")?.value || "YAPE";
  const referenciaPago = document.getElementById("referenciaPago")?.value || "";

  const res = await fetch("/api/pedidos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idUsuario: 1,
      metodoPago: metodoPago,
      referenciaPago: referenciaPago,
      items: items.map(i => ({ idProducto: i.idProducto, cantidad: i.cantidad }))
    })
  });

  if (res.ok) {
    localStorage.removeItem(CLAVE_CARRITO);
    renderizarCarrito();
    alert("Pedido registrado con exito mediante " + metodoPago);
  } else {
    const msg = await res.text();
    alert(msg || "No se pudo procesar el pedido");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  actualizarCamposMetodoPago();
  renderizarCarrito();
  const selectMetodo = document.getElementById("metodoPago");
  if (selectMetodo) {
    selectMetodo.addEventListener("change", actualizarCamposMetodoPago);
  }
  const btnPagar = document.getElementById("btnConfirmarPedido");
  if (btnPagar) {
    btnPagar.addEventListener("click", enviarPedido);
  }
});