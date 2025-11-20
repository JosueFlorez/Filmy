// js/api.js

// Cambia esta URL si tu backend corre en otro puerto o dominio
const API_BASE_URL = "http://localhost:4000/api";

/**
 * Obtiene el token JWT guardado en localStorage
 */
function getToken() {
  return localStorage.getItem("token");
}

/**
 * Hace una petición al backend usando fetch
 * @param {string} endpoint - ej: "/auth/login"
 * @param {object} options:
 *    method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
 *    body: objeto JS que se enviará como JSON
 *    auth: boolean, si true envía el token en el header Authorization
 */
async function apiRequest(endpoint, { method = "GET", body = null, auth = false } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const token = getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const config = {
    method,
    headers,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    // si la respuesta no tiene JSON, lo dejamos en null
  }

  if (!response.ok) {
    // lanzamos un error para que el código que llama pueda manejarlo
    throw {
      status: response.status,
      data,
    };
  }

  return data;
}
