
/* === JOURNEY 3D — interactive villa build (Three.js, lazy-loaded) ===
   The 2D SVG scene stays the placeholder and the fallback: this module only
   loads three.js when the section nears the viewport, and only hides the SVG
   after the WebGL canvas has initialised successfully. The render loop runs
   only while the section is on screen (and the tab visible). */
(function(){
  "use strict";
  var sceneEl = document.querySelector(".journey-scene");
  var track = document.getElementById("journeyTrack");
  var section = document.getElementById("journey");
  var box3d = document.getElementById("journey3d");
  var hint = document.getElementById("journey3dHint");
  if (!sceneEl || !track || !box3d) return;
  /* Reduced motion: the existing code switches the section to its static
     fallback — keep the 2D version there, never start 3D. */
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (section && section.classList.contains("static")) return;

  var started = false;
  function nearViewport(){
    var r = track.getBoundingClientRect();
    return r.top < window.innerHeight + 600 && r.bottom > -600;
  }
  function kick(){
    if (started) return;
    /* JOURNEY 3D ULTRA chain: while the ES-module scene is pending, hold v1 back;
       it is released only if the module path fails (window.__J3D_ULT_FAILED). */
    if (window.__J3D_ULT && !window.__J3D_ULT_FAILED){ window.__J3D_v1kick = kick; return; }
    started = true;
    loadThree(init3D);
  }
  function loadThree(cb){
    if (window.THREE){ cb(); return; }
    var s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    s.async = true;
    s.onload = function(){ if (window.THREE) cb(); };
    s.onerror = function(){ /* keep the 2D scene */ };
    document.head.appendChild(s);
  }
  if ("IntersectionObserver" in window){
    var lio = new IntersectionObserver(function(entries){
      for (var i = 0; i < entries.length; i++){
        if (entries[i].isIntersecting){ kick(); lio.disconnect(); break; }
      }
    }, { rootMargin: "600px 0px 600px 0px" });
    lio.observe(track);
  } else {
    var onScr = function(){ if (nearViewport()){ kick(); window.removeEventListener("scroll", onScr); } };
    window.addEventListener("scroll", onScr, { passive: true });
    onScr();
  }

  function init3D(){
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) { return; }
    if (!renderer) return;
    try { if (!renderer.getContext()) return; } catch (e2) { return; }

    var W = box3d.clientWidth || sceneEl.clientWidth || 800;
    var H = box3d.clientHeight || sceneEl.clientHeight || 450;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    box3d.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 200);

    /* ---------- lights ---------- */
    var hemi = new THREE.HemisphereLight(0xdfeee6, 0x0b3d2e, 0.75);
    scene.add(hemi);
    var sun = new THREE.DirectionalLight(0xfff2d8, 0.95);
    sun.position.set(9, 15, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
    sun.shadow.camera.far = 45;
    sun.shadow.bias = -0.0006;
    scene.add(sun);
    var innerLight = new THREE.PointLight(0xffb84d, 0, 0, 1);
    innerLight.position.set(0, 3.6, 0);
    scene.add(innerLight);
    var lampLight = new THREE.PointLight(0xffc766, 0, 16, 1);
    lampLight.position.set(0, 2.5, 5.6);
    scene.add(lampLight);

    /* Dusk dome (fades in at stage 5, surrounds everything) */
    var domeMat = new THREE.MeshBasicMaterial({ color: 0x04101c, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false });
    var dome = new THREE.Mesh(new THREE.SphereGeometry(46, 20, 12), domeMat);
    dome.renderOrder = -1;
    scene.add(dome);

    /* ---------- materials ---------- */
    function std(c, r, m){ return new THREE.MeshStandardMaterial({ color: c, roughness: (r == null ? 0.9 : r), metalness: (m || 0) }); }
    var M = {
      ground:   std(0x0e4a34, 1),
      concrete: std(0xc9cec6, 0.92),
      concDark: std(0x99a198, 0.95),
      gold:     std(0xc9a227, 0.35, 0.65),
      goldSoft: std(0xe8c97a, 0.4, 0.5),
      cream:    std(0xf5f0e8, 0.95),
      trav:     std(0xd8c3a5, 0.85),
      zelA:     std(0x1f7a6d, 0.35, 0.1),
      zelB:     std(0x2a9d8f, 0.35, 0.1),
      wood:     std(0x8a5a2b, 0.7),
      leaf:     std(0x2f6b3a, 0.9),
      water:    std(0x35749e, 0.12, 0.35),
      darkMetal: std(0x2c3430, 0.5, 0.6)
    };
    var glassMat = new THREE.MeshStandardMaterial({ color: 0xa8d8e6, roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.55, emissive: 0xffb84d, emissiveIntensity: 0, side: THREE.DoubleSide });
    var lineMat = new THREE.LineBasicMaterial({ color: 0xc9a227, transparent: true, opacity: 0.45 });

    /* ---------- helpers ---------- */
    var world = new THREE.Group();
    scene.add(world);
    function B(w, h, d, mat){ /* box whose origin sits at its bottom centre */
      var g = new THREE.BoxGeometry(w, h, d);
      g.translate(0, h / 2, 0);
      var mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = true; mesh.receiveShadow = true;
      return mesh;
    }
    function reg(items, mesh, mode, delay){
      mesh.userData.mode = mode || "y";
      mesh.userData.delay = delay || 0;
      items.push(mesh);
      return mesh;
    }
    function edges(mesh){
      var e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), lineMat);
      mesh.add(e);
    }
    function clamp01(v){ return v < 0 ? 0 : (v > 1 ? 1 : v); }
    function easeOut(t){ return 1 - Math.pow(1 - t, 3); }
    function applyItems(items, t){
      for (var i = 0; i < items.length; i++){
        var m = items[i], d = m.userData.delay || 0;
        var ti = easeOut(clamp01((t - d) / (1 - d || 1)));
        m.visible = ti > 0.002;
        var s = Math.max(ti, 0.0001), md = m.userData.mode;
        if (md === "y") m.scale.set(1, s, 1);
        else if (md === "x") m.scale.set(s, 1, 1);
        else if (md === "z") m.scale.set(1, 1, s);
        else if (md === "xz") m.scale.set(s, 1, s);
        else m.scale.set(s, s, s);
      }
    }
    function winT(p, a, b){ return clamp01((p - a) / (b - a)); }

    /* ---------- stage groups ---------- */
    var g1 = [], g2 = [], g3 = [], g4 = []; /* build items per stage */
    var COLX = [-3.6, 0, 3.6], COLZ = [-2.2, 2.2];

    /* --- Stage 1: terrain + footings + grade beams --- */
    var ground = B(17.5, 0.3, 14, M.ground);
    ground.position.set(0, -0.3, 0); ground.castShadow = false;
    world.add(reg(g1, ground, "xz", 0));
    var fi = 0;
    for (var a = 0; a < COLX.length; a++) for (var b = 0; b < COLZ.length; b++){
      var pad = B(1.5, 0.5, 1.5, M.concrete);
      pad.position.set(COLX[a], 0, COLZ[b]);
      world.add(reg(g1, pad, "xyz", 0.08 * fi)); fi++;
    }
    for (var c = 0; c < COLZ.length; c++){
      var lb = B(8.7, 0.35, 0.4, M.concDark);
      lb.position.set(0, 0.15, COLZ[c]);
      world.add(reg(g1, lb, "x", 0.3 + 0.1 * c));
    }
    for (var d2 = 0; d2 < COLX.length; d2++){
      var lb2 = B(0.4, 0.35, 4.4, M.concDark);
      lb2.position.set(COLX[d2], 0.15, 0);
      world.add(reg(g1, lb2, "z", 0.35 + 0.08 * d2));
    }

    /* --- Stage 2: columns, beams, slabs (2 floors) --- */
    var FLOOR = [0.5, 3.8]; /* base Y of floor 1 and 2 */
    for (var f = 0; f < 2; f++){
      var by = FLOOR[f], dl = f * 0.4;
      for (var a2 = 0; a2 < COLX.length; a2++) for (var b2 = 0; b2 < COLZ.length; b2++){
        var col = B(0.35, 3.0, 0.35, M.concrete);
        col.position.set(COLX[a2], by, COLZ[b2]);
        world.add(reg(g2, col, "y", dl + 0.05 * a2));
      }
      for (var c2 = 0; c2 < COLZ.length; c2++){
        var bm = B(7.55, 0.5, 0.3, M.concrete);
        bm.position.set(0, by + 2.5, COLZ[c2]);
        world.add(reg(g2, bm, "x", dl + 0.25));
      }
      for (var d3 = 0; d3 < COLX.length; d3++){
        var bm2 = B(0.3, 0.5, 4.75, M.concrete);
        bm2.position.set(COLX[d3], by + 2.5, 0);
        world.add(reg(g2, bm2, "z", dl + 0.3));
      }
      var slab = B(8.6, 0.3, 6.4, M.concrete);
      slab.position.set(0, by + 3.0, 0);
      edges(slab);
      world.add(reg(g2, slab, "xz", dl + 0.35));
    }

    /* --- Stage 3: walls with openings, roof parapet --- */
    function wallRun(len, h, t, mat, openings, archMat){
      var grp = new THREE.Group();
      var items = [];
      var sorted = openings.slice().sort(function(p, q){ return p.c - q.c; });
      var cursor = -len / 2, i, op;
      function seg(w, x, y, hh, mode, dl){
        if (w <= 0.01 || hh <= 0.01) return;
        var s = B(w, hh, t, mat);
        s.position.set(x, y, 0);
        grp.add(reg(items, s, mode, dl));
      }
      for (i = 0; i < sorted.length; i++){
        op = sorted[i];
        seg(op.c - op.w / 2 - cursor, cursor + (op.c - op.w / 2 - cursor) / 2, 0, h, "y", 0.05 * i);
        seg(op.w, op.c, op.top, h - op.top, "x", 0.25 + 0.05 * i);          /* lintel */
        if (op.sill > 0) seg(op.w, op.c, 0, op.sill, "x", 0.15 + 0.05 * i); /* sill */
        if (op.arch){
          var tor = new THREE.Mesh(new THREE.TorusGeometry(op.w / 2, 0.055, 8, 24, Math.PI), archMat);
          tor.position.set(op.c, op.top, t / 2 + 0.03);
          grp.add(reg(items, tor, "y", 0.35 + 0.05 * i));
        }
        cursor = op.c + op.w / 2;
      }
      seg(len / 2 - cursor, cursor + (len / 2 - cursor) / 2, 0, h, "y", 0.3);
      grp.userData.items = items;
      return grp;
    }
    var glassPanes = [];
    function glassFor(grp, openings){
      for (var i = 0; i < openings.length; i++){
        var op = openings[i];
        var gh = op.top - op.sill;
        var gg = new THREE.PlaneGeometry(op.w - 0.06, gh);
        gg.translate(0, gh / 2, 0);
        var pane = new THREE.Mesh(gg, glassMat);
        pane.position.set(op.c, op.sill, 0);
        grp.add(pane); glassPanes.push(pane);
        if (op.arch){
          var disc = new THREE.Mesh(new THREE.CircleGeometry(op.w / 2 - 0.03, 24, -Math.PI / 2, Math.PI), glassMat);
          disc.position.set(op.c, op.top, 0);
          grp.add(disc); glassPanes.push(disc);
        }
      }
    }
    var FRONT_OPS_1 = [ { c: -2.7, w: 1.3, sill: 0.7, top: 2.9, arch: true },
                        { c: 0,    w: 1.6, sill: 0,   top: 2.6, arch: true },
                        { c: 2.7,  w: 1.3, sill: 0.7, top: 2.9, arch: true } ];
    var FRONT_OPS_2 = [ { c: -2.7, w: 1.3, sill: 0.8, top: 2.8, arch: true },
                        { c: 0,    w: 1.3, sill: 0.8, top: 2.8, arch: true },
                        { c: 2.7,  w: 1.3, sill: 0.8, top: 2.8, arch: true } ];
    var SIDE_OPS = [ { c: 0, w: 1.3, sill: 0.85, top: 2.35, arch: false } ];
    var BACK_OPS = [ { c: -2.0, w: 1.2, sill: 0.9, top: 2.3, arch: false },
                     { c: 2.0,  w: 1.2, sill: 0.9, top: 2.3, arch: false } ];
    var wallGroups = [];
    function addWall(ops, x, y, z, ry){
      var w = wallRun(ops.len, 3.0, 0.25, M.cream, ops.list, M.gold);
      w.position.set(x, y, z); w.rotation.y = ry;
      world.add(w); wallGroups.push(w);
      return w;
    }
    for (var f3 = 0; f3 < 2; f3++){
      var by3 = FLOOR[f3];
      var front = addWall({ len: 8.25, list: f3 === 0 ? FRONT_OPS_1 : FRONT_OPS_2 }, 0, by3, 2.95, 0);
      var back  = addWall({ len: 8.25, list: BACK_OPS }, 0, by3, -2.95, Math.PI);
      var sideL = addWall({ len: 5.65, list: SIDE_OPS }, -4.0, by3, 0, Math.PI / 2);
      var sideR = addWall({ len: 5.65, list: SIDE_OPS }, 4.0, by3, 0, -Math.PI / 2);
      if (f3 === 0){ glassFor(front, FRONT_OPS_1); } else { glassFor(front, FRONT_OPS_2); }
      glassFor(back, BACK_OPS); glassFor(sideL, SIDE_OPS); glassFor(sideR, SIDE_OPS);
    }
    /* parapet + gold coping */
    var par = [ [8.6, 0.25, 0, 7.1, 3.05, "x"], [8.6, 0.25, 0, 7.1, -3.05, "x"],
                [0.25, 6.4, -4.15, 7.1, 0, "z"], [0.25, 6.4, 4.15, 7.1, 0, "z"] ];
    for (var pi = 0; pi < par.length; pi++){
      var pp = B(par[pi][0], 0.6, par[pi][1], M.cream);
      pp.position.set(par[pi][2], par[pi][3], par[pi][4]);
      world.add(reg(g3, pp, par[pi][5], 0.55 + 0.06 * pi));
      var cp = B(par[pi][0] === 0.25 ? 0.34 : par[pi][0], 0.07, par[pi][1] === 0.25 ? 0.34 : par[pi][1], M.gold);
      cp.position.set(par[pi][2], par[pi][3] + 0.6, par[pi][4]);
      world.add(reg(g3, cp, par[pi][5], 0.7 + 0.06 * pi));
    }
    /* wall items join stage 3 with a floor stagger */
    for (var wg = 0; wg < wallGroups.length; wg++){
      var wItems = wallGroups[wg].userData.items;
      var base = (wg >= 4) ? 0.3 : 0;
      for (var wi = 0; wi < wItems.length; wi++){
        wItems[wi].userData.delay = Math.min(0.6, (wItems[wi].userData.delay || 0) + base);
        g3.push(wItems[wi]);
      }
    }
    /* glass panes belong to stage 4 but grow inside their wall groups */
    for (var gp = 0; gp < glassPanes.length; gp++) reg(g4, glassPanes[gp], "y", 0.05 * (gp % 5));

    /* --- Stage 4: finishes --- */
    var door = B(1.5, 2.55, 0.1, M.wood);
    door.position.set(0, 0.5, 2.95);
    world.add(reg(g4, door, "y", 0.1));
    var knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), M.gold);
    knob.position.set(0.55, 1.55, 3.06);
    world.add(reg(g4, knob, "xyz", 0.4));
    var zel1 = B(0.95, 2.3, 0.06, M.zelA); zel1.position.set(-1.85, 0.5, 3.1);
    world.add(reg(g4, zel1, "y", 0.15));
    var zel2 = B(0.95, 2.3, 0.06, M.zelB); zel2.position.set(1.85, 0.5, 3.1);
    world.add(reg(g4, zel2, "y", 0.2));
    var zelBand = B(7.6, 0.5, 0.06, M.zelA); zelBand.position.set(0, 3.92, 3.1);
    world.add(reg(g4, zelBand, "x", 0.25));
    var travBand = B(8.35, 0.34, 0.06, M.trav); travBand.position.set(0, 3.46, 3.1);
    world.add(reg(g4, travBand, "x", 0.3));
    /* pool */
    var poolBase = B(3.8, 0.35, 5.0, M.trav); poolBase.position.set(6.3, 0, 1.0);
    world.add(reg(g4, poolBase, "y", 0.35));
    var waterGeo = new THREE.PlaneGeometry(3.3, 4.5); waterGeo.rotateX(-Math.PI / 2);
    var water = new THREE.Mesh(waterGeo, M.water); water.position.set(6.3, 0.36, 1.0); water.receiveShadow = true;
    world.add(reg(g4, water, "xz", 0.5));
    /* planters */
    for (var pl = 0; pl < 2; pl++){
      var px = pl === 0 ? -5.4 : 5.4;
      var pot = B(0.9, 0.5, 0.9, M.trav); pot.position.set(px, 0, 4.6);
      world.add(reg(g4, pot, "y", 0.4 + 0.08 * pl));
      var bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58, 0), M.leaf);
      bush.position.set(px, 0.98, 4.6); bush.castShadow = true;
      world.add(reg(g4, bush, "xyz", 0.55 + 0.08 * pl));
    }
    /* garden lamps (glow driven by stage 5) */
    var lampHeadMat = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc766, emissiveIntensity: 0.15, roughness: 0.4 });
    for (var lm = 0; lm < 2; lm++){
      var lx = lm === 0 ? -5.6 : 5.6;
      var poleGeo = new THREE.CylinderGeometry(0.05, 0.07, 2.6, 8); poleGeo.translate(0, 1.3, 0);
      var pole = new THREE.Mesh(poleGeo, M.darkMetal); pole.position.set(lx, 0, 5.4); pole.castShadow = true;
      world.add(reg(g4, pole, "y", 0.45 + 0.07 * lm));
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), lampHeadMat);
      head.position.set(lx, 2.72, 5.4);
      world.add(reg(g4, head, "xyz", 0.6 + 0.07 * lm));
    }

    /* --- Crane (stages 1–3, fades out before stage 5) --- */
    var craneMat = std(0x8a6d1f, 0.5, 0.6); craneMat.transparent = true;
    var craneMat2 = std(0x5c4a14, 0.55, 0.55); craneMat2.transparent = true;
    var craneConc = std(0x99a198, 0.95); craneConc.transparent = true;
    var craneMats = [craneMat, craneMat2, craneConc];
    var crane = new THREE.Group();
    crane.position.set(7.4, 0, -4.4);
    var cbase = B(1.3, 0.4, 1.3, craneConc); crane.add(cbase);
    var mast = B(0.42, 11.2, 0.42, craneMat); mast.position.y = 0.4; mast.castShadow = false; crane.add(mast);
    var jib = B(8.2, 0.3, 0.3, craneMat);
    jib.position.set(-5.6, 11.35, 0); jib.castShadow = false; crane.add(jib);
    var cjib = B(2.4, 0.3, 0.3, craneMat2); cjib.position.set(1.35, 11.35, 0); cjib.castShadow = false; crane.add(cjib);
    var apex = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.3, 4), craneMat);
    apex.position.set(0, 12.2, 0); crane.add(apex);
    var tieGeo = new THREE.BoxGeometry(5.4, 0.05, 0.05);
    var tie = new THREE.Mesh(tieGeo, craneMat2);
    tie.position.set(-2.6, 12.05, 0); tie.rotation.z = 0.24; crane.add(tie);
    var cableGeo = new THREE.CylinderGeometry(0.022, 0.022, 3.8, 6); cableGeo.translate(0, -1.9, 0);
    var cable = new THREE.Mesh(cableGeo, craneMat2); cable.position.set(-4.6, 11.3, 0); crane.add(cable);
    var load = B(1.7, 0.28, 1.25, craneConc); load.position.set(-5.45, 6.6, -0.62); load.castShadow = false; crane.add(load);
    world.add(crane);

    /* ---------- interaction: drag to orbit + idle auto-rotate ---------- */
    var sticky = track.querySelector(".journey-sticky") || sceneEl;
    var azT = 0.62, az = azT, tiltT = 0.35, tilt = tiltT;
    var lastTouch = 0, dragging = false, lastX = 0, lastY = 0;
    sticky.addEventListener("pointerdown", function(e){
      if (e.target && e.target.closest && e.target.closest("a,button,input,textarea,select")) return;
      dragging = true; lastX = e.clientX; lastY = e.clientY; lastTouch = performance.now();
    });
    window.addEventListener("pointermove", function(e){
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY; lastTouch = performance.now();
      if (Math.abs(dx) >= Math.abs(dy)) azT -= dx * 0.0052;
      tiltT = Math.max(0, Math.min(1, tiltT - dy * 0.0028));
    }, { passive: true });
    window.addEventListener("pointerup", function(){ dragging = false; });
    window.addEventListener("pointercancel", function(){ dragging = false; });

    /* ---------- sizing ---------- */
    function fit(){
      var w = box3d.clientWidth || sceneEl.clientWidth || W;
      var h = box3d.clientHeight || sceneEl.clientHeight || H;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(box3d);
    window.addEventListener("resize", fit);

    /* ---------- progress + render loop (pauses off-screen) ---------- */
    function progress(){
      var r = track.getBoundingClientRect();
      var total = track.offsetHeight - window.innerHeight;
      return total > 0 ? clamp01(-r.top / total) : 0;
    }
    var pS = progress();
    var inView = false, rafId = null, lastTs = 0;
    function frame(ts){
      if (!inView || document.hidden){ rafId = null; return; }
      rafId = requestAnimationFrame(frame);
      var dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
      lastTs = ts;
      var p = progress();
      pS += (p - pS) * Math.min(1, dt * 7 + 0.04);
      if (Math.abs(p - pS) < 0.0004) pS = p;
      applyItems(g1, winT(pS, 0.0, 0.15));
      applyItems(g2, winT(pS, 0.13, 0.37));
      applyItems(g3, winT(pS, 0.35, 0.57));
      applyItems(g4, winT(pS, 0.55, 0.77));
      var dusk = winT(pS, 0.75, 0.96);
      domeMat.opacity = dusk * 0.88;
      sun.intensity = 0.95 - 0.65 * dusk;
      hemi.intensity = 0.75 - 0.37 * dusk;
      glassMat.emissiveIntensity = dusk * 1.35;
      innerLight.intensity = dusk * 2.0;
      lampLight.intensity = dusk * 0.85;
      lampHeadMat.emissiveIntensity = 0.15 + dusk * 2.2;
      var cOp = 1 - winT(pS, 0.58, 0.72);
      crane.visible = cOp > 0.02;
      if (crane.visible) for (var cm = 0; cm < craneMats.length; cm++) craneMats[cm].opacity = cOp;
      if (!dragging && ts - lastTouch > 2600) azT += dt * 0.05;
      az += (azT - az) * Math.min(1, dt * 8 + 0.05);
      tilt += (tiltT - tilt) * Math.min(1, dt * 8 + 0.05);
      var aspect = camera.aspect || 1;
      var radius = aspect >= 1 ? 15.5 : Math.min(27, 15.5 / Math.pow(aspect, 0.75));
      camera.position.set(Math.sin(az) * radius, 3.4 + tilt * 5.4, Math.cos(az) * radius);
      camera.lookAt(0, 2.7, 0);
      renderer.render(scene, camera);
    }
    function play(){ if (rafId === null && inView && !document.hidden) rafId = requestAnimationFrame(frame); }
    if ("IntersectionObserver" in window){
      new IntersectionObserver(function(entries){
        for (var i = 0; i < entries.length; i++){
          inView = entries[i].isIntersecting;
          if (inView) play();
        }
      }, { rootMargin: "10% 0px 10% 0px" }).observe(sceneEl);
    } else {
      inView = true; play();
    }
    document.addEventListener("visibilitychange", function(){ if (!document.hidden) play(); });

    /* Success: swap the 2D placeholder for the live 3D scene */
    var svg = sceneEl.querySelector("svg");
    if (svg) svg.style.display = "none";
    box3d.hidden = false;
    box3d.classList.add("on");
    sticky.classList.add("j3d-clean");
    if (hint) hint.hidden = false;
    fit();
    play();
  }
})();

