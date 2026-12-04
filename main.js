// Inicialización principal de la invitación. Todas las animaciones son nativas:
// IntersectionObserver, requestAnimationFrame y CSS transitions.
(() => {
  "use strict";

  const html = document.documentElement;
  const body = document.body;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const cover = document.querySelector("#cover");
  const wash = document.querySelector(".white-wash");
  const invitation = document.querySelector("#invitation");
  const nextSectionButton = document.querySelector("#nextSection");
  const navigationSections = [...document.querySelectorAll("#invitation > section")];
  let opened = false;

  function sectionTop(section) {
    return section.getBoundingClientRect().top - invitation.getBoundingClientRect().top;
  }

  function currentSectionIndex() {
    let activeIndex = 0;
    navigationSections.forEach((section, index) => {
      if (sectionTop(section) <= invitation.clientHeight * .4) activeIndex = index;
    });
    return activeIndex;
  }

  function updateNextSectionButton() {
    nextSectionButton.hidden = currentSectionIndex() >= navigationSections.length - 1;
  }

  function vibrate(pattern) {
    if ("vibrate" in navigator) navigator.vibrate(pattern);
  }

  function createFireflies() {
    if (reducedMotion) return;
    const root = document.querySelector("#fireflies");
    for (let index = 0; index < 18; index += 1) {
      const light = document.createElement("i");
      light.className = "firefly";
      light.style.setProperty("--x", `${8 + Math.random() * 84}%`);
      light.style.setProperty("--y", `${10 + Math.random() * 80}%`);
      light.style.setProperty("--size", `${6 + Math.random() * 8}px`);
      light.style.setProperty("--dx", `${-35 + Math.random() * 70}px`);
      light.style.setProperty("--dy", `${-45 + Math.random() * 90}px`);
      light.style.setProperty("--duration", `${9 + Math.random() * 9}s`);
      light.style.setProperty("--delay", `${-Math.random() * 16}s`);
      root.append(light);
    }
  }

  // Las puertas se abren antes del fundido hacia la invitación.
  function finishOpening() {
    body.classList.remove("locked");
    html.classList.remove("locked");
    wash.classList.remove("active");
    cover.classList.add("is-hidden");
    invitation.scrollTo({ top: 0, behavior: "instant" });
    revealVisible();
    updateNextSectionButton();
  }

  function openInvitation() {
    if (opened) return;
    opened = true;
    vibrate(16);
    cover.classList.add("opening");
    startAmbient();

    if (reducedMotion) {
      cover.classList.add("is-hidden");
      finishOpening();
      return;
    }

    setTimeout(() => wash.classList.add("active"), 1500);
    setTimeout(() => cover.classList.add("is-leaving"), 2200);
    setTimeout(finishOpening, 2900);
  }

  document.querySelector("#openInvitation").addEventListener("click", openInvitation);
  document.querySelector("#skipIntro").addEventListener("click", openInvitation);

  // Reveals: IntersectionObserver para entradas normales y un único cálculo
  // manual para garantizar que los elementos cercanos aparezcan al abrir.
  const revealElements = [...document.querySelectorAll(".reveal")];
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      revealObserver.unobserve(entry.target);
    });
  }, { root: invitation, threshold: .12, rootMargin: "0px 0px -5% 0px" });

  function observeReveals() {
    revealElements.forEach((element) => revealObserver.observe(element));
  }

  function revealVisible() {
    revealElements.forEach((element) => {
      if (sectionTop(element) < invitation.clientHeight * .94) element.classList.add("in");
    });
  }

  // Pergamino familiar sticky: el capullo florece según el progreso vertical.
  const family = document.querySelector("#family");
  const familySteps = [...document.querySelectorAll(".family-step")];
  const familyFlower = document.querySelector("#familyFlower");
  let familyRaf = null;
  let familyProgress = 0;

  function updateFamily() {
    familyRaf = null;
    if (reducedMotion) return;
    const travel = family.offsetHeight - invitation.clientHeight;
    const target = clamp(travel ? -sectionTop(family) / travel : 1);
    familyProgress += (target - familyProgress) * .18;
    familySteps.forEach((step, index) => {
      step.classList.toggle("on", familyProgress >= index * .28 + .06);
    });
    const flowerAmount = clamp((familyProgress - .5) / .3);
    familyFlower.style.opacity = flowerAmount;
    familyFlower.style.transform = `scale(${.55 + flowerAmount * .45}) rotate(${flowerAmount * 12}deg)`;
    familyFlower.classList.toggle("open", flowerAmount > .9);
    if (Math.abs(target - familyProgress) > .001) familyRaf = requestAnimationFrame(updateFamily);
  }

  function queueFamilyUpdate() {
    if (!familyRaf) familyRaf = requestAnimationFrame(updateFamily);
  }

  // Las tres flores revelan fecha/día de manera progresiva.
  const dateButtons = [...document.querySelectorAll(".date-flower")];
  const dateCard = document.querySelector(".date-card");
  const datePrompt = document.querySelector("#datePrompt");
  let datesOpened = 0;

  function openDateFlower(button) {
    if (button.classList.contains("open")) return;
    button.classList.add("open");
    datesOpened += 1;
    vibrate(10);
    if (datesOpened === dateButtons.length) {
      datePrompt.textContent = "¡Te espero!";
      dateCard.classList.add("complete");
      document.querySelector("#revealDate").hidden = true;
      vibrate([15, 45, 15]);
    }
  }

  dateButtons.forEach((button) => button.addEventListener("click", () => openDateFlower(button)));
  document.querySelector("#revealDate").addEventListener("click", () => {
    dateButtons.forEach((button, index) => setTimeout(() => openDateFlower(button), reducedMotion ? 0 : index * 220));
  });

  // Contador hasta las 8:00 p. m. en Calca, Perú.
  const eventDate = new Date("2026-12-20T20:00:00-05:00").getTime();
  const pad = (number) => String(number).padStart(2, "0");
  function updateCountdown() {
    const remaining = Math.max(0, eventDate - Date.now());
    document.querySelector("#countDays").textContent = Math.floor(remaining / 86400000);
    document.querySelector("#countHours").textContent = pad(Math.floor(remaining % 86400000 / 3600000));
    document.querySelector("#countMinutes").textContent = pad(Math.floor(remaining % 3600000 / 60000));
    document.querySelector("#countSeconds").textContent = pad(Math.floor(remaining % 60000 / 1000));
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Galería con <dialog> y restauración automática del foco.
  const viewer = document.querySelector("#photoViewer");
  const viewerImage = document.querySelector("#viewerImage");
  let photoTrigger = null;
  document.querySelectorAll("[data-photo]").forEach((button) => {
    button.addEventListener("click", () => {
      photoTrigger = button;
      viewerImage.src = button.dataset.photo;
      viewerImage.alt = button.querySelector("img").alt;
      viewer.showModal();
      vibrate(8);
    });
  });
  document.querySelector("#closeViewer").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => {
    photoTrigger?.focus({ preventScroll: true });
  });

  const rsvpDialog = document.querySelector("#rsvpDialog");
  const rsvpForm = document.querySelector("#rsvpForm");
  const guestName = document.querySelector("#guestName");
  const guestCountGroup = document.querySelector("#guestCountGroup");
  const guestCount = document.querySelector("#guestCount");

  document.querySelector("#openRsvpDialog").addEventListener("click", () => rsvpDialog.showModal());
  document.querySelector("#closeRsvpDialog").addEventListener("click", () => rsvpDialog.close());
  rsvpDialog.addEventListener("click", (event) => {
    if (event.target === rsvpDialog) rsvpDialog.close();
  });
  guestName.addEventListener("input", () => guestName.setCustomValidity(""));
  rsvpForm.querySelectorAll('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const willAttend = radio.value === "yes";
      guestCountGroup.hidden = !willAttend;
      guestCount.required = willAttend;
      if (willAttend && !guestCount.value) guestCount.value = "1";
    });
  });
  rsvpForm.addEventListener("submit", (event) => {
    const fullName = guestName.value.trim();
    if (!fullName) {
      event.preventDefault();
      guestName.setCustomValidity("Escribe tu nombre completo.");
      guestName.reportValidity();
      return;
    }
    const willAttend = rsvpForm.querySelector('input[name="attendance"]:checked').value === "yes";
    const note = document.querySelector("#rsvpNote").value.trim();
    const message = [
      "Hola, quiero responder a la invitación de los XV de Naisa.",
      `Nombre: ${fullName}.`,
      willAttend
        ? `Sí asistiré. Total de personas, incluyéndome: ${guestCount.value}.`
        : "No podré asistir."
    ];
    if (note) message.push(`Mensaje adicional: ${note}`);
    document.querySelector("#rsvpMessage").value = message.join("\n");
  });
  rsvpForm.addEventListener("formdata", (event) => event.formData.delete("attendance"));

  // Recorrido Bézier de la flor, con cambio de escala y partículas ligeras.
  const wishStage = document.querySelector("#wishStage");
  const wishFlower = document.querySelector("#wishFlower");
  const flyingFlower = document.querySelector("#flyingFlower");
  const wishButton = document.querySelector("#wishButton");
  const wishResult = document.querySelector("#wishResult");
  const anchors = [...document.querySelectorAll(".wish-anchor")];
  let wishesPlaced = 0;
  let flowerFlying = false;

  function finishWish(anchor) {
    anchor.classList.add("open");
    wishesPlaced += 1;
    flowerFlying = false;
    flyingFlower.style.display = "none";
    wishResult.textContent = wishesPlaced === 1 ? "¡Tu flor ya está en la trenza!" : `Ya van ${wishesPlaced} flores en la trenza`;
    wishResult.classList.add("visible");
    wishFlower.classList.remove("hidden");
    vibrate([10, 35, 16]);
    if (wishesPlaced >= anchors.length) {
      wishFlower.classList.add("hidden");
      wishButton.hidden = true;
    }
  }

  function placeWish() {
    if (flowerFlying || wishesPlaced >= anchors.length) return;
    const anchor = anchors[wishesPlaced];
    flowerFlying = true;
    wishFlower.classList.add("hidden");
    if (reducedMotion) {
      finishWish(anchor);
      return;
    }

    const stageRect = wishStage.getBoundingClientRect();
    const flowerRect = wishFlower.getBoundingClientRect();
    const anchorRect = anchor.getBoundingClientRect();
    const start = {
      x: flowerRect.left + flowerRect.width / 2 - stageRect.left,
      y: flowerRect.top + flowerRect.height / 2 - stageRect.top
    };
    const end = {
      x: anchorRect.left + anchorRect.width / 2 - stageRect.left,
      y: anchorRect.top + anchorRect.height / 2 - stageRect.top
    };
    const control = { x: (start.x + end.x) / 2 - 35, y: Math.min(start.y, end.y) - 34 };
    const startedAt = performance.now();
    flyingFlower.style.display = "block";

    function animate(time) {
      const progress = clamp((time - startedAt) / 1200);
      const eased = progress < .5 ? 2 * progress ** 2 : 1 - (-2 * progress + 2) ** 2 / 2;
      const inverse = 1 - eased;
      const x = inverse ** 2 * start.x + 2 * inverse * eased * control.x + eased ** 2 * end.x;
      const y = inverse ** 2 * start.y + 2 * inverse * eased * control.y + eased ** 2 * end.y;
      flyingFlower.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${eased * 190}deg) scale(${1 - eased * .35})`;
      if (progress < 1) requestAnimationFrame(animate);
      else finishWish(anchor);
    }
    requestAnimationFrame(animate);
  }

  wishFlower.addEventListener("click", placeWish);
  wishButton.addEventListener("click", placeWish);

  // La música empieza al cargar la página, respetando las restricciones móviles de autoplay.
  const backgroundMusic = document.querySelector("#backgroundMusic");
  const musicButton = document.querySelector("#musicButton");
  const musicStatus = document.querySelector("#musicStatus");

  function tryStartMusic() {
    const playPromise = backgroundMusic.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        musicStatus.textContent = "Toca la página para escuchar la música.";
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", tryStartMusic, { once: true });
  } else {
    tryStartMusic();
  }

  document.addEventListener("click", tryStartMusic, { once: true });

  function startAmbient() {
    tryStartMusic();
  }

  backgroundMusic.addEventListener("play", () => {
    musicStatus.textContent = "";
    musicButton.classList.add("on");
    musicButton.setAttribute("aria-pressed", "true");
    musicButton.setAttribute("aria-label", "Pausar música");
  });
  backgroundMusic.addEventListener("pause", () => {
    musicButton.classList.remove("on");
    musicButton.setAttribute("aria-pressed", "false");
    musicButton.setAttribute("aria-label", "Activar música");
  });
  backgroundMusic.addEventListener("error", () => {
    musicStatus.textContent = "No se pudo cargar la música.";
  });

  musicButton.addEventListener("click", () => {
    if (!backgroundMusic.paused) backgroundMusic.pause();
    else startAmbient();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (!backgroundMusic.paused) backgroundMusic.pause();
    } else if (musicButton.getAttribute("aria-pressed") === "true") {
      tryStartMusic();
    }
  });

  // Destello de transición hacia el pergamino familiar.
  const gate = document.querySelector("#lightGate");
  const scrollFlash = document.querySelector("#scrollFlash");
  let transitionRaf = null;
  let transitionConsumed = false;

  nextSectionButton.addEventListener("click", () => {
    const nextSection = navigationSections[currentSectionIndex() + 1];
    if (!nextSection) return;
    let target = sectionTop(nextSection) + invitation.scrollTop;
    if (nextSection === family && !reducedMotion) {
      transitionConsumed = true;
      scrollFlash.style.display = "none";
      target += Math.max(0, family.offsetHeight - invitation.clientHeight) * .85;
    }
    nextSectionButton.disabled = true;
    invitation.scrollTo({ top: target, behavior: reducedMotion ? "auto" : "smooth" });
    setTimeout(() => { nextSectionButton.disabled = false; }, reducedMotion ? 0 : 900);
  });

  function gateProgress() {
    const rect = gate.getBoundingClientRect();
    return clamp((invitation.clientHeight - sectionTop(gate)) / (rect.height + invitation.clientHeight));
  }

  function drawTransition(progress) {
    scrollFlash.style.display = "block";
    const white = clamp((progress - .36) / .2);
    scrollFlash.style.opacity = white * white * (3 - 2 * white);
  }

  function updateTransition() {
    transitionRaf = null;
    if (reducedMotion || body.classList.contains("locked") || transitionConsumed) return;
    const progress = gateProgress();
    if (progress <= .002) {
      scrollFlash.style.display = "none";
      return;
    }
    drawTransition(progress);
    if (progress >= .57) {
      transitionConsumed = true;
      scrollFlash.style.opacity = "1";
      invitation.scrollTo({ top: sectionTop(family) + invitation.scrollTop, behavior: "instant" });
      setTimeout(() => { scrollFlash.style.opacity = "0"; }, 260);
      setTimeout(() => {
        scrollFlash.style.display = "none";
      }, 1900);
    }
  }

  function queueTransition() {
    if (!transitionRaf) transitionRaf = requestAnimationFrame(updateTransition);
  }

  invitation.addEventListener("scroll", () => {
    queueFamilyUpdate();
    queueTransition();
    updateNextSectionButton();
  }, { passive: true });
  window.addEventListener("resize", () => {
    queueFamilyUpdate();
    queueTransition();
    updateNextSectionButton();
  });

  createFireflies();
  observeReveals();
})();
