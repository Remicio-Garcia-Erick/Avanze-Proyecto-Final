exigirSoloAdminUrbanStyle();

const IMGS_DEF = {
  Polo: "/Imagenes/polo-basico.png",
  Pantalon: "/Imagenes/pantalon-drill.png",
  Chaqueta: "/Imagenes/chaqueta-urbana.png",
  Chompa: "/Imagenes/chompa-tejida.png"
};

const CLAVE_MEMORIA_OFERTAS = "urbanstyle_ofertas_productos";
const CLAVE_MEMORIA_EDICIONES = "urbanstyle_ediciones_productos";

let listaProductosAdmin = [];
let urlImagenSubidaAdmin = "";
let productoEnEdicion = null;

function penFmt(v) {
  return `S/ ${Number(v || 0).toFixed(2)}`;
}

function normalizarTextoLista(valor, respaldo) {
  if (Array.isArray(valor) && valor.length > 0) {
    return valor.map(x => String(x).trim()).filter(Boolean).join(", ");
  }
  if (typeof valor === "string" && valor.trim() !== "") {
    return valor.split(",").map(x => x.trim()).filter(Boolean).join(", ");
  }
  return respaldo;
}

function claveProducto(p) {
  if (p?.id != null && String(p.id).trim() !== "") return `id:${String(p.id).trim()}`;
  if (p?.idProducto != null && String(p.idProducto).trim() !== "") return `id:${String(p.idProducto).trim()}`;
  return `nom:${String(p?.nombreProducto || "").trim().toLowerCase()}`;
}

function leerMapaJson(clave) {
  try {
    const obj = JSON.parse(localStorage.getItem(clave) || "{}");
    return obj && typeof obj === "object" ? obj : {};
  } catch (e) {
    return {};
  }
}

function guardarOfertaEnMemoria(prod, enOferta, porcentajeOferta, precioBase) {
  const mapa = leerMapaJson(CLAVE_MEMORIA_OFERTAS);
  const pct = enOferta ? Number(porcentajeOferta || 15) : 0;
  const precioFinal = enOferta
    ? Number((Number(precioBase || 0) * (1 - pct / 100)).toFixed(2))
    : Number(precioBase || 0);

  const registro = {
    enOferta: Boolean(enOferta),
    porcentajeOferta: pct,
    precioOferta: precioFinal
  };

  if (prod?.id != null && String(prod.id).trim() !== "") {
    mapa[`id:${String(prod.id).trim()}`] = registro;
  }
  if (prod?.nombreProducto) {
    mapa[`nom:${String(prod.nombreProducto).trim().toLowerCase()}`] = registro;
  }
  localStorage.setItem(CLAVE_MEMORIA_OFERTAS, JSON.stringify(mapa));
}

function guardarEdicionEnMemoria(prod) {
  const mapa = leerMapaJson(CLAVE_MEMORIA_EDICIONES);
  const k = claveProducto(prod);
  mapa[k] = {
    nombreProducto: prod.nombreProducto,
    tipo: prod.tipo,
    publico: prod.publico,
    tallas: prod.tallas,
    colores: prod.colores,
    precio: Number(prod.precio || 0),
    precioOferta: Number(prod.precioOferta ?? prod.precio ?? 0),
    porcentajeOferta: Number(prod.porcentajeOferta || 0),
    precioMayorista: Number(prod.precioMayorista || 0),
    cantidadMinimaMayorista: Number(prod.cantidadMinimaMayorista || 12),
    stock: Number(prod.stock || 0),
    microempresa: prod.microempresa,
    descripcion: prod.descripcion,
    imagen: prod.imagen,
    enOferta: Boolean(prod.enOferta)
  };
  localStorage.setItem(CLAVE_MEMORIA_EDICIONES, JSON.stringify(mapa));
}

