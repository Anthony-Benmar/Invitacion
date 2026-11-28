// Inicialización principal de la invitación. Todas las animaciones son nativas:
// IntersectionObserver, requestAnimationFrame, Canvas 2D y CSS transitions.
(() => {
  "use strict";

  const html = document.documentElement;
  const body = document.body;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const cover = document.querySelector("#cover");
  const wash = document.querySelector(".white-wash");
  let opened = false;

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

  // La carta se abre y deja salir la hoja antes del fundido hacia la invitación.
  function finishOpening() {
    body.classList.remove("locked");
    html.classList.remove("locked");
    wash.classList.remove("active");
    cover.classList.add("is-hidden");
    window.scrollTo(0, 0);
    revealVisible();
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
  }, { threshold: .12, rootMargin: "0px 0px -5% 0px" });

  function observeReveals() {
    revealElements.forEach((element) => revealObserver.observe(element));
  }

  function revealVisible() {
    revealElements.forEach((element) => {
      if (element.getBoundingClientRect().top < innerHeight * .94) element.classList.add("in");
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
    const rect = family.getBoundingClientRect();
    const travel = rect.height - innerHeight;
    const target = clamp(travel ? -rect.top / travel : 1);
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

  // Contador real hasta el evento, expresado en hora de Colombia.
  const eventDate = new Date("2027-03-27T19:00:00-05:00").getTime();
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

  // Los capullos de la línea de tiempo florecen al cruzar el centro.
  const timelineItems = [...document.querySelectorAll(".timeline-item")];
  const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("lit");
      timelineObserver.unobserve(entry.target);
    });
  }, { rootMargin: "-38% 0px -38% 0px" });
  timelineItems.forEach((item) => timelineObserver.observe(item));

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

  // Música ambiental sintetizada localmente. No requiere un archivo de audio.
  const musicButton = document.querySelector("#musicButton");
  let audioContext = null;
  let musicTimer = null;
  let musicOn = false;

  function playChime() {
    if (!audioContext || !musicOn) return;
    const notes = [261.63, 329.63, 392, 523.25];
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      const start = audioContext.currentTime + index * .15;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(.025, start + .08);
      gain.gain.exponentialRampToValueAtTime(.0001, start + 2.2);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + 2.3);
    });
  }

  function startAmbient() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      musicButton.hidden = true;
      return;
    }
    if (!audioContext) audioContext = new AudioContextClass();
    audioContext.resume();
    musicOn = true;
    musicButton.classList.add("on");
    musicButton.setAttribute("aria-pressed", "true");
    playChime();
    clearInterval(musicTimer);
    musicTimer = setInterval(playChime, 6500);
  }

  function stopAmbient() {
    musicOn = false;
    clearInterval(musicTimer);
    musicButton.classList.remove("on");
    musicButton.setAttribute("aria-pressed", "false");
  }

  musicButton.addEventListener("click", () => {
    if (musicOn) stopAmbient();
    else startAmbient();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && musicOn) stopAmbient();
  });

  // Canvas de transición: flores y luciérnagas avanzan con el progreso del gate.
  const gate = document.querySelector("#lightGate");
  const canvas = document.querySelector("#particleCanvas");
  const canvasContext = canvas.getContext("2d");
  const scrollFlash = document.querySelector("#scrollFlash");
  const transitionFlowers = [];
  const flowerCanvas = document.createElement("canvas");
  flowerCanvas.width = flowerCanvas.height = 100;
  const flowerContext = flowerCanvas.getContext("2d");
  flowerContext.translate(50, 50);
  for (let petal = 0; petal < 5; petal += 1) {
    flowerContext.save();
    flowerContext.rotate(petal * Math.PI * 2 / 5);
    flowerContext.fillStyle = petal % 2 ? "#de83d0" : "#bd55ad";
    flowerContext.beginPath();
    flowerContext.ellipse(0, -23, 14, 25, 0, 0, Math.PI * 2);
    flowerContext.fill();
    flowerContext.restore();
  }
  flowerContext.fillStyle = "#f2c75d";
  flowerContext.beginPath();
  flowerContext.arc(0, 0, 9, 0, Math.PI * 2);
  flowerContext.fill();
  for (let index = 0; index < 26; index += 1) {
    transitionFlowers.push({
      x: .08 + Math.random() * .84,
      start: Math.random() * .45,
      span: .3 + Math.random() * .3,
      size: .08 + Math.random() * .1,
      rotation: Math.random() * Math.PI * 2,
      drift: -35 + Math.random() * 70
    });
  }
  let transitionRaf = null;
  let transitionConsumed = false;

  function resizeCanvas() {
    const ratio = Math.min(devicePixelRatio || 1, 1.25);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    canvasContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function gateProgress() {
    const rect = gate.getBoundingClientRect();
    return clamp((innerHeight - rect.top) / (rect.height + innerHeight));
  }

  function drawTransition(progress) {
    resizeCanvas();
    canvas.style.display = "block";
    scrollFlash.style.display = "block";
    canvasContext.clearRect(0, 0, innerWidth, innerHeight);
    const minimum = Math.min(innerWidth, innerHeight);
    transitionFlowers.forEach((flower, index) => {
      const local = clamp((progress - flower.start) / flower.span);
      if (!local) return;
      const width = minimum * flower.size * (1 + local ** 2 * 3.3);
      const x = flower.x * innerWidth + Math.sin(local * 4 + index) * flower.drift * (1 - local / 2);
      const y = innerHeight + width - (innerHeight * 1.3 + width) * local ** .85;
      canvasContext.save();
      canvasContext.translate(x, y);
      canvasContext.rotate(flower.rotation + local * (index % 2 ? 2 : -2));
      canvasContext.globalAlpha = clamp(local / .12, 0, .9);
      canvasContext.drawImage(flowerCanvas, -width / 2, -width / 2, width, width);
      canvasContext.restore();
    });
    const white = clamp((progress - .36) / .2);
    scrollFlash.style.opacity = white * white * (3 - 2 * white);
  }

  function updateTransition() {
    transitionRaf = null;
    if (reducedMotion || body.classList.contains("locked") || transitionConsumed) return;
    const progress = gateProgress();
    if (progress <= .002) {
      canvas.style.display = "none";
      scrollFlash.style.display = "none";
      return;
    }
    drawTransition(progress);
    if (progress >= .57) {
      transitionConsumed = true;
      scrollFlash.style.opacity = "1";
      family.scrollIntoView({ behavior: "instant", block: "start" });
      setTimeout(() => { scrollFlash.style.opacity = "0"; }, 260);
      setTimeout(() => {
        canvas.style.display = "none";
        scrollFlash.style.display = "none";
      }, 1900);
    }
  }

  function queueTransition() {
    if (!transitionRaf) transitionRaf = requestAnimationFrame(updateTransition);
  }

  window.addEventListener("scroll", () => {
    queueFamilyUpdate();
    queueTransition();
  }, { passive: true });
  window.addEventListener("resize", () => {
    queueFamilyUpdate();
    queueTransition();
  });

  createFireflies();
  observeReveals();
})();
