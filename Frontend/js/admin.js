// js/admin.js

document.addEventListener("DOMContentLoaded", () => {
  protegerPanel();
  inicializarNavbarMini();
  configurarTabs();

  configurarFormPeliculas();
  configurarFormUsuarios();
  configurarFormSalas();
  configurarFormFunciones();

  cargarPeliculas();
  cargarUsuarios();
  cargarSalasAdmin();
  cargarFunciones();
  configurarReportesBoletas();  
  configurarLoc();

});

/* ---------- Helpers de rol ---------- */

function rolStrToId(rol) {
  switch (rol) {
    case "ADMIN":
      return 1;
    case "CAJERO":
      return 2;
    case "CLIENTE":
    default:
      return 3;
  }
}

/**
 * Solo permite ADMIN o CAJERO
 */
function protegerPanel() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "index.html";
    return;
  }

  const usuarioStr = localStorage.getItem("usuario");
  if (!usuarioStr) {
    window.location.href = "index.html";
    return;
  }

  const usuario = JSON.parse(usuarioStr);
  const rol = usuario.rol || "CLIENTE";

  // Guardamos el rol actual en una variable global
  window.ROL_ACTUAL = rol;

  // Si no es ADMIN ni CAJERO -> fuera
  if (rol !== "ADMIN" && rol !== "CAJERO") {
    alert("No tienes permisos para acceder a este panel.");
    window.location.href = "inicio.html";
    return;
  }

  // Pintar nombre en navbar
  const nameSpan = document.getElementById("userName");
  if (nameSpan) nameSpan.textContent = usuario.nombre || usuario.email || "Usuario";
}

function inicializarNavbarMini() {
  const btnLogout = document.getElementById("btnLogoutNav");
  if (btnLogout) {
    btnLogout.addEventListener("click", () => {
      if (confirm("¿Cerrar sesión?")) {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        localStorage.removeItem("filmly_pago");
        window.location.href = "index.html";
      }
    });
  }

  const btnPerfil = document.getElementById("btnIrPerfil");
  if (btnPerfil) {
    btnPerfil.addEventListener("click", () => {
      window.location.href = "usuario.html";
    });
  }
}

/* ------------------ TABS ------------------ */

function configurarTabs() {
  const tabs = document.querySelectorAll(".admin-tab");
  const contents = document.querySelectorAll(".admin-tab-content");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab; // "peliculas", "usuarios", "salas", "funciones"

      tabs.forEach((t) => t.classList.remove("admin-tab-active"));
      tab.classList.add("admin-tab-active");

      contents.forEach((c) => {
        if (c.id === "tab-" + target) {
          c.classList.add("admin-tab-content-active");
        } else {
          c.classList.remove("admin-tab-content-active");
        }
      });
    });
  });
}

/* =============== PELÍCULAS =============== */

