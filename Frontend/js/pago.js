// js/pago.js

let datosPagoGlobal = null;

document.addEventListener("DOMContentLoaded", () => {
  iniciarPago();
});

// Leer id_funcion desde la URL si hace falta
function getIdFuncionFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id_funcion");
  return id ? Number(id) : null;
}

async function iniciarPago() {
  const raw = localStorage.getItem("filmly_pago");
  if (!raw) {
    alert("No se encontraron datos de pago. Vuelve a seleccionar las sillas.");
    window.location.href = "inicio.html";
    return;
  }

  const datos = JSON.parse(raw);
  datos.ids_sillas = datos.ids_sillas || [];
  datos.codigos_sillas = datos.codigos_sillas || [];
  datos.reservas = datos.reservas || [];

  // ✅ Asegurarnos de tener id_funcion
  let idFuncion = datos.id_funcion;
  if (!idFuncion || isNaN(Number(idFuncion))) {
    const idFromUrl = getIdFuncionFromUrl();
    if (idFromUrl) {
      idFuncion = idFromUrl;
      datos.id_funcion = idFuncion;
      localStorage.setItem("filmly_pago", JSON.stringify(datos));
    }
  }

  if (!idFuncion || isNaN(Number(idFuncion))) {
    console.error("No se pudo determinar id_funcion en pago:", datos);
    alert(
      "No se pudo identificar la función para este pago. Vuelve a seleccionar las sillas."
    );
    window.location.href = "inicio.html";
    return;
  }

  datosPagoGlobal = datos;

  // Texto de sillas y cantidad
  const textoSillas = (datos.codigos_sillas.length
    ? datos.codigos_sillas
    : datos.ids_sillas
  ).join(" ");

  document.getElementById("resumenCantidad").textContent =
    datos.ids_sillas.length;
  document.getElementById("resumenSillas").textContent = textoSillas;
  document.getElementById("resumenSillasDetalle").textContent = textoSillas;

  // Cargar función y película para completar card e importes
  try {
    const funcion = await apiRequest(`/funciones/${idFuncion}`, {
      method: "GET",
      auth: true,
    });

    const pelicula = await apiRequest(`/peliculas/${funcion.id_pelicula}`, {
      method: "GET",
      auth: true,
    });

    // Títulos
    document.getElementById("tituloPago").textContent =
      pelicula.titulo || "Película";

    const posterElem = document.getElementById("poster");
    posterElem.src =
      pelicula.poster_url && pelicula.poster_url.trim() !== ""
        ? pelicula.poster_url
        : "assets/posters/default-poster.jpg";
    posterElem.alt = pelicula.titulo || "Poster";

    // Fecha y hora formateadas (solo para mostrar)
    const fechaObj = new Date(funcion.fecha_hora_inicio);
    const fechaTexto = fechaObj.toLocaleDateString("es-CO", {
      weekday: "long",
      day: "2-digit",
      month: "long",
    });
    const minutos = fechaObj.getMinutes().toString().padStart(2, "0");
    let horas = fechaObj.getHours();
    const ampm = horas >= 12 ? "p.m." : "a.m.";
    horas = horas % 12;
    if (horas === 0) horas = 12;
    const horaTexto = `${horas}:${minutos} ${ampm}`;

    document.getElementById("fechaFuncion").textContent = fechaTexto;
    document.getElementById("horaFuncion").textContent = horaTexto;
    document.getElementById("salaFuncion").textContent =
      funcion.sala || `Sala ${funcion.id_sala}`;

    // ======================
    //      PRECIOS
    // ======================

    const cantidadSillas = datos.ids_sillas.length;
    const precioBaseFuncion = Number(funcion.precio_base || 0);

    // Subtotal SIN ningún descuento
    const subtotalBruto = precioBaseFuncion * cantidadSillas;

    // ¿El usuario es VIP?
    let esVip = false;
    const usuarioStr = localStorage.getItem("usuario");
    if (usuarioStr) {
      const u = JSON.parse(usuarioStr);
      console.log("usuario en pago:", u); // 👀 revisa esto en la consola
      const valorVip = u.es_vip;
      esVip =
        valorVip === 1 ||
        valorVip === "1" ||
        valorVip === true ||
        valorVip === "true";
    }

    // Descuento VIP (20% sobre subtotal bruto)
    let descuentoVipMonto = 0;
    if (esVip) {
      descuentoVipMonto = subtotalBruto * 0.2;
    }

    const totalFinal = subtotalBruto - descuentoVipMonto;

    // Pintar en la "factura"
    const subtotalElem = document.getElementById("subtotalEstimado");
    const totalElem = document.getElementById("totalEstimado");
    const filaDescuentoVip = document.getElementById("filaDescuentoVip");
    const descuentoVipElem = document.getElementById("descuentoVip");
    const textoVipElem = document.getElementById("textoVip");

    if (subtotalElem) subtotalElem.textContent = subtotalBruto.toFixed(0);
    if (totalElem) totalElem.textContent = totalFinal.toFixed(0);

    if (esVip && filaDescuentoVip && descuentoVipElem) {
      filaDescuentoVip.style.display = "flex"; // según tu CSS
      descuentoVipElem.textContent = descuentoVipMonto.toFixed(0);
    } else if (filaDescuentoVip) {
      filaDescuentoVip.style.display = "none";
    }

    if (textoVipElem) {
      textoVipElem.style.display = esVip ? "block" : "none";
    }
  } catch (error) {
    console.error(
      "Error cargando info de función/película en pago:",
      error
    );
    alert("Error al cargar la información de la función.");
  }

  // Botones
  document
    .getElementById("btnReservar")
    ?.addEventListener("click", async () => {
      const idsReservas = await crearReservasSiNoExisten();
      if (idsReservas.length > 0) {
        alert(
          "Tus sillas han sido reservadas correctamente. Tienes un tiempo limitado para completar el pago."
        );
      }
    });

  document.getElementById("btnPagar")?.addEventListener("click", async () => {
    const idsReservas = await crearReservasSiNoExisten();
    if (!idsReservas.length) {
      alert("No se pudieron crear las reservas.");
      return;
    }
    await generarTicketsDesdeReservas(idsReservas);
  });
}

