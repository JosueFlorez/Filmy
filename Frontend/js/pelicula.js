document.addEventListener("DOMContentLoaded", () => {
  cargarPelicula();
  generarDias();
});

function getPeliculaIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

/* ============================
   Helpers para FECHAS/HORAS
   ============================ */

// Crea una fecha sin que JS cambie el día por zona horaria
function crearFechaSinTimezone(valor) {
  if (!valor) return null;

  // Si ya es Date, la devolvemos
  if (valor instanceof Date) return valor;

  const str = String(valor);

  // Soporta "YYYY-MM-DD HH:mm:ss" o "YYYY-MM-DDTHH:mm:ss(.sssZ)"
  const partes = str.split(/[T ]/);
  if (partes.length < 2) {
    // fallback básico
    const d = new Date(str);
    return isNaN(d) ? null : d;
  }

  const [fecha, hora] = partes;
  const [year, month, day] = fecha.split("-");
  let [hour, minute, second] = hora.split(":");

  // limpiar segundos por si vienen como "00.000Z"
  if (second) {
    // nos quedamos solo con la parte numérica inicial
    const match = second.match(/^\d+/);
    second = match ? match[0] : "0";
  } else {
    second = "0";
  }

  const d = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second)
  );

  return isNaN(d) ? null : d;
}

// Obtiene únicamente "YYYY-MM-DD" sin usar toISOString()
function obtenerFechaYYYYMMDD(valor) {
  if (!valor) return null;

  // 👉 Si es un Date, armamos la fecha a mano
  if (valor instanceof Date) {
    const y = valor.getFullYear();
    const m = String(valor.getMonth() + 1).padStart(2, "0");
    const d = String(valor.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // 👉 Si es string: "2025-11-20 18:30:00"
  const s = String(valor);
  const match = s.match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : null;
}

/* ============================
   Película
   ============================ */

async function cargarPelicula() {
  const idPelicula = getPeliculaIdFromUrl();
  if (!idPelicula) return;

  try {
    const data = await apiRequest(`/peliculas/${idPelicula}`, { method: "GET" });
    console.log("Película cargada:", data);

    // Poster
    const posterElem = document.getElementById("poster");
    if (posterElem) {
      posterElem.src =
        data.poster_url && data.poster_url.trim() !== ""
          ? data.poster_url
          : "assets/posters/default-poster.jpg";
      posterElem.alt = data.titulo || "Poster";
    }

    // Título
    const tituloElem = document.getElementById("titulo");
    if (tituloElem) {
      tituloElem.textContent = data.titulo || "Título de película";
    }

    // Valores base
    const clas = data.clasificacion || "Clasificación";
    const genero = data.genero || "Género";
    const duracion = data.duracion_min
      ? `${data.duracion_min} min`
      : "Duración";

    // NUEVOS chips (como en tu diseño)
    const badgeClas = document.getElementById("badgeClasificacion");
    const badgeGen = document.getElementById("badgeGenero");
    const badgeDur = document.getElementById("badgeDuracion");

    if (badgeClas) badgeClas.textContent = clas;
    if (badgeGen) badgeGen.textContent = genero;
    if (badgeDur) badgeDur.textContent = duracion;

    // (Opcional) Soporte para los IDs antiguos si aún existen
    const oldClas = document.getElementById("clasificacion");
    const oldGen = document.getElementById("genero");
    const oldDur = document.getElementById("duracion");

    if (oldClas) oldClas.textContent = clas;
    if (oldGen) oldGen.textContent = genero;
    if (oldDur) oldDur.textContent = duracion;

    // Sinopsis
    const sinopsisElem = document.getElementById("sinopsis");
    if (sinopsisElem) {
      sinopsisElem.textContent = data.sinopsis || "Sinopsis no disponible.";
    }
  } catch (err) {
    console.error(err);
  }
}

/* ============================
   Días
   ============================ */

function generarDias() {
  const cont = document.getElementById("diasContainer");
  if (!cont) return;

  cont.innerHTML = "";

  for (let i = 0; i < 7; i++) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + i);

    const diaItem = document.createElement("div");
    diaItem.className = "dia-item";
    diaItem.dataset.fecha = obtenerFechaYYYYMMDD(fecha);
    diaItem.innerHTML = `
      <strong>${fecha.toLocaleDateString("es-CO", { weekday: "short" })}</strong>
      ${fecha.getDate()}
    `;

    diaItem.addEventListener("click", () => seleccionarDia(diaItem));

    if (i === 0) diaItem.classList.add("activo");
    cont.appendChild(diaItem);
  }

  const primeraFecha = cont.children[0]?.dataset.fecha;
  if (primeraFecha) cargarHorarios(primeraFecha);
}

