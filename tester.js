/* Basalt Type — live type tester and specimen lightbox */
(function () {
  "use strict";

  var FAMILIES = {
    Vardik: [["Regular", 400], ["Bold", 700], ["Black", 900]],
    Calyvre: [["Regular", 400], ["Medium", 500], ["Bold", 700]],
    Tervin: [["Regular", 400], ["Medium", 500], ["Bold", 700]]
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function fillWeights(select, family, keep) {
    var list = FAMILIES[family] || [];
    select.innerHTML = "";
    list.forEach(function (w) {
      var o = document.createElement("option");
      o.value = String(w[1]);
      o.textContent = w[0] + " " + w[1];
      select.appendChild(o);
    });
    if (keep && list.some(function (w) { return String(w[1]) === String(keep); })) {
      select.value = String(keep);
    }
  }

  function initTester(t) {
    var stage = $("[data-stage]", t);
    var familySel = $("[data-family]", t);
    var weightSel = $("[data-weight]", t);
    var size = $("[data-size]", t);
    var tracking = $("[data-tracking]", t);
    var leading = $("[data-leading]", t);
    var alignBtns = $all("[data-align]", t);
    var themeBtn = $("[data-theme]", t);
    var resetBtn = $("[data-reset]", t);
    var locked = t.getAttribute("data-family-lock");
    var initial = stage.textContent;
    /* Start a little smaller on narrow screens so words are not broken. */
    var baseSize = size.getAttribute("data-initial") || size.defaultValue;
    if (window.innerWidth < 700) {
      baseSize = String(Math.max(32, Math.min(44, Math.round(Number(baseSize) * 0.42))));
      size.value = baseSize;
    }
    size.setAttribute("data-initial", baseSize);
    var align = "left";

    function currentFamily() {
      if (locked) return locked;
      return familySel ? familySel.value : "Vardik";
    }

    function apply() {
      var fam = currentFamily();
      stage.style.fontFamily = '"' + fam + '", sans-serif';
      stage.style.fontWeight = weightSel.value;
      stage.style.fontSize = size.value + "px";
      stage.style.letterSpacing = (Number(tracking.value) / 1000).toFixed(3) + "em";
      stage.style.lineHeight = (Number(leading.value) / 100).toFixed(2);
      stage.style.textAlign = align;
      var so = $("[data-size-out]", t); if (so) so.textContent = size.value + " px";
      var to = $("[data-tracking-out]", t); if (to) to.textContent = tracking.value;
      var lo = $("[data-leading-out]", t); if (lo) lo.textContent = (Number(leading.value) / 100).toFixed(2);
    }

    if (familySel && !locked) {
      fillWeights(weightSel, familySel.value, weightSel.getAttribute("data-initial"));
      familySel.addEventListener("change", function () {
        fillWeights(weightSel, familySel.value, weightSel.value);
        apply();
      });
    }
    [weightSel, size, tracking, leading].forEach(function (el) {
      el.addEventListener("input", apply);
      el.addEventListener("change", apply);
    });
    alignBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        align = b.getAttribute("data-align");
        alignBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        apply();
      });
    });
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var dark = t.classList.toggle("is-dark");
        themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
        themeBtn.textContent = dark ? "Light preview" : "Dark preview";
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        stage.textContent = initial;
        size.value = size.getAttribute("data-initial") || size.defaultValue;
        tracking.value = tracking.getAttribute("data-initial") || tracking.defaultValue;
        leading.value = leading.getAttribute("data-initial") || leading.defaultValue;
        if (familySel && !locked) { familySel.value = familySel.getAttribute("data-initial") || familySel.options[0].value; }
        fillWeights(weightSel, currentFamily(), weightSel.getAttribute("data-initial"));
        align = "left";
        alignBtns.forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-align") === "left" ? "true" : "false"); });
        apply();
      });
    }
    /* Keep pasted text plain so the chosen typeface always shows. */
    stage.addEventListener("paste", function (e) {
      e.preventDefault();
      var text = (e.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, text);
    });
    stage.setAttribute("spellcheck", "false");
    apply();
  }

  function initLightbox() {
    var shots = $all("[data-lightbox]");
    if (!shots.length) return;
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Specimen image");
    box.innerHTML =
      '<button class="lb-btn lb-close" type="button" aria-label="Close">&times;</button>' +
      '<button class="lb-btn lb-prev" type="button" aria-label="Previous image">&#8249;</button>' +
      '<button class="lb-btn lb-next" type="button" aria-label="Next image">&#8250;</button>' +
      '<figure><img alt=""><figcaption><span data-lb-caption></span><span data-lb-count></span></figcaption></figure>';
    document.body.appendChild(box);
    var img = $("img", box);
    var cap = $("[data-lb-caption]", box);
    var count = $("[data-lb-count]", box);
    var index = 0;
    var opener = null;

    function show(i) {
      index = (i + shots.length) % shots.length;
      var b = shots[index];
      var src = b.getAttribute("data-lightbox");
      var label = b.getAttribute("data-caption") || "";
      img.src = src;
      img.alt = label;
      cap.textContent = label;
      count.textContent = (index + 1) + " / " + shots.length;
    }
    function open(i, from) {
      opener = from;
      show(i);
      box.classList.add("is-open");
      document.body.classList.add("lb-lock");
      $(".lb-close", box).focus();
    }
    function close() {
      box.classList.remove("is-open");
      document.body.classList.remove("lb-lock");
      if (opener) opener.focus();
    }
    shots.forEach(function (b, i) {
      b.addEventListener("click", function () { open(i, b); });
    });
    $(".lb-close", box).addEventListener("click", close);
    $(".lb-prev", box).addEventListener("click", function () { show(index - 1); });
    $(".lb-next", box).addEventListener("click", function () { show(index + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(index - 1);
      else if (e.key === "ArrowRight") show(index + 1);
      else if (e.key === "Tab") {
        var f = $all("button", box);
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    $all("[data-tester]").forEach(initTester);
    initLightbox();
  });
})();
