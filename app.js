/* ==========================================================================
   Wedding Invitation — Shared Client Script
   Handles:
     1. Minimalist Passcode Gate (central INVITE_PASSWORD + sessionStorage)
     2. Subtle Ken Burns zoom on ../assets/hero.jpg (with graceful fallback)
     3. Lightweight falling flower petal animation on the hero canvas
     4. Optional floating music toggle for ../assets/music.mp3 (unlock/first tap)
     5. Per-event RSVP form submission to GOOGLE_SCRIPT_URL
     6. Automatic matching static PDF download + manual fallback confirmation view
   ========================================================================== */

(() => {
  "use strict";

  /**
   * Configure your deployed Google Apps Script Web App URL here.
   */
  const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbyp-O8qBKZmSqsWdBc_p7kBF_HG7B2hTekcv07x7aGT3C6FTxZ3r-6eCqdAdDmBZwqa/exec";

  /**
   * Central invitation passcode shared across all 4 invite pages.
   * Update this single constant anytime (e.g., to lock the site as a private
   * keepsake after the wedding). Matching is case-insensitive and trims spaces.
   */
  const INVITE_PASSWORD = "AS2027";
  const PASSCODE_STORAGE_KEY = "aditya_sharvari_invite_passcode";

  /**
   * Mapping between page_variant and its static invitation PDF card.
   */
  const CARD_MAP = {
    "simant-pujan-wedding": {
      url: "../assets/card-simant-pujan-wedding.pdf",
      filename: "card-simant-pujan-wedding.pdf",
    },
    wedding: {
      url: "../assets/card-wedding.pdf",
      filename: "card-wedding.pdf",
    },
    "simant-pujan-wedding-reception": {
      url: "../assets/card-simant-pujan-wedding-reception.pdf",
      filename: "card-simant-pujan-wedding-reception.pdf",
    },
    reception: {
      url: "../assets/card-reception.pdf",
      filename: "card-reception.pdf",
    },
  };

  /* ------------------------------------------------------------------------
     0. Minimalist Passcode Gate (All 4 Invite Pages)
     ------------------------------------------------------------------------ */
  function initPasscodeGate(onUnlock) {
    const gate = document.querySelector("[data-passcode-gate]");
    if (!gate) return { wasAlreadyUnlocked: true };

    const form = gate.querySelector("[data-passcode-form]");
    const input = gate.querySelector("[data-passcode-input]");
    const errorEl = gate.querySelector("[data-passcode-error]");

    const unlockGate = (immediate) => {
      document.body.classList.remove("is-locked");
      if (immediate) {
        gate.hidden = true;
        return;
      }
      gate.classList.add("is-unlocking");
      window.setTimeout(() => {
        gate.hidden = true;
      }, 380);
    };

    let stored = "";
    try {
      stored = window.sessionStorage.getItem(PASSCODE_STORAGE_KEY) || "";
    } catch (_err) {
      stored = "";
    }

    if (stored.toUpperCase() === INVITE_PASSWORD.toUpperCase()) {
      unlockGate(true);
      return { wasAlreadyUnlocked: true };
    }

    document.body.classList.add("is-locked");
    gate.hidden = false;

    if (form && input) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const entered = (input.value || "").trim();

        if (entered.toUpperCase() === INVITE_PASSWORD.toUpperCase()) {
          if (errorEl) {
            errorEl.textContent = "";
            errorEl.hidden = true;
          }
          try {
            window.sessionStorage.setItem(PASSCODE_STORAGE_KEY, INVITE_PASSWORD);
          } catch (_err) {
            // Ignore storage errors in restricted private browsing modes
          }
          unlockGate(false);
          if (typeof onUnlock === "function") {
            onUnlock();
          }
          return;
        }

        if (errorEl) {
          errorEl.textContent = "Incorrect passcode. Please try again.";
          errorEl.hidden = false;
        }
        input.focus();
        input.select();
      });

      input.addEventListener("input", () => {
        if (errorEl && !errorEl.hidden) {
          errorEl.hidden = true;
        }
      });
    }

    return { wasAlreadyUnlocked: false };
  }

  /* ------------------------------------------------------------------------
     1. Hero Live Image & Subtle Ken Burns Zoom
     ------------------------------------------------------------------------ */
  function initHeroMedia() {
    const heroImg = document.querySelector("[data-hero-image]");
    if (!heroImg) return;

    const activateKenBurns = () => {
      heroImg.classList.add("is-loaded", "is-ken-burns");
    };

    const handleMissingHero = () => {
      heroImg.setAttribute("hidden", "");
    };

    heroImg.addEventListener("load", activateKenBurns, { once: true });
    heroImg.addEventListener("error", handleMissingHero, { once: true });

    if (heroImg.complete) {
      if (heroImg.naturalWidth > 0) {
        activateKenBurns();
      } else {
        handleMissingHero();
      }
    }
  }

  /* ------------------------------------------------------------------------
     1b. Gentle Falling Konkan Flower Petals (Hero Canvas)
     ------------------------------------------------------------------------ */
  function initHeroPetals() {
    const canvas = document.querySelector("[data-petal-canvas]");
    if (!canvas || typeof canvas.getContext !== "function") return;

    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotionQuery.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = [
      "rgba(250, 247, 242, 0.48)", // Warm ivory
      "rgba(232, 187, 108, 0.44)", // Soft marigold
      "rgba(200, 169, 106, 0.40)", // Muted gold
      "rgba(182, 98, 76, 0.36)",   // Soft terracotta
    ];

    const PETAL_COUNT = 22;
    let width = 0;
    let height = 0;
    let rafId = null;
    let isRunning = true;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createPetal(initialSpread) {
      const size = 5.5 + Math.random() * 6.5;
      return {
        x: Math.random() * (width || window.innerWidth),
        y: initialSpread
          ? -Math.random() * (height || window.innerHeight) * 0.9
          : -size * 2 - Math.random() * 60,
        size,
        speedY: 0.38 + Math.random() * 0.55,
        swayAmp: 0.35 + Math.random() * 0.65,
        swayFreq: 0.006 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.016,
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    }

    resize();
    const petals = Array.from({ length: PETAL_COUNT }, () => createPetal(true));

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(
        p.size * 0.72,
        -p.size * 0.45,
        p.size * 0.62,
        p.size * 0.65,
        0,
        p.size * 0.95
      );
      ctx.bezierCurveTo(
        -p.size * 0.62,
        p.size * 0.65,
        -p.size * 0.72,
        -p.size * 0.45,
        0,
        -p.size
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function tick() {
      if (!isRunning) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.y += p.speedY;
        p.phase += p.swayFreq;
        p.x += Math.sin(p.phase) * p.swayAmp;
        p.angle += p.spin;

        if (p.y > height + p.size * 2) {
          petals[i] = createPetal(false);
        } else {
          drawPetal(p);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        isRunning = false;
        if (rafId) window.cancelAnimationFrame(rafId);
      } else if (!reduceMotionQuery.matches) {
        isRunning = true;
        rafId = window.requestAnimationFrame(tick);
      }
    });

    rafId = window.requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     2. Optional Floating Music Toggle (Gracefully Handles Missing music.mp3)
     ------------------------------------------------------------------------ */
  function initMusicToggle() {
    const toggleBtn = document.querySelector("[data-music-toggle]");
    const audioEl = document.querySelector("[data-bg-music]");
    if (!toggleBtn || !audioEl) return { tryAutoStart: () => {} };

    const iconMuted = toggleBtn.querySelector("[data-music-icon='muted']");
    const iconPlaying = toggleBtn.querySelector("[data-music-icon='playing']");

    let isPlaying = false;
    let isUnavailable = false;
    let isReady = false;
    let userToggledManually = false;

    const setUnavailable = () => {
      isUnavailable = true;
      isReady = false;
      isPlaying = false;
      toggleBtn.setAttribute("hidden", "");
    };

    const updateButtonUI = () => {
      toggleBtn.classList.toggle("is-playing", isPlaying);
      toggleBtn.setAttribute("aria-pressed", String(isPlaying));
      toggleBtn.setAttribute(
        "aria-label",
        isPlaying ? "Pause background music" : "Play background music"
      );
      if (iconMuted) iconMuted.hidden = isPlaying;
      if (iconPlaying) iconPlaying.hidden = !isPlaying;
    };

    const tryAutoStart = async () => {
      if (isUnavailable || !isReady || isPlaying || userToggledManually) return;
      try {
        await audioEl.play();
      } catch (_err) {
        if (audioEl.error || audioEl.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
          setUnavailable();
        }
      }
    };

    audioEl.addEventListener("error", setUnavailable);
    const sourceEl = audioEl.querySelector("source");
    if (sourceEl) {
      sourceEl.addEventListener("error", setUnavailable);
    }

    audioEl.addEventListener("pause", () => {
      isPlaying = false;
      updateButtonUI();
    });

    audioEl.addEventListener("play", () => {
      isPlaying = true;
      updateButtonUI();
    });

    // Probe availability on HTTP(S) so guests never see a non-functional button.
    // Also guard against Cloudflare Pages SPA fallback returning text/html on 404.
    const src = audioEl.getAttribute("src") || (sourceEl && sourceEl.getAttribute("src"));
    if (src && window.location.protocol.startsWith("http")) {
      fetch(src, { method: "HEAD" })
        .then((res) => {
          const contentType = (res.headers.get("content-type") || "").toLowerCase();
          const isAudio =
            res.ok &&
            !contentType.includes("text/html") &&
            (contentType.includes("audio") || contentType.includes("octet-stream") || contentType === "");

          if (!isAudio) {
            setUnavailable();
          } else {
            isReady = true;
            toggleBtn.removeAttribute("hidden");
          }
        })
        .catch(() => {
          setUnavailable();
        });
    } else {
      isReady = true;
      toggleBtn.removeAttribute("hidden");
    }

    toggleBtn.addEventListener("click", async () => {
      if (isUnavailable) return;
      userToggledManually = true;

      if (isPlaying) {
        audioEl.pause();
        return;
      }

      try {
        await audioEl.play();
      } catch (_err) {
        // Hide quietly if the audio file is absent or unsupported
        if (audioEl.error || audioEl.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
          setUnavailable();
        }
      }
    });

    updateButtonUI();
    return { tryAutoStart };
  }

  /* ------------------------------------------------------------------------
     3. Per-Event Attendance Checkboxes & Guest Count Steppers
     ------------------------------------------------------------------------ */
  function initEventRows(form) {
    const rows = Array.from(form.querySelectorAll("[data-event-row]"));

    rows.forEach((row) => {
      const checkbox = row.querySelector("[data-event-checkbox]");
      const countBox = row.querySelector("[data-count-box]");
      const countInput = row.querySelector("[data-guest-count]");
      const decBtn = row.querySelector("[data-stepper='dec']");
      const incBtn = row.querySelector("[data-stepper='inc']");

      if (!checkbox || !countInput) return;

      const min = Number(countInput.getAttribute("min")) || 1;
      const max = Number(countInput.getAttribute("max")) || 10;

      const syncRowState = () => {
        const checked = checkbox.checked;
        row.classList.toggle("is-attending", checked);
        if (countBox) countBox.classList.toggle("is-disabled", !checked);
        countInput.disabled = !checked;

        const currentVal = Number(countInput.value) || min;
        if (decBtn) decBtn.disabled = !checked || currentVal <= min;
        if (incBtn) incBtn.disabled = !checked || currentVal >= max;
      };

      checkbox.addEventListener("change", syncRowState);

      if (decBtn) {
        decBtn.addEventListener("click", () => {
          const val = Number(countInput.value) || min;
          if (val > min) {
            countInput.value = String(val - 1);
            syncRowState();
          }
        });
      }

      if (incBtn) {
        incBtn.addEventListener("click", () => {
          const val = Number(countInput.value) || min;
          if (val < max) {
            countInput.value = String(val + 1);
            syncRowState();
          }
        });
      }

      syncRowState();
    });
  }

  /* ------------------------------------------------------------------------
     4. RSVP Form Submission, Auto PDF Download & Confirmation View
     ------------------------------------------------------------------------ */
  function isRestrictedInAppBrowser() {
    const ua = navigator.userAgent || "";
    const isIOS = /iP(hone|ad|od)/i.test(ua);
    const isWhatsApp = /WhatsApp/i.test(ua);
    return isIOS || isWhatsApp;
  }

  async function triggerAutoDownload(cardInfo) {
    if (!cardInfo || !cardInfo.url) return false;

    // On iOS Safari / WhatsApp in-app browsers, programmatic PDF downloads
    // are frequently blocked or hijack the viewport; let the manual CTA shine.
    if (isRestrictedInAppBrowser()) {
      return false;
    }

    // Verify the PDF file exists (and isn't an HTML fallback) before auto-downloading
    if (window.location.protocol.startsWith("http")) {
      try {
        const res = await fetch(cardInfo.url, { method: "HEAD" });
        const contentType = (res.headers.get("content-type") || "").toLowerCase();
        if (!res.ok || !contentType.includes("pdf")) return false;
      } catch (_err) {
        return false;
      }
    }

    const link = document.createElement("a");
    link.href = cardInfo.url;
    link.download = cardInfo.filename;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  }

  function buildSubmissionData(form) {
    const pageVariant = form.querySelector("[name='page_variant']")?.value || "";
    const guestName = (form.querySelector("[name='guest_name']")?.value || "").trim();
    const side = form.querySelector("[name='side']:checked")?.value || "";
    const note = (form.querySelector("[name='note']")?.value || "").trim();

    const counts = {
      pujan_count: 0,
      wedding_count: 0,
      reception_count: 0,
    };

    const events = [];
    const rows = Array.from(form.querySelectorAll("[data-event-row]"));

    rows.forEach((row) => {
      const eventKey = row.getAttribute("data-event-key") || "";
      const eventLabel = row.getAttribute("data-event-label") || eventKey;
      const checkbox = row.querySelector("[data-event-checkbox]");
      const countInput = row.querySelector("[data-guest-count]");
      const attending = Boolean(checkbox && checkbox.checked);
      const guestCount = attending ? Number(countInput?.value) || 1 : 0;

      const countField = `${eventKey}_count`;
      if (Object.prototype.hasOwnProperty.call(counts, countField)) {
        counts[countField] = guestCount;
      }

      events.push({
        key: eventKey,
        label: eventLabel,
        attending,
        guest_count: guestCount,
      });
    });

    const payload = {
      page_variant: pageVariant,
      guest_name: guestName,
      side,
      pujan_count: counts.pujan_count,
      wedding_count: counts.wedding_count,
      reception_count: counts.reception_count,
      note,
    };

    return { payload, events };
  }

  async function submitToGoogleScript(payload) {
    const endpoint = GOOGLE_SCRIPT_URL.trim();
    if (!endpoint) {
      return { skipped: true };
    }

    // Using text/plain avoids CORS preflight issues with Google Apps Script doPost(e)
    await fetch(endpoint, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
    });

    return { skipped: false };
  }

  function renderConfirmationSummary(container, payload, events) {
    if (!container) return;
    container.innerHTML = "";

    const addRow = (key, val) => {
      const row = document.createElement("div");
      row.className = "rsvp-confirmation__summary-row";

      const keyEl = document.createElement("span");
      keyEl.className = "rsvp-confirmation__summary-key";
      keyEl.textContent = key;

      const valEl = document.createElement("span");
      valEl.className = "rsvp-confirmation__summary-val";
      valEl.textContent = val;

      row.appendChild(keyEl);
      row.appendChild(valEl);
      container.appendChild(row);
    };

    addRow("Guest", payload.guest_name);
    addRow("Side", payload.side);

    events.forEach((ev) => {
      const statusText = ev.attending
        ? `Attending · ${ev.guest_count} ${ev.guest_count === 1 ? "Guest" : "Guests"}`
        : "Unable to attend";
      addRow(ev.label, statusText);
    });
  }

  function initRsvpForm() {
    const form = document.querySelector("[data-rsvp-form]");
    const confirmationEl = document.querySelector("[data-rsvp-confirmation]");
    if (!form || !confirmationEl) return;

    initEventRows(form);

    const errorEl = form.querySelector("[data-form-error]");
    const submitBtn = form.querySelector("[data-submit-btn]");
    const submitBtnLabel = submitBtn?.querySelector("[data-submit-label]");
    const confirmNameEl = confirmationEl.querySelector("[data-confirm-name]");
    const confirmMessageEl = confirmationEl.querySelector("[data-confirm-message]");
    const confirmSummaryEl = confirmationEl.querySelector("[data-confirm-summary]");
    const downloadNoteEl = confirmationEl.querySelector("[data-download-note]");
    const downloadBtn = confirmationEl.querySelector("[data-download-card]");
    const resetBtn = confirmationEl.querySelector("[data-reset-rsvp]");

    const showError = (msg) => {
      if (!errorEl) return;
      errorEl.textContent = msg;
      errorEl.hidden = false;
    };

    const clearError = () => {
      if (!errorEl) return;
      errorEl.textContent = "";
      errorEl.hidden = true;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearError();

      const { payload, events } = buildSubmissionData(form);

      if (!payload.guest_name) {
        showError("Please enter your full name to continue.");
        form.querySelector("[name='guest_name']")?.focus();
        return;
      }

      if (!payload.side) {
        showError("Please select Bride Side or Groom Side.");
        return;
      }

      const defaultLabel = submitBtnLabel ? submitBtnLabel.textContent : "Confirm RSVP";
      if (submitBtn) submitBtn.disabled = true;
      if (submitBtnLabel) submitBtnLabel.textContent = "Submitting…";

      try {
        await submitToGoogleScript(payload);

        const cardInfo = CARD_MAP[payload.page_variant] || {
          url: form.getAttribute("data-card-pdf") || "../assets/card-wedding.pdf",
          filename: "card-wedding.pdf",
        };

        // Configure manual fallback button for iOS / WhatsApp browsers
        if (downloadBtn) {
          downloadBtn.setAttribute("href", cardInfo.url);
          downloadBtn.setAttribute("download", cardInfo.filename);
        }

        const attendingAny = events.some((ev) => ev.attending);

        if (confirmNameEl) {
          confirmNameEl.textContent = `Thank you, ${payload.guest_name}`;
        }

        if (confirmMessageEl) {
          confirmMessageEl.textContent = attendingAny
            ? "Your response has been recorded. We look forward to celebrating with you!"
            : "Your response and warm wishes have been recorded. You will be missed at the celebrations.";
        }

        renderConfirmationSummary(confirmSummaryEl, payload, events);

        const autoDownloaded = await triggerAutoDownload(cardInfo);

        if (downloadNoteEl) {
          downloadNoteEl.textContent = autoDownloaded
            ? "Your invitation card download has started. If you did not receive it, use the button below."
            : "Tap below to save your invitation card PDF.";
        }

        form.hidden = true;
        confirmationEl.hidden = false;
        confirmationEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } catch (_err) {
        showError("We could not submit your response right now. Please try again in a moment.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitBtnLabel) submitBtnLabel.textContent = defaultLabel;
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        confirmationEl.hidden = true;
        form.hidden = false;
        clearError();
        form.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    const music = initMusicToggle();
    const gateStatus = initPasscodeGate(() => {
      music.tryAutoStart();
    });

    // If unlocked from sessionStorage already, start music cleanly on first tap
    if (gateStatus.wasAlreadyUnlocked) {
      const startOnFirstTap = () => {
        music.tryAutoStart();
      };
      window.addEventListener("pointerdown", startOnFirstTap, { once: true, passive: true });
      window.addEventListener("keydown", startOnFirstTap, { once: true });
    }

    initHeroMedia();
    initHeroPetals();
    initRsvpForm();
  });
})();
