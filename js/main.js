/* =========================================================
   Kopi Senja — main.js
   Modul: navbar, smooth scroll, scroll reveal, lightbox,
          form reservasi, tombol kembali ke atas.
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Navbar: sticky state + mobile menu ---------- */
  function initNavbar() {
    var navbar = document.getElementById("navbar");
    var toggle = document.getElementById("navToggle");
    var menu = document.getElementById("navMenu");
    var links = Array.prototype.slice.call(menu.querySelectorAll("a"));

    function setStuck() {
      navbar.classList.toggle("is-stuck", window.scrollY > 40);
    }

    function closeMenu() {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Buka menu navigasi");
    }

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeMenu();
      } else {
        menu.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Tutup menu navigasi");
      }
    });

    links.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (event) {
      if (!navbar.contains(event.target)) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMenu();
    });

    setStuck();
    window.addEventListener("scroll", setStuck, { passive: true });

    return links;
  }

  /* ---------- 1b. Navbar kaca cair: kilau + percikan air ---------- */
  function initGlassNavbar() {
    var glass = document.getElementById("navGlass");
    if (!glass) return;
    var host = glass.parentElement;

    host.addEventListener(
      "pointermove",
      function (event) {
        var rect = host.getBoundingClientRect();
        glass.style.setProperty("--mx", event.clientX - rect.left + "px");
        glass.style.setProperty("--my", event.clientY - rect.top + "px");
      },
      { passive: true }
    );

    host.addEventListener("pointerdown", function (event) {
      if (event.button) return;
      var rect = host.getBoundingClientRect();
      splash(glass, event.clientX - rect.left, event.clientY - rect.top);
    });
  }

  function splash(glass, x, y) {
    if (reduceMotion) {
      var flash = document.createElement("span");
      flash.className = "splash splash--core";
      size(flash, 34);
      place(flash, x, y);
      glass.appendChild(flash);
      flash.animate([{ opacity: 0.55 }, { opacity: 0 }], 260).onfinish = function () {
        removeNode(flash);
      };
      return;
    }

    var ring = document.createElement("span");
    ring.className = "splash splash--ring";
    size(ring, 18);
    place(ring, x, y);
    glass.appendChild(ring);
    ring
      .animate(
        [
          { transform: "scale(0.25)", opacity: 0.85 },
          { transform: "scale(16)", opacity: 0 }
        ],
        { duration: 640, easing: "cubic-bezier(.16,.7,.3,1)", fill: "forwards" }
      )
      .addEventListener("finish", function () { removeNode(ring); });

    var core = document.createElement("span");
    core.className = "splash splash--core";
    size(core, 44);
    place(core, x, y);
    glass.appendChild(core);
    core
      .animate(
        [
          { transform: "scale(0.3)", opacity: 0.9 },
          { transform: "scale(1.9)", opacity: 0 }
        ],
        { duration: 340, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }
      )
      .addEventListener("finish", function () { removeNode(core); });

    for (var i = 0; i < 11; i += 1) {
      var drop = document.createElement("span");
      drop.className = "splash splash--drop";
      var d = 2.5 + Math.random() * 3.5;
      size(drop, d);
      place(drop, x, y);
      glass.appendChild(drop);

      var angle = Math.random() * Math.PI * 2;
      var dist = 18 + Math.random() * 46;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist;
      var dur = 460 + Math.random() * 300;

      drop
        .animate(
          [
            { transform: "translate(0, 0) scale(0.2)", opacity: 1 },
            { transform: "translate(" + dx * 0.6 + "px, " + dy * 0.6 + "px) scale(1)", opacity: 0.95, offset: 0.4 },
            {
              transform: "translate(" + dx + "px, " + (dy + 11) + "px) scale(0.25)",
              opacity: 0
            }
          ],
          { duration: dur, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }
        )
        .addEventListener("finish", (function (node) {
          return function () { removeNode(node); };
        })(drop));
    }
  }

  function size(node, px) {
    node.style.width = px + "px";
    node.style.height = px + "px";
  }

  function place(node, x, y) {
    node.style.left = x + "px";
    node.style.top = y + "px";
    node.style.marginLeft = -parseFloat(node.style.width) / 2 + "px";
    node.style.marginTop = -parseFloat(node.style.height) / 2 + "px";
  }

  function removeNode(node) {
    if (node.parentNode) node.parentNode.removeChild(node);
  }

  /* ---------- 2. Active nav link ---------- */
  function initActiveLink(links) {
    var sections = links
      .map(function (link) { return document.querySelector(link.getAttribute("href")); })
      .filter(Boolean);

    var ticking = false;

    function update() {
      var pos = window.scrollY + window.innerHeight * 0.32;
      var current = sections[0];

      sections.forEach(function (section) {
        if (section.offsetTop <= pos) current = section;
      });

      links.forEach(function (link) {
        var active = link.getAttribute("href") === "#" + current.id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  /* ---------- 3. Smooth scroll for in-page links ---------- */
  function initSmoothScroll() {
    document.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) return;

      var hash = link.getAttribute("href");
      if (!hash || hash === "#") return;

      var target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
      history.replaceState(null, "", hash);
    });
  }

  /* ---------- 4. Scroll reveal ---------- */
  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var siblings = Array.prototype.slice.call(el.parentElement.children).filter(function (n) {
            return n.classList && n.classList.contains("reveal");
          });
          var index = siblings.indexOf(el);
          var delay = index > 0 ? Math.min(index, 5) * 70 : 0;
          el.style.transitionDelay = delay + "ms";
          el.classList.add("is-visible");
          observer.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- 5. Gallery lightbox ---------- */
  function initLightbox() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".masonry__item"));
    var box = document.getElementById("lightbox");
    if (!items.length || !box) return;

    var image = document.getElementById("lbImage");
    var caption = document.getElementById("lbCaption");
    var btnClose = document.getElementById("lbClose");
    var btnPrev = document.getElementById("lbPrev");
    var btnNext = document.getElementById("lbNext");
    var index = 0;
    var lastFocus = null;

    function render() {
      var item = items[index];
      image.src = item.dataset.full;
      image.alt = item.querySelector("img").alt;
      caption.textContent = item.dataset.caption || "";
    }

    function open(i) {
      index = i;
      lastFocus = document.activeElement;
      render();
      box.hidden = false;
      document.body.classList.add("no-scroll");
      // Force reflow so the opacity transition runs.
      void box.offsetWidth;
      box.classList.add("is-open");
      btnClose.focus();
    }

    function close() {
      box.classList.remove("is-open");
      document.body.classList.remove("no-scroll");
      window.setTimeout(function () { box.hidden = true; }, 220);
      if (lastFocus) lastFocus.focus();
    }

    function step(direction) {
      index = (index + direction + items.length) % items.length;
      render();
    }

    items.forEach(function (item, i) {
      item.addEventListener("click", function () { open(i); });
    });

    btnClose.addEventListener("click", close);
    btnPrev.addEventListener("click", function () { step(-1); });
    btnNext.addEventListener("click", function () { step(1); });
    box.addEventListener("click", function (event) {
      if (event.target === box || event.target.classList.contains("lightbox__figure")) close();
    });

    document.addEventListener("keydown", function (event) {
      if (box.hidden) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    });
  }

  /* ---------- 6. Reservation form ---------- */
  function initForm() {
    var form = document.getElementById("reserveForm");
    if (!form) return;

    var status = document.getElementById("formStatus");
    var dateInput = document.getElementById("date");

    // Tanggal minimum = hari ini.
    var today = new Date();
    var iso = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
    dateInput.min = iso;

    function setError(field, message) {
      var wrapper = field.closest(".field");
      var errorEl = document.getElementById(field.id + "Error");
      wrapper.classList.toggle("has-error", Boolean(message));
      field.setAttribute("aria-invalid", message ? "true" : "false");
      if (errorEl) errorEl.textContent = message || "";
      return !message;
    }

    var validators = {
      name: function (value) {
        if (!value.trim()) return "Nama wajib diisi.";
        if (value.trim().length < 2) return "Nama minimal 2 karakter.";
        return "";
      },
      phone: function (value) {
        var digits = value.replace(/[^\d]/g, "");
        if (!digits) return "Nomor WhatsApp wajib diisi.";
        if (digits.length < 9 || digits.length > 15) return "Nomor tidak valid. Contoh: 0812 3456 7890.";
        return "";
      },
      date: function (value) {
        if (!value) return "Pilih tanggal kunjungan.";
        if (value < iso) return "Tanggal tidak boleh di masa lalu.";
        return "";
      },
      guests: function (value) {
        if (!value) return "Pilih jumlah orang.";
        return "";
      }
    };

    Object.keys(validators).forEach(function (id) {
      var field = document.getElementById(id);
      if (!field) return;
      field.addEventListener("input", function () {
        if (field.closest(".field").classList.contains("has-error")) {
          setError(field, validators[id](field.value));
        }
      });
      field.addEventListener("change", function () {
        setError(field, validators[id](field.value));
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var firstInvalid = null;
      var allValid = true;

      Object.keys(validators).forEach(function (id) {
        var field = document.getElementById(id);
        var message = validators[id](field.value);
        var valid = setError(field, message);
        if (!valid) {
          allValid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      status.classList.remove("is-error");

      if (!allValid) {
        status.textContent = "Periksa kembali isian yang ditandai.";
        status.classList.add("is-error");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var nama = document.getElementById("name").value.trim().split(" ")[0];
      status.textContent =
        "Terima kasih, " + nama + "! Permintaan reservasi sudah kami terima. " +
        "Tim Kopi Senja akan menghubungi kamu lewat WhatsApp dalam 1×24 jam.";
      form.reset();
      Object.keys(validators).forEach(function (id) {
        var field = document.getElementById(id);
        field.closest(".field").classList.remove("has-error");
        field.removeAttribute("aria-invalid");
        var err = document.getElementById(field.id + "Error");
        if (err) err.textContent = "";
      });
      dateInput.min = iso;
    });
  }

  /* ---------- 7. Back to top + year ---------- */
  function initMisc() {
    var toTop = document.getElementById("toTop");
    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      });
    }

    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------- Boot ---------- */
  function boot() {
    initGlassNavbar();
    var links = initNavbar();
    initActiveLink(links);
    initSmoothScroll();
    initReveal();
    initLightbox();
    initForm();
    initMisc();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