async function cargarPeliculas() {
  const tbody = document.querySelector("#peliculasTabla tbody");
  const vacio = document.getElementById("peliculasListaVacio");

  if (!tbody) return;
  tbody.innerHTML = "";
  if (vacio) vacio.style.display = "none";

  try {
    const peliculas = await apiRequest("/peliculas", {
      method: "GET",
      auth: true,
    });

    if (!peliculas || peliculas.length === 0) {
      if (vacio) vacio.style.display = "block";
      return;
    }

    peliculas.forEach((p) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${p.id_pelicula}</td>
        <td>${p.titulo || ""}</td>
        <td>${p.clasificacion || ""}</td>
        <td>${p.genero || ""}</td>
        <td>${p.duracion_min || ""}</td>
        <td>
          <button class="admin-btn-small edit" data-id="${p.id_pelicula}">Editar</button>
          <button class="admin-btn-small delete" data-id="${p.id_pelicula}">Eliminar</button>
        </td>
      `;

      tbody.appendChild(tr);
    });

    tbody.addEventListener("click", onClickPeliculasTabla);
  } catch (err) {
    console.error("Error al cargar películas:", err);
    if (vacio) {
      vacio.textContent = err?.data?.msg || "Error al cargar películas.";
      vacio.style.display = "block";
    }
  }
}

function onClickPeliculasTabla(e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = btn.dataset.id;
  if (!id) return;

  if (btn.classList.contains("edit")) {
    editarPelicula(id);
  } else if (btn.classList.contains("delete")) {
    eliminarPelicula(id);
  }
}

function configurarFormPeliculas() {
  const form = document.getElementById("peliculaForm");
  const btnCancelar = document.getElementById("peliculaBtnCancelar");

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("peliculaId").value;
    const payload = {
      titulo: document.getElementById("peliculaTitulo").value.trim(),
      clasificacion: document.getElementById("peliculaClasificacion").value.trim(),
      genero: document.getElementById("peliculaGenero").value.trim(),
      duracion_min: Number(document.getElementById("peliculaDuracion").value || 0),
      poster_url: document.getElementById("peliculaPoster").value.trim(),
      sinopsis: document.getElementById("peliculaSinopsis").value.trim(),
    };

    try {
      if (id) {
        await apiRequest(`/peliculas/${id}`, {
          method: "PUT",
          auth: true,
          body: payload,
        });
        alert("Película actualizada.");
      } else {
        await apiRequest("/peliculas", {
          method: "POST",
          auth: true,
          body: payload,
        });
        alert("Película creado.");
      }

      limpiarFormPeliculas();
      cargarPeliculas();
    } catch (err) {
      console.error("Error guardando película:", err);
      alert(err?.data?.msg || "No se pudo guardar la película.");
    }
  });

  if (btnCancelar) {
    btnCancelar.addEventListener("click", () => {
      limpiarFormPeliculas();
    });
  }
}

function limpiarFormPeliculas() {
  document.getElementById("peliculaId").value = "";
  document.getElementById("peliculaTitulo").value = "";
  document.getElementById("peliculaClasificacion").value = "";
  document.getElementById("peliculaGenero").value = "";
  document.getElementById("peliculaDuracion").value = "";
  document.getElementById("peliculaPoster").value = "";
  document.getElementById("peliculaSinopsis").value = "";
  const tituloForm = document.getElementById("peliculaFormTitulo");
  if (tituloForm) tituloForm.textContent = "Nueva película";
}

async function editarPelicula(id) {
  try {
    const p = await apiRequest(`/peliculas/${id}`, {
      method: "GET",
      auth: true,
    });

    document.getElementById("peliculaId").value = p.id_pelicula;
    document.getElementById("peliculaTitulo").value = p.titulo || "";
    document.getElementById("peliculaClasificacion").value = p.clasificacion || "";
    document.getElementById("peliculaGenero").value = p.genero || "";
    document.getElementById("peliculaDuracion").value = p.duracion_min || "";
    document.getElementById("peliculaPoster").value = p.poster_url || "";
    document.getElementById("peliculaSinopsis").value = p.sinopsis || "";

    const tituloForm = document.getElementById("peliculaFormTitulo");
    if (tituloForm) tituloForm.textContent = `Editar película #${p.id_pelicula}`;
  } catch (err) {
    console.error("Error al cargar película:", err);
    alert(err?.data?.msg || "No se pudo cargar la película.");
  }
}

async function eliminarPelicula(id) {
  if (!confirm("¿Eliminar esta película?")) return;

  try {
    await apiRequest(`/peliculas/${id}`, {
      method: "DELETE",
      auth: true,
    });
    alert("Película eliminada.");
    cargarPeliculas();
  } catch (err) {
    console.error("Error al eliminar película:", err);
    alert(err?.data?.msg || "No se pudo eliminar la película.");
  }
}

/* =============== USUARIOS =============== */

async function cargarUsuarios() {
  const tbody = document.querySelector("#usuariosTabla tbody");
  const vacio = document.getElementById("usuariosListaVacio");

  if (!tbody) return;
  tbody.innerHTML = "";
  if (vacio) vacio.style.display = "none";

  try {
    const usuarios = await apiRequest("/usuarios", {
      method: "GET",
      auth: true,
    });

    if (!usuarios || usuarios.length === 0) {
      if (vacio) vacio.style.display = "block";
      return;
    }

    usuarios.forEach((u) => {
      const tr = document.createElement("tr");

      const valorVip = u.es_vip;
      const esVip =
        valorVip === 1 ||
        valorVip === "1" ||
        valorVip === true ||
        valorVip === "true";

      tr.innerHTML = `
        <td>${u.id_usuario}</td>
        <td>${u.nombre || ""}</td>
        <td>${u.email || ""}</td>
        <td><span class="admin-tag admin-tag--rol">${u.rol || "CLIENTE"}</span></td>
        <td>
          ${
            esVip
              ? '<span class="admin-tag admin-tag--vip">VIP</span>'
              : '<span class="admin-tag">No</span>'
          }
        </td>
        <td>
          <button class="admin-btn-small edit" data-id="${u.id_usuario}">Editar</button>
          <button class="admin-btn-small delete" data-id="${u.id_usuario}">Eliminar</button>
        </td>
      `;

      tbody.appendChild(tr);
    });

    tbody.addEventListener("click", onClickUsuariosTabla);
  } catch (err) {
    console.error("Error al cargar usuarios:", err);
    if (vcio) {
      vacio.textContent = err?.data?.msg || "Error al cargar usuarios.";
      vacio.style.display = "block";
    }
  }
}

function onClickUsuariosTabla(e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = btn.dataset.id;
  if (!id) return;

  if (btn.classList.contains("edit")) {
    editarUsuario(id);
  } else if (btn.classList.contains("delete")) {
    eliminarUsuario(id);
  }
}

function configurarFormUsuarios() {
  const form = document.getElementById("usuarioForm");
  const btnCancelar = document.getElementById("usuarioBtnCancelar");

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("usuarioId").value;

    // SOLO ADMIN PUEDE CREAR NUEVOS USUARIOS
    if (!id && window.ROL_ACTUAL !== "ADMIN") {
      alert("Solo el administrador puede añadir usuarios.");
      return;
    }

    const nombre = document.getElementById("usuarioNombre").value.trim();
    const email = document.getElementById("usuarioEmail").value.trim();
    const rolStr = document.getElementById("usuarioRol").value; // ADMIN / CAJERO / CLIENTE
    const idRol = rolStrToId(rolStr);
    const esVipValor = Number(document.getElementById("usuarioVip").value);
    const password = document.getElementById("usuarioPassword").value;

    // Para crear, password es obligatorio
    if (!id && !password) {
      alert("La contraseña es obligatoria al crear un nuevo usuario.");
      return;
    }

    const payload = {
      nombre,
      email,
      id_rol: idRol,
      es_vip: esVipValor,
    };

    if (!id || password) {
      payload.password = password;
    }

    try {
      if (id) {
        await apiRequest(`/usuarios/${id}`, {
          method: "PUT",
          auth: true,
          body: payload,
        });
        alert("Usuario actualizado.");
      } else {
        await apiRequest("/usuarios", {
          method: "POST",
          auth: true,
          body: payload,
        });
        alert("Usuario creado.");
      }

      limpiarFormUsuarios();
      cargarUsuarios();
    } catch (err) {
      console.error("Error guardando usuario:", err);
      alert(err?.data?.msg || "No se pudo guardar el usuario.");
    }
  });

  if (btnCancelar) {
    btnCancelar.addEventListener("click", () => {
      limpiarFormUsuarios();
    });
  }

  const tituloForm = document.getElementById("usuarioFormTitulo");
  if (tituloForm) {
    if (window.ROL_ACTUAL === "ADMIN") {
      tituloForm.textContent = "Nuevo usuario";
    } else {
      tituloForm.textContent = "Gestión de usuarios (solo admin puede crear)";
    }
  }
}

