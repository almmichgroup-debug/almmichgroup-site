
/* ============ JOURNEY — SCROLL-DRIVEN SVG CONSTRUCTION + PAGE PROGRESS + STATS COUNT-UP ============ */
(function(){
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var progressEl = document.getElementById("scrollProgress");
  var journeySec = document.getElementById("journey");
  var track = document.getElementById("journeyTrack");
  var scene = document.querySelector(".journey-scene");
  var stages = document.querySelectorAll(".j-stage");
  var stepItems = document.querySelectorAll("#journeySteps li");
  var countEl = document.getElementById("journeyCount");
  var barEl = document.getElementById("journeyBar");
  var current = 1;

  /* --- Prepare every animated SVG element --- */
  var animEls = [];
  if (scene){
    var nodes = scene.querySelectorAll("[data-anim]");
    for (var i = 0; i < nodes.length; i++){
      var el = nodes[i];
      var item = {
        el: el,
        type: el.getAttribute("data-anim"),
        start: parseFloat(el.getAttribute("data-start")) || 0,
        end: parseFloat(el.getAttribute("data-end")) || 1,
        target: parseFloat(el.getAttribute("data-o") || "1"),
        len: 0
      };
      if (item.type === "rise" || item.type === "grow"){
        el.style.transformBox = "fill-box";
        el.style.transformOrigin = "50% 100%";
      }
      if (item.type === "draw" && el.getTotalLength){
        try {
          item.len = el.getTotalLength();
          el.style.strokeDasharray = item.len;
          el.style.strokeDashoffset = item.len;
          /* A dash-hidden stroke does NOT hide the fill: filled shapes (window
             panes) would float as dark squares before their turn. Keep the
             fill transparent and fade it in with the drawing progress. */
          el.style.fillOpacity = "0";
        } catch (e) { item.type = "fade"; }
      }
      animEls.push(item);
    }
  }

  function localT(item, p){
    if (p <= item.start) return 0;
    if (p >= item.end) return 1;
    return (p - item.start) / (item.end - item.start);
  }
  function applyAnim(item, p){
    var t = localT(item, p), el = item.el;
    if (item.type === "draw"){
      el.style.strokeDashoffset = item.len * (1 - t);
      el.style.fillOpacity = t;
    } else if (item.type === "fade"){
      el.style.opacity = t * item.target;
    } else if (item.type === "fadeout"){
      el.style.opacity = 1 - t;
    } else if (item.type === "rise"){
      el.style.opacity = t;
      el.style.transform = "scaleY(" + t + ")";
    } else if (item.type === "grow"){
      el.style.opacity = t;
      el.style.transform = "scale(" + (0.55 + 0.45 * t) + ")";
    } else if (item.type === "drop"){
      el.style.opacity = t;
      el.style.transform = "translateY(" + (-30 * (1 - t)) + "px)";
    }
  }
  function applyScene(p){
    for (var i = 0; i < animEls.length; i++) applyAnim(animEls[i], p);
  }

  function setStage(n){
    current = n;
    stages.forEach(function(s){ s.classList.toggle("active", parseInt(s.getAttribute("data-jn"), 10) === n); });
    stepItems.forEach(function(li){
      var v = parseInt(li.getAttribute("data-jn"), 10);
      li.classList.toggle("active", v === n);
      li.classList.toggle("done", v < n);
    });
    if (countEl) countEl.textContent = ("0" + n).slice(-2);
  }

  if (reduced){
    /* Static fallback: completed villa, every stage readable, no scroll-jacking */
    if (journeySec) journeySec.classList.add("static");
    applyScene(1);
    stages.forEach(function(s){ s.classList.add("active"); });
    stepItems.forEach(function(li, idx){
      li.classList.toggle("active", idx === stepItems.length - 1);
      li.classList.toggle("done", idx < stepItems.length - 1);
    });
    if (countEl) countEl.textContent = "05";
    if (barEl) barEl.style.width = "100%";
  } else {
    var ticking = false;
    var update = function(){
      ticking = false;
      if (progressEl){
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var y = window.scrollY || window.pageYOffset;
        progressEl.style.width = (max > 0 ? (y / max * 100) : 0) + "%";
      }
      if (track){
        var r = track.getBoundingClientRect();
        var total = track.offsetHeight - window.innerHeight;
        var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        if (barEl) barEl.style.width = (p * 100) + "%";
        /* Slight head start so each stage's drawing is already well under way
           while its caption is on screen (foundations visible in stage 01) */
        applyScene(Math.min(1, p * 1.08));
        var n = Math.min(5, Math.floor(p * 5) + 1);
        if (n !== current) setStage(n);
      }
    };
    var onScroll = function(){ if (!ticking){ ticking = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    /* Capture phase: also catches scrolling of any inner container (app webviews) */
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    /* Safety net: while the track is on screen, keep the scene in sync every
       frame even if no scroll event reaches the window at all. */
    if (track && "IntersectionObserver" in window){
      var loopId = null;
      var loop = function(){ update(); loopId = requestAnimationFrame(loop); };
      var vio = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if (e.isIntersecting && loopId === null){ loopId = requestAnimationFrame(loop); }
          else if (!e.isIntersecting && loopId !== null){ cancelAnimationFrame(loopId); loopId = null; }
        });
      }, { rootMargin: "25% 0px 25% 0px" });
      vio.observe(track);
    }
    update();
  }

  /* --- Stats count-up on entry --- */
  var statNums = document.querySelectorAll(".jstat b[data-count]");
  function formatStat(el, v){
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var pad = parseInt(el.getAttribute("data-pad") || "0", 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var s = dec > 0 ? v.toFixed(dec) : String(Math.round(v));
    if (pad > 0 && dec === 0){ while (s.length < pad) s = "0" + s; }
    return s + suffix;
  }
  function runCount(el){
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    if (reduced){ el.textContent = formatStat(el, target); return; }
    var t0 = null, dur = 1500;
    var stepFn = function(ts){
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = formatStat(el, target * eased);
      if (k < 1) requestAnimationFrame(stepFn);
    };
    requestAnimationFrame(stepFn);
  }
  if (statNums.length){
    if ("IntersectionObserver" in window && !reduced){
      var so = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if (e.isIntersecting){ runCount(e.target); so.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      statNums.forEach(function(el){ so.observe(el); });
    } else {
      statNums.forEach(runCount);
    }
  }
})();
