document.addEventListener("DOMContentLoaded", () => {
  if (typeof actualizarInterfazPermisosUrbanStyle === "function") {
    actualizarInterfazPermisosUrbanStyle();
    return;
  }

  let usuario = null;
  try {
    usuario = JSON.parse(
      sessionStorage.getItem("urbanstyle_usuario") ||
      localStorage.getItem("urbanstyle_sesion_actual") ||
      "null"
    );
  } catch (e) {
    usuario = null;
  }

  const esAdmin = usuario?.rol === "ADMIN";

  document.querySelectorAll(".solo-admin").forEach(elemento => {
    elemento.hidden = !esAdmin;
    elemento.classList.toggle("d-none", !esAdmin);
  });

  document.querySelectorAll(".solo-comprador").forEach(elemento => {
    elemento.hidden = esAdmin;
    elemento.classList.toggle("d-none", esAdmin);
  });
});