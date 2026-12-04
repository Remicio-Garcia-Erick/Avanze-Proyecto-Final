document.addEventListener("DOMContentLoaded", () => {
    configurarFormularioEntrega();
});

function configurarFormularioEntrega() {
    const form = document.getElementById("formEntrega");
    const resultado = document.getElementById("resultado");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const tipoSeleccionado = document.querySelector('input[name="tipoEntrega"]:checked')?.value || "Estándar";
        const payload = {
            nombre: document.getElementById("nombre")?.value.trim() || "",
            correo: document.getElementById("correo")?.value.trim() || "",
            telefono: document.getElementById("telefono")?.value.trim() || "",
            tipoEntrega: tipoSeleccionado,
            direccion: document.getElementById("direccion")?.value.trim() || "",
            metodoPago: document.getElementById("pago")?.value || "",
            mensaje: document.getElementById("mensaje")?.value.trim() || ""
        };

        try {
            const resp = await fetch("/api/entregas", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (resp.ok) {
                if (resultado) {
                    resultado.style.color = "#198754";
                    resultado.textContent = `Solicitud (${payload.tipoEntrega}) registrada con éxito.`;
                }
                form.reset();
            } else {
                throw new Error("Error al registrar solicitud");
            }
        } catch (err) {
            if (resultado) {
                resultado.style.color = "#dc3545";
                resultado.textContent = "No se pudo registrar la solicitud. Verifica la conexión.";
            }
        }
    });
}