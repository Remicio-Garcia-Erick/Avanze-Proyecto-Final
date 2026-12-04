let productosCatalogoCache = [];

async function cargarCatalogo() {
  const buscar = document.getElementById("inputBuscarCatalogo")?.value || "";
  const categoriaId = document.getElementById("selectCategoriaCatalogo")?.value || "";
  const precioMin = document.getElementById("inputPrecioMin")?.value || "";
  const precioMax = document.getElementById("inputPrecioMax")?.value || "";

  const params = new URLSearchParams();
  if (buscar.trim()) params.append("buscar", buscar.trim());
  if (categoriaId) params.append("categoriaId", categoriaId);
  if (precioMin) params.append("precioMin", precioMin);
  if (precioMax) params.append("precioMax", precioMax);

  const res = await fetch(`/api/catalogo/productos?${params.toString()}`);
  productosCatalogoCache = await res.json();
  renderizarCatalogo(productosCatalogoCache);
}

function agregarDesdeCatalogo(idProducto) {
  const prod = productosCatalogoCache.find(p => Number(p.idProducto) === Number(idProducto));
  if (prod && typeof agregarAlCarrito === "function") {
    agregarAlCarrito(prod);
  }
}

function renderizarCatalogo(lista) {
  const contenedor = document.getElementById("contenedorCatalogo");
  if (!contenedor) return;

  if (!lista || lista.length === 0) {
    contenedor.innerHTML = "<p class='text-center'>No se encontraron productos con esos filtros.</p>";
    return;
  }

  contenedor.innerHTML = lista.map(p => `
    <div class="col-md-4 mb-4">
      <div class="card h-100">
        <img src="${p.imagen || '/Imagenes/hombre.png'}" class="card-img-top" style="height:240px;object-fit:cover;">
        <div class="card-body d-flex flex-column justify-content-between">
          <div>
            <h5 class="card-title">${p.nombreProducto}</h5>
            <p class="card-text">${p.descripcion || ""}</p>
            <p class="fw-bold">S/ ${Number(p.precio).toFixed(2)}</p>
          </div>
          <button type="button" class="btn btn-primary w-100" onclick="agregarDesdeCatalogo(${p.idProducto})">
            Agregar al carrito
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  ["inputBuscarCatalogo", "selectCategoriaCatalogo", "inputPrecioMin", "inputPrecioMax"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", cargarCatalogo);
      el.addEventListener("change", cargarCatalogo);
    }
  });
  cargarCatalogo();
});