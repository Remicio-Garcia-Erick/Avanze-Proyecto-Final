const URBANSTYLE_KEYS = {
  carritoBase: "urbanstyle_carrito",
  pedidosBase: "urbanstyle_pedidos_locales",
  productosLocales: "urbanstyle_productos_locales"
};

const URBANSTYLE_IMAGENES_TIPO = {
  Polo: "/Imagenes/polo-basico.png",
  Pantalon: "/Imagenes/pantalon-drill.png",
  Chaqueta: "/Imagenes/chaqueta-urbana.png",
  Chompa: "/Imagenes/chompa-tejida.png"
};

function formatoSoles(valor) {
  return `S/ ${Number(valor || 0).toFixed(2)}`;
}

function extraerPublicoProducto(prod) {
  const desc = String(prod?.descripcion || "");
  const match = desc.match(/^\[(Hombre|Mujer|Niño|Niña|Unisex)\]\s*/i);
  if (!match) return prod?.publico || "Unisex";
  const val = match[1].toLowerCase();
  if (val === "hombre") return "Hombre";
  if (val === "mujer") return "Mujer";
  if (val === "niño") return "Niño";
  if (val === "niña") return "Niña";
  return "Unisex";
}

function limpiarDescripcionProducto(desc) {
  return String(desc || "").replace(/^\[(Hombre|Mujer|Niño|Niña|Unisex)\]\s*/i, "").trim();
}

function resolverImagenProducto(prod) {
  if (prod && typeof prod.imagen === "string" && prod.imagen.trim() !== "") {
    return prod.imagen.trim();
  }
  return URBANSTYLE_IMAGENES_TIPO[prod?.tipo] || "/Imagenes/polo-basico.png";
}

function calcularPreciosProducto(prod) {
  const base = Number(prod?.precio || 0);
  const enOferta = Boolean(prod?.enOferta);
  const precioFinal = enOferta ? Number((base * 0.85).toFixed(2)) : base;
  const precioAntes = enOferta ? base : null;
  const pct = enOferta && base > 0 ? Math.round(((base - precioFinal) / base) * 100) : 0;
  const mayor = Number(prod?.precioMayorista || (precioFinal * 0.85) || 0);
  const minMay = Number(prod?.cantidadMinimaMayorista || 12);
  return { enOferta, precioFinal, precioAntes, pct, mayor, minMay };
}

function obtenerClaveCarritoUsuario() {
  const sesion = typeof obtenerSesionUrbanStyle === "function" ? obtenerSesionUrbanStyle() : null;
  if (!sesion) return `${URBANSTYLE_KEYS.carritoBase}_invitado`;
  const id = sesion.correo || sesion.email || sesion.id || sesion.usuario || sesion.nombre;
  const limpio = id ? String(id).trim().toLowerCase() : "invitado";
  return `${URBANSTYLE_KEYS.carritoBase}_${limpio}`;
}

function leerCarritoUsuario() {
  return JSON.parse(localStorage.getItem(obtenerClaveCarritoUsuario()) || "[]");
}

function guardarCarritoUsuario(items) {
  localStorage.setItem(obtenerClaveCarritoUsuario(), JSON.stringify(items));
}

function agregarAlCarritoUsuario(prod, cantidad = 1) {
  const cantSumar = Math.max(1, Number(cantidad || 1));
  const publico = extraerPublicoProducto(prod);
  const precios = calcularPreciosProducto(prod);
  const items = leerCarritoUsuario();

  const indice = items.findIndex(
    it =>
      String(it.nombreProducto || "") === String(prod.nombreProducto || "") &&
      String(it.publico || "Unisex") === publico &&
      String(it.tipo || "") === String(prod.tipo || "")
  );

  if (indice >= 0) {
    items[indice].cantidad = Number(items[indice].cantidad || 1) + cantSumar;
  } else {
    items.push({
      idProducto: prod.id || prod.idProducto || Date.now(),
      nombreProducto: prod.nombreProducto || "Prenda UrbanStyle",
      tipo: prod.tipo || "Polo",
      publico,
      precio: precios.precioFinal,
      precioMayorista: precios.mayor,
      cantidadMinimaMayorista: precios.minMay,
      imagen: resolverImagenProducto(prod),
      cantidad: cantSumar
    });
  }

  guardarCarritoUsuario(items);
  return items;
}