function seleccionarDia(elem) {
  document
    .querySelectorAll(".dia-item")
    .forEach((d) => d.classList.remove("activo"));
  elem.classList.add("activo");
  const fecha = elem.dataset.fecha;
  cargarHorarios(fecha);
}

/* ============================
   Horarios
   ============================ */

async function cargarHorarios(fechaSeleccionada) {
  const cont = document.getElementById("horariosContainer");
  if (!cont) return;

  cont.innerHTML = "<p>Cargando funciones...</p>";

  const idPelicula = getPeliculaIdFromUrl();
  if (!idPelicula) {
    cont.innerHTML = "<p>No se encontró la película.</p>";
    return;
  }

  try {
    // Traer TODAS las funciones de esa película
    const funciones = await apiRequest(
      `/funciones?id_pelicula=${idPelicula}`,
      { method: "GET" }
    );

    // Filtrar por la fecha seleccionada (comparando solo YYYY-MM-DD)
    const funcionesDelDia = funciones.filter((f) => {
      const fechaFuncion = obtenerFechaYYYYMMDD(f.fecha_hora_inicio);
      return fechaFuncion === fechaSeleccionada;
    });

    // Si no hay funciones ese día
    if (funcionesDelDia.length === 0) {
      cont.innerHTML = `<p>No hay funciones para esta fecha.</p>`;
      return;
    }

    // Agrupar por sala (cine)
    const porSala = new Map();
    funcionesDelDia.forEach((f) => {
      const key = f.id_sala;
      if (!porSala.has(key)) {
        porSala.set(key, {
          nombre_sala: f.sala || f.nombre_sala || "Sala",
          funciones: [],
        });
      }
      porSala.get(key).funciones.push(f);
    });

    // Renderizar tarjetas por sala
    cont.innerHTML = "";
    porSala.forEach((datosSala) => {
      const div = document.createElement("div");
      div.className = "multicine-card";

      const botones = datosSala.funciones
        .map(
          (f) => `
          <button class="horario-btn" onclick="irAAsientos(${f.id_funcion})">
            ${formatearHora(f.fecha_hora_inicio)}
          </button>
        `
        )
        .join("");

      div.innerHTML = `
        <div class="multicine-titulo">${datosSala.nombre_sala}</div>
        <div class="horarios">
          ${botones}
        </div>
      `;

      cont.appendChild(div);
    });
  } catch (err) {
    console.error("Error al cargar funciones:", err);
    cont.innerHTML = "<p>Error al cargar las funciones.</p>";
  }
}

function formatearHora(fechaValor) {
  if (!fechaValor) return "";

  // 1) Si ya es un Date
  if (fechaValor instanceof Date) {
    let horas = fechaValor.getHours();
    const minutos = fechaValor.getMinutes().toString().padStart(2, "0");
    const ampm = horas >= 12 ? "p.m." : "a.m.";
    horas = horas % 12;
    if (horas === 0) horas = 12;
    return `${horas}:${minutos} ${ampm}`;
  }

  // 2) Si es string, extraemos HH:MM
  const s = String(fechaValor); // ej: "2025-11-20 18:30:00"
  const match = s.match(/(\d{2}):(\d{2})/);
  if (!match) return "";

  const hour24 = parseInt(match[1], 10);
  const minute = match[2];

  if (isNaN(hour24)) return "";

  let horas12 = hour24 % 12;
  if (horas12 === 0) horas12 = 12;
  const ampm = hour24 >= 12 ? "p.m." : "a.m.";

  return `${horas12}:${minute.padStart(2, "0")} ${ampm}`;
}

/* ============================
   Ir a asientos
   ============================ */

function irAAsientos(idFuncion) {
  window.location.href = `asientos.html?id_funcion=${idFuncion}`;
}
