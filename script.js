document.addEventListener("DOMContentLoaded", () => {
  initLightbox();
  initSmoothScroll();
  initCopyEmail();
  initThemeToggle();
});

/**
 * Accessible Lightbox for inspecting case study screenshots & wireframes
 */
function initLightbox() {
  const figures = document.querySelectorAll(".figure-card img");
  if (!figures.length) return;

  // Build lightbox overlay once
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Expanded image preview");

  lightbox.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Close image preview">Close (Esc)</button>
    <div class="lightbox-inner">
      <img src="" alt="">
      <p class="lightbox-caption"></p>
    </div>
  `;

  document.body.appendChild(lightbox);

  const lightboxImg = lightbox.querySelector("img");
  const lightboxCaption = lightbox.querySelector(".lightbox-caption");
  const closeBtn = lightbox.querySelector(".lightbox-close");
  let lastFocusedElement = null;

  function openLightbox(img) {
    lastFocusedElement = document.activeElement;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;

    const figcaption = img.closest("figure")?.querySelector("figcaption");
    lightboxCaption.textContent = figcaption ? figcaption.textContent : img.alt;

    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  figures.forEach((img) => {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", `Expand image: ${img.alt || "Screenshot"}`);

    img.addEventListener("click", () => openLightbox(img));
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(img);
      }
    });
  });

  closeBtn.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("open")) {
      closeLightbox();
    }
  });
}

/**
 * Smooth-scroll adjustment for sticky header offset
 */
function initSmoothScroll() {
  const header = document.querySelector(".site-header");
  const headerHeight = header ? header.offsetHeight : 0;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (targetId.length <= 1) return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });
}

/**
 * Copies email address to clipboard with clear visual feedback
 */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  if (!copyBtn) return;

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.getAttribute("data-email");
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      const originalText = copyBtn.textContent;
      copyBtn.textContent = "Email Copied!";
      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 2200);
    } catch {
      // Fallback if clipboard API is blocked on local file:// origins
      window.prompt("Copy email address:", email);
    }
  });
}

/**
 * Accessible dark mode toggle honoring OS preference & localStorage
 */
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  const initialTheme = savedTheme || (prefersDark ? "dark" : "light");
  applyTheme(initialTheme);

  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
  });

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-pressed", "true");
        toggleBtn.textContent = "Light Mode";
      }
    } else {
      root.removeAttribute("data-theme");
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-pressed", "false");
        toggleBtn.textContent = "Dark Mode";
      }
    }
  }
}