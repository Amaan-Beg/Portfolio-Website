(function () {
  "use strict";
 
  /* ============================================================
     THEME TOGGLE (day / night) — persists via localStorage,
     falls back to system preference on first visit.
     ============================================================ */
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const STORAGE_KEY = "portfolio-theme";
 
  function getPreferredTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "day" || saved === "night") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day";
  }
 
  function applyTheme(theme) {
    if (theme === "night") {
      root.setAttribute("data-theme", "night");
      themeToggle.setAttribute("aria-pressed", "true");
    } else {
      root.removeAttribute("data-theme");
      themeToggle.setAttribute("aria-pressed", "false");
    }
  }
 
  applyTheme(getPreferredTheme());
 
  themeToggle.addEventListener("click", function () {
    const isNight = root.getAttribute("data-theme") === "night";
    const next = isNight ? "day" : "night";
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  });
 
  /* ============================================================
     MOBILE NAV DRAWER
     ============================================================ */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
 
  function closeDrawer() {
    menuToggle.classList.remove("open");
    mobileDrawer.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }
 
  menuToggle.addEventListener("click", function () {
    const isOpen = mobileDrawer.classList.toggle("open");
    menuToggle.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });
 
  document.querySelectorAll(".mobile-link").forEach(function (link) {
    link.addEventListener("click", closeDrawer);
  });
 
  /* ============================================================
     LIVE CLOCK — title block "timestamp" detail
     ============================================================ */
  const clockEl = document.getElementById("live-clock");
  function tickClock() {
    if (!clockEl) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    clockEl.textContent = hh + ":" + mm + ":" + ss;
  }
  tickClock();
  setInterval(tickClock, 1000);
 
  /* ============================================================
     SCROLL REVEAL — fade/slide sections & cards into view
     ============================================================ */
  const revealTargets = document.querySelectorAll(
    ".section-eyebrow, .section-title, .about-text, .about-side, .skill-card, .project-card, .timeline-item, .contact-info, .contact-form"
  );
 
  revealTargets.forEach(function (el) {
    el.style.opacity = "0";
    el.style.transform = "translateY(18px)";
    el.style.transition = "opacity .6s ease, transform .6s ease";
  });
 
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }
 
  /* ============================================================
     BACK TO TOP
     ============================================================ */
  const backToTop = document.getElementById("back-to-top");
  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
 
  /* ============================================================
     FOOTER YEAR
     ============================================================ */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
 
  /* ============================================================
     CONTACT FORM — client-side validation + simulated send
     (No backend wired up: swap the submit handler for a real
     endpoint, e.g. fetch() to Formspree/EmailJS/your API.)
     ============================================================ */
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
 
  const validators = {
    name: function (v) {
      return v.trim().length >= 2 ? "" : "Please enter your name.";
    },
    email: function (v) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(v.trim()) ? "" : "Please enter a valid email address.";
    },
    subject: function (v) {
      return v.trim().length >= 3 ? "" : "Please add a short subject.";
    },
    message: function (v) {
      return v.trim().length >= 10 ? "" : "Message should be at least 10 characters.";
    }
  };
 
  function showFieldError(field, message) {
    const row = form.querySelector('[name="' + field + '"]').closest(".form-row");
    const errorEl = form.querySelector('.form-error[data-for="cf-' + field + '"]');
    if (message) {
      row.classList.add("invalid");
      if (errorEl) errorEl.textContent = message;
    } else {
      row.classList.remove("invalid");
      if (errorEl) errorEl.textContent = "";
    }
  }
 
  function validateField(field) {
    const input = form.querySelector('[name="' + field + '"]');
    const message = validators[field](input.value);
    showFieldError(field, message);
    return message === "";
  }
 
  ["name", "email", "subject", "message"].forEach(function (field) {
    const input = form.querySelector('[name="' + field + '"]');
    input.addEventListener("blur", function () {
      validateField(field);
    });
    input.addEventListener("input", function () {
      if (input.closest(".form-row").classList.contains("invalid")) {
        validateField(field);
      }
    });
  });
 
  form.addEventListener("submit", function (e) {
    e.preventDefault();
 
    const fields = ["name", "email", "subject", "message"];
    const allValid = fields.reduce(function (acc, field) {
      return validateField(field) && acc;
    }, true);
 
    if (!allValid) {
      statusEl.textContent = "Please fix the highlighted fields.";
      statusEl.className = "form-status error";
      return;
    }
 
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalLabel = submitBtn.querySelector(".btn-label").textContent;
    submitBtn.disabled = true;
    submitBtn.querySelector(".btn-label").textContent = "Sending...";
    statusEl.textContent = "";
    statusEl.className = "form-status";
 
    // Simulated send. Replace this block with a real request, e.g.:
    // fetch("https://your-endpoint", { method: "POST", body: new FormData(form) })
    fetch(form.action, {
    method: "POST",
    body: new FormData(form),
    headers: {
        "Accept": "application/json"
    }
})
.then(response => {
    if (response.ok) {

        submitBtn.disabled = false;
        submitBtn.querySelector(".btn-label").textContent = originalLabel;

        statusEl.textContent = "Message sent successfully!";
        statusEl.className = "form-status success";

        form.reset();

    } else {
        throw new Error();
    }
})
.catch(() => {

    submitBtn.disabled = false;
    submitBtn.querySelector(".btn-label").textContent = originalLabel;

    statusEl.textContent = "Failed to send message.";
    statusEl.className = "form-status error";

});
  });
})();