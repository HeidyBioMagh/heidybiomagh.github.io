/**
 * Formulario del sitio de Heidy Muñoz Miramontes → Google Sheets + aviso por correo
 * ---------------------------------------------------------------------------------
 * Cómo instalarlo (detalle en README.md, sección 2):
 *   1. Crea una hoja de cálculo en Google Sheets con la cuenta de Heidy.
 *   2. Menú Extensiones → Apps Script. Borra lo que haya y pega este archivo completo.
 *   3. Ajusta CONFIG (abajo) si quieres. Guarda.
 *   4. Ejecuta una vez la función "configurar" y acepta los permisos.
 *   5. Implementar → Nueva implementación → Aplicación web
 *        Ejecutar como: Yo   ·   Quién tiene acceso: Cualquier usuario
 *   6. Copia la URL que termina en /exec y pégala en assets/js/config.js del sitio.
 */

var CONFIG = {
  HOJA: "Registros",
  // Correo que recibe el aviso de cada registro. Vacío = el dueño de la hoja.
  CORREO_AVISO: "",
  // Enviar a la persona un correo de confirmación ("Recibí tus datos…").
  CONFIRMAR_A_CLIENTE: true,
  NOMBRE_REMITENTE: "Heidy Muñoz Miramontes",
  WHATSAPP: "525567870403"
};

var COLUMNAS = [
  "Fecha", "Nombre", "Lada", "Celular", "Abrir WhatsApp", "Correo", "Servicio", "Modalidad",
  "Horario preferido", "Cómo me conoció", "Mensaje", "Acepta aviso de privacidad",
  "Acepta promociones", "Campaña (UTM)", "Página", "Estatus", "Notas de Heidy"
];

var LIMITES = { nombre: 80, lada: 6, celular: 15, correo: 120, servicio: 60, modalidad: 20,
  horario: 30, origen: 30, mensaje: 600, privacidad: 3, promociones: 3, utm: 120, pagina: 200 };

/** Ejecútala una vez a mano: crea la pestaña con encabezados y pide permisos. */
function configurar() {
  var hoja = obtenerHoja_();
  Logger.log("Hoja lista: " + hoja.getName() + " · " + hoja.getParent().getUrl());
  MailApp.getRemainingDailyQuota(); // fuerza el permiso de correo
}

function doGet() {
  return json_({ ok: true, mensaje: "Formulario activo" });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var p = (e && e.parameter) || {};

    // Trampa para bots: si llenaron el campo oculto, se responde "ok" sin guardar nada
    if (p.sitio_web) return json_({ ok: true });

    var d = {};
    Object.keys(LIMITES).forEach(function (k) { d[k] = limpiar_(p[k], LIMITES[k]); });
    d.celular = d.celular.replace(/\D/g, "");
    d.lada = d.lada.replace(/[^\d+]/g, "");

    if (d.nombre.length < 2) return json_({ ok: false, error: "Falta el nombre" });
    if (d.celular.length < 7) return json_({ ok: false, error: "Celular inválido" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.correo)) return json_({ ok: false, error: "Correo inválido" });
    if (d.privacidad !== "Sí") return json_({ ok: false, error: "Falta aceptar el aviso de privacidad" });

    var hoja = obtenerHoja_();
    var telCompleto = (d.lada || "").replace(/\D/g, "") + d.celular;
    var enlaceWa = "https://wa.me/" + telCompleto;

    hoja.appendRow([
      new Date(), seguro_(d.nombre), d.lada, d.celular, enlaceWa,
      seguro_(d.correo), seguro_(d.servicio), seguro_(d.modalidad), seguro_(d.horario),
      seguro_(d.origen), seguro_(d.mensaje), d.privacidad, d.promociones || "No",
      seguro_(d.utm), seguro_(d.pagina), "Nuevo", ""
    ]);

    avisarAHeidy_(d, enlaceWa, hoja);
    if (CONFIG.CONFIRMAR_A_CLIENTE) confirmarACliente_(d);

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: "Error interno" });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/* ------------------------- utilidades ------------------------- */

