// ---------------- LOGIN ----------------
const btnLogin = document.getElementById("btnLogin");
if (btnLogin) {
  btnLogin.addEventListener("click", login);
}

async function login() {
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    alert("Por favor completa todos los campos.");
    return;
  }

  try {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });

    // OJO: el backend devuelve "usuario", no "user"
    localStorage.setItem("token", data.token);
    localStorage.setItem("usuario", JSON.stringify(data.usuario));

    window.location.href = "inicio.html";
  } catch (error) {
    console.error(error);
    alert(error.data?.msg || "Error al iniciar sesión");
  }
}

// ---------------- REGISTRO ----------------
const formRegister = document.getElementById("formRegister");
if (formRegister) {
  formRegister.addEventListener("submit", async (e) => {
    e.preventDefault();
    await registrarUsuario();
  });
}

async function registrarUsuario() {
  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();
  const clave = document.getElementById("clave").value;
  const confirmarClave = document.getElementById("confirmarClave").value;

  if (!nombre || !correo || !clave || !confirmarClave) {
    alert("Por favor completa todos los campos.");
    return;
  }

  if (clave !== confirmarClave) {
    alert("Las contraseñas no coinciden.");
    return;
  }

  try {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: {
        nombre,
        email: correo,
        password: clave,
      },
    });

    alert("Registro exitoso. Ahora puedes iniciar sesión.");
    window.location.href = "index.html";
  } catch (error) {
    console.error(error);
    alert(error.data?.msg || "Error al registrar usuario.");
  }
}
