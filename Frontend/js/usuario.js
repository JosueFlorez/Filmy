// js/usuario.js

document.addEventListener("DOMContentLoaded", () => {
  protegerRuta();
  cargarUsuarioEnHeader();
  cargarReservas();
  cargarTickets();
  configurarBotones();
});

function protegerRuta() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "index.html";
  }
}

function cargarUsuarioEnHeader() {
  const usuarioStr = localStorage.getItem("usuario");
  if (!usuarioStr) return;

  const usuario = JSON.parse(usuarioStr);
  const nombre = usuario.nombre || "Usuario";
  const email = usuario.email || "";
  const rol = usuario.rol || "CLIENTE";

  // ✅ detección robusta de VIP
  const valorVip = usuario.es_vip;
  const esVip =
    valorVip === 1 ||
    valorVip === "1" ||
    valorVip === true ||
    valorVip === "true";

  document.getElementById("usuarioNombre").textContent = nombre;
  document.getElementById("usuarioEmail").textContent = email;
  document.getElementById("usuarioRolBadge").textContent = rol;

  const vipBadge = document.getElementById("usuarioVipBadge");
  if (esVip) {
    vipBadge.textContent = "VIP";
    vipBadge.classList.remove("badge-vip--off");
    vipBadge.classList.add("badge-vip--on");
  } else {
    vipBadge.textContent = "No VIP";
    vipBadge.classList.remove("badge-vip--on");
    vipBadge.classList.add("badge-vip--off");
  }
}

function configurarBotones() {
  const btnLogout = document.getElementById("btnLogout");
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

  const btnVip = document.getElementById("btnHacerseVip");
  if (btnVip) {
    btnVip.addEventListener("click", volverseVip);
  }

  const btnIrPerfil = document.getElementById("btnIrPerfil");
  if (btnIrPerfil) {
    btnIrPerfil.addEventListener("click", () => {
      window.location.href = "usuario.html";
    });
  }
}

// ---------- MIS RESERVAS ----------

