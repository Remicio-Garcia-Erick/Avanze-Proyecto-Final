const CLAVE_SESION_USUARIO = "urbanstyle_usuario";
const PREFIJO_CARRITO_URBANSTYLE = "urbanstyle_carrito_";
const PREFIJO_PEDIDOS_URBANSTYLE = "urbanstyle_pedidos_";
const CLAVE_PEDIDOS_ADMIN = "urbanstyle_pedidos_admin";

function obtenerSesionUrbanStyle() {
  try {
    const raw = sessionStorage.getItem(CLAVE_SESION_USUARIO) || localStorage.getItem(CLAVE_SESION_USUARIO);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (!parsed.correo && !parsed.usuario && !parsed.nombre) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function emitirEventoUrbanStyle(nombreEvento) {
  window.dispatchEvent(new CustomEvent(nombreEvento));
}

function guardarSesionUrbanStyle(usuario) {
  if (!usuario) return;
  const correoLimpio = String(usuario.correo || usuario.usuario || "").trim().toLowerCase();
  const normalizado = {
    id: usuario.id || null,
    nombre: usuario.nombre || correoLimpio.split("@")[0] || "Usuario UrbanStyle",
    correo: correoLimpio,
    usuario: correoLimpio,
    rol: String(usuario.rol || "CLIENTE").toUpperCase()
  };
  const texto = JSON.stringify(normalizado);
  sessionStorage.setItem(CLAVE_SESION_USUARIO, texto);
  localStorage.setItem(CLAVE_SESION_USUARIO, texto);
  actualizarInterfazPermisosUrbanStyle();
  renderizarWidgetCarritoUrbanStyle();
  emitirEventoUrbanStyle("urbanstyle:sesion-cambiada");
}

function cerrarSesionUrbanStyle() {
  sessionStorage.removeItem(CLAVE_SESION_USUARIO);
  localStorage.removeItem(CLAVE_SESION_USUARIO);
  actualizarInterfazPermisosUrbanStyle();
  emitirEventoUrbanStyle("urbanstyle:sesion-cambiada");
  window.location.href = "/Paginas/login.html";
}

function esAdminUrbanStyle() {
  const sesion = obtenerSesionUrbanStyle();
  return Boolean(sesion && String(sesion.rol || "").toUpperCase() === "ADMIN");
}

function obtenerClaveCarritoUrbanStyle() {
  const sesion = obtenerSesionUrbanStyle();
  const identificador = String(sesion?.correo || sesion?.usuario || sesion?.id || "invitado")
    .trim()
    .toLowerCase();
  return `${PREFIJO_CARRITO_URBANSTYLE}${identificador || "invitado"}`;
}

function obtenerClavePedidosActual() {
  const sesion = obtenerSesionUrbanStyle();
  if (!sesion) return null;
  const identificador = String(sesion.correo || sesion.usuario || sesion.id || sesion.nombre || "")
    .trim()
    .toLowerCase();
  return identificador ? `${PREFIJO_PEDIDOS_URBANSTYLE}${identificador}` : null;
}

function obtenerCarritoUrbanStyle() {
  try {
    const clave = obtenerClaveCarritoUrbanStyle();
    let raw = localStorage.getItem(clave);
    if (!raw) {
      raw = localStorage.getItem(`${PREFIJO_CARRITO_URBANSTYLE}invitado`) || localStorage.getItem("urbanstyle_carrito") || "[]";
    }
    const items = JSON.parse(raw);
    return Array.isArray(items) ? items : [];
  } catch (e) {
    return [];
  }
}

function obtenerCarritoUsuarioActual() {
  return obtenerCarritoUrbanStyle();
}

function guardarCarritoUrbanStyle(items, notificar = true) {
  const lista = Array.isArray(items) ? items : [];
  const clave = obtenerClaveCarritoUrbanStyle();
  localStorage.setItem(clave, JSON.stringify(lista));
  localStorage.setItem("urbanstyle_carrito", JSON.stringify(lista));
  renderizarWidgetCarritoUrbanStyle();
  if (notificar) {
    emitirEventoUrbanStyle("urbanstyle:carrito-actualizado");
  }
}

function contarUnidadesCarritoActual() {
  return obtenerCarritoUrbanStyle().reduce((acc, it) => acc + Math.max(1, Number(it.cantidad || 1)), 0);
}

function calcularPrecioUnitarioCarrito(item) {
  const cant = Math.max(1, Number(item.cantidad || 1));
  const precioNormal = Number(item.precio || 0);
  const precioMayor = Number(item.precioMayorista || 0);
  const minMayor = Number(item.cantidadMinimaMayorista || 12);
  if (precioMayor > 0 && cant >= minMayor) {
    return precioMayor;
  }
  return precioNormal;
}

function agregarAlCarritoUsuarioActual(producto, cantidad = 1) {
  if (!producto) return;
  const cantAgregar = Math.max(1, Number(cantidad || 1));
  const idProd = String(producto.id ?? producto.idProducto ?? producto.nombreProducto ?? "").trim();
  const items = obtenerCarritoUrbanStyle();

  const idxExistente = items.findIndex(it => String(it.id ?? it.idProducto ?? it.nombreProducto ?? "").trim() === idProd);
  if (idxExistente >= 0) {
    items[idxExistente].cantidad = Math.max(1, Number(items[idxExistente].cantidad || 1)) + cantAgregar;
    if (producto.precio !== undefined) items[idxExistente].precio = Number(producto.precio || 0);
    if (producto.precioMayorista !== undefined) items[idxExistente].precioMayorista = Number(producto.precioMayorista || 0);
    if (producto.cantidadMinimaMayorista !== undefined) items[idxExistente].cantidadMinimaMayorista = Number(producto.cantidadMinimaMayorista || 12);
    if (producto.imagen) items[idxExistente].imagen = producto.imagen;
  } else {
    items.push({
      id: producto.id || producto.idProducto || Date.now(),
      nombreProducto: producto.nombreProducto || "Prenda UrbanStyle",
      tipo: producto.tipo || "Prenda",
      publico: producto.publico || "Unisex",
      precio: Number(producto.precio || 0),
      precioMayorista: Number(producto.precioMayorista || 0),
      cantidadMinimaMayorista: Number(producto.cantidadMinimaMayorista || 12),
      microempresa: producto.microempresa || "UrbanStyle",
      imagen: producto.imagen || "/Imagenes/polo-basico.png",
      cantidad: cantAgregar
    });
  }

  guardarCarritoUrbanStyle(items);
  abrirCarritoLateralUrbanStyle();
}

function cambiarCantidadCarritoActual(index, nuevaCantidad) {
  const items = obtenerCarritoUrbanStyle();
  if (!items[index]) return;
  const cant = Number(nuevaCantidad);
  if (cant <= 0) {
    items.splice(index, 1);
  } else {
    items[index].cantidad = cant;
  }
  guardarCarritoUrbanStyle(items);
}

function cambiarCantidadCarritoUrbanStyle(index, delta) {
  const items = obtenerCarritoUrbanStyle();
  const item = items[index];
  if (!item) return;
  cambiarCantidadCarritoActual(index, Number(item.cantidad || 1) + Number(delta || 0));
}

function eliminarItemCarritoActual(index) {
  const items = obtenerCarritoUrbanStyle();
  if (index < 0 || index >= items.length) return;
  items.splice(index, 1);
  guardarCarritoUrbanStyle(items);
}

function eliminarItemCarritoUrbanStyle(index) {
  eliminarItemCarritoActual(index);
}

function vaciarCarritoUsuarioActual() {
  guardarCarritoUrbanStyle([]);
}

function vaciarCarritoUrbanStyle() {
  vaciarCarritoUsuarioActual();
}

function esVistaSinCarritoUrbanStyle() {
  const ruta = (window.location.pathname || "").toLowerCase();
  return (
    ruta.endsWith("/login.html") ||
    ruta.endsWith("/agregarproducto.html") ||
    ruta.endsWith("/adminproductos.html") ||
    ruta.endsWith("/editarproducto.html") ||
    ruta.endsWith("/reporteproductos.html")
  );
}

function asegurarContenedorCarritoUrbanStyle() {
  if (esVistaSinCarritoUrbanStyle() || !document.body) return null;

  if (!document.getElementById("btnFlotanteCarritoUrbanStyle")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btnFlotanteCarritoUrbanStyle";
    btn.className = "btn btn-dark shadow-lg rounded-pill px-3 py-2 d-flex align-items-center gap-2";
    btn.style.cssText = "position: fixed; right: 20px; bottom: 20px; z-index: 1040; font-weight: 600;";
    btn.innerHTML = `
      <span>Carrito</span>
      <span class="badge bg-danger rounded-pill" id="contadorCarritoUrbanStyle">0</span>
    `;
    btn.onclick = function () {
      abrirCarritoLateralUrbanStyle();
    };
    document.body.appendChild(btn);
  }

  if (!document.getElementById("offcanvasCarritoUrbanStyle")) {
    const offcanvas = document.createElement("div");
    offcanvas.className = "offcanvas offcanvas-end";
    offcanvas.tabIndex = -1;
    offcanvas.id = "offcanvasCarritoUrbanStyle";
    offcanvas.setAttribute("aria-labelledby", "tituloCarritoUrbanStyle");
    offcanvas.innerHTML = `
      <div class="offcanvas-header border-bottom">
        <h5 class="offcanvas-title fw-bold" id="tituloCarritoUrbanStyle">Tu Carrito</h5>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar"></button>
      </div>
      <div class="offcanvas-body d-flex flex-column justify-content-between p-0">
        <div id="listaCarritoUrbanStyle" class="p-3 overflow-auto" style="max-height: calc(100vh - 210px);"></div>
        <div class="border-top p-3 bg-light">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="small text-muted">Prendas seleccionadas</span>
            <span class="small fw-semibold" id="totalUnidadesCarritoUrbanStyle">0</span>
          </div>
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="fw-bold">Total</span>
            <span class="fw-bold fs-5 text-danger" id="subtotalCarritoUrbanStyle">S/ 0.00</span>
          </div>
          <div class="d-grid gap-2">
            <a href="/Paginas/MisCompras.html#resumen-compra" class="btn btn-dark fw-semibold">Ir a pagar</a>
            <div class="d-flex gap-2">
              <a href="/Paginas/MisCompras.html" class="btn btn-outline-dark btn-sm flex-fill">Mis compras</a>
              <button type="button" class="btn btn-outline-danger btn-sm" onclick="vaciarCarritoUrbanStyle()">Vaciar</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(offcanvas);
  }

  return document.getElementById("offcanvasCarritoUrbanStyle");
}

function abrirCarritoLateralUrbanStyle() {
  const el = asegurarContenedorCarritoUrbanStyle();
  renderizarWidgetCarritoUrbanStyle();
  if (!el || typeof bootstrap === "undefined" || !bootstrap.Offcanvas) return;
  const instancia = bootstrap.Offcanvas.getOrCreateInstance(el);
  instancia.show();
}

function renderizarWidgetCarritoUrbanStyle() {
  if (esVistaSinCarritoUrbanStyle()) return;
  asegurarContenedorCarritoUrbanStyle();

  const items = obtenerCarritoUrbanStyle();
  const totalUnidades = items.reduce((acc, it) => acc + Math.max(1, Number(it.cantidad || 1)), 0);
  const totalMonto = items.reduce((acc, it) => {
    const cant = Math.max(1, Number(it.cantidad || 1));
    return acc + calcularPrecioUnitarioCarrito(it) * cant;
  }, 0);

  const contadorEl = document.getElementById("contadorCarritoUrbanStyle");
  if (contadorEl) contadorEl.textContent = String(totalUnidades);

  const unidadesEl = document.getElementById("totalUnidadesCarritoUrbanStyle");
  if (unidadesEl) unidadesEl.textContent = String(totalUnidades);

  const subtotalEl = document.getElementById("subtotalCarritoUrbanStyle");
  if (subtotalEl) subtotalEl.textContent = `S/ ${totalMonto.toFixed(2)}`;

  const listaEl = document.getElementById("listaCarritoUrbanStyle");
  if (!listaEl) return;

  if (items.length === 0) {
    listaEl.innerHTML = `<div class="text-center text-muted py-5 small">Aún no agregaste prendas a tu carrito.</div>`;
    return;
  }

  listaEl.innerHTML = items.map((it, idx) => {
    const cant = Math.max(1, Number(it.cantidad || 1));
    const unitario = calcularPrecioUnitarioCarrito(it);
    const subtotalItem = unitario * cant;
    const aplicaMayor = Number(it.precioMayorista || 0) > 0 && cant >= Number(it.cantidadMinimaMayorista || 12);

    return `
      <div class="d-flex gap-2 align-items-center border-bottom pb-3 mb-3">
        <img src="${it.imagen || "/Imagenes/polo-basico.png"}" alt="${it.nombreProducto || "Prenda"}" style="width: 58px; height: 68px; object-fit: cover; border-radius: 8px; background: #f3f4f6;" />
        <div class="flex-grow-1 min-w-0">
          <div class="fw-semibold small text-truncate">${it.nombreProducto || "Prenda UrbanStyle"}</div>
          <div class="text-muted" style="font-size: 0.75rem;">${it.tipo || "Prenda"} · ${it.publico || "Unisex"}${aplicaMayor ? " · Mayorista" : ""}</div>
          <div class="fw-bold small mt-1">S/ ${subtotalItem.toFixed(2)} <span class="text-muted fw-normal">(S/ ${unitario.toFixed(2)} c/u)</span></div>
          <div class="d-flex align-items-center gap-1 mt-1">
            <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2" onclick="cambiarCantidadCarritoUrbanStyle(${idx}, -1)">-</button>
            <span class="px-2 small fw-semibold">${cant}</span>
            <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2" onclick="cambiarCantidadCarritoUrbanStyle(${idx}, 1)">+</button>
            <button type="button" class="btn btn-link text-danger btn-sm ms-auto p-0 text-decoration-none" style="font-size: 0.78rem;" onclick="eliminarItemCarritoUrbanStyle(${idx})">Quitar</button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function sincronizarMenuAdminGlobal(esAdmin, sesion) {
  const rutaActual = window.location.pathname || "";
  const menuAdminFijo = [
    { texto: "Inicio", href: "/index.html" },
    { texto: "Catálogo", href: "/Paginas/Ropa.html" },
    { texto: "Gestión Productos", href: "/Paginas/AgregarProducto.html" },
    { texto: "Aprobaciones", href: "/Paginas/AdminProductos.html" },
    { texto: "Reportes", href: "/Paginas/ReporteProductos.html" }
  ];

  if (esAdmin) {
    document.querySelectorAll(".navbar-nav").forEach(navList => {
      navList.innerHTML = menuAdminFijo.map(item => {
        const archivo = item.href.split("/").pop();
        const esInicio = archivo === "index.html" && (rutaActual === "/" || rutaActual.endsWith("/index.html"));
        const activa = esInicio || (archivo !== "index.html" && rutaActual.includes(archivo)) ? " active" : "";
        return `<li class="nav-item"><a class="nav-link fw-semibold${activa}" href="${item.href}">${item.texto}</a></li>`;
      }).join("");
    });
  }

  document.querySelectorAll(".navbar .collapse, .navbar-collapse").forEach(collapse => {
    collapse.querySelectorAll('a[href$="login.html"]').forEach(linkLogin => {
      linkLogin.classList.toggle("d-none", Boolean(sesion));
      linkLogin.hidden = Boolean(sesion);
    });

    collapse.querySelectorAll('a[href*="AgregarProducto.html"], a[href*="AdminProductos.html"], a[href*="EditarProducto.html"], a[href*="ReporteProductos.html"]').forEach(linkAdmin => {
      if (sesion && linkAdmin.textContent.trim().toLowerCase().includes("panel admin")) {
        linkAdmin.classList.add("d-none");
        linkAdmin.hidden = true;
      }
    });

    const yaTieneLoginVisible = Array.from(collapse.querySelectorAll('a[href$="login.html"]')).some(a =>
      !a.hidden && !a.classList.contains("d-none")
    );
    const yaTieneSalir = Array.from(collapse.querySelectorAll("button")).some(b =>
      (b.textContent || "").trim().toLowerCase() === "salir" ||
      (b.getAttribute("onclick") || "").includes("cerrarSesionUrbanStyle")
    );
    const yaTieneNombre = Boolean(collapse.querySelector("#nombreUsuarioNav"));

    let zonaDerecha = collapse.querySelector("[data-auto-sesion='1']");

    if (sesion) {
      if (!yaTieneSalir || !yaTieneNombre) {
        if (!zonaDerecha) {
          zonaDerecha = document.createElement("div");
          zonaDerecha.setAttribute("data-auto-sesion", "1");
          zonaDerecha.className = "d-flex align-items-center gap-2 ms-auto";
          collapse.appendChild(zonaDerecha);
        }
        const nombreMostrar = esAdmin ? "Administrador" : (sesion.nombre || sesion.correo);
        zonaDerecha.innerHTML = `
          <span class="small fw-semibold text-muted">${nombreMostrar}</span>
          <button type="button" class="btn btn-outline-dark btn-sm" onclick="cerrarSesionUrbanStyle()">Salir</button>
        `;
      } else if (zonaDerecha) {
        zonaDerecha.remove();
      }
    } else if (!yaTieneLoginVisible) {
      if (!zonaDerecha) {
        zonaDerecha = document.createElement("div");
        zonaDerecha.setAttribute("data-auto-sesion", "1");
        zonaDerecha.className = "d-flex align-items-center gap-2 ms-auto";
        collapse.appendChild(zonaDerecha);
      }
      zonaDerecha.innerHTML = `<a href="/Paginas/login.html" class="btn btn-dark btn-sm">Ingresar</a>`;
    } else if (zonaDerecha) {
      zonaDerecha.remove();
    }
  });
}

function actualizarInterfazPermisosUrbanStyle() {
  const esAdmin = esAdminUrbanStyle();
  const sesion = obtenerSesionUrbanStyle();

  sincronizarMenuAdminGlobal(esAdmin, sesion);

  document.querySelectorAll(".solo-admin").forEach(el => {
    el.hidden = !esAdmin;
    el.classList.toggle("d-none", !esAdmin);
  });

  document.querySelectorAll(".solo-comprador").forEach(el => {
    el.hidden = esAdmin;
    el.classList.toggle("d-none", esAdmin);
  });

  document.querySelectorAll("a[href]").forEach(link => {
    const href = link.getAttribute("href") || "";
    const esRutaAdmin =
      href.includes("AgregarProducto.html") ||
      href.includes("AdminProductos.html") ||
      href.includes("EditarProducto.html") ||
      href.includes("ReporteProductos.html");

    if (esRutaAdmin) {
      if (!esAdmin) {
        link.classList.add("d-none");
        link.setAttribute("aria-hidden", "true");
        link.onclick = function (e) {
          e.preventDefault();
          window.location.href = "/Paginas/login.html?soloAdmin=1";
        };
      } else {
        link.classList.remove("d-none");
        link.removeAttribute("aria-hidden");
        link.onclick = null;
      }
    }
  });

  document.querySelectorAll("#nombreUsuarioNav").forEach(el => {
    el.textContent = sesion ? (esAdmin ? "Administrador" : (sesion.nombre || sesion.correo)) : "";
  });
}

function sincronizarBarraSesion() {
  actualizarInterfazPermisosUrbanStyle();
}

function exigirSoloAdminUrbanStyle() {
  if (!esAdminUrbanStyle()) {
    document.body.innerHTML = "";
    window.location.replace("/Paginas/login.html?soloAdmin=1");
    return false;
  }
  actualizarInterfazPermisosUrbanStyle();
  return true;
}

function aplicarOfertasYEdicionesUrbanStyle(lista) {
  if (!Array.isArray(lista)) return [];
  let mapaOfertas = {};
  let mapaEdiciones = {};
  try {
    mapaOfertas = JSON.parse(localStorage.getItem("urbanstyle_ofertas_productos") || "{}");
  } catch (e) {
    mapaOfertas = {};
  }
  try {
    mapaEdiciones = JSON.parse(localStorage.getItem("urbanstyle_ediciones_productos") || "{}");
  } catch (e) {
    mapaEdiciones = {};
  }

  return lista.map(p => {
    const kId = p?.id != null && String(p.id).trim() !== ""
      ? `id:${String(p.id).trim()}`
      : (p?.idProducto != null && String(p.idProducto).trim() !== "" ? `id:${String(p.idProducto).trim()}` : "");
    const kNom = p?.nombreProducto ? `nom:${String(p.nombreProducto).trim().toLowerCase()}` : "";
    const edicion = mapaEdiciones[kId] || mapaEdiciones[kNom] || null;
    const item = edicion ? { ...p, ...edicion } : { ...p };

    const oferta = mapaOfertas[kId] || mapaOfertas[kNom] || null;
    if (oferta) {
      item.enOferta = Boolean(oferta.enOferta);
      item.porcentajeOferta = Number(oferta.porcentajeOferta || 0);
      item.precioOferta = Number(oferta.precioOferta ?? item.precio ?? 0);
    } else if (item.enOferta) {
      const pct = Number(item.porcentajeOferta || 15);
      item.porcentajeOferta = pct;
      item.precioOferta = Number(item.precioOferta ?? (Number(item.precio || 0) * (1 - pct / 100)).toFixed(2));
    } else {
      item.porcentajeOferta = 0;
      item.precioOferta = Number(item.precio || 0);
    }

    return item;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  actualizarInterfazPermisosUrbanStyle();
  renderizarWidgetCarritoUrbanStyle();
  emitirEventoUrbanStyle("urbanstyle:sesion-cambiada");
});

window.addEventListener("pageshow", () => {
  actualizarInterfazPermisosUrbanStyle();
  renderizarWidgetCarritoUrbanStyle();
  emitirEventoUrbanStyle("urbanstyle:carrito-actualizado");
});