function limpiarFormUsuarios() {
  document.getElementById("usuarioId").value = "";
  document.getElementById("usuarioNombre").value = "";
  document.getElementById("usuarioEmail").value = "";
  document.getElementById("usuarioPassword").value = "";
  document.getElementById("usuarioRol").value = "CLIENTE";
  document.getElementById("usuarioVip").value = "0";

  const tituloForm = document.getElementById("usuarioFormTitulo");
  if (tituloForm) {
    if (window.ROL_ACTUAL === "ADMIN") {
      tituloForm.textContent = "Nuevo usuario";
    } else {
      tituloForm.textContent = "Gestión de usuarios (solo admin puede crear)";
    }
  }
}

async function editarUsuario(id) {
  try {
    const u = await apiRequest(`/usuarios/${id}`, {
      method: "GET",
      auth: true,
    });

    document.getElementById("usuarioId").value = u.id_usuario;
    document.getElementById("usuarioNombre").value = u.nombre || "";
    document.getElementById("usuarioEmail").value = u.email || "";
    document.getElementById("usuarioPassword").value = "";
    document.getElementById("usuarioRol").value = u.rol || "CLIENTE";

    const valorVip = u.es_vip;
    const esVip =
      valorVip === 1 ||
      valorVip === "1" ||
      valorVip === true ||
      valorVip === "true";
    document.getElementById("usuarioVip").value = esVip ? "1" : "0";

    const tituloForm = document.getElementById("usuarioFormTitulo");
    if (tituloForm) tituloForm.textContent = `Editar usuario #${u.id_usuario}`;
  } catch (err) {
    console.error("Error al cargar usuario:", err);
    alert(err?.data?.msg || "No se pudo cargar el usuario.");
  }
}

