/* ==========================================================================
   Mark Chamberlain — Portfolio 27
   Interactive behaviors: category filter, write-up modal, image lightbox
   ========================================================================== */

(function () {
  "use strict";

  /* 1. Case Study Grid Filter (Home page) */
  const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
  const workGrid = document.querySelector(".work-grid");
  const workCards = document.querySelectorAll(".work-card[data-categories]");

  if (filterButtons.length && workGrid && workCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;

        filterButtons.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });

        workGrid.classList.toggle("is-filtered", filter !== "all");

        // Hide floating collage hand while filtered so it never overlaps empty space
        const floatingHand = document.querySelector(".collage-hand-support");
        if (floatingHand) {
          floatingHand.style.opacity = filter === "all" ? "1" : "0";
        }

        workCards.forEach((card) => {
          const cats = (card.dataset.categories || "").split(/\s+/);
          const match = filter === "all" || cats.includes(filter);
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  /* 2. Featured Write-Up Modal (Home page) */
  const writeupTriggers = document.querySelectorAll("[data-open-writeup]");
  const writeupModal = document.getElementById("writeupModal");

  if (writeupModal && writeupTriggers.length) {
    const closeBtn = writeupModal.querySelector("[data-close-modal]");

    const openWriteup = () => {
      writeupModal.classList.add("is-open");
      writeupModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    const closeWriteup = () => {
      writeupModal.classList.remove("is-open");
      writeupModal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    writeupTriggers.forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        e.preventDefault();
        openWriteup();
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeWriteup);
    writeupModal.addEventListener("click", (e) => {
      if (e.target === writeupModal) closeWriteup();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && writeupModal.classList.contains("is-open")) {
        closeWriteup();
      }
    });
  }

  /* 3. Image Lightbox (Project pages + archive preview tiles) */
  const lightboxItems = Array.from(document.querySelectorAll("[data-lightbox-src]"));

  if (lightboxItems.length) {
    let currentIndex = 0;

    const modal = document.createElement("div");
    modal.className = "modal-backdrop-custom";
    modal.id = "imageLightbox";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
      <div class="lightbox-content">
        <img src="" alt="" id="lightboxImg">
        <div class="lightbox-bar">
          <span id="lightboxCaption"></span>
          <div class="lightbox-controls">
            <button type="button" class="modal-btn" id="lightboxPrev" aria-label="Previous image">← Prev</button>
            <button type="button" class="modal-btn" id="lightboxNext" aria-label="Next image">Next →</button>
            <button type="button" class="modal-btn" id="lightboxClose" aria-label="Close lightbox">Close ✕</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const lbImg = modal.querySelector("#lightboxImg");
    const lbCaption = modal.querySelector("#lightboxCaption");
    const lbPrev = modal.querySelector("#lightboxPrev");
    const lbNext = modal.querySelector("#lightboxNext");
    const lbClose = modal.querySelector("#lightboxClose");

    const showItem = (index) => {
      currentIndex = (index + lightboxItems.length) % lightboxItems.length;
      const el = lightboxItems[currentIndex];
      lbImg.src = el.dataset.lightboxSrc;
      lbImg.alt = el.dataset.lightboxCaption || "";
      lbCaption.textContent = el.dataset.lightboxCaption || "";
      const multi = lightboxItems.length > 1;
      lbPrev.style.display = multi ? "" : "none";
      lbNext.style.display = multi ? "" : "none";
    };

    const openLightbox = (index) => {
      showItem(index);
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    const closeLightbox = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    lightboxItems.forEach((el, idx) => {
      el.addEventListener("click", (e) => {
        if (el.tagName === "A") e.preventDefault();
        openLightbox(idx);
      });
    });

    lbPrev.addEventListener("click", () => showItem(currentIndex - 1));
    lbNext.addEventListener("click", () => showItem(currentIndex + 1));
    lbClose.addEventListener("click", closeLightbox);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showItem(currentIndex - 1);
      if (e.key === "ArrowRight") showItem(currentIndex + 1);
    });
  }

  /* 4. Soft bottom-up reveal for page images & gallery cards */
  const revealTargets = Array.from(
    document.querySelectorAll(".work-card, .gallery-figure")
  );
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (revealTargets.length && !prefersReducedMotion && "IntersectionObserver" in window) {
    revealTargets.forEach((el) => el.classList.add("reveal-item"));

    const revealElement = (el, delayMs) => {
      if (el.classList.contains("is-revealed")) return;
      el.style.setProperty("--reveal-delay", `${delayMs}ms`);
      // Double rAF guarantees the browser paints the initial offset state first
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.classList.add("is-revealed");
        });
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIndex = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Math.min(batchIndex * 90, 360);
            batchIndex += 1;
            revealElement(entry.target, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.04,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    revealTargets.forEach((el) => observer.observe(el));

    // Also re-reveal cards if user switches category filters on Home page
    if (filterButtons.length) {
      filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          let visibleIdx = 0;
          workCards.forEach((card) => {
            if (!card.classList.contains("is-hidden")) {
              card.classList.remove("is-revealed");
              const delay = Math.min(visibleIdx * 70, 280);
              visibleIdx += 1;
              revealElement(card, delay);
            }
          });
        });
      });
    }
  }

  /* 5. Scroll-linked parallax for collage cutouts */
  const parallaxItems = Array.from(
    document.querySelectorAll(".collage-item, .about-mouth-wrap")
  );

  if (parallaxItems.length && !prefersReducedMotion) {
    let ticking = false;

    const configs = parallaxItems.map((el) => {
      const styles = getComputedStyle(el);
      return {
        el,
        speed: parseFloat(styles.getPropertyValue("--parallax-speed")) || -0.1,
        tilt: parseFloat(styles.getPropertyValue("--parallax-tilt")) || 0,
        lastShiftY: 0,
      };
    });

    const updateParallax = () => {
      const vh = window.innerHeight;
      configs.forEach((item) => {
        const rect = item.el.getBoundingClientRect();
        // Remove previous transform offset so parallax never compounds across frames
        const naturalTop = rect.top - item.lastShiftY;
        const centerOffset = naturalTop + rect.height / 2 - vh / 2;
        const clamped = Math.max(-vh, Math.min(vh, centerOffset));
        const shiftY = clamped * item.speed;
        const shiftRot = clamped * item.tilt;
        item.lastShiftY = shiftY;
        item.el.style.setProperty("--parallax-y", `${shiftY.toFixed(2)}px`);
        item.el.style.setProperty("--parallax-rot", `${shiftRot.toFixed(2)}deg`);
      });
      ticking = false;
    };

    const requestTick = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateParallax);
      }
    };

    // Initial position + smooth scroll & resize updates
    updateParallax();
    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick, { passive: true });
  }
})();
