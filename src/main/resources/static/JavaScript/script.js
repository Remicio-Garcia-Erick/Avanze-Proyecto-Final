/* script servicio de entrega con alertas y resumen */

const formulario = document.getElementById("formEntrega");

formulario.addEventListener("submit", function (e) {
    e.preventDefault();

    let nombre = document.getElementById("nombre").value;
    let correo = document.getElementById("correo").value;
    let telefono = document.getElementById("telefono").value;
    let direccion = document.getElementById("direccion").value;
    let mensaje = document.getElementById("mensaje").value;
    let pago = document.getElementById("pago").value;
    let acepta = document.getElementById("aceptacion").checked;
    let tipo = document.querySelector('input[name="tipoEntrega"]:checked');

    if (nombre === "") {
        alert("Ingrese su nombre");
        return;
    }

    if (correo === "") {
        alert("Ingrese su correo");
        return;
    }

    if (telefono === "") {
        alert("Ingrese su teléfono");
        return;
    }

    if (tipo === null) {
        alert("Seleccione un tipo de entrega");
        return;
    }

    if (pago === "") {
        alert("Seleccione un método de pago");
        return;
    }

    if (!acepta) {
        alert("Debe aceptar los términos y condiciones");
        return;
    }

    alert("Solicitud enviada correctamente");

    // Arreglo con la información de la solicitud
    let solicitud = [];

    solicitud.push(nombre);
    solicitud.push(tipo.value);
    solicitud.push(pago);

    // Etiquetas para mostrar la información
    let etiquetas = [
        "Cliente",
        "Entrega",
        "Pago"
    ];

    let resultado = "";

    for (let i = 0; i < solicitud.length; i++) {
        resultado += etiquetas[i] + ": " + solicitud[i] + "<br>";
    }

    document.getElementById("resultado").innerHTML =
            "Solicitud registrada correctamente.<br>" +
            resultado;

    // Limpia todos los campos del formulario
    formulario.reset();
});