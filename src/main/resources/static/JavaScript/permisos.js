document.addEventListener("DOMContentLoaded", () => {

    const usuario = JSON.parse(
        sessionStorage.getItem("urbanstyle_usuario") || "null"
    );

    const esAdmin = usuario?.rol === "ADMIN";

    document.querySelectorAll(".solo-admin").forEach(elemento => {
        elemento.hidden = !esAdmin;
    });

    document.querySelectorAll(".solo-comprador").forEach(elemento => {
        elemento.hidden = esAdmin;
    });

});