// Almmich Group — site interactions (no framework, no tracking beyond GA in page head)
(function () {
  "use strict";
  var WA = "212661841633";

  // Mobile menu
  var btn = document.querySelector(".menu-btn");
  var nav = document.querySelector("nav.main");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function waLink(text) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
  }
  function track(name) {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, { event_category: "lead" });
    }
  }
  document.querySelectorAll("[data-track]").forEach(function (el) {
    el.addEventListener("click", function () { track(el.getAttribute("data-track")); });
  });

  // Lead form -> WhatsApp (nothing is sent to a server)
  var form = document.getElementById("lead-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var lines = [
        form.getAttribute("data-intro") || "سلام، عندي مشروع وبغيت devis مكتوب.",
        "الاسم: " + (d.get("name") || "-"),
        "المدينة: " + (d.get("city") || "-"),
        "نوع المشروع: " + (d.get("type") || "-"),
        "المساحة التقريبية: " + (d.get("surface") || "-"),
        "تفاصيل: " + (d.get("msg") || "-")
      ];
      track("devis_submit");
      window.open(waLink(lines.join("\n")), "_blank", "noopener");
    });
  }

  // Estimator — owner gros-oeuvre prices only, +/-15% indicative range
  var est = document.getElementById("estimator");
  if (est) {
    var PRICES = { eco: 1700, moyen: 2000, haut: 2500 };
    var out = document.getElementById("est-result");
    var waBtn = document.getElementById("est-wa");
    function fmt(n) { return Math.round(n).toLocaleString("fr-FR").replace(/,/g, " "); }
    function calc() {
      var footprint = parseFloat(document.getElementById("est-footprint").value) || 0;
      var floors = parseInt(document.getElementById("est-floors").value, 10) || 1;
      var basement = document.getElementById("est-basement").checked;
      var level = (est.querySelector("input[name=level]:checked") || {}).value || "moyen";
      var area = footprint * floors + (basement ? footprint : 0);
      var unit = PRICES[level];
      var mid = area * unit, low = mid * 0.85, high = mid * 1.15;
      document.getElementById("est-area").textContent = fmt(area) + " م²";
      document.getElementById("est-unit").textContent = fmt(unit) + " درهم/م² (±15%)";
      document.getElementById("est-range").textContent =
        area > 0 ? fmt(low) + " – " + fmt(high) + " درهم" : "—";
      if (waBtn) {
        waBtn.href = waLink(
          "سلام، جربت حاسبة الموقع: مساحة مغطاة " + fmt(area) + " م²، مستوى " + level +
          "، تقدير الأشغال الكبرى " + fmt(low) + " – " + fmt(high) +
          " درهم. بغيت devis مكتوب ومفصّل بعد المعاينة."
        );
      }
      if (out) out.hidden = area <= 0;
    }
    est.addEventListener("input", calc);
    est.addEventListener("change", calc);
    calc();
  }
})();
