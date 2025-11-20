// js/asientos.js

document.addEventListener("DOMContentLoaded", () => {
  iniciarAsientos();
});

let cantidadDeseada = 1;
const maxDeseado = 10;
const sillasSeleccionadas = new Set();
let idFuncionGlobal = null;

// --- Helpers ---

function getIdFuncionFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id_funcion");
}

function formatearHora(fechaISO) {
  const d = new Date(fechaISO);
  let horas = d.getHours();
  const minutos = d.getMinutes().toString().padStart(2, "0");
  const ampm = horas >= 12 ? "p.m." : "a.m.";
  horas = horas % 12;
  if (horas === 0) horas = 12;
  return `${horas}:${minutos} ${ampm}`;
}

function formatearFecha(fechaISO) {
  const d = new Date(fechaISO);
  return d.toLocaleDateString("es-CO", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// --- Inicio ---

async function iniciarAsientos() {
  idFuncionGlobal = getIdFuncionFromUrl();
  if (!idFuncionGlobal) {
    alert("No se encontró la función en la URL.");
    return;
  }

  configurarControlesCantidad();

  console.log("=====================================");
  console.log("🚀 Iniciando Asientos");
  console.log("➡️ idFuncionGlobal =", idFuncionGlobal);
  console.log("➡️ URL funciones:", `/funciones/${idFuncionGlobal}`);
  console.log("➡️ URL sillas:", `/reservas/funcion/${idFuncionGlobal}/estado`);
  console.log("=====================================");

  try {
    // 1️⃣ Cargar función
    const funcion = await apiRequest(`/funciones/${idFuncionGlobal}`, {
      method: "GET",
       auth: true,
    });
    console.log("✔ FUNCION:", funcion);

    // 2️⃣ Cargar película
    const pelicula = await apiRequest(`/peliculas/${funcion.id_pelicula}`, {
      method: "GET",
       auth: true,
    });
    console.log("✔ PELICULA:", pelicula);

    // 3️⃣ Cargar estado de sillas
   const disp = await apiRequest(
  `/reservas/funcion/${idFuncionGlobal}/disponibilidad`,
  { method: "GET",
     auth: true,
   }
);
console.log("✔ SILLAS:", disp);

// pintar mapa
pintarInfoFuncion(funcion, pelicula);
pintarMapaSillas(disp.sillas);

  } catch (error) {
    console.error("❌ Error iniciando asientos:", error);
    alert("Error al cargar la información de la función.");
  }
}


// --- Info de la izquierda ---

function pintarInfoFuncion(funcion, pelicula) {
  const posterElem = document.getElementById("poster");
  if (posterElem) {
    posterElem.src =
      pelicula.poster_url && pelicula.poster_url.trim() !== ""
        ? pelicula.poster_url
        : "assets/posters/default-poster.jpg";
    posterElem.alt = pelicula.titulo || "Poster";
  }

  const tituloElem = document.getElementById("titulo");
  if (tituloElem) tituloElem.textContent = pelicula.titulo || "Película";

  const fechaElem = document.getElementById("fechaFuncion");
  const horaElem = document.getElementById("horaFuncion");
  const salaElem = document.getElementById("salaFuncion");

  if (fechaElem) fechaElem.textContent = formatearFecha(funcion.fecha_hora_inicio);
  if (horaElem) horaElem.textContent = formatearHora(funcion.fecha_hora_inicio);
  if (salaElem) salaElem.textContent = funcion.sala || "Sala";
}

// --- Mapa de sillas ---

function pintarMapaSillas(sillas) {
  const cont = document.getElementById("gridAsientos");
  if (!cont) return;

  cont.innerHTML = "";

  const porFila = new Map();
  sillas.forEach((s) => {
    if (!porFila.has(s.fila)) porFila.set(s.fila, []);
    porFila.get(s.fila).push(s);
  });

  const filasOrdenadas = Array.from(porFila.keys()).sort();

  filasOrdenadas.forEach((fila) => {
    const filaRow = document.createElement("div");
    filaRow.className = "fila-row";

    const label = document.createElement("div");
    label.className = "fila-label";
    label.textContent = fila;
    filaRow.appendChild(label);

    const seatsCont = document.createElement("div");
    seatsCont.className = "fila-seats";

    const sillasFila = porFila.get(fila).sort((a, b) => {
      if (a.bloque !== b.bloque) return a.bloque - b.bloque;
      return a.numero - b.numero;
    });

    let bloqueAnterior = null;
    sillasFila.forEach((s) => {
      if (bloqueAnterior !== null && s.bloque !== bloqueAnterior) {
        const gap = document.createElement("div");
        gap.className = "seat-gap";
        seatsCont.appendChild(gap);
      }
      bloqueAnterior = s.bloque;

      const seat = document.createElement("button");
      seat.classList.add("seat");
      seat.dataset.idSilla = s.id_silla;
      seat.dataset.codigo = s.codigo;

      if (s.estado === "LIBRE") {
        seat.classList.add("libre");
        seat.addEventListener("click", () => toggleSeleccionSilla(seat));
      } else if (s.estado === "RESERVADA") {
        seat.classList.add("reservada");
      } else {
        seat.classList.add("ocupada");
      }

      seatsCont.appendChild(seat);
    });

    filaRow.appendChild(seatsCont);
    cont.appendChild(filaRow);
  });
}

// --- Selección de sillas ---

function configurarControlesCantidad() {
  const spanCant = document.getElementById("cantidadDeseada");
  const btnMas = document.getElementById("btnMas");
  const btnMenos = document.getElementById("btnMenos");
  const btnConfirmar = document.getElementById("btnConfirmar");

  const actualizarSpan = () => spanCant.textContent = cantidadDeseada;
  actualizarSpan();

  btnMas?.addEventListener("click", () => {
    if (cantidadDeseada < maxDeseado) {
      cantidadDeseada++;
      actualizarSpan();
    }
  });

  btnMenos?.addEventListener("click", () => {
    if (cantidadDeseada > 1) {
      cantidadDeseada--;
      actualizarSpan();
    }
  });

  btnConfirmar?.addEventListener("click", confirmarSillas);
}

function toggleSeleccionSilla(seatElem) {
  const idSilla = seatElem.dataset.idSilla;

  if (!sillasSeleccionadas.has(idSilla)) {
    if (sillasSeleccionadas.size >= cantidadDeseada) {
      alert(`Solo puedes seleccionar ${cantidadDeseada} silla(s).`);
      return;
    }
    sillasSeleccionadas.add(idSilla);
    seatElem.classList.add("seleccionada");
  } else {
    sillasSeleccionadas.delete(idSilla);
    seatElem.classList.remove("seleccionada");
  }

  actualizarResumenSillas();
}

function actualizarResumenSillas() {
  const spanLista = document.getElementById("listaSillas");
  if (!spanLista) return;

  if (sillasSeleccionadas.size === 0) {
    spanLista.textContent = "Ninguna";
    return;
  }

  const codigos = Array.from(
    document.querySelectorAll(".seat.seleccionada")
  ).map((elem) => elem.dataset.codigo);

  spanLista.textContent = codigos.join(", ");
}

// --- Confirmar: crear reservas ---

// --- Confirmar: crear reservas y pasar a pago ---
async function confirmarSillas() {
  if (sillasSeleccionadas.size === 0) {
    alert("Selecciona al menos una silla.");
    return;
  }

  // ids de las sillas seleccionadas
  const ids = Array.from(sillasSeleccionadas).map(Number);

  // códigos tipo A5, B7… usando los data-attributes del botón
  const codigos = ids.map((id) => {
    const btn = document.querySelector(`.seat[data-id-silla="${id}"]`);
    return btn?.dataset.codigo || String(id);
  });

  // Guardamos info para la pantalla de pago
  const datosPago = {
    id_funcion: Number(idFuncionGlobal),
    ids_sillas: ids,
    codigos_sillas: codigos,
    reservas: [] // todavía no hay reservas
  };

  localStorage.setItem("filmly_pago", JSON.stringify(datosPago));

  // Ir a la pantalla de pago
  window.location.href = `pago.html?id_funcion=${idFuncionGlobal}`;
}

