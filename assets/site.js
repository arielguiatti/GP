"use strict";

document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const track = carousel.querySelector("[data-carousel-track]");
  const slides = Array.from(carousel.querySelectorAll("[data-carousel-slide]"));
  const backdrop = carousel.querySelector("[data-carousel-backdrop]");
  const backdropImages = backdrop
    ? Array.from(backdrop.querySelectorAll("img"))
    : [];
  const previous = carousel.querySelector("[data-carousel-previous]");
  const next = carousel.querySelector("[data-carousel-next]");
  const toggle = carousel.querySelector("[data-carousel-toggle]");
  const counter = carousel.querySelector("[data-carousel-count]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!track || !slides.length || !previous || !next || !toggle || !counter) {
    return;
  }

  let activeIndex = 0;
  let timer = null;
  let userPaused = reducedMotion.matches;
  let temporarilyPaused = false;

  const update = () => {
    track.style.transform = `translateX(-${activeIndex * 100}%)`;
    slides.forEach((slide, index) => {
      slide.setAttribute("aria-hidden", String(index !== activeIndex));
    });
    backdropImages.forEach((image, index) => {
      image.classList.toggle("is-active", index === activeIndex);
    });
    counter.textContent = `${activeIndex + 1} / ${slides.length}`;
  };

  const updateToggle = () => {
    toggle.setAttribute("aria-pressed", String(userPaused));
    toggle.setAttribute(
      "aria-label",
      userPaused ? "Avvia lo scorrimento automatico" : "Metti in pausa lo scorrimento automatico",
    );
  };

  const stop = () => {
    window.clearInterval(timer);
    timer = null;
  };

  const start = () => {
    stop();
    if (!userPaused && !temporarilyPaused && !document.hidden) {
      timer = window.setInterval(() => {
        activeIndex = (activeIndex + 1) % slides.length;
        update();
      }, 6500);
    }
  };

  const move = (offset) => {
    activeIndex = (activeIndex + offset + slides.length) % slides.length;
    update();
    start();
  };

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  toggle.addEventListener("click", () => {
    userPaused = !userPaused;
    updateToggle();
    start();
  });

  carousel.addEventListener("mouseenter", () => {
    temporarilyPaused = true;
    stop();
  });
  carousel.addEventListener("mouseleave", () => {
    temporarilyPaused = false;
    start();
  });
  carousel.addEventListener("focusin", () => {
    temporarilyPaused = true;
    stop();
  });
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      temporarilyPaused = false;
      start();
    }
  });
  document.addEventListener("visibilitychange", start);
  reducedMotion.addEventListener("change", (event) => {
    userPaused = event.matches;
    updateToggle();
    start();
  });

  updateToggle();
  update();
  start();
});

const galleryViewer = document.querySelector("[data-gallery-viewer]");

if (galleryViewer) {
  const viewerImage = galleryViewer.querySelector("[data-gallery-viewer-image]");
  const closeButton = galleryViewer.querySelector("[data-gallery-close]");

  if (!viewerImage || !closeButton) {
    throw new Error("The gallery image viewer is missing required elements.");
  }

  document.querySelectorAll("[data-gallery-image]").forEach((trigger) => {
    const image = trigger.querySelector("img");

    if (!image) {
      throw new Error("A gallery image button is missing its image.");
    }

    trigger.addEventListener("click", () => {
      viewerImage.src = image.currentSrc || image.src;
      viewerImage.alt = image.alt;
      galleryViewer.showModal();
    });
  });

  closeButton.addEventListener("click", () => galleryViewer.close());
  galleryViewer.addEventListener("click", (event) => {
    if (event.target === galleryViewer) {
      galleryViewer.close();
    }
  });
  galleryViewer.addEventListener("close", () => {
    viewerImage.removeAttribute("src");
    viewerImage.alt = "";
  });
}

document.querySelectorAll("[data-calendar]").forEach((calendar) => {
  const monthLabel = calendar.querySelector("[data-calendar-month]");
  const daysContainer = calendar.querySelector("[data-calendar-days]");
  const previous = calendar.querySelector("[data-calendar-previous]");
  const next = calendar.querySelector("[data-calendar-next]");
  const status = calendar.querySelector("[data-calendar-status]");
  const eventCards = Array.from(document.querySelectorAll("[data-event-date]"));

  if (!monthLabel || !daysContainer || !previous || !next || !status) {
    return;
  }

  const events = new Map(eventCards.map((card) => [card.dataset.eventDate, card]));
  const selectedMonth = new Date();
  selectedMonth.setDate(1);

  const render = () => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();
    const monthName = new Intl.DateTimeFormat("it-IT", {
      month: "long",
      year: "numeric",
    }).format(selectedMonth);
    monthLabel.textContent = monthName;
    daysContainer.replaceChildren();

    const mondayFirstOffset = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthEvents = [];

    for (let index = 0; index < mondayFirstOffset; index += 1) {
      const empty = document.createElement("span");
      empty.className = "calendar-day calendar-day--empty";
      empty.setAttribute("aria-hidden", "true");
      daysContainer.append(empty);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const eventCard = events.get(date);
      const cell = eventCard ? document.createElement("a") : document.createElement("span");
      cell.className = "calendar-day";
      cell.textContent = String(day);
      if (eventCard) {
        cell.href = `#${eventCard.id}`;
        cell.setAttribute("aria-label", `${day} ${monthName}, evento in archivio: ${eventCard.querySelector("h3").textContent}`);
        monthEvents.push(eventCard);
      } else {
        cell.setAttribute("aria-label", `${day} ${monthName}`);
      }
      daysContainer.append(cell);
    }

    status.textContent = monthEvents.length
      ? `${monthEvents.length} ${monthEvents.length === 1 ? "data in archivio" : "date in archivio"} per ${monthName}.`
      : `Nessun concerto pubblicato per ${monthName}.`;
  };

  previous.addEventListener("click", () => {
    selectedMonth.setMonth(selectedMonth.getMonth() - 1);
    render();
  });
  next.addEventListener("click", () => {
    selectedMonth.setMonth(selectedMonth.getMonth() + 1);
    render();
  });
  render();
});