async function eliminarUsuario(id) {
  if (!confirm("¿Eliminar este usuario? Esta acción no se puede deshacer.")) return;

  try {
    await apiRequest(`/usuarios/${id}`, {
      method: "DELETE",
      auth: true,
    });
    alert("Usuario eliminado.");
    cargarUsuarios();
  } catch (err) {
    console.error("Error al eliminar usuario:", err);
    alert(err?.data?.msg || "No se pudo eliminar el usuario.");
  }
}

/* =============== SALAS =============== */

async function cargarSalasAdmin() {
  const tbody = document.querySelector("#salasTabla tbody");
  const vacio = document.getElementById("salasListaVacio");
  if (!tbody) return;

  tbody.innerHTML = "";
  if (vacio) vacio.style.display = "none";

  try {
    const salas = await apiRequest("/salas", {
      method: "GET",
      auth: true,
    });

    if (!salas || salas.length === 0) {
      if (vacio) vacio.style.display = "block";
      return;
    }

    salas.forEach((s) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${s.id_sala}</td>
        <td>${s.nombre}</td>
        <td>${s.capacidad}</td>
        <td>${s.filas}</td>
        <td>${s.sillas_por_fila}</td>
        <td>
          <button class="admin-btn-small edit" data-id="${s.id_sala}">Editar</button>
          <button class="admin-btn-small delete" data-id="${s.id_sala}">Eliminar</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.addEventListener("click", onClickSalasTabla);
  } catch (err) {
    console.error("Error al cargar salas:", err);
    if (vacio) {
      vacio.textContent = err?.data?.msg || "Error al cargar salas.";
      vacio.style.display = "block";
    }
  }
}

function onClickSalasTabla(e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;
  if (!id) return;

  if (btn.classList.contains("edit")) {
    editarSala(id);
  } else if (btn.classList.contains("delete")) {
    eliminarSala(id);
  }
}

function configurarFormSalas() {
  const form = document.getElementById("salaForm");
  const btnCancelar = document.getElementById("salaBtnCancelar");
  const filasInput = document.getElementById("salaFilas");
  const sillasInput = document.getElementById("salaSillasFila");
  const capacidadPreview = document.getElementById("salaCapacidadPreview");

  function actualizarPreview() {
    const filas = Number(filasInput.value || 0);
    const sillas = Number(sillasInput.value || 0);
    const capacidad = filas * sillas * 2;
    if (capacidadPreview) capacidadPreview.textContent = capacidad;
  }

  if (filasInput && sillasInput) {
    filasInput.addEventListener("input", actualizarPreview);
    sillasInput.addEventListener("input", actualizarPreview);
  }

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("salaId").value;
    const nombre = document.getElementById("salaNombre").value.trim();
    const filas = Number(document.getElementById("salaFilas").value || 0);
    const sillasPorFila = Number(document.getElementById("salaSillasFila").value || 0);

    const payload = {
      nombre,
      filas,
      sillas_por_fila: sillasPorFila,
    };

    try {
      if (id) {
        await apiRequest(`/salas/${id}`, {
          method: "PUT",
          auth: true,
          body: payload,
        });
        alert("Sala actualizada.");
      } else {
        await apiRequest("/salas", {
          method: "POST",
          auth: true,
          body: payload,
        });
        alert("Sala creada.");
      }

      limpiarFormSalas();
      cargarSalasAdmin();
    } catch (err) {
      console.error("Error guardando sala:", err);
      alert(err?.data?.msg || "No se pudo guardar la sala.");
    }
  });

  if (btnCancelar) {
    btnCancelar.addEventListener("click", () => {
      limpiarFormSalas();
    });
  }
}

