/* ShipPly Packaging — site script (no dependencies) */

// ============================================================
// EDIT ME: Sales phone / WhatsApp number, in international format.
// This one constant drives every phone link and WhatsApp button.
// ============================================================
const PHONE_NUMBER = "+91 98XXX XXXXX";
const SALES_EMAIL = "sales@shipplypack.in";

(function () {
  "use strict";

  const digits = PHONE_NUMBER.replace(/\D/g, "");
  // A placeholder number (contains X) can't be dialled, so WhatsApp falls back
  // to its "choose a contact" screen with the message pre-filled.
  const phoneIsReal = !/x/i.test(PHONE_NUMBER) && digits.length >= 10;

  const waUrl = (text) =>
    "https://wa.me/" + (phoneIsReal ? digits : "") + "?text=" + encodeURIComponent(text);

  const GREETING = "Hello ShipPly Packaging, I'd like a quote for corrugated cartons.";

  // ---- Phone + WhatsApp links everywhere ----
  document.querySelectorAll(".js-phone").forEach((a) => {
    a.textContent = PHONE_NUMBER;
    a.href = "tel:+" + digits;
  });
  document.querySelectorAll(".js-wa-link").forEach((a) => {
    a.href = waUrl(GREETING);
  });

  // ---- Footer year ----
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // ---- Optional raster logo: use assets/logo.png when it exists ----
  const slot = document.querySelector("[data-logo-slot]");
  if (slot) {
    const img = new Image();
    img.onload = () => {
      img.alt = "ShipPly Packaging logo";
      img.width = Math.round((img.naturalWidth / img.naturalHeight) * 56) || 160;
      img.height = 56;
      slot.replaceChildren(img);
    };
    img.src = "assets/logo.png";
  }

  // ---- Sticky nav shadow + mobile menu ----
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav__toggle");
  const links = document.getElementById("nav-links");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const closeMenu = () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  links.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  // ---- Highlight current section in nav ----
  if ("IntersectionObserver" in window) {
    const map = new Map();
    links.querySelectorAll('a[href^="#"]:not(.btn)').forEach((a) => {
      const sec = document.querySelector(a.getAttribute("href"));
      if (sec) map.set(sec, a);
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          map.forEach((a) => a.classList.remove("is-active"));
          map.get(en.target).classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, sec) => io.observe(sec));
  }

  // ---- Product cards pre-select ply in the form ----
  document.querySelectorAll("[data-ply]").forEach((a) => {
    a.addEventListener("click", () => {
      const r = document.querySelector('input[name="ply"][value="' + a.dataset.ply + '"]');
      if (r) r.checked = true;
    });
  });

  // ---- Quick-quote form ----
  const form = document.getElementById("quote-form");
  const summary = document.getElementById("quote-summary");
  const summaryText = document.getElementById("summary-text");
  const sendWa = document.getElementById("send-wa");
  const sendEmail = document.getElementById("send-email");
  const copyBtn = document.getElementById("copy-summary");

  const val = (name) => (form.elements[name].value || "").trim();

  const setError = (input, msg) => {
    const field = input.closest(".field");
    field.classList.toggle("has-error", !!msg);
    const err = field.querySelector(".error");
    if (err) err.textContent = msg || "";
    return !msg;
  };

  function validate() {
    let ok = true;
    let first = null;
    const check = (input, msg) => {
      const good = setError(input, msg);
      if (!good && !first) first = input;
      ok = ok && good;
    };

    check(form.elements.company, val("company").length < 2 ? "Please enter your company name." : "");
    check(form.elements.contact, val("contact").length < 2 ? "Please enter a contact person." : "");

    const ph = val("phone").replace(/[^\d+]/g, "");
    const phDigits = ph.replace(/\D/g, "");
    check(form.elements.phone, phDigits.length < 10 || phDigits.length > 13
      ? "Enter a valid 10-digit mobile or number with country code." : "");

    const dims = ["dimL", "dimW", "dimH"].map((n) => parseFloat(val(n)));
    const dimsBad = dims.some((d) => !(d > 0));
    const dimsField = form.elements.dimL;
    ["dimL", "dimW", "dimH"].forEach((n, i) => {
      form.elements[n].setAttribute("aria-invalid", String(!(dims[i] > 0)));
    });
    check(dimsField, dimsBad ? "Enter length, width and height (numbers greater than 0)." : "");

    const qty = parseInt(val("qty"), 10);
    check(form.elements.qty, !(qty > 0) ? "Enter an estimated quantity (our usual MOQ is 300+ boxes)." : "");

    if (first) first.focus();
    return ok;
  }

  function buildMessage() {
    const unit = val("unit");
    const notes = val("notes");
    const lines = [
      "*New Quote Request – ShipPly Packaging*",
      "",
      "Company: " + val("company"),
      "Contact: " + val("contact"),
      "Phone/WhatsApp: " + val("phone"),
      "Box size (L×W×H): " + [val("dimL"), val("dimW"), val("dimH")].join(" × ") + " " + unit,
      "Ply: " + form.elements.ply.value,
      "Quantity: " + Number(val("qty")).toLocaleString("en-IN") + " boxes",
      "Printing: " + form.elements.print.value,
    ];
    if (notes) lines.push("Notes: " + notes);
    lines.push("", "Sent from shipplypack.in");
    return lines.join("\n");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) { summary.hidden = true; return; }

    const msg = buildMessage();
    summaryText.textContent = msg;
    sendWa.href = waUrl(msg);
    const subject = "Quote Request: " + form.elements.ply.value + " cartons – " + val("company");
    sendEmail.href = "mailto:" + SALES_EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(msg.replace(/\*/g, ""));
    summary.hidden = false;
    summary.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  // Clear an error as soon as the user fixes the field
  form.addEventListener("input", (e) => {
    const field = e.target.closest(".field");
    if (field && field.classList.contains("has-error")) setError(e.target, "");
  });

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(summaryText.textContent);
      copyBtn.textContent = "Copied ✓";
    } catch (_) {
      const r = document.createRange();
      r.selectNodeContents(summaryText);
      const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      copyBtn.textContent = "Selected, press Ctrl+C";
    }
    setTimeout(() => { copyBtn.textContent = "Copy text"; }, 2200);
  });
})();