async function cargarReservas() {
  const lista = document.getElementById("reservasLista");
  const vacio = document.getElementById("reservasVacio");
  lista.innerHTML = "";
  vacio.style.display = "none";

  try {
    const reservas = await apiRequest("/reservas/mias", {
      method: "GET",
      auth: true,
    });

    if (!reservas || reservas.length === 0) {
      vacio.style.display = "block";
      return;
    }

    reservas.forEach((r) => {
      const card = document.createElement("div");
      card.className = "card-item";

      const estadoClase =
        r.estado === "PENDIENTE"
          ? "estado-pendiente"
          : r.estado === "CONFIRMADA"
          ? "estado-confirmada"
          : "estado-cancelada";

      const fechaFuncion = r.fecha_hora_inicio
        ? new Date(r.fecha_hora_inicio).toLocaleString("es-CO", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-";

      const expiraTexto = r.expira_en
        ? new Date(r.expira_en).toLocaleTimeString("es-CO", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : null;

      card.innerHTML = `
        <div class="card-header">
          <span>${r.pelicula || "Película"}</span>
          <span class="badge-estado ${estadoClase}">${r.estado}</span>
        </div>
        <div class="card-subtitle">
          Sala ${r.sala || ""} · Silla ${r.codigo || ""} 
        </div>
        <div class="card-meta">
          <span>Función: ${fechaFuncion}</span>
          ${
            expiraTexto
              ? `<span>Expira: ${expiraTexto}</span>`
              : ""
          }
        </div>
        <div class="card-actions">
          <button 
            class="btn-small btn-small-confirmar"
            data-id="${r.id_reserva}"
            ${r.estado !== "PENDIENTE" ? "disabled" : ""}>
            Confirmar
          </button>
          <button 
            class="btn-small btn-small-cancelar"
            data-id="${r.id_reserva}"
            ${r.estado === "CANCELADA" ? "disabled" : ""}>
            Cancelar
          </button>
        </div>
      `;

      lista.appendChild(card);
    });

    // Listeners de botones
    lista.addEventListener("click", async (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;

      const id = btn.dataset.id;
      if (!id) return;

      if (btn.classList.contains("btn-small-confirmar")) {
        await confirmarReserva(id);
      } else if (btn.classList.contains("btn-small-cancelar")) {
        await cancelarReserva(id);
      }
    });
  } catch (error) {
    console.error("Error al cargar reservas:", error);
    vacio.style.display = "block";
    vacio.textContent =
      error.data?.msg || "Error al cargar tus reservas.";
  }
}

async function confirmarReserva(id) {
  if (!confirm("¿Confirmar esta reserva?")) return;

  try {
    await apiRequest(`/reservas/${id}/confirmar`, {
      method: "PATCH",
      auth: true,
      body: {},
    });
    alert("Reserva confirmada correctamente.");
    cargarReservas();
  } catch (error) {
    console.error("Error al confirmar reserva:", error);
    alert(error.data?.msg || "No se pudo confirmar la reserva.");
  }
}

async function cancelarReserva(id) {
  if (!confirm("¿Cancelar esta reserva?")) return;

  try {
    await apiRequest(`/reservas/${id}/cancelar`, {
      method: "PATCH",
      auth: true,
      body: {},
    });
    alert("Reserva cancelada.");
    cargarReservas();
  } catch (error) {
    console.error("Error al cancelar reserva:", error);
    alert(error.data?.msg || "No se pudo cancelar la reserva.");
  }
}

// ---------- MIS TICKETS ----------

async function cargarTickets() {
  const lista = document.getElementById("ticketsLista");
  const vacio = document.getElementById("ticketsVacio");
  lista.innerHTML = "";
  vacio.style.display = "none";

  try {
    const tickets = await apiRequest("/tickets/mios", {
      method: "GET",
      auth: true,
    });

    if (!tickets || tickets.length === 0) {
      vacio.style.display = "block";
      return;
    }

    tickets.forEach((t) => {
      const card = document.createElement("div");
      card.className = "card-item";

      const fechaCompra = t.fecha_compra
        ? new Date(t.fecha_compra).toLocaleString("es-CO", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-";

      const fechaFuncion = t.fecha_hora_inicio
        ? new Date(t.fecha_hora_inicio).toLocaleString("es-CO", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-";

      // ✅ Usar precio_final si existe, si no, caer a precio_base o precio
      const totalBruto =
        t.precio_final ??
        t.precio ??
        t.precio_base ??
        0;

      card.innerHTML = `
        <div class="card-header">
          <span>${t.pelicula || "Película"}</span>
          <span>#${t.codigo_ticket || t.id_ticket}</span>
        </div>
        <div class="card-subtitle">
          Sala ${t.sala || ""} · Silla ${t.codigo || ""}
        </div>
        <div class="card-meta">
          <span>Compra: ${fechaCompra}</span>
          <span>Función: ${fechaFuncion}</span>
          <span>Total: $${Number(totalBruto).toFixed(0)}</span>
        </div>
      `;

      lista.appendChild(card);
    });
  } catch (error) {
    console.error("Error al cargar tickets:", error);
    vacio.style.display = "block";
    vacio.textContent =
      error.data?.msg || "Error al cargar tus tickets.";
  }
}

// ---------- VOLVERSE VIP ----------

async function volverseVip() {
  if (!confirm("¿Quieres activar tu cuenta VIP por 20000?")) return;

  try {
    const respuesta = await apiRequest("/usuarios/mi/vip", {
      method: "PATCH",
      auth: true,
      body: {}
    });

    // Actualizar localStorage con lo que devuelva el servidor
    const usuarioStr = localStorage.getItem("usuario");
    let usuario = usuarioStr ? JSON.parse(usuarioStr) : {};

    if (respuesta && respuesta.usuario) {
      usuario = { ...usuario, ...respuesta.usuario };
    } else {
      usuario.es_vip = 1;
    }

    localStorage.setItem("usuario", JSON.stringify(usuario));

    alert("Ahora eres usuario VIP 🥳");
    cargarUsuarioEnHeader();

  } catch (error) {
    console.error("Error al volverse VIP:", error);
    alert(error?.data?.msg || "No se pudo activar VIP. Revisa el servidor.");
  }
}
