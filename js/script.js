(() => {
  const root = document.documentElement;
  const themeButtons = Array.from(document.querySelectorAll("[data-set-theme]"));
  const allowedThemes = new Set(["white", "black", "blue", "green", "cyan"]);
  const savedTheme = localStorage.getItem("fayrain-theme");

  function setTheme(theme) {
    if (!allowedThemes.has(theme)) return;
    root.dataset.theme = theme;
    themeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.setTheme === theme));
    });
    const themeColor = getComputedStyle(root).getPropertyValue("--bg-color").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
    localStorage.setItem("fayrain-theme", theme);
  }

  setTheme(allowedThemes.has(savedTheme) ? savedTheme : "white");
  themeButtons.forEach((button, index) => {
    button.addEventListener("click", () => setTheme(button.dataset.setTheme));
    button.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const nextIndex = (index + (event.key === "ArrowRight" ? 1 : themeButtons.length - 1)) % themeButtons.length;
      themeButtons[nextIndex].focus();
      themeButtons[nextIndex].click();
    });
  });

  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const dots = Array.from(document.querySelectorAll(".slider-dots button"));
  const progress = document.querySelector(".hero-progress");
  const currentSlideLabel = document.querySelector("#slide-current");
  const hero = document.querySelector(".hero");
  let activeSlide = 0;
  let autoplayTimer;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeSlide;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, dotIndex) => dot.setAttribute("aria-pressed", String(dotIndex === activeSlide)));
    currentSlideLabel.textContent = String(activeSlide + 1).padStart(2, "0");
    progress.classList.remove("is-running");
    void progress.offsetWidth;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) progress.classList.add("is-running");
  }

  function startAutoplay() {
    window.clearInterval(autoplayTimer);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    autoplayTimer = window.setInterval(() => showSlide(activeSlide + 1), 6000);
  }

  dots.forEach((dot, index) => dot.addEventListener("click", () => {
    showSlide(index);
    startAutoplay();
  }));
  document.querySelectorAll(".slider-arrow").forEach((button) => button.addEventListener("click", () => {
    showSlide(activeSlide + Number(button.dataset.direction));
    startAutoplay();
  }));
  hero.addEventListener("mouseenter", () => window.clearInterval(autoplayTimer));
  hero.addEventListener("mouseleave", startAutoplay);
  hero.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showSlide(activeSlide - 1);
    if (event.key === "ArrowRight") showSlide(activeSlide + 1);
  });
  let touchStartX = 0;
  hero.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", (event) => {
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 50) {
      showSlide(activeSlide + (delta < 0 ? 1 : -1));
      startAutoplay();
    }
  }, { passive: true });
  startAutoplay();

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  function selectTab(index, moveFocus) {
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.querySelector(`#panel-${tabIndex}`).hidden = !selected;
    });
    if (moveFocus) tabs[index].focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(index, false));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
      selectTab(next, true);
    });
  });

  const serviceOptions = ["Moniepoint BRM / POS", "Bill Payments", "Training & Consultancy", "Corporate Payroll", "Starlink / Wi-Fi / SIM"];
  document.querySelectorAll("[data-service-link]").forEach((link) => link.addEventListener("click", () => {
    const serviceIndex = Number(link.dataset.serviceLink);
    if (!Number.isInteger(serviceIndex) || serviceIndex < 0 || serviceIndex >= serviceOptions.length) return;
    selectTab(serviceIndex, false);
    document.querySelector("#service").value = serviceOptions[serviceIndex];
    closeMenu();
  }));

  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector("#nav-menu");
  function closeMenu() {
    navMenu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    menuToggle.innerHTML = `<i class="fa-solid fa-${open ? "xmark" : "bars"}"></i>`;
    navMenu.classList.toggle("is-open", open);
  });
  navMenu.querySelectorAll("a:not([data-service-link])").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  const form = document.querySelector("#contact-form");
  const formError = document.querySelector("#form-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formError.hidden = true;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const phone = String(data.get("phone")).trim();
    const email = String(data.get("email")).trim();
    const service = String(data.get("service"));
    const message = String(data.get("message")).trim();
    if (!name || !phone || !service || !message) {
      formError.textContent = "Please complete all required fields before sending.";
      formError.hidden = false;
      return;
    }
    const subject = `Fayrain enquiry: ${service}`;
    const body = `Name: ${name}\nPhone: ${phone}\nEmail: ${email || "Not provided"}\nService: ${service}\n\nMessage:\n${message}`;
    const action = event.submitter?.dataset.submit;
    if (action === "whatsapp") {
      window.open(`https://wa.me/2348064641295?text=${encodeURIComponent(`${subject}\n\n${body}`)}`, "_blank", "noopener,noreferrer");
      return;
    }
    window.location.href = `mailto:fayrainnigerialimited@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const counterObserver = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        const target = Number(element.dataset.count);
        const duration = 900;
        const start = performance.now();
        function update(now) {
          const progressValue = Math.min((now - start) / duration, 1);
          element.textContent = String(Math.round(target * progressValue));
          if (progressValue < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
        currentObserver.unobserve(element);
      });
    }, { threshold: 0.6 });
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach((counter) => { counter.textContent = counter.dataset.count; });
  }
})();
