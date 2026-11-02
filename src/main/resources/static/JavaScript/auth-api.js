async function enviar(ruta, datos) {
    const r = await fetch(ruta, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(datos)
    });
    if (!r.ok) {
        let msg = 'Error en la solicitud';
        try {
            const d = await r.json();
            msg = d.detail || d.message || msg;
        } catch (e) {}
        throw new Error(msg);
    }
    return r.json();
}

const registro = document.getElementById('formRegister');
if (registro) registro.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(registro);
    try {
        await enviar('/api/auth/registro', {
            nombre: f.get('nombre'),
            apellido: f.get('apellido'),
            correo: f.get('correo'),
            contrasena: f.get('contraseña'),
            telefono: f.get('telefono') ? Number(f.get('telefono')) : null,
            direccion: f.get('direccion')
        });
        alert('Registro exitoso. Ahora inicia sesión.');
        registro.reset();
    } catch (err) {
        alert(err.message);
    }
});

const login = document.getElementById('formLogin');
if (login) login.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(login);
    const correoIngresado = f.get('correo');
    const passwordIngresada = f.get('contraseña');

    try {
        // 1. Validamos estrictamente contra el backend
        const usuarioBD = await enviar('/api/auth/login', {
            correo: correoIngresado,
            contrasena: passwordIngresada
        });

        sessionStorage.setItem('urbanstyle_usuario', JSON.stringify(usuarioBD));
        alert('Bienvenido, ' + (usuarioBD.nombre || 'Usuario'));

        if (usuarioBD.rol === "ADMIN") {
            window.location.href = "../Paginas/Ropa.html";
        } else {
            window.location.href = "../index.html";
        }

    } catch (error) {
        // 2. Si las credenciales fallan, se muestra el error y SE BLOQUEA EL ACCESO
        alert(error.message || 'Correo o contraseña incorrectos');
    }
});