function limpiarFormSalas() {
  document.getElementById("salaId").value = "";
  document.getElementById("salaNombre").value = "";
  document.getElementById("salaFilas").value = "";
  document.getElementById("salaSillasFila").value = "";
  const capPrev = document.getElementById("salaCapacidadPreview");
  if (capPrev) capPrev.textContent = "0";
  const tituloForm = document.getElementById("salaFormTitulo");
  if (tituloForm) tituloForm.textContent = "Nueva sala";
}

async function editarSala(id) {
  try {
    const s = await apiRequest(`/salas/${id}`, {
      method: "GET",
      auth: true,
    });

    document.getElementById("salaId").value = s.id_sala;
    document.getElementById("salaNombre").value = s.nombre || "";
    document.getElementById("salaFilas").value = s.filas || "";
    document.getElementById("salaSillasFila").value = s.sillas_por_fila || "";

    const capPrev = document.getElementById("salaCapacidadPreview");
    if (capPrev) {
      const capacidad = (s.filas || 0) * (s.sillas_por_fila || 0) * 2;
      capPrev.textContent = capacidad;
    }

    const tituloForm = document.getElementById("salaFormTitulo");
    if (tituloForm) tituloForm.textContent = `Editar sala #${s.id_sala}`;
  } catch (err) {
    console.error("Error al cargar sala:", err);
    alert(err?.data?.msg || "No se pudo cargar la sala.");
  }
}

async function eliminarSala(id) {
  if (!confirm("¿Eliminar esta sala? Se borrarán sus sillas.")) return;

  try {
    await apiRequest(`/salas/${id}`, {
      method: "DELETE",
      auth: true,
    });
    alert("Sala eliminada.");
    cargarSalasAdmin();
  } catch (err) {
    console.error("Error al eliminar sala:", err);
    alert(err?.data?.msg || "No se pudo eliminar la sala.");
  }
}

/* =============== FUNCIONES =============== */

function toMySQLDateTime(localValue) {
  if (!localValue) return null;
  // 'YYYY-MM-DDTHH:mm' -> 'YYYY-MM-DD HH:mm:00'
  return localValue.replace("T", " ") + ":00";
}

function fromMySQLToLocalInput(fecha) {
  if (!fecha) return "";
  if (fecha.includes("T")) {
    return fecha.slice(0, 16);
  }
  return fecha.replace(" ", "T").slice(0, 16);
}

