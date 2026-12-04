const API_AUTH = "/api/auth";

document.addEventListener("DOMContentLoaded", () => {
    const formLogin = document.getElementById("formLogin");
    const formRegister = document.getElementById("formRegister");

    if (formLogin) {
        formLogin.addEventListener("submit", async (e) => {
            e.preventDefault();
            const correo = document.getElementById("loginCorreo")?.value.trim() || "";
            const password = document.getElementById("loginPassword")?.value || "";

            try {
                const resp = await fetch(`${API_AUTH}/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ correo, password })
                });

                const data = await resp.json();
                if (!resp.ok) {
                    alert(data.mensaje || "No se pudo iniciar sesión.");
                    return;
                }

                sessionStorage.setItem("urbanstyle_usuario", JSON.stringify(data));
                window.location.href = "../index.html";
            } catch (err) {
                alert("Error de conexión con el servidor.");
            }
        });
    }

    if (formRegister) {
        formRegister.addEventListener("submit", async (e) => {
            e.preventDefault();
            const nombre = document.getElementById("regNombre")?.value.trim() || "";
            const apellido = document.getElementById("regApellido")?.value.trim() || "";
            const correo = document.getElementById("regCorreo")?.value.trim() || "";
            const password = document.getElementById("regPassword")?.value || "";
            const telefono = document.getElementById("regTelefono")?.value.trim() || "";
            const direccion = document.getElementById("regDireccion")?.value.trim() || "";

            try {
                const resp = await fetch(`${API_AUTH}/registro`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ nombre, apellido, correo, password, telefono, direccion })
                });

                const data = await resp.json();
                if (!resp.ok) {
                    alert(data.mensaje || "No se pudo completar el registro.");
                    return;
                }

                sessionStorage.setItem("urbanstyle_usuario", JSON.stringify(data));
                alert("Cuenta registrada correctamente en UrbanStyle.");
                window.location.href = "../index.html";
            } catch (err) {
                alert("Error de conexión con el servidor.");
            }
        });
    }
});