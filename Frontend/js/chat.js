// js/chat.js

document.addEventListener("DOMContentLoaded", () => {
  protegerRutaChat();
  cargarNombreUsuarioHeader();
  inicializarChat();
});

function protegerRutaChat() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "index.html";
  }
}

function cargarNombreUsuarioHeader() {
  const usuarioStr = localStorage.getItem("usuario");
  if (!usuarioStr) return;
  try {
    const usuario = JSON.parse(usuarioStr);
    const span = document.getElementById("userName");
    if (span) span.textContent = usuario.nombre || "Usuario";
  } catch (e) {}
  const btnIrUsuario = document.getElementById("btnIrUsuario");
  if (btnIrUsuario) {
    btnIrUsuario.addEventListener("click", () => {
      window.location.href = "usuario.html";
    });
  }
}

/* ============ CHAT ============ */

let chatMensajesDiv;

function inicializarChat() {
  chatMensajesDiv = document.getElementById("chatMensajes");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatTexto");

  if (!chatMensajesDiv || !form || !input) return;

  // Mensaje inicial del bot
  agregarMensajeBot(
    "Hola 👋 Soy el asistente de Filmly.\n" +
      "Puedo recomendarte películas según lo que has visto y los horarios disponibles.\n" +
      "Ejemplo: \"¿Qué me recomiendas para este viernes en la noche?\""
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const texto = input.value.trim();
    if (!texto) return;

    agregarMensajeUsuario(texto);
    input.value = "";
    input.focus();

    await enviarMensajeAlServidor(texto);
  });
}

function agregarMensajeUsuario(texto) {
  agregarBurbuja(texto, "user");
}

function agregarMensajeBot(texto) {
  agregarBurbuja(texto, "bot");
}

function agregarBurbuja(texto, tipo) {
  if (!chatMensajesDiv) return;

  const row = document.createElement("div");
  row.className = `chat-message-row ${tipo}`;

  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${tipo}`;
  bubble.textContent = texto;

  row.appendChild(bubble);
  chatMensajesDiv.appendChild(row);

  // scroll al final
  chatMensajesDiv.scrollTop = chatMensajesDiv.scrollHeight;
}

async function enviarMensajeAlServidor(texto) {
  try {
    const resp = await apiRequest("/recomendador/chat", {
      method: "POST",
      auth: true,
      body: { mensaje: texto },
    });

    const respuesta = resp?.respuesta || "No pude generar una recomendación en este momento.";
    agregarMensajeBot(respuesta);

  } catch (error) {
    console.error("Error en chat:", error);
    const msg =
      error?.data?.msg ||
      "Ocurrió un error al procesar tu consulta. Inténtalo de nuevo.";
    agregarMensajeBot("⚠️ " + msg);
  }
}
