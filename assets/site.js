(() => {
  const header = document.querySelector(".site-header");
  const menu = document.querySelector(".menu");
  const links = document.querySelector(".navlinks");

  // Top scroll progress bar
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  document.body.prepend(progress);

  // Sticky header scroll state + back-to-top button + progress bar
  const fabTop = document.querySelector(".fab-top");
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(y / max, 1) : 0;
    progress.style.transform = `scaleX(${ratio})`;
    if (header) header.classList.toggle("scrolled", y > 24);
    if (fabTop) fabTop.classList.toggle("show", y > 420);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Cursor-tracking spotlight glow on modern glass cards
  document
    .querySelectorAll(".tile, .step, .partner-card, .cta-card")
    .forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });

  if (fabTop) {
    fabTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Mobile navigation toggle
  const setMenuOpen = (open) => {
    if (!menu || !links) return;
    links.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "×" : "☰";
  };

  if (menu && links) {
    menu.addEventListener("click", () => {
      setMenuOpen(!links.classList.contains("open"));
    });

    links.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (
        links.classList.contains("open") &&
        !links.contains(e.target) &&
        !menu.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && links.classList.contains("open")) {
        setMenuOpen(false);
      }
    });
  }

  // Scroll reveal animations
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" },
    );
    revealItems.forEach((el) => obs.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("visible"));
  }

  // Dynamic copyright year
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // Project gallery filters
  const filterBtns = [...document.querySelectorAll(".filter-btn")];
  const filterSections = [...document.querySelectorAll(".project-section")];
  if (filterBtns.length && filterSections.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.filter;
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        filterSections.forEach((sec) => {
          const show = target === "all" || sec.dataset.category === target;
          sec.hidden = !show;
        });
      });
    });
  }

  // Contact form -> WhatsApp handoff with recipient selector & status feedback
  const form = document.querySelector("#contactForm");
  if (form) {
    const status = form.querySelector(".form-status");
    const photoInput = form.querySelector('input[type="file"]');

    if (photoInput && status) {
      photoInput.addEventListener("change", () => {
        const count = photoInput.files?.length || 0;
        status.textContent = count
          ? `${count} fotoğraf seçildi. WhatsApp açıldıktan sonra bu fotoğrafları sohbete ekleyebilirsiniz.`
          : "";
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const targetPhone = d.get("recipient") || "905325766466";
      const files = [...(d.getAll("photos") || [])]
        .filter((f) => f && f.name)
        .map((f) => f.name)
        .join(", ");

      const body = [
        "Proje başvurusu",
        `Ad Soyad: ${d.get("name")}`,
        `Telefon: ${d.get("phone")}`,
        `İl / ilçe: ${d.get("city")}`,
        `Yapı türü: ${d.get("project")}`,
        `Yaklaşık cephe alanı: ${d.get("area") || "Belirtilmedi"} m²`,
        `Proje detayları: ${d.get("details")}`,
        `Seçilen fotoğraflar: ${files || "Yok"}`,
      ].join("\n");

      const waUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(body)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");

      if (status) {
        status.textContent =
          "WhatsApp mesaj taslağınız yeni sekmede hazırlandı. Göndermeyi onaylayabilirsiniz.";
      }
    });
  }

  // Application stage modal with image preview & prev/next navigation
  const stages = [...document.querySelectorAll(".step")];
  if (stages.length) {
    const stagePhotos = [...document.querySelectorAll(".stage-photo img")];
    const modal = document.createElement("div");
    modal.className = "step-modal";
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
      <section class="step-modal-card" role="dialog" aria-modal="true" aria-labelledby="stepModalTitle" tabindex="-1">
        <button class="step-modal-close" type="button" aria-label="Kapat">×</button>
        <img class="step-modal-image" alt="">
        <div class="step-modal-meta">
          <div class="step-modal-number"></div>
          <div class="step-modal-kicker"></div>
        </div>
        <h2 id="stepModalTitle"></h2>
        <p></p>
        <div class="step-modal-nav">
          <button type="button" class="modal-nav-btn" data-dir="prev">← Önceki aşama</button>
          <button type="button" class="modal-nav-btn" data-dir="next">Sonraki aşama →</button>
        </div>
      </section>
    `;
    document.body.append(modal);

    const card = modal.querySelector(".step-modal-card");
    const modalImg = modal.querySelector(".step-modal-image");
    const modalNum = modal.querySelector(".step-modal-number");
    const modalKicker = modal.querySelector(".step-modal-kicker");
    const modalTitle = modal.querySelector("h2");
    const modalText = modal.querySelector("p");
    let currentIndex = 0;

    const renderStage = (idx) => {
      currentIndex = (idx + stages.length) % stages.length;
      const stage = stages[currentIndex];
      const kicker = stage.querySelector(".step-label span")?.textContent || "";
      const num = stage.querySelector(".step-label b")?.textContent || "";
      const title = stage.querySelector("h3")?.textContent || "";
      const listEl = stage.querySelector(".step-list");
      const text = stage.querySelector("p")?.textContent || "";
      const imgEl = stage.dataset.image
        ? { src: stage.dataset.image, alt: title }
        : stagePhotos[currentIndex];

      modalNum.textContent = num;
      modalKicker.textContent = kicker;
      modalTitle.textContent = title;

      const oldList = modal.querySelector(".step-modal-list");
      if (oldList) oldList.remove();

      if (listEl) {
        modalText.style.display = "none";
        const ul = document.createElement("ul");
        ul.className = "step-modal-list";
        ul.innerHTML = listEl.innerHTML;
        modalText.insertAdjacentElement("afterend", ul);
      } else {
        modalText.style.display = "";
        modalText.textContent = text;
      }

      if (imgEl && imgEl.src) {
        const src =
          typeof imgEl.getAttribute === "function"
            ? imgEl.getAttribute("src") || imgEl.src
            : imgEl.src;
        modalImg.setAttribute("src", src);
        modalImg.alt = imgEl.alt || title;
      } else {
        modalImg.removeAttribute("src");
        modalImg.alt = "";
      }
    };

    const closeModal = () => {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    const openModal = (idx) => {
      renderStage(idx);
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => modal.classList.add("open"));
      setTimeout(() => card.focus(), 60);
    };

    stages.forEach((stage, idx) => {
      stage.addEventListener("click", () => openModal(idx));
      stage.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(idx);
        }
      });
    });

    modal
      .querySelector(".step-modal-close")
      .addEventListener("click", closeModal);
    modal
      .querySelector('[data-dir="prev"]')
      .addEventListener("click", () => renderStage(currentIndex - 1));
    modal
      .querySelector('[data-dir="next"]')
      .addEventListener("click", () => renderStage(currentIndex + 1));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") renderStage(currentIndex - 1);
      if (e.key === "ArrowRight") renderStage(currentIndex + 1);
    });
  }

  // Image lightbox for project & detail galleries
  const zoomableCards = [
    ...document.querySelectorAll(".detail-card, .stage-photo"),
  ];
  if (zoomableCards.length) {
    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("aria-hidden", "true");
    lightbox.innerHTML = `
      <button class="lightbox-close" type="button" aria-label="Görseli kapat">×</button>
      <div class="lightbox-inner">
        <img class="lightbox-img" alt="">
        <div class="lightbox-caption"></div>
      </div>
    `;
    document.body.append(lightbox);

    const lbImg = lightbox.querySelector(".lightbox-img");
    const lbCaption = lightbox.querySelector(".lightbox-caption");

    const closeLb = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    const openLb = (cardEl) => {
      const img = cardEl.querySelector("img");
      if (!img) return;
      const cap =
        cardEl.querySelector("figcaption")?.textContent ||
        cardEl.querySelector(".stage-caption h3")?.textContent ||
        img.alt ||
        "";
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || cap;
      lbCaption.textContent = cap;
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => lightbox.classList.add("open"));
    };

    zoomableCards.forEach((cardEl) => {
      cardEl.setAttribute("tabindex", "0");
      cardEl.addEventListener("click", () => openLb(cardEl));
      cardEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLb(cardEl);
        }
      });
    });

    lightbox
      .querySelector(".lightbox-close")
      .addEventListener("click", closeLb);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("open")) closeLb();
    });
  }
})();
