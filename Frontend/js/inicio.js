document.addEventListener("DOMContentLoaded", () => {
  protegerRuta();
  cargarUsuarioEnNavbar();
  cargarPeliculas();

  const btnLogout = document.getElementById("btnLogout");
  if (btnLogout) {
    btnLogout.addEventListener("click", logout);
  }

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", filtrarPeliculas);
  }
});

let todasLasPeliculas = [];

/**
 * Si no hay token, redirige al login
 */
function protegerRuta() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "index.html";
  }
}

/**
 * Muestra el nombre e inicial del usuario en el navbar
 */
function cargarUsuarioEnNavbar() {
  const userNameSpan = document.getElementById("userName");
  const userCircle = document.getElementById("userCircle");

  try {
    const usuarioJSON = localStorage.getItem("usuario");
    if (!usuarioJSON) return;

    const usuario = JSON.parse(usuarioJSON);
    if (userNameSpan) userNameSpan.textContent = usuario.nombre || "Usuario";

    if (userCircle) {
      const inicial = (usuario.nombre || "U").trim().charAt(0).toUpperCase();
      userCircle.textContent = inicial;
    }
  } catch (error) {
    console.error("Error al leer usuario desde localStorage:", error);
  }
}

/**
 * Carga la lista de películas desde la API
 */
async function cargarPeliculas() {
  const grid = document.getElementById("moviesGrid");
  if (!grid) return;

  grid.innerHTML = "<p>Cargando películas...</p>";

  try {
    // En tu backend, GET /api/peliculas no requiere auth
    const peliculas = await apiRequest("/peliculas", { method: "GET" });
    todasLasPeliculas = peliculas;

    if (!peliculas || peliculas.length === 0) {
      grid.innerHTML = "<p>No hay películas en cartelera.</p>";
      return;
    }

    renderPeliculas(peliculas);
  } catch (error) {
    console.error(error);
    grid.innerHTML = "<p>Error al cargar las películas.</p>";
  }
}

/**
 * Renderiza las tarjetas de películas en el grid
 */
function renderPeliculas(lista) {
  const grid = document.getElementById("moviesGrid");
  if (!grid) return;

  grid.innerHTML = "";

  lista.forEach((peli) => {
    const card = document.createElement("article");
    card.classList.add("movie-card");

    const poster = peli.poster_url || "assets/posters/default-poster.jpg";
    const titulo = peli.titulo || "Título de película";
    const clasificacion = peli.clasificacion || "Clasificación";
    const genero = peli.genero || "Género";
    const formato = "2D"; // fijo por ahora, a menos que luego tengas un campo en BD

    card.innerHTML = `
      <img src="${poster}" alt="${titulo}">
      <div class="movie-info">
        <h3 class="movie-title">${titulo}</h3>
        <div class="badges">
          <span class="badge badge-blue">${clasificacion}</span>
          <span class="badge badge-red">${genero}</span>
          <span class="badge badge-gray">${formato}</span>
        </div>
      </div>
    `;

    // Clic en TODA la tarjeta → ir al detalle
    card.addEventListener("click", () => {
      irADetallePelicula(peli.id_pelicula);
    });

    grid.appendChild(card);
  });
}

/**
 * Redirige a la página de detalle de película
 */
function irADetallePelicula(idPelicula) {
  if (!idPelicula) return;
  window.location.href = `pelicula.html?id=${idPelicula}`;
}

/**
 * Filtro simple por título o género
 */
function filtrarPeliculas() {
  const termino = document.getElementById("searchInput").value.toLowerCase().trim();
  if (!termino) {
    renderPeliculas(todasLasPeliculas);
    return;
  }

  const filtradas = todasLasPeliculas.filter((p) => {
    const titulo = (p.titulo || "").toLowerCase();
    const genero = (p.genero || "").toLowerCase();
    return titulo.includes(termino) || genero.includes(termino);
  });

  renderPeliculas(filtradas);
}

/**
 * Cerrar sesión
 */
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  // ... lo que ya tienes
  cargarRecomendados();
});

async function cargarRecomendados() {
  const cont = document.getElementById("recomendadosContainer");
  const vacio = document.getElementById("recomendadosVacio");
  if (!cont) return;

  cont.innerHTML = "";
  if (vacio) vacio.style.display = "none";

  // Si no hay token, no intentamos recomendar
  const token = localStorage.getItem("token");
  if (!token) {
    if (vacio) {
      vacio.textContent = "Inicia sesión para ver recomendaciones personalizadas.";
      vacio.style.display = "block";
    }
    return;
  }

  try {
    const datos = await apiRequest("/ia/recomendaciones", {
      method: "GET",
      auth: true,
    });

    const pelis = datos.peliculas || [];

    if (!pelis.length) {
      if (vacio) {
        vacio.textContent = "Aún no hay recomendaciones para mostrar.";
        vacio.style.display = "block";
      }
      return;
    }

    pelis.forEach((p) => {
      const card = document.createElement("article");
      card.className = "pelicula-card";
      const poster =
        p.poster_url && p.poster_url.trim() !== ""
          ? p.poster_url
          : "assets/posters/default-poster.jpg";

      card.innerHTML = `
        <div class="pelicula-card-poster">
          <img src="${poster}" alt="${p.titulo || "Poster"}">
        </div>
        <div class="pelicula-card-body">
          <h3 class="pelicula-card-title">${p.titulo || ""}</h3>
          <p class="pelicula-card-meta">
            ${p.genero || ""} · ${p.clasificacion || ""}
          </p>
          <button class="pelicula-card-btn" onclick="verPelicula(${p.id_pelicula})">
            Ver funciones
          </button>
        </div>
      `;

      cont.appendChild(card);
    });
  } catch (error) {
    console.error("Error al cargar recomendados:", error);
    if (vacio) {
      vacio.textContent =
        error?.data?.msg || "No se pudieron cargar las recomendaciones.";
      vacio.style.display = "block";
    }
  }
}