async function cargarFunciones() {
  const tbody = document.querySelector("#funcionesTabla tbody");
  const vacio = document.getElementById("funcionesListaVacio");
  if (!tbody) return;

  tbody.innerHTML = "";
  if (vacio) vacio.style.display = "none";

  try {
    const funciones = await apiRequest("/funciones", {
      method: "GET",
    });

    if (!funciones || funciones.length === 0) {
      if (vacio) vacio.style.display = "block";
      return;
    }

    funciones.forEach((f) => {
      const tr = document.createElement("tr");

      const nombrePelicula = f.pelicula || f.titulo_pelicula || f.titulo || `#${f.id_pelicula}`;
      const nombreSala = f.sala || f.nombre_sala || `Sala ${f.id_sala || ""}`;
      const fechaInicio = f.fecha_hora_inicio
        ? new Date(f.fecha_hora_inicio).toLocaleString("es-CO", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-";

      tr.innerHTML = `
        <td>${f.id_funcion}</td>
        <td>${nombrePelicula}</td>
        <td>${nombreSala}</td>
        <td>${fechaInicio}</td>
        <td>$${Number(f.precio_base || 0).toFixed(0)}</td>
        <td>
          <button class="admin-btn-small edit" data-id="${f.id_funcion}">Editar</button>
          <button class="admin-btn-small delete" data-id="${f.id_funcion}">Eliminar</button>
        </td>
      `;

      tbody.appendChild(tr);
    });

    tbody.addEventListener("click", onClickFuncionesTabla);
  } catch (err) {
    console.error("Error al cargar funciones:", err);
    if (vacio) {
      vacio.textContent = err?.data?.msg || "Error al cargar funciones.";
      vacio.style.display = "block";
    }
  }
}

function onClickFuncionesTabla(e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;
  if (!id) return;

  if (btn.classList.contains("edit")) {
    editarFuncion(id);
  } else if (btn.classList.contains("delete")) {
    eliminarFuncion(id);
  }
}

async function cargarOpcionesPeliculas(select) {
  const opciones = await apiRequest("/peliculas", {
    method: "GET",
    auth: true,
  });

  select.innerHTML = `<option value="">Selecciona una película</option>`;
  opciones.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.id_pelicula;
    opt.textContent = `${p.id_pelicula} - ${p.titulo}`;
    select.appendChild(opt);
  });
}

async function cargarOpcionesSalas(select) {
  const opciones = await apiRequest("/salas", {
    method: "GET",
    auth: true,
  });

  select.innerHTML = `<option value="">Selecciona una sala</option>`;
  opciones.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id_sala;
    opt.textContent = `${s.id_sala} - ${s.nombre}`;
    select.appendChild(opt);
  });
}

function configurarFormFunciones() {
  const form = document.getElementById("funcionForm");
  const btnCancelar = document.getElementById("funcionBtnCancelar");
  const selectPelicula = document.getElementById("funcionPelicula");
  const selectSala = document.getElementById("funcionSala");

  if (!form) return;

  // Cargar combos al entrar al panel
  if (selectPelicula) cargarOpcionesPeliculas(selectPelicula);
  if (selectSala) cargarOpcionesSalas(selectSala);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("funcionId").value;

    const payload = {
      id_pelicula: Number(selectPelicula.value),
      id_sala: Number(selectSala.value),
      fecha_hora_inicio: toMySQLDateTime(
        document.getElementById("funcionInicio").value
      ),
      fecha_hora_fin: toMySQLDateTime(
        document.getElementById("funcionFin").value
      ),
      precio_base: Number(document.getElementById("funcionPrecio").value || 0),
    };

    if (!payload.id_pelicula || !payload.id_sala || !payload.fecha_hora_inicio || !payload.precio_base) {
      alert("id_pelicula, id_sala, fecha_hora_inicio y precio_base son obligatorios.");
      return;
    }

    try {
      if (id) {
        await apiRequest(`/funciones/${id}`, {
          method: "PUT",
          auth: true,
          body: payload,
        });
        alert("Función actualizada.");
      } else {
        await apiRequest("/funciones", {
          method: "POST",
          auth: true,
          body: payload,
        });
        alert("Función creada.");
      }

      limpiarFormFunciones();
      cargarFunciones();
    } catch (err) {
      console.error("Error guardando función:", err);
      alert(err?.data?.msg || "No se pudo guardar la función.");
    }
  });

  if (btnCancelar) {
    btnCancelar.addEventListener("click", () => {
      limpiarFormFunciones();
    });
  }
}

function limpiarFormFunciones() {
  document.getElementById("funcionId").value = "";
  document.getElementById("funcionPelicula").value = "";
  document.getElementById("funcionSala").value = "";
  document.getElementById("funcionInicio").value = "";
  document.getElementById("funcionFin").value = "";
  document.getElementById("funcionPrecio").value = "";
  const tituloForm = document.getElementById("funcionFormTitulo");
  if (tituloForm) tituloForm.textContent = "Nueva función";
}

