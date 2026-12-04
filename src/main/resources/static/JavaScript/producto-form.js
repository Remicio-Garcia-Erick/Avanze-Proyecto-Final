async function cargarTablaAdmin() {
  const buscar = document.getElementById("adminBuscar")?.value || "";
  const categoriaId = document.getElementById("adminCategoria")?.value || "";
  const precioMax = document.getElementById("adminPrecioMax")?.value || "";

  const params = new URLSearchParams();
  if (buscar.trim()) params.append("buscar", buscar.trim());
  if (categoriaId) params.append("categoriaId", categoriaId);
  if (precioMax) params.append("precioMax", precioMax);

  const res = await fetch(`/api/admin/productos?${params.toString()}`);
  const lista = await res.json();
  const tbody = document.getElementById("tablaProductosAdmin");
  if (!tbody) return;

  tbody.innerHTML = lista.map(p => `
    <tr>
      <td><img src="${p.imagen || '/Imagenes/hombre.png'}" width="56" height="56" style="object-fit:cover;"></td>
      <td>${p.nombreProducto}</td>
      <td>${p.idCategoria || "-"}</td>
      <td>S/ ${Number(p.precio).toFixed(2)}</td>
      <td>${p.stock}</td>
      <td>
        <button type="button" class="btn btn-sm btn-danger" onclick="eliminarProductoAdmin(${p.idProducto})">Eliminar</button>
      </td>
    </tr>
  `).join("");
}

async function eliminarProductoAdmin(id) {
  await fetch(`/api/admin/productos/${id}`, { method: "DELETE" });
  cargarTablaAdmin();
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formProductoAdmin");
  const inputArchivo = document.getElementById("archivoImagen");
  const preview = document.getElementById("previewImagen");

  if (inputArchivo && preview) {
    inputArchivo.addEventListener("change", () => {
      const file = inputArchivo.files[0];
      if (!file) return;
      preview.src = URL.createObjectURL(file);
      preview.style.display = "block";
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const res = await fetch("/api/admin/productos", {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        form.reset();
        if (preview) preview.style.display = "none";
        cargarTablaAdmin();
      }
    });
  }

  ["adminBuscar", "adminCategoria", "adminPrecioMax"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", cargarTablaAdmin);
      el.addEventListener("change", cargarTablaAdmin);
    }
  });

  cargarTablaAdmin();
});