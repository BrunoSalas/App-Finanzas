// Configuración de Mis finanzas. Pega aquí los datos de tu proyecto de Google Cloud (mira GUIA.md).
// Estos valores no son contraseñas: son públicos y solo funcionan desde la dirección web que autorices.
self.MF_CONFIG = {
  clientId: "979908201470-fbgd9g338uncru7jkt6hcv83dap6nik1.apps.googleusercontent.com", // obligatorio
  apiKey: "",  // opcional: para el botón "Traer otro archivo de mi Drive"
  appId: ""    // opcional: el "Número del proyecto" de Google Cloud (solo números)
};
if (self.MF_CONFIG.clientId.startsWith("PEGA-AQUI")) self.MF_CONFIG.clientId = "";
