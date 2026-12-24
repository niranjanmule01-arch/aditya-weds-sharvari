/* ==========================================================================
   Konkan Coastal Wedding Invitation — Shared Client Script
   Handles:
     1. Subtle Ken Burns zoom on /assets/hero.jpg (with graceful missing-file fallback)
     2. Optional floating music toggle for /assets/music.mp3
     3. Per-event RSVP form submission to GOOGLE_SCRIPT_URL
     4. Automatic matching static PDF download + manual fallback confirmation view
   ========================================================================== */

(() => {
  "use strict";

  /**
   * Configure your deployed Google Apps Script Web App URL here.
   * Leave as empty string or placeholder during local testing; the RSVP
   * confirmation view and PDF card download will still function smoothly.
   */
  const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbyp-O8qBKZmSqsWdBc_p7kBF_HG7B2hTekcv07x7aGT3C6FTxZ3r-6eCqdAddMmBZwqa/exec";

  /**
   * Mapping between page_variant and its static invitation PDF card.
   */
  const CARD_MAP = {
    wedding: {
      url: "/assets/card-wedding.pdf",
      filename: "Meera-Aarav-Wedding-Invitation.pdf",
    },
    "pujan-wedding": {
      url: "/assets/card-pujan-wedding.pdf",
      filename: "Meera-Aarav-Pujan-Wedding-Invitation.pdf",
    },
    "wedding-reception": {
      url: "/assets/card-wedding-reception.pdf",
      filename: "Meera-Aarav-Wedding-Reception-Invitation.pdf",
    },
    reception: {
      url: "/assets/card-reception.pdf",
      filename: "Meera-Aarav-Reception-Invitation.pdf",
    },
  };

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
     2. Optional Floating Music Toggle (Gracefully Handles Missing music.mp3)
     ------------------------------------------------------------------------ */
  function initMusicToggle() {
    const toggleBtn = document.querySelector("[data-music-toggle]");
    const audioEl = document.querySelector("[data-bg-music]");
    if (!toggleBtn || !audioEl) return;

    const iconMuted = toggleBtn.querySelector("[data-music-icon='muted']");
    const iconPlaying = toggleBtn.querySelector("[data-music-icon='playing']");

    let isPlaying = false;
    let isUnavailable = false;

    const setUnavailable = () => {
      isUnavailable = true;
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
            toggleBtn.removeAttribute("hidden");
          }
        })
        .catch(() => {
          setUnavailable();
        });
    } else {
      toggleBtn.removeAttribute("hidden");
    }

    toggleBtn.addEventListener("click", async () => {
      if (isUnavailable) return;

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
          url: form.getAttribute("data-card-pdf") || "/assets/card-wedding.pdf",
          filename: "Meera-Aarav-Invitation.pdf",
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
            ? "Your response has been recorded. We look forward to celebrating with you by the Konkan coast."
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
    initHeroMedia();
    initMusicToggle();
    initRsvpForm();
  });
})();