function obtenerHoja_() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName(CONFIG.HOJA);
  if (!hoja) hoja = libro.insertSheet(CONFIG.HOJA);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(COLUMNAS);
    hoja.getRange(1, 1, 1, COLUMNAS.length)
      .setFontWeight("bold").setBackground("#00563F").setFontColor("#ffffff");
    hoja.setFrozenRows(1);
    hoja.getRange("A:A").setNumberFormat("dd/mm/yyyy hh:mm");
    hoja.getRange("C:D").setNumberFormat("@"); // lada y celular como texto
    var estatus = SpreadsheetApp.newDataValidation()
      .requireValueInList(["Nuevo", "Contactado", "Agendado", "Pagado", "No interesado"], true)
      .build();
    hoja.getRange(2, COLUMNAS.indexOf("Estatus") + 1, 1000, 1).setDataValidation(estatus);
    hoja.setColumnWidths(1, COLUMNAS.length, 150);
    hoja.setColumnWidth(COLUMNAS.indexOf("Mensaje") + 1, 320);
  }
  return hoja;
}

function limpiar_(v, max) {
  return String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}

// Evita que un texto que empiece con = + - @ se ejecute como fórmula en la hoja
function seguro_(v) {
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function escapar_(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function avisarAHeidy_(d, enlaceWa, hoja) {
  var destino = CONFIG.CORREO_AVISO || Session.getEffectiveUser().getEmail();
  if (!destino) return;
  var filas = [
    ["Servicio", d.servicio], ["Nombre", d.nombre], ["Celular", (d.lada ? d.lada + " " : "") + d.celular],
    ["Correo", d.correo], ["Modalidad", d.modalidad], ["Horario", d.horario || "Cualquiera"],
    ["Cómo te conoció", d.origen || "—"], ["Mensaje", d.mensaje || "—"], ["Acepta promociones", d.promociones || "No"]
  ];
  var html = '<div style="font-family:Arial,sans-serif;color:#3c3f37">' +
    '<h2 style="color:#00563F;margin:0 0 12px">Nuevo registro desde tu sitio</h2>' +
    '<table cellpadding="6" style="border-collapse:collapse">' +
    filas.map(function (f) {
      return '<tr><td style="color:#7A4E96;font-weight:bold">' + escapar_(f[0]) + '</td><td>' + escapar_(f[1]) + '</td></tr>';
    }).join("") + '</table>' +
    '<p><a href="' + enlaceWa + '" style="background:#1f8f4e;color:#fff;padding:10px 18px;border-radius:20px;text-decoration:none">Escribirle por WhatsApp</a></p>' +
    '<p style="font-size:12px;color:#777">Todos los registros: ' + escapar_(hoja.getParent().getUrl()) + '</p></div>';
  MailApp.sendEmail({
    to: destino,
    replyTo: d.correo,
    subject: "Nuevo registro: " + d.servicio + " · " + d.nombre,
    htmlBody: html,
    name: "Sitio web " + CONFIG.NOMBRE_REMITENTE
  });
}

function confirmarACliente_(d) {
  var primerNombre = d.nombre.split(" ")[0];
  var html = '<div style="font-family:Arial,sans-serif;color:#3c3f37;max-width:520px">' +
    '<h2 style="color:#00563F">¡Gracias, ' + escapar_(primerNombre) + '!</h2>' +
    '<p>Recibí tus datos sobre <b>' + escapar_(d.servicio) + '</b>. Te escribiré muy pronto por WhatsApp o correo para darte los siguientes pasos.</p>' +
    '<p>Si tienes prisa, escríbeme directo: <a href="https://wa.me/' + CONFIG.WHATSAPP + '">WhatsApp +52 55 6787 0403</a>.</p>' +
    '<p style="color:#7A4E96;font-style:italic">Heidy Muñoz Miramontes<br>Terapia integral bioenergética y biomagnetismo</p>' +
    '<p style="font-size:12px;color:#888">Recibiste este correo porque llenaste el formulario de mi sitio web. Si no fuiste tú, ignóralo.</p></div>';
  try {
    MailApp.sendEmail({
      to: d.correo,
      subject: "Recibí tus datos · Heidy Muñoz Miramontes",
      htmlBody: html,
      name: CONFIG.NOMBRE_REMITENTE
    });
  } catch (e) {
    console.warn("No se pudo enviar la confirmación: " + e);
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
