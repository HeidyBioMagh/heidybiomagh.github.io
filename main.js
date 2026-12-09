(function () {
  "use strict";

  var CONFIG = window.SITIO_CONFIG || {};
  var WHATSAPP = CONFIG.WHATSAPP || "525567870403";

  /* ---------- Menú móvil ---------- */
  var menuBtn = document.getElementById("menu-btn");
  var nav = document.getElementById("nav");
  function cerrarMenu() {
    nav.classList.remove("abierto");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Abrir menú");
  }
  menuBtn.addEventListener("click", function () {
    var abierto = nav.classList.toggle("abierto");
    menuBtn.setAttribute("aria-expanded", abierto ? "true" : "false");
    menuBtn.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) cerrarMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarMenu(); });

  /* ---------- Borde del encabezado al hacer scroll ---------- */
  var header = document.getElementById("header");
  function bordeHeader() { header.classList.toggle("con-borde", window.scrollY > 8); }
  window.addEventListener("scroll", bordeHeader, { passive: true });
  bordeHeader();

  /* ---------- Aparición suave ---------- */
  var revelar = document.querySelectorAll(".revelar");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -40px 0px", threshold: 0.08 });
    revelar.forEach(function (el) { io.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add("visible"); });
  }

  var anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- Formulario ---------- */
  var form = document.getElementById("form-contacto");
  if (!form) return;

  var SERVICIOS = {
    terapia: "Terapia integral bioenergética",
    taller: "Taller en línea",
    tarot: "Lectura de tarot",
    info: "Información general"
  };
  var SOLO_EN_LINEA = ["Taller en línea", "Lectura de tarot"];

  var alerta = document.getElementById("alerta");
  var btn = document.getElementById("btn-enviar");
  var campoModalidad = document.getElementById("campo-modalidad");
  var campoTaller = document.getElementById("campo-taller");
  var gracias = document.getElementById("gracias");

  function elegirServicio(valor) {
    var radio = form.querySelector('input[name="servicio"][value="' + valor + '"]');
    if (radio) { radio.checked = true; actualizarModalidad(); }
  }

  function actualizarModalidad() {
    var servicio = form.servicio.value;
    var soloLinea = SOLO_EN_LINEA.indexOf(servicio) !== -1;
    campoModalidad.hidden = soloLinea;
    if (campoTaller) campoTaller.hidden = servicio !== SERVICIOS.taller;
    if (soloLinea) form.querySelector('input[name="modalidad"][value="En línea"]').checked = true;
  }
  form.querySelectorAll('input[name="servicio"]').forEach(function (r) { r.addEventListener("change", actualizarModalidad); });

  // Los botones "Agendar terapia", "Quiero inscribirme", etc. preseleccionan el servicio
  document.querySelectorAll("[data-servicio]").forEach(function (a) {
    a.addEventListener("click", function () {
      var clave = a.getAttribute("data-servicio");
      if (SERVICIOS[clave]) elegirServicio(SERVICIOS[clave]);
      var taller = a.getAttribute("data-taller");
      if (clave === "taller" && form.taller) form.taller.value = taller || "";
    });
  });

  function soloDigitos(t) { return (t || "").replace(/\D/g, ""); }

  function telefonoValido() {
    var lada = form.lada.value;
    var d = soloDigitos(form.celular.value);
    if (lada === "+52" || lada === "+1") return d.length === 10;
    return d.length >= 7 && d.length <= 15;
  }

  function correoValido() {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.correo.value.trim());
  }

  var REGLAS = {
    nombre: function () { return form.nombre.value.trim().length >= 2; },
    celular: telefonoValido,
    correo: correoValido,
    privacidad: function () { return form.privacidad.checked; }
  };

  function marcar(nombre, ok) {
    var campo = form.querySelector('[data-campo="' + nombre + '"]');
    if (!campo) return;
    campo.classList.toggle("invalido", !ok);
    var input = campo.querySelector("input");
    if (input) input.setAttribute("aria-invalid", ok ? "false" : "true");
  }

  function validar() {
    var primero = null;
    Object.keys(REGLAS).forEach(function (n) {
      var ok = REGLAS[n]();
      marcar(n, ok);
      if (!ok && !primero) primero = n;
    });
    return primero;
  }

  // Revalida al corregir
  ["nombre", "celular", "correo", "privacidad", "lada"].forEach(function (n) {
    var el = form.elements[n];
    if (!el) return;
    el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", function () {
      var regla = n === "lada" ? "celular" : n;
      var campo = form.querySelector('[data-campo="' + regla + '"]');
      if (campo && campo.classList.contains("invalido")) marcar(regla, REGLAS[regla]());
    });
  });

  function mostrarAlerta(html) {
    alerta.innerHTML = html;
    alerta.classList.add("visible");
    alerta.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function ocultarAlerta() { alerta.classList.remove("visible"); alerta.innerHTML = ""; }

  function ocupado(si) {
    btn.setAttribute("aria-busy", si ? "true" : "false");
    btn.disabled = si;
    btn.querySelector(".btn-texto").textContent = si ? "Enviando…" : "Quiero que me contacten";
  }

  function recolectar() {
    var params = new URLSearchParams(window.location.search);
    var lada = form.lada.value === "otro" ? "" : form.lada.value;
    return {
      nombre: form.nombre.value.trim(),
      lada: lada,
      celular: soloDigitos(form.celular.value),
      correo: form.correo.value.trim().toLowerCase(),
      servicio: (form.servicio.value === SERVICIOS.taller && form.taller && form.taller.value)
        ? "Taller: " + form.taller.value
        : form.servicio.value,
      modalidad: form.modalidad.value,
      horario: form.horario.value,
      origen: form.origen.value,
      mensaje: form.mensaje.value.trim(),
      privacidad: form.privacidad.checked ? "Sí" : "No",
      promociones: form.promociones.checked ? "Sí" : "No",
      utm: ["utm_source", "utm_medium", "utm_campaign"].map(function (k) { return params.get(k) || ""; }).filter(Boolean).join(" / "),
      pagina: window.location.href.split("#")[0],
      sitio_web: form.sitio_web.value
    };
  }

  function mensajeWhatsApp(d) {
    var lineas = [
      "Hola Heidy, me interesa: " + d.servicio + ".",
      "Nombre: " + d.nombre,
      "Celular: " + (d.lada ? d.lada + " " : "") + d.celular,
      "Correo: " + d.correo
    ];
    if (SOLO_EN_LINEA.indexOf(d.servicio) === -1 && d.servicio.indexOf("Taller") !== 0) lineas.push("Modalidad: " + d.modalidad);
    if (d.horario) lineas.push("Horario: " + d.horario);
    if (d.mensaje) lineas.push("Mensaje: " + d.mensaje);
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lineas.join("\n"));
  }

  function mostrarGracias(d, nota) {
    document.getElementById("gracias-nombre").textContent = d.nombre.split(" ")[0];
    document.getElementById("gracias-wa").href = mensajeWhatsApp(d);
    if (nota) {
      var p = gracias.querySelector(".nota");
      p.textContent = nota;
    }
    form.hidden = true;
    gracias.classList.add("visible");
    gracias.focus();
    gracias.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function enviar(d) {
    var cuerpo = new URLSearchParams();
    Object.keys(d).forEach(function (k) { cuerpo.append(k, d[k]); });
    var controlador = "AbortController" in window ? new AbortController() : null;
    var temporizador = setTimeout(function () { if (controlador) controlador.abort(); }, 20000);
    return fetch(CONFIG.FORM_ENDPOINT, {
      method: "POST",
      body: cuerpo,
      signal: controlador ? controlador.signal : undefined
    }).then(function (r) {
      clearTimeout(temporizador);
      return r.text().then(function (t) {
        var json = null;
        try { json = JSON.parse(t); } catch (e) { /* respuesta no JSON */ }
        if (json && json.ok === false) throw new Error(json.error || "Error del servidor");
        if (!r.ok) throw new Error("HTTP " + r.status);
        return json;
      });
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    ocultarAlerta();

    var primero = validar();
    if (primero) {
      var el = form.elements[primero];
      if (el && el.focus) el.focus();
      return;
    }

    var datos = recolectar();
    if (datos.sitio_web) { mostrarGracias(datos); return; } // bot: se ignora en silencio

    // Formulario aún sin conectar: enviar por WhatsApp para no perder a la persona
    if (!CONFIG.FORM_ENDPOINT) {
      window.open(mensajeWhatsApp(datos), "_blank", "noopener");
      mostrarGracias(datos, "Se abrió WhatsApp con tus datos. Solo presiona enviar para que me lleguen.");
      return;
    }

    ocupado(true);
    enviar(datos).then(function () {
      ocupado(false);
      mostrarGracias(datos);
      if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { servicio: datos.servicio });
    }).catch(function () {
      ocupado(false);
      mostrarAlerta('No pudimos enviar tus datos en este momento. <a href="' + mensajeWhatsApp(datos) +
        '" target="_blank" rel="noopener">Envíalos por WhatsApp aquí</a> o inténtalo de nuevo en unos minutos.');
    });
  });

  actualizarModalidad();
})();