// 🔹 Crea reservas solo si aún no existen
async function crearReservasSiNoExisten() {
  const datos = datosPagoGlobal;
  if (!datos) return [];

  // Si ya las habíamos creado antes, usamos esas
  if (Array.isArray(datos.reservas) && datos.reservas.length > 0) {
    return datos.reservas;
  }

  try {
    const minutos = 15;
    const peticiones = datos.ids_sillas.map((id_silla) =>
      apiRequest("/reservas", {
        method: "POST",
        auth: true,
        body: {
          id_funcion: Number(datos.id_funcion),
          id_silla: Number(id_silla),
          minutos_expiracion: minutos,
        },
      })
    );

    const respuestas = await Promise.all(peticiones);
    const idsReservas = respuestas.map((r) => r.id_reserva);

    datos.reservas = idsReservas;
    datosPagoGlobal = datos;
    localStorage.setItem("filmly_pago", JSON.stringify(datos));

    return idsReservas;
  } catch (error) {
    console.error("Error al crear reservas:", error);
    const msg =
      error?.data?.msg ||
      error?.data?.detalle ||
      "Ocurrió un error al crear las reservas.";
    alert(msg);
    return [];
  }
}

// 🔹 Generar tickets (pago) desde reservas
async function generarTicketsDesdeReservas(idsReservas) {
  try {
    const peticiones = idsReservas.map((id_reserva) =>
      apiRequest(`/tickets/desde-reserva/${id_reserva}`, {
        method: "POST",
        auth: true,
        body: {
          id_descuento: null,
        },
      })
    );

    await Promise.all(peticiones);

    alert("Pago realizado correctamente. ¡Disfruta tu función!");
    localStorage.removeItem("filmly_pago");
    window.location.href = "inicio.html";
  } catch (error) {
    console.error("Error al procesar el pago:", error);
    const msg =
      error?.data?.msg ||
      error?.data?.detalle ||
      "Ocurrió un error al procesar el pago.";
    alert(msg);
  }
}
