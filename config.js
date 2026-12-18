// Configuración de Mis finanzas. Pega aquí los datos de tu proyecto de Google Cloud (mira GUIA.md).
// Estos valores no son contraseñas: son públicos y solo funcionan desde la dirección web que autorices.
self.MF_CONFIG = {
  clientId: "PEGA-AQUI-TU-CLIENT-ID.apps.googleusercontent.com", // obligatorio
  apiKey: "",  // opcional: para el botón "Traer otro archivo de mi Drive"
  appId: ""    // opcional: el "Número del proyecto" de Google Cloud (solo números)
};
if (self.MF_CONFIG.clientId.startsWith("PEGA-AQUI")) self.MF_CONFIG.clientId = "";