async function editarFuncion(id) {
  try {
    const f = await apiRequest(`/funciones/${id}`, {
      method: "GET",
      auth: true,
    });

    document.getElementById("funcionId").value = f.id_funcion;
    document.getElementById("funcionPelicula").value = f.id_pelicula;
    document.getElementById("funcionSala").value = f.id_sala;
    document.getElementById("funcionInicio").value = fromMySQLToLocalInput(
      f.fecha_hora_inicio
    );
    document.getElementById("funcionFin").value = fromMySQLToLocalInput(
      f.fecha_hora_fin
    );
    document.getElementById("funcionPrecio").value = f.precio_base;

    const tituloForm = document.getElementById("funcionFormTitulo");
    if (tituloForm) tituloForm.textContent = `Editar función #${f.id_funcion}`;
  } catch (err) {
    console.error("Error al cargar función:", err);
    alert(err?.data?.msg || "No se pudo cargar la función.");
  }
}

async function eliminarFuncion(id) {
  if (!confirm("¿Eliminar esta función?")) return;

  try {
    await apiRequest(`/funciones/${id}`, {
      method: "DELETE",
      auth: true,
    });
    alert("Función eliminada.");
    cargarFunciones();
  } catch (err) {
    console.error("Error al eliminar función:", err);
    alert(err?.data?.msg || "No se pudo eliminar la función.");
  }
}
/* =============== REPORTES: BOLETAS POR PELÍCULA =============== */

function configurarReportesBoletas() {
  const select = document.getElementById("reportePeliculaSelect");
  const btnVer = document.getElementById("btnReporteVer");

  if (!select || !btnVer) return;

  // Cargar lista de películas en el select
  cargarOpcionesPeliculas(select).catch((err) =>
    console.error("Error cargando películas para reportes:", err)
  );

  btnVer.addEventListener("click", async () => {
    const idPelicula = select.value;
    if (!idPelicula) {
      alert("Selecciona una película primero.");
      return;
    }
    await cargarBoletasPorPelicula(idPelicula, select.selectedOptions[0]?.textContent || "");
  });
}

