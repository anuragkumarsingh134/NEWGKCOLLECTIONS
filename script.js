(() => {
  "use strict";

  const WHATSAPP_NUMBER = "918919007019";

  // 1. Mobile Navigation Drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileDrawer.hidden = true;
    };

    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileDrawer.hidden = isExpanded;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileDrawer.hidden) {
        closeDrawer();
        menuToggle.focus();
      }
    });
  }

  // 2. Wholesale Catalogue Filtering & Search
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const searchInput = document.getElementById("catalogueSearch");
  const productCards = Array.from(document.querySelectorAll("#catalogueGrid .product-card"));
  const countEl = document.getElementById("catalogueCount");
  const emptyEl = document.getElementById("catalogueEmpty");
  const resetBtn = document.getElementById("resetCatalogueBtn");

  let activeCategory = "all";

  const filterCatalogue = () => {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    productCards.forEach((card) => {
      const categories = (card.dataset.categories || "").split(/\s+/);
      const name = (card.dataset.name || "").toLowerCase();
      const textContent = card.textContent.toLowerCase();

      const matchesCategory = activeCategory === "all" || categories.includes(activeCategory);
      const matchesQuery = !query || name.includes(query) || textContent.includes(query);

      const isVisible = matchesCategory && matchesQuery;
      card.hidden = !isVisible;

      if (isVisible) {
        visibleCount += 1;
      }
    });

    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${productCards.length} wholesale items`;
    }

    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
    }
  };

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.category || "all";

      filterTabs.forEach((btn) => {
        const isCurrent = btn === tab;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });

      filterCatalogue();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", filterCatalogue);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      activeCategory = "all";
      if (searchInput) {
        searchInput.value = "";
      }
      filterTabs.forEach((btn) => {
        const isAll = btn.dataset.category === "all";
        btn.classList.toggle("is-active", isAll);
        btn.setAttribute("aria-selected", String(isAll));
      });
      filterCatalogue();
    });
  }

  // 3. Interactive Wholesale Inquiry Builder (WhatsApp)
  const inquiryForm = document.getElementById("whatsappInquiryForm");
  const selectAllBtn = document.getElementById("selectAllItems");
  const clearAllBtn = document.getElementById("clearAllItems");
  const feedbackEl = document.getElementById("formFeedback");

  const getItemCheckboxes = () =>
    Array.from(document.querySelectorAll('#builderItemChips input[type="checkbox"]'));

  if (selectAllBtn) {
    selectAllBtn.addEventListener("click", () => {
      getItemCheckboxes().forEach((cb) => {
        cb.checked = true;
      });
    });
  }

  if (clearAllBtn) {
    clearAllBtn.addEventListener("click", () => {
      getItemCheckboxes().forEach((cb) => {
        cb.checked = false;
      });
    });
  }

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const buyerName = document.getElementById("buyerName").value.trim();
      const businessType = document.getElementById("businessType").value;
      const buyerCity = document.getElementById("buyerCity").value.trim();
      const inquiryType = document.getElementById("inquiryType").value;
      const buyerNotes = document.getElementById("buyerNotes").value.trim();

      const selectedItems = getItemCheckboxes()
        .filter((cb) => cb.checked)
        .map((cb) => cb.value);

      if (!buyerName) {
        feedbackEl.classList.remove("is-success");
        feedbackEl.textContent = "Please enter your name before sending the inquiry.";
        document.getElementById("buyerName").focus();
        return;
      }

      if (!buyerCity) {
        feedbackEl.classList.remove("is-success");
        feedbackEl.textContent = "Please enter your city or town for dispatch & pricing details.";
        document.getElementById("buyerCity").focus();
        return;
      }

      const itemsSummary =
        selectedItems.length > 0
          ? selectedItems.join(", ")
          : "Full Wholesale Catalogue";

      const lines = [
        "Hello NEW G K COLLECTIONS,",
        "",
        `Name: ${buyerName}`,
        `Business Type: ${businessType}`,
        `City: ${buyerCity}`,
        `Inquiry For: ${inquiryType}`,
        `Interested Items: ${itemsSummary}`,
      ];

      if (buyerNotes) {
        lines.push(`Notes: ${buyerNotes}`);
      }

      lines.push("", "Please share latest wholesale catalogue photos, bundle quantities & rates.");

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;

      feedbackEl.classList.add("is-success");
      feedbackEl.textContent = "Opening WhatsApp with your structured wholesale inquiry...";

      const popup = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      if (!popup) {
        window.location.href = whatsappUrl;
      }
    });
  }

  // 4. Footer Copyright Year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 5. Responsive Scrollbar-Free Instagram Reel Frame Scaling
  const NATIVE_REEL_WIDTH = 344;
  const NATIVE_REEL_CLIP_HEIGHT = 486; // Header (56px) + 4:5 Reel video (430px), hides bottom comment/link clutter

  const scaleReelFrames = () => {
    document.querySelectorAll(".ig-reel-frame").forEach((frame) => {
      const w = frame.clientWidth;
      if (!w) return;
      const scale = w / NATIVE_REEL_WIDTH;
      frame.style.setProperty("--reel-scale", scale.toFixed(4));
      frame.style.height = `${Math.round(NATIVE_REEL_CLIP_HEIGHT * scale)}px`;
    });
  };

  scaleReelFrames();
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(scaleReelFrames);
    const grid = document.getElementById("igReelsGrid");
    if (grid) ro.observe(grid);
  } else {
    window.addEventListener("resize", scaleReelFrames);
  }

  // 6. Optional Live Top-Viewed Reels Sync (Cloudflare Pages /api/top-reels)
  const reelsGrid = document.getElementById("igReelsGrid");
  const isLocalHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:";

  if (reelsGrid && !isLocalHost) {
    fetch("/api/top-reels")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!payload || !payload.configured || !Array.isArray(payload.reels) || payload.reels.length === 0) {
          return;
        }

        const formatViews = (n) => {
          if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M Views`;
          if (n >= 1000) return `${(n / 1000).toFixed(1)}K Views`;
          return `${n} Views`;
        };

        reelsGrid.innerHTML = "";
        payload.reels.slice(0, 4).forEach((reel, idx) => {
          const card = document.createElement("article");
          card.className = "ig-reel-card";

          const frame = document.createElement("div");
          frame.className = "ig-reel-frame";

          const iframe = document.createElement("iframe");
          iframe.src = `https://www.instagram.com/reel/${encodeURIComponent(reel.shortcode)}/embed/`;
          iframe.title = `NEW G K COLLECTIONS Top Reel ${idx + 1}`;
          iframe.loading = "lazy";
          iframe.scrolling = "no";
          iframe.allow = "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share";
          iframe.allowFullscreen = true;
          frame.appendChild(iframe);

          const footer = document.createElement("div");
          footer.className = "ig-reel-footer";

          const meta = document.createElement("div");
          meta.className = "ig-reel-meta";

          const label = document.createElement("span");
          label.className = "ig-reel-label";
          label.textContent = reel.views > 0 ? formatViews(reel.views) : `Top Reel #${idx + 1}`;

          const sub = document.createElement("span");
          sub.className = "ig-reel-sub";
          sub.textContent = "@gkcollections_vizag";

          meta.appendChild(label);
          meta.appendChild(sub);

          const link = document.createElement("a");
          link.className = "ig-reel-link";
          link.href = reel.permalink || `https://www.instagram.com/reels/${encodeURIComponent(reel.shortcode)}/`;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "Open Reel →";

          footer.appendChild(meta);
          footer.appendChild(link);
          card.appendChild(frame);
          card.appendChild(footer);
          reelsGrid.appendChild(card);
        });

        scaleReelFrames();
      })
      .catch(() => {
        // Keep static embedded Reels on fallback
      });
  }
})();
