document.addEventListener("DOMContentLoaded", () => {
  const announcer = document.getElementById("status-announcer");

  function announce(message) {
    if (announcer) {
      announcer.textContent = message;
    }
  }

  /* ========================================================================
     SEGMENTO 1: ESTUDIANTES Y RECIÉN EGRESADOS
     ======================================================================== */
  // 1. Filtros rápidos en formato chip
  const filterChips = document.querySelectorAll(".chip");
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const isPressed = chip.getAttribute("aria-pressed") === "true";
      chip.setAttribute("aria-pressed", String(!isPressed));
      chip.classList.toggle("active", !isPressed);
      announce(`Filtro "${chip.dataset.filter}" ${!isPressed ? "activado" : "desactivado"}.`);
    });
  });

  // 2. Controles Human-AI: "¿Por qué veo esto?", "Editar criterios", "Descartar"
  const btnExplicacion = document.getElementById("btn-explicacion-ia");
  const panelExplicacion = document.getElementById("panel-explicacion-ia");
  if (btnExplicacion && panelExplicacion) {
    btnExplicacion.addEventListener("click", () => {
      const expanded = btnExplicacion.getAttribute("aria-expanded") === "true";
      btnExplicacion.setAttribute("aria-expanded", String(!expanded));
      panelExplicacion.hidden = expanded;
    });
  }

  const btnEditarCriterios = document.getElementById("btn-editar-criterios");
  const panelEditarCriterios = document.getElementById("panel-editar-criterios");
  if (btnEditarCriterios && panelEditarCriterios) {
    btnEditarCriterios.addEventListener("click", () => {
      const expanded = btnEditarCriterios.getAttribute("aria-expanded") === "true";
      btnEditarCriterios.setAttribute("aria-expanded", String(!expanded));
      panelEditarCriterios.hidden = expanded;
    });
  }

  const btnGuardarCriterios = document.getElementById("btn-guardar-criterios");
  const selectAreaIa = document.getElementById("select-area-ia");
  if (btnGuardarCriterios && selectAreaIa) {
    btnGuardarCriterios.addEventListener("click", () => {
      announce(`Criterios de recomendación IA actualizados a: ${selectAreaIa.value}.`);
      if (panelEditarCriterios && btnEditarCriterios) {
        panelEditarCriterios.hidden = true;
        btnEditarCriterios.setAttribute("aria-expanded", "false");
      }
    });
  }

  const btnDescartarIa = document.getElementById("btn-descartar-ia");
  const iaPanelSeg1 = document.getElementById("ia-panel-seg1");
  if (btnDescartarIa && iaPanelSeg1) {
    btnDescartarIa.addEventListener("click", () => {
      iaPanelSeg1.style.opacity = "0.55";
      announce("Recomendación de IA descartada por el usuario.");
    });
  }

  // 3. Prevención de errores: Validador de 3/3 requisitos indispensables
  const reqCheckboxes = document.querySelectorAll(".req-checkbox");
  const validadorTexto = document.getElementById("validador-requisitos");
  const btnPostularSeg1 = document.getElementById("btn-postular-seg1");

  function actualizarValidadorRequisitos() {
    if (!reqCheckboxes.length || !validadorTexto) return;
    const total = reqCheckboxes.length;
    const cumplidos = Array.from(reqCheckboxes).filter((cb) => cb.checked).length;

    if (cumplidos === total) {
      validadorTexto.className = "validator-status validator-ok";
      validadorTexto.innerHTML = `<span aria-hidden="true">✔</span> CUMPLES ${cumplidos}/${total} REQUISITOS INDISPENSABLES`;
    } else {
      validadorTexto.className = "validator-status validator-warn";
      validadorTexto.innerHTML = `<span aria-hidden="true">⚠</span> ADVERTENCIA: CUMPLES ${cumplidos}/${total} REQUISITOS INDISPENSABLES`;
    }
  }

  reqCheckboxes.forEach((cb) => {
    cb.addEventListener("change", actualizarValidadorRequisitos);
  });

  if (btnPostularSeg1) {
    btnPostularSeg1.addEventListener("click", () => {
      const cumplidos = Array.from(reqCheckboxes).filter((cb) => cb.checked).length;
      if (cumplidos < reqCheckboxes.length) {
        announce("Alerta preventiva: Te falta al menos un requisito indispensable. Revisa antes de confirmar.");
        return;
      }
      const stepRevision = document.getElementById("step-revision");
      const ultimoEstado = document.getElementById("ultimo-estado-texto");
      if (stepRevision) stepRevision.classList.add("completed");
      if (ultimoEstado) {
        ultimoEstado.innerHTML = "<strong>Último estado:</strong> Postulación confirmada y enviada a revisión.";
      }
      announce("Postulación enviada exitosamente. Estado actualizado en la línea de tiempo.");
    });
  }

  const btnGuardarSeg1 = document.getElementById("btn-guardar-seg1");
  if (btnGuardarSeg1) {
    btnGuardarSeg1.addEventListener("click", () => {
      const saved = btnGuardarSeg1.getAttribute("aria-pressed") === "true";
      btnGuardarSeg1.setAttribute("aria-pressed", String(!saved));
      btnGuardarSeg1.textContent = !saved ? "Oferta guardada ✓" : "Guardar oferta";
      announce(!saved ? "Oferta guardada con alerta de fecha límite." : "Oferta quitada de guardados.");
    });
  }

  /* ========================================================================
     SEGMENTO 2: PROFESIONALES CON EXPERIENCIA
     ======================================================================== */
  const sliderSalario = document.getElementById("slider-salario");
  const sliderModalidad = document.getElementById("slider-modalidad");
  const sliderCrecimiento = document.getElementById("slider-crecimiento");
  const veredictoComparador = document.getElementById("ia-veredicto-comparador");

  function recalcularPonderacionIA() {
    if (!sliderSalario || !sliderModalidad || !sliderCrecimiento || !veredictoComparador) return;
    const wSal = Number(sliderSalario.value);
    const wMod = Number(sliderModalidad.value);
    const wCre = Number(sliderCrecimiento.value);

    document.getElementById("val-salario").textContent = `${wSal}%`;
    document.getElementById("val-modalidad").textContent = `${wMod}%`;
    document.getElementById("val-crecimiento").textContent = `${wCre}%`;

    // Senior Dev A destaca en Modalidad 100% Remoto; Senior Dev B destaca en Salario y Liderazgo
    const scoreA = wMod * 1.0 + wSal * 0.8 + wCre * 0.85;
    const scoreB = wSal * 1.0 + wCre * 0.95 + wMod * 0.65;

    const cellsA = document.querySelectorAll('[data-col="a"]');
    const cellsB = document.querySelectorAll('[data-col="b"]');

    if (scoreA > scoreB) {
      veredictoComparador.innerHTML = "Afinidad IA: <strong>Senior Dev A (93%)</strong> destaca por modalidad 100% remota.";
      cellsA.forEach((c) => c.classList.add("col-recommended"));
      cellsB.forEach((c) => c.classList.remove("col-recommended"));
    } else {
      veredictoComparador.innerHTML = "Afinidad IA: <strong>Senior Dev B (91%)</strong> destaca por remuneración y liderazgo.";
      cellsB.forEach((c) => c.classList.add("col-recommended"));
      cellsA.forEach((c) => c.classList.remove("col-recommended"));
    }
  }

  [sliderSalario, sliderModalidad, sliderCrecimiento].forEach((slider) => {
    if (slider) {
      slider.addEventListener("input", recalcularPonderacionIA);
    }
  });

  document.querySelectorAll(".btn-step").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      if (target) {
        target.value = Math.min(100, Number(target.value) + 10);
        recalcularPonderacionIA();
      }
    });
  });

  const btnRestablecerSliders = document.getElementById("btn-restablecer-sliders");
  if (btnRestablecerSliders) {
    btnRestablecerSliders.addEventListener("click", () => {
      sliderSalario.value = 70;
      sliderModalidad.value = 50;
      sliderCrecimiento.value = 40;
      recalcularPonderacionIA();
      announce("Ponderación de prioridades restablecida a valores iniciales.");
    });
  }

  // Botones Postular en 1 clic y Descartar en tabla comparativa
  document.querySelectorAll("[data-postular]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const puesto = btn.dataset.postular;
      btn.textContent = "POSTULADO ✓";
      announce(`Postulación rápida en 1 clic confirmada para ${puesto} usando tu perfil guardado.`);
    });
  });

  document.querySelectorAll("[data-descartar]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const puesto = btn.dataset.descartar;
      announce(`Oferta ${puesto} descartada del comparador.`);
    });
  });

  // Control de Privacidad
  const btnEditarPermisos = document.getElementById("btn-editar-permisos");
  const panelPermisos = document.getElementById("panel-permisos-privacidad");
  if (btnEditarPermisos && panelPermisos) {
    btnEditarPermisos.addEventListener("click", () => {
      const expanded = btnEditarPermisos.getAttribute("aria-expanded") === "true";
      btnEditarPermisos.setAttribute("aria-expanded", String(!expanded));
      panelPermisos.hidden = expanded;
    });
  }

  /* ========================================================================
     SEGMENTO 3: RECONVERSIÓN LABORAL Y ACCESIBILIDAD
     ======================================================================== */
  // 1. Controles inclusivos: Texto grande, Alto Contraste y Ayuda paso a paso
  const btnTextoGrande = document.getElementById("btn-texto-grande");
  if (btnTextoGrande) {
    btnTextoGrande.addEventListener("click", () => {
      const active = document.documentElement.classList.toggle("large-text");
      btnTextoGrande.setAttribute("aria-pressed", String(active));
      announce(active ? "Tamaño de texto ampliado activado." : "Tamaño de texto estándar restaurado.");
    });
  }

  const btnAltoContraste = document.getElementById("btn-alto-contraste");
  if (btnAltoContraste) {
    btnAltoContraste.addEventListener("click", () => {
      const active = document.body.classList.toggle("high-contrast");
      btnAltoContraste.setAttribute("aria-pressed", String(active));
      announce(active ? "Modo Alto Contraste activado." : "Modo Alto Contraste desactivado.");
    });
  }

  const btnAyudaPasos = document.getElementById("btn-ayuda-pasos");
  const guiaAyudaBox = document.getElementById("guia-ayuda-box");
  if (btnAyudaPasos && guiaAyudaBox) {
    btnAyudaPasos.addEventListener("click", () => {
      const expanded = btnAyudaPasos.getAttribute("aria-expanded") === "true";
      btnAyudaPasos.setAttribute("aria-expanded", String(!expanded));
      guiaAyudaBox.hidden = expanded;
    });
  }

  // 2. Interfaz Multimodal por Voz + Switch Autonomía IA
  const btnHablarBuscar = document.getElementById("btn-hablar-buscar");
  const textoHabilidades = document.getElementById("texto-habilidades");
  if (btnHablarBuscar && textoHabilidades) {
    btnHablarBuscar.addEventListener("click", () => {
      btnHablarBuscar.setAttribute("aria-pressed", "true");
      btnHablarBuscar.innerHTML = '<span aria-hidden="true">🔴</span> Escuchando voz...';
      announce("Micrófono activado. Capturando habilidades por voz.");

      setTimeout(() => {
        textoHabilidades.value =
          "Tengo experiencia en atención al cliente, manejo de caja y ventas; busco un puesto remoto en soporte digital.";
        btnHablarBuscar.setAttribute("aria-pressed", "false");
        btnHablarBuscar.innerHTML = '<span aria-hidden="true">🎙</span> Hablar para buscar';
        announce("Transcripción completada. Puedes revisar o editar el texto libremente.");
      }, 1200);
    });
  }

  const btnToggleIa = document.getElementById("btn-toggle-ia");
  const visualSwitchIa = document.getElementById("visual-switch-ia");
  const estadoTextoIa = document.getElementById("estado-texto-ia");
  if (btnToggleIa && visualSwitchIa && estadoTextoIa) {
    btnToggleIa.addEventListener("click", () => {
      const iaActiva = btnToggleIa.getAttribute("aria-pressed") === "true";
      const nuevoEstado = !iaActiva;
      btnToggleIa.setAttribute("aria-pressed", String(nuevoEstado));
      visualSwitchIa.classList.toggle("active", nuevoEstado);
      estadoTextoIa.textContent = nuevoEstado ? "ASISTENCIA DE IA ACTIVA" : "ASISTENCIA DE IA DESACTIVADA";
      btnToggleIa.textContent = nuevoEstado ? "Desactivar IA" : "Activar IA";
      announce(nuevoEstado ? "Asistencia de IA activada." : "Asistencia de IA desactivada. Modo manual activo.");
    });
  }

  // 3. Traductor de jerga técnica
  const btnTraducirJerga = document.getElementById("btn-traducir-jerga");
  const textoJerga = document.getElementById("texto-jerga");
  let modoSimple = true;
  if (btnTraducirJerga && textoJerga) {
    btnTraducirJerga.addEventListener("click", () => {
      modoSimple = !modoSimple;
      if (modoSimple) {
        textoJerga.innerHTML =
          "<strong>Explicación simple:</strong> Ayudar a usuarios por chat y teléfono a resolver dudas de la web, sin programar.";
        announce("Traducción a lenguaje sencillo activada.");
      } else {
        textoJerga.innerHTML =
          "<strong>Descripción técnica original:</strong> Gestión de tickets Nivel 1 en plataforma SaaS, triage omnicanal y soporte funcional.";
        announce("Mostrando descripción técnica original.");
      }
    });
  }

  const btnVerRutaCambio = document.getElementById("btn-ver-ruta-cambio");
  if (btnVerRutaCambio) {
    btnVerRutaCambio.addEventListener("click", () => {
      announce("Avanzando al Paso 2 de 3: Ruta de cambio y requisitos detallados.");
    });
  }
});