function borrarDeMemorias(prod) {
  const mapaOfertas = leerMapaJson(CLAVE_MEMORIA_OFERTAS);
  const mapaEdiciones = leerMapaJson(CLAVE_MEMORIA_EDICIONES);
  const kId = prod?.id != null ? `id:${String(prod.id).trim()}` : "";
  const kNom = prod?.nombreProducto ? `nom:${String(prod.nombreProducto).trim().toLowerCase()}` : "";
  [kId, kNom].forEach(k => {
    if (k) {
      delete mapaOfertas[k];
      delete mapaEdiciones[k];
    }
  });
  localStorage.setItem(CLAVE_MEMORIA_OFERTAS, JSON.stringify(mapaOfertas));
  localStorage.setItem(CLAVE_MEMORIA_EDICIONES, JSON.stringify(mapaEdiciones));
}

function aplicarMemoriasAProducto(p) {
  if (typeof aplicarOfertasYEdicionesUrbanStyle === "function") {
    return aplicarOfertasYEdicionesUrbanStyle([p])[0];
  }
  return p;
}

function actualizarVistaOferta() {
  const chk = document.getElementById("enOfertaProducto");
  const bloque = document.getElementById("bloqueConfigOferta");
  const pct = Number(document.getElementById("porcentajeOfertaProducto").value || 0);
  const precioBase = Number(document.getElementById("precioProducto").value || 0);
  const preview = document.getElementById("previewPrecioOferta");

  if (chk.checked) {
    bloque.classList.remove("d-none");
  } else {
    bloque.classList.add("d-none");
  }

  const precioConDescuento = precioBase * (1 - pct / 100);
  preview.textContent = penFmt(precioConDescuento);
}

function actualizarPreviewDefecto() {
  if (urlImagenSubidaAdmin) return;
  const tipo = document.getElementById("tipoProducto").value;
  document.getElementById("previewImgAdmin").src = IMGS_DEF[tipo] || "/Imagenes/polo-basico.png";
}

function resetearFormAdmin() {
  productoEnEdicion = null;
  urlImagenSubidaAdmin = "";
  document.getElementById("tituloFormProducto").textContent = "Registrar prenda";
  document.getElementById("badgeModoEdicion").classList.add("d-none");
  document.getElementById("btnGuardarProducto").textContent = "Guardar producto";
  document.getElementById("btnCancelarEdicion").classList.add("d-none");
  document.getElementById("estadoImgAdmin").textContent = "Si no subes archivo, se usa imagen por categoría.";
  setTimeout(() => {
    document.getElementById("tallasProducto").value = "S, M, L, XL";
    document.getElementById("coloresProducto").value = "Negro, Blanco, Azul";
    actualizarPreviewDefecto();
    actualizarVistaOferta();
  }, 10);
}

function cancelarEdicionAdmin() {
  document.getElementById("formAgregarProducto").reset();
  document.getElementById("mensajeAdminProd").innerHTML = "";
  resetearFormAdmin();
}

async function subirImagenAdmin(input) {
  const archivo = input.files && input.files[0];
  const estado = document.getElementById("estadoImgAdmin");
  if (!archivo) {
    urlImagenSubidaAdmin = productoEnEdicion?.imagen || "";
    if (!urlImagenSubidaAdmin) actualizarPreviewDefecto();
    else document.getElementById("previewImgAdmin").src = urlImagenSubidaAdmin;
    return;
  }

  document.getElementById("previewImgAdmin").src = URL.createObjectURL(archivo);
  estado.textContent = "Subiendo imagen...";

  const fd = new FormData();
  fd.append("archivo", archivo);

  try {
    const resp = await fetch("/api/productos/upload-imagen", { method: "POST", body: fd });
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && data.url) {
      urlImagenSubidaAdmin = data.url;
      document.getElementById("previewImgAdmin").src = data.url;
      estado.textContent = `Subida: ${data.url}`;
    } else {
      urlImagenSubidaAdmin = "";
      estado.textContent = "No se subió al servidor; se usará vista previa local/categoría.";
    }
  } catch (e) {
    urlImagenSubidaAdmin = "";
    estado.textContent = "Sin conexión de subida; se usará imagen por categoría.";
  }
}