async function cargarBoletasPorPelicula(idPelicula, textoPelicula) {
  const tbody = document.querySelector("#reporteTicketsTabla tbody");
  const vacio = document.getElementById("reporteTicketsVacio");
  const resumen = document.getElementById("reporteResumen");

  if (!tbody) return;

  tbody.innerHTML = "";
  if (vacio) vacio.style.display = "none";
  if (resumen) {
    resumen.textContent = "Cargando boletas...";
  }

  try {
    // Traemos todos los tickets de esa película
    const tickets = await apiRequest(`/tickets?id_pelicula=${idPelicula}`, {
      method: "GET",
      auth: true,
    });

    // Nos interesan los COMPRADOS (boletas vendidas)
    const vendidos = (tickets || []).filter(
      (t) => t.estado === "COMPRADO"
    );

    if (!vendidos.length) {
      if (tbody) tbody.innerHTML = "";
      if (vacio) {
        vacio.textContent = "No hay boletas vendidas para esta película.";
        vacio.style.display = "block";
      }
      if (resumen) {
        resumen.innerHTML = `
          <strong>${textoPelicula}</strong><br>
          Boletas vendidas: 0 · Total recaudado: $0
        `;
      }
      return;
    }

    let totalRecaudado = 0;

    vendidos.forEach((t) => {
      const tr = document.createElement("tr");

      const fechaFuncion = t.fecha_hora_inicio
        ? new Date(t.fecha_hora_inicio).toLocaleString("es-CO", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-";

      const nombreSala = t.sala || `Sala ${t.id_sala || ""}`;
      const silla = t.codigo_silla || t.codigo || "";

      const precio = Number(t.precio_final ?? t.precio_base ?? 0);
      totalRecaudado += precio;

      tr.innerHTML = `
        <td>${t.id_ticket}</td>
        <td>${fechaFuncion}</td>
        <td>${nombreSala}</td>
        <td>${silla}</td>
        <td>${t.estado}</td>
        <td>$${precio.toFixed(0)}</td>
      `;

      tbody.appendChild(tr);
    });

    if (vacio) vacio.style.display = "none";

    if (resumen) {
      resumen.innerHTML = `
        <strong>${textoPelicula}</strong><br>
        Boletas vendidas: <strong>${vendidos.length}</strong> · 
        Total recaudado: <strong>$${totalRecaudado.toFixed(0)}</strong>
      `;
    }
  } catch (err) {
    console.error("Error cargando boletas por película:", err);
    if (resumen) {
      resumen.textContent =
        err?.data?.msg || "Error al cargar las boletas de esta película.";
    }
    if (vacio) {
      vacio.textContent = "No se pudo cargar la información.";
      vacio.style.display = "block";
    }
  }
}
/* =============== LOC SISTEMA =============== */

function configurarLoc() {
  const tabBtn = document.querySelector('.admin-tab[data-tab="loc"]');
  const tabContent = document.getElementById("tab-loc");

  // Solo ADMIN puede ver el LOC según tu backend (soloRoles('ADMIN'))
  if (window.ROL_ACTUAL !== "ADMIN") {
    if (tabBtn) tabBtn.style.display = "none";
    if (tabContent) tabContent.style.display = "none";
    return;
  }

  const btnBuscar = document.getElementById("btnLocBuscar");
  const btnLimpiar = document.getElementById("btnLocLimpiar");

  if (btnBuscar) {
    btnBuscar.addEventListener("click", () => {
      const id = document.getElementById("locUsuarioFiltro").value.trim();
      const idNum = id ? Number(id) : null;
      cargarLoc(idNum);
    });
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener("click", () => {
      const input = document.getElementById("locUsuarioFiltro");
      if (input) input.value = "";
      cargarLoc(null);
    });
  }

  // Cargar registros iniciales (todos)
  cargarLoc(null);
}

async function cargarLoc(idUsuario) {
  const tbody = document.querySelector("#locTabla tbody");
  const vacio = document.getElementById("locVacio");
  const resumen = document.getElementById("locResumen");

  if (!tbody) return;

  tbody.innerHTML = "";
  if (vacio) vacio.style.display = "none";
  if (resumen) resumen.textContent = "Cargando registros...";

  try {
    let url = "/loc";
    if (idUsuario) {
      url += `?id_usuario=${encodeURIComponent(idUsuario)}`;
    }

    // Tu backend: GET /loc (con verificarToken + soloRoles('ADMIN'))
    const registros = await apiRequest(url, {
      method: "GET",
      auth: true,
    });

    if (!registros || registros.length === 0) {
      if (vacio) {
        vacio.textContent = "No hay registros para mostrar.";
        vacio.style.display = "block";
      }
      if (resumen) {
        resumen.textContent = "No se encontraron registros para el filtro aplicado.";
      }
      return;
    }

    let total = registros.length;
    let totalDuracion = 0;

    registros.forEach((r) => {
      const tr = document.createElement("tr");

      const fecha = r.fecha_hora
        ? new Date(r.fecha_hora).toLocaleString("es-CO", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-";

      const usuarioTexto = r.id_usuario
        ? `${r.id_usuario} - ${r.nombre || ""} (${r.email || ""})`
        : "-";

      const dur = r.duracion_segundos != null ? Number(r.duracion_segundos) : 0;
      totalDuracion += dur;

      tr.innerHTML = `
        <td>${r.id_loc}</td>
        <td>${fecha}</td>
        <td>${usuarioTexto}</td>
        <td>${r.accion || ""}</td>
        <td>${r.descripcion || ""}</td>
        <td>${dur ? dur.toFixed(1) : ""}</td>
      `;

      tbody.appendChild(tr);
    });

    if (resumen) {
      resumen.innerHTML = `
        Registros: <strong>${total}</strong>
        · Duración total: <strong>${totalDuracion.toFixed(1)} s</strong>
        ${idUsuario ? ` · Filtrado por usuario ID ${idUsuario}` : ""}
      `;
    }
  } catch (err) {
    console.error("Error al cargar LOC:", err);
    if (resumen) {
      resumen.textContent =
        err?.data?.msg || "Error al cargar el registro de operaciones.";
    }
    if (vacio) {
      vacio.textContent = "No se pudo cargar la información.";
      vacio.style.display = "block";
    }
  }
}