function extraerPublico(p) {
  const m = String(p?.descripcion || "").match(/^\[(Hombre|Mujer|Niño|Niña|Unisex)\]\s*/i);
  return m ? m[1] : (p?.publico || "Unisex");
}

function extraerDescripcionLimpia(p) {
  return String(p?.descripcion || "").replace(/^\[(Hombre|Mujer|Niño|Niña|Unisex)\]\s*/i, "").trim();
}

function obtenerImgProd(p) {
  if (p?.imagen && String(p.imagen).trim() !== "") return String(p.imagen).trim();
  return IMGS_DEF[p?.tipo] || "/Imagenes/polo-basico.png";
}

function editarProductoAdmin(idx) {
  const prod = window.__listaAdminFiltrada?.[idx];
  if (!prod) return;

  productoEnEdicion = prod;
  document.getElementById("tituloFormProducto").textContent = "Editar prenda";
  document.getElementById("badgeModoEdicion").classList.remove("d-none");
  document.getElementById("btnGuardarProducto").textContent = "Actualizar producto";
  document.getElementById("btnCancelarEdicion").classList.remove("d-none");
  document.getElementById("mensajeAdminProd").innerHTML = "";

  document.getElementById("nombreProducto").value = prod.nombreProducto || "";
  document.getElementById("tipoProducto").value = IMGS_DEF[prod.tipo] ? prod.tipo : "Polo";
  document.getElementById("publicoProducto").value = extraerPublico(prod);
  document.getElementById("tallasProducto").value = normalizarTextoLista(prod.tallas, "S, M, L, XL");
  document.getElementById("coloresProducto").value = normalizarTextoLista(prod.colores, "Negro, Blanco, Azul");
  document.getElementById("precioProducto").value = Number(prod.precio || 0) || "";
  document.getElementById("precioMayoristaProducto").value = prod.precioMayorista != null ? Number(prod.precioMayorista) : "";
  document.getElementById("minMayoristaProducto").value = Number(prod.cantidadMinimaMayorista || 12);
  document.getElementById("stockProducto").value = Number(prod.stock ?? 30);
  document.getElementById("microempresaProducto").value = prod.microempresa || "UrbanStyle Oficial";
  document.getElementById("descripcionProducto").value = extraerDescripcionLimpia(prod);

  const enOferta = Boolean(prod.enOferta);
  document.getElementById("enOfertaProducto").checked = enOferta;

  const selectPct = document.getElementById("porcentajeOfertaProducto");
  const pctGuardado = Number(prod.porcentajeOferta || 15);
  const existeOpcion = Array.from(selectPct.options).some(opt => Number(opt.value) === pctGuardado);
  if (!existeOpcion && pctGuardado > 0) {
    const optExtra = document.createElement("option");
    optExtra.value = String(pctGuardado);
    optExtra.textContent = `${pctGuardado}% de descuento`;
    selectPct.appendChild(optExtra);
  }
  selectPct.value = String(pctGuardado || 15);

  urlImagenSubidaAdmin = prod.imagen && String(prod.imagen).trim() !== "" ? String(prod.imagen).trim() : "";
  document.getElementById("previewImgAdmin").src = obtenerImgProd(prod);
  document.getElementById("estadoImgAdmin").textContent = urlImagenSubidaAdmin
    ? `Imagen actual: ${urlImagenSubidaAdmin}`
    : "Si no subes archivo, se usa imagen por categoría.";

  actualizarVistaOferta();
  document.getElementById("panelFormularioProducto").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function cargarProductosAdmin() {
  const locales = JSON.parse(localStorage.getItem("urbanstyle_productos_locales") || "[]");
  let baseLista = [];

  try {
    const resp = await fetch("/api/productos");
    if (resp.ok) {
      const api = await resp.json();
      if (Array.isArray(api) && api.length > 0) {
        baseLista = api;
      }
    }
  } catch (e) {}

  if (baseLista.length === 0 && Array.isArray(locales) && locales.length > 0) {
    baseLista = locales;
  }

  if (Array.isArray(locales) && locales.length > 0 && Array.isArray(baseLista) && baseLista.length > 0) {
    baseLista = baseLista.map(apiProd => {
      const idApi = String(apiProd.id ?? apiProd.idProducto ?? "").trim();
      const nomApi = String(apiProd.nombreProducto || "").trim().toLowerCase();
      const localMatch = locales.find(l => {
        const idLoc = String(l.id ?? l.idProducto ?? "").trim();
        const nomLoc = String(l.nombreProducto || "").trim().toLowerCase();
        return (idApi && idLoc && idApi === idLoc) || (nomApi && nomLoc && nomApi === nomLoc);
      });
      if (!localMatch) return apiProd;
      const stockApi = Number(apiProd.stock ?? 0);
      const stockLoc = Number(localMatch.stock ?? stockApi);
      return {
        ...apiProd,
        stock: Math.min(stockApi, stockLoc)
      };
    });
  }

  listaProductosAdmin = typeof aplicarOfertasYEdicionesUrbanStyle === "function"
    ? aplicarOfertasYEdicionesUrbanStyle(baseLista)
    : baseLista.map(aplicarMemoriasAProducto);

  localStorage.setItem("urbanstyle_productos_locales", JSON.stringify(listaProductosAdmin));
  renderizarTablaAdmin();
}

async function guardarProductoAdmin(event) {
  event.preventDefault();
  const msg = document.getElementById("mensajeAdminProd");
  const nombre = document.getElementById("nombreProducto").value.trim();
  const tipo = document.getElementById("tipoProducto").value;
  const publico = document.getElementById("publicoProducto").value;
  const tallas = normalizarTextoLista(document.getElementById("tallasProducto").value, "S, M, L, XL");
  const colores = normalizarTextoLista(document.getElementById("coloresProducto").value, "Negro, Blanco, Azul");
  const precio = Number(document.getElementById("precioProducto").value || 0);
  const precioMayorista = Number(document.getElementById("precioMayoristaProducto").value || (precio * 0.8).toFixed(2));
  const minMayorista = Number(document.getElementById("minMayoristaProducto").value || 12);
  const stock = Number(document.getElementById("stockProducto").value || 0);
  const microempresa = document.getElementById("microempresaProducto").value.trim() || "UrbanStyle Oficial";
  const descLimpia = document.getElementById("descripcionProducto").value.trim();
  const enOferta = document.getElementById("enOfertaProducto").checked;
  const porcentajeOferta = enOferta ? Number(document.getElementById("porcentajeOfertaProducto").value || 15) : 0;
  const precioOferta = enOferta ? Number((precio * (1 - porcentajeOferta / 100)).toFixed(2)) : precio;
  const imagen = urlImagenSubidaAdmin || IMGS_DEF[tipo] || "/Imagenes/polo-basico.png";

  const editando = Boolean(productoEnEdicion);
  const idExistente = productoEnEdicion?.id ?? productoEnEdicion?.idProducto ?? null;

  const payload = {
    ...(idExistente != null ? { id: idExistente } : {}),
    nombreProducto: nombre,
    tipo,
    publico,
    tallas,
    colores,
    precio,
    precioOferta,
    porcentajeOferta,
    precioMayorista,
    cantidadMinimaMayorista: minMayorista,
    stock,
    microempresa,
    descripcion: descLimpia ? `[${publico}] ${descLimpia}` : `[${publico}]`,
    imagen,
    enOferta,
    estadoAprobacion: productoEnEdicion?.estadoAprobacion || "APROBADO"
  };

  if (editando) {
    let actualizado = aplicarMemoriasAProducto({ ...productoEnEdicion, ...payload });

    if (idExistente != null) {
      try {
        let resp = await fetch(`/api/productos/${idExistente}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!resp.ok) {
          resp = await fetch("/api/productos", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
        }
        if (resp.ok) {
          const data = await resp.json().catch(() => null);
          if (data && typeof data === "object") {
            actualizado = {
              ...actualizado,
              ...data,
              tallas: data.tallas || payload.tallas,
              colores: data.colores || payload.colores,
              enOferta: payload.enOferta,
              porcentajeOferta: payload.porcentajeOferta,
              precioOferta: payload.precioOferta
            };
          }
        }
      } catch (e) {}
    }

    guardarEdicionEnMemoria(actualizado);
    guardarOfertaEnMemoria(actualizado, payload.enOferta, payload.porcentajeOferta, payload.precio);

    const idxOriginal = listaProductosAdmin.indexOf(productoEnEdicion);
    if (idxOriginal >= 0) {
      listaProductosAdmin[idxOriginal] = actualizado;
    } else {
      listaProductosAdmin.unshift(actualizado);
    }

    localStorage.setItem("urbanstyle_productos_locales", JSON.stringify(listaProductosAdmin));
    msg.innerHTML = `<div class="alert alert-success py-1 mb-0">Producto actualizado${payload.enOferta ? ` (${payload.porcentajeOferta}% de oferta)` : ""}.</div>`;
    document.getElementById("formAgregarProducto").reset();
    resetearFormAdmin();
    renderizarTablaAdmin();
    return;
  }

  let creadoFinal = { ...payload, id: Date.now() };
  try {
    const resp = await fetch("/api/productos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (resp.ok) {
      const creado = await resp.json().catch(() => null);
      if (creado && typeof creado === "object") {
        creadoFinal = {
          ...creadoFinal,
          ...creado,
          tallas: creado.tallas || payload.tallas,
          colores: creado.colores || payload.colores,
          enOferta: payload.enOferta,
          porcentajeOferta: payload.porcentajeOferta,
          precioOferta: payload.precioOferta
        };
      }
    }
  } catch (e) {}

  guardarEdicionEnMemoria(creadoFinal);
  guardarOfertaEnMemoria(creadoFinal, payload.enOferta, payload.porcentajeOferta, payload.precio);
  listaProductosAdmin.unshift(creadoFinal);
  localStorage.setItem("urbanstyle_productos_locales", JSON.stringify(listaProductosAdmin));

  msg.innerHTML = `<div class="alert alert-success py-1 mb-0">Producto guardado.</div>`;
  document.getElementById("formAgregarProducto").reset();
  resetearFormAdmin();
  renderizarTablaAdmin();
}

async function eliminarProductoAdmin(idx) {
  const prod = window.__listaAdminFiltrada?.[idx];
  if (!prod) return;

  if (prod === productoEnEdicion) {
    cancelarEdicionAdmin();
  }

  if (prod.id) {
    try {
      await fetch(`/api/productos/${prod.id}`, { method: "DELETE" });
    } catch (e) {}
  }

  borrarDeMemorias(prod);
  listaProductosAdmin = listaProductosAdmin.filter(item => item !== prod);
  localStorage.setItem("urbanstyle_productos_locales", JSON.stringify(listaProductosAdmin));
  renderizarTablaAdmin();
}

function renderizarTablaAdmin() {
  const texto = document.getElementById("filtroTextoAdmin").value.trim().toLowerCase();
  const tipo = document.getElementById("filtroTipoAdmin").value;
  const precioMax = Number(document.getElementById("filtroPrecioMaxAdmin").value || 0);

  const filtrados = listaProductosAdmin.filter(p => {
    const nombre = String(p.nombreProducto || "").toLowerCase();
    const marca = String(p.microempresa || "").toLowerCase();
    const precio = Number(p.precio || 0);
    if (texto && !nombre.includes(texto) && !marca.includes(texto)) return false;
    if (tipo && String(p.tipo || "") !== tipo) return false;
    if (precioMax > 0 && precio > precioMax) return false;
    return true;
  });

  window.__listaAdminFiltrada = filtrados;
  document.getElementById("totalProductosBadge").textContent = `${listaProductosAdmin.length} productos`;
  document.getElementById("contadorFiltradoAdmin").textContent = `Mostrando ${filtrados.length} de ${listaProductosAdmin.length}`;

  const tbody = document.getElementById("tbodyProductosAdmin");
  if (filtrados.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-3">Sin productos para mostrar.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtrados.map((p, i) => {
    const pct = Number(p.porcentajeOferta || 15);
    const badgeOferta = p.enOferta
      ? `<span class="badge bg-danger">Sí (-${pct}%)</span>`
      : `<span class="badge bg-secondary">No</span>`;
    const tallasStr = normalizarTextoLista(p.tallas, "S, M, L, XL");
    const coloresStr = normalizarTextoLista(p.colores, "Negro, Blanco, Azul");

    return `
      <tr>
        <td><img src="${obtenerImgProd(p)}" alt="${p.nombreProducto || "Producto"}" class="img-thumb" /></td>
        <td>
          <div class="fw-semibold">${p.nombreProducto || "Producto"}</div>
          <div class="small text-muted">${p.microempresa || "UrbanStyle"}</div>
          <div class="small text-secondary">${tallasStr} · ${coloresStr}</div>
        </td>
        <td>${p.tipo || "-"}</td>
        <td>${extraerPublico(p)}</td>
        <td class="fw-semibold">${penFmt(p.precio)}</td>
        <td>${badgeOferta}</td>
        <td class="text-end">
          <div class="d-inline-flex gap-1">
            <button type="button" class="btn btn-outline-dark btn-sm" onclick="editarProductoAdmin(${i})">Editar</button>
            <button type="button" class="btn btn-outline-danger btn-sm" onclick="eliminarProductoAdmin(${i})">Eliminar</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function exportarCatalogoExcelAdmin() {
  const origen = Array.isArray(window.__listaAdminFiltrada) && window.__listaAdminFiltrada.length > 0
    ? window.__listaAdminFiltrada
    : listaProductosAdmin;

  if (!Array.isArray(origen) || origen.length === 0) return;

  const filas = origen.map((p, idx) => {
    const precio = Number(p.precio || 0);
    const pct = p.enOferta ? Number(p.porcentajeOferta || 15) : 0;
    const precioOferta = p.enOferta
      ? Number((precio * (1 - pct / 100)).toFixed(2))
      : precio;

    return {
      ID: p.id ?? p.idProducto ?? idx + 1,
      Producto: p.nombreProducto || "",
      Categoria: p.tipo || "",
      Publico: extraerPublico(p),
      Tallas: normalizarTextoLista(p.tallas, "S, M, L, XL"),
      Colores: normalizarTextoLista(p.colores, "Negro, Blanco, Azul"),
      Stock: Number(p.stock ?? 0),
      PrecioUnitario: precio.toFixed(2),
      PrecioMayorista: Number(p.precioMayorista || 0).toFixed(2),
      MinMayorista: Number(p.cantidadMinimaMayorista || 12),
      EnOferta: p.enOferta ? `SI (-${pct}%)` : "NO",
      PrecioOferta: precioOferta.toFixed(2),
      TallerMarca: p.microempresa || "UrbanStyle Oficial"
    };
  });

  if (typeof XLSX !== "undefined" && XLSX.utils) {
    const hoja = XLSX.utils.json_to_sheet(filas);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Catalogo");
    XLSX.writeFile(libro, "catalogo-productos-urbanstyle.xlsx");
    return;
  }

  const encabezados = Object.keys(filas[0]);
  const escapar = val => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const csv = [
    encabezados.map(escapar).join(";"),
    ...filas.map(f => encabezados.map(k => escapar(f[k])).join(";"))
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "catalogo-productos-urbanstyle.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

document.addEventListener("DOMContentLoaded", () => {
  actualizarVistaOferta();
  actualizarPreviewDefecto();
  cargarProductosAdmin();
});