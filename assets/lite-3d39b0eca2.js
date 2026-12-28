
/* === JOURNEY 3D ULTRA — state-of-the-art villa build (Three.js 0.170, ES modules) ===
   Fallback chain: this module (WebGL2) -> the r128 UMD scene above (held back by
   window.__J3D_ULT until this module succeeds or fails) -> the 2D SVG.
   Loads lazily when the section nears; render loop pauses fully off-screen. */
(function(){
  "use strict";
  window.__J3D_moduleAlive = true;
  var sceneEl = document.querySelector(".journey-scene");
  var track = document.getElementById("journeyTrack");
  var section = document.getElementById("journey");
  var box3d = document.getElementById("journey3d");
  var hint = document.getElementById("journey3dHint");
  if (!sceneEl || !track || !box3d) return;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function fallback(){
    if (window.__J3D_ULT_OK) return;
    window.__J3D_ULT_FAILED = true;
    if (window.__J3D_v1kick) window.__J3D_v1kick();
  }
  if (reduced || (section && section.classList.contains("static"))){ fallback(); return; }
  if (!box3d.hidden) return; /* v1 already live (sync-kick browsers): leave it alone */
  var started = false, watchdog = null;
  function nearViewport(){
    var r = track.getBoundingClientRect();
    return r.top < window.innerHeight + 600 && r.bottom > -600;
  }
  function begin(){
    if (started) return;
    started = true;
    watchdog = setTimeout(function(){ if (!window.__J3D_ULT_OK) fallback(); }, 14000);
    startUltra().then(function(ok){ if (!ok) fallback(); }, function(){ fallback(); });
  }
  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){
      for (var i = 0; i < es.length; i++) if (es[i].isIntersecting){ begin(); io.disconnect(); break; }
    }, { rootMargin: "600px 0px 600px 0px" });
    io.observe(track);
  } else {
    var onScr2 = function(){ if (nearViewport()){ begin(); window.removeEventListener("scroll", onScr2); } };
    window.addEventListener("scroll", onScr2, { passive: true });
  }
  if (nearViewport()) begin();

  async function startUltra(){
    var THREE;
    try { THREE = await import("three"); } catch (e) { return false; }
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch (e) { return false; }
    if (!renderer || !renderer.getContext()) return false;
    if (window.WebGL2RenderingContext && !(renderer.getContext() instanceof window.WebGL2RenderingContext)) return false;

    var W = box3d.clientWidth || sceneEl.clientWidth || 800;
    var H = box3d.clientHeight || sceneEl.clientHeight || 450;
    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(DPR);
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    box3d.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 260);

    /* Image-based lighting: PMREM RoomEnvironment (graceful if the addon fails) */
    try {
      var envMod = await import("three/addons/environments/RoomEnvironment.js");
      var pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new envMod.RoomEnvironment(), 0.04).texture;
      if ("environmentIntensity" in scene) scene.environmentIntensity = 0.5;
      pmrem.dispose();
    } catch (e) { /* continue without IBL */ }

    /* ---------------- procedural textures (seeded, zero external assets) ---------------- */
    var seed = 11;
    function rnd(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function cnv(s){ var c = document.createElement("canvas"); c.width = c.height = s; return [c, c.getContext("2d")]; }
    function tex(c, rx, ry, srgb){
      var t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx || 1, ry || 1);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }
    function grain(x, base, cols, n, aMax, sMax){
      x.fillStyle = base; x.fillRect(0, 0, 512, 512);
      for (var i = 0; i < n; i++){
        x.fillStyle = cols[(rnd() * cols.length) | 0];
        x.globalAlpha = 0.05 + rnd() * aMax;
        var s = 1 + rnd() * sMax;
        x.fillRect(rnd() * 512, rnd() * 512, s, s * (0.5 + rnd()));
      }
      x.globalAlpha = 1;
    }
    /* concrete with formwork board marks, tie holes and stains */
    var cConc = cnv(512), x = cConc[1];
    grain(x, "#c6cabe", ["#b7bcb0", "#d2d6cc", "#a9aea2", "#bfc4b9"], 2600, 0.16, 7);
    x.globalAlpha = 0.5; x.strokeStyle = "#8f948a"; x.lineWidth = 2;
    for (var b = 0; b <= 512; b += 86){ x.beginPath(); x.moveTo(0, b); x.lineTo(512, b); x.stroke(); }
    x.globalAlpha = 0.55; x.fillStyle = "#83887f";
    for (var ty = 43; ty < 512; ty += 86) for (var tx = 64; tx < 512; tx += 128){ x.beginPath(); x.arc(tx, ty, 5, 0, 7); x.fill(); }
    x.globalAlpha = 0.11; x.fillStyle = "#6d7268";
    for (var st = 0; st < 34; st++){ x.fillRect(rnd() * 512, rnd() * 300, 3 + rnd() * 8, 60 + rnd() * 190); }
    x.globalAlpha = 1;
    /* cream render, fine grain + low-frequency mottling (tonal variation that reads at distance) */
    var cCream = cnv(512); grain(cCream[1], "#f0e9da", ["#e6ddc9", "#f7f2e6", "#ded2ba"], 5200, 0.16, 3);
    (function(){ var x = cCream[1];
      for (var i = 0; i < 46; i++){
        x.globalAlpha = 0.05 + rnd() * 0.06;
        x.fillStyle = rnd() > 0.5 ? "#e0d2b4" : "#fbf6ec";
        x.beginPath(); x.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 90, 26 + rnd() * 60, rnd() * 3, 0, 7); x.fill();
      }
      x.globalAlpha = 1;
    })();
    /* travertine: veins + pits */
    var cTrav = cnv(512); x = cTrav[1];
    x.fillStyle = "#d9c6a6"; x.fillRect(0, 0, 512, 512);
    for (var v = 0; v < 34; v++){
      x.strokeStyle = v % 3 ? "rgba(178,150,110,.4)" : "rgba(240,228,200,.5)";
      x.lineWidth = 1 + rnd() * 2.4; x.beginPath();
      var yy = rnd() * 512; x.moveTo(0, yy);
      for (var px = 0; px <= 512; px += 64) x.lineTo(px, yy + Math.sin(px * 0.02 + v) * 5 + (rnd() - 0.5) * 6);
      x.stroke();
    }
    for (var pt = 0; pt < 700; pt++){ x.fillStyle = "rgba(150,124,90,.35)"; x.fillRect(rnd() * 512, rnd() * 512, 1.6, 1.6); }
    /* zellige tiles + matching roughness (tiles glossy, grout matte) */
    var cZel = cnv(512); x = cZel[1];
    var cZelR = cnv(512), xr = cZelR[1];
    var zelCols = ["#1d7a6c", "#24937f", "#17685c", "#2a9d8f", "#1f8a70", "#155e52"];
    x.fillStyle = "#22332c"; x.fillRect(0, 0, 512, 512);
    xr.fillStyle = "#c8c8c8"; xr.fillRect(0, 0, 512, 512);
    for (var zy = 0; zy < 8; zy++) for (var zx = 0; zx < 8; zx++){
      x.fillStyle = zelCols[(rnd() * zelCols.length) | 0];
      x.fillRect(zx * 64 + 2, zy * 64 + 2, 60, 60);
      x.fillStyle = "rgba(255,255,255,.10)"; x.fillRect(zx * 64 + 2, zy * 64 + 2, 60, 14);
      xr.fillStyle = "#1c1c1c"; xr.fillRect(zx * 64 + 2, zy * 64 + 2, 60, 60);
    }
    /* wood planks with grain + seams */
    var cWood = cnv(512); x = cWood[1];
    x.fillStyle = "#8a5a2b"; x.fillRect(0, 0, 512, 512);
    for (var wp = 0; wp < 4; wp++){
      x.fillStyle = ["#96632f", "#7e5226", "#8f5c2a", "#845428"][wp];
      x.fillRect(wp * 128, 0, 128, 512);
      for (var wg = 0; wg < 30; wg++){
        x.strokeStyle = "rgba(70,42,14," + (0.08 + rnd() * 0.15) + ")"; x.lineWidth = 1 + rnd() * 1.6;
        x.beginPath(); var wx = wp * 128 + 8 + rnd() * 112; x.moveTo(wx, 0);
        for (var wy = 0; wy <= 512; wy += 64) x.lineTo(wx + Math.sin(wy * 0.03 + wp + wg) * 3, wy);
        x.stroke();
      }
      x.fillStyle = "rgba(40,24,8,.85)"; x.fillRect(wp * 128, 0, 3, 512);
    }
    /* lawn + bare earth */
    var cLawn = cnv(512); grain(cLawn[1], "#3d7a35", ["#2f662b", "#4c8a3e", "#5b9a48", "#356e2f"], 9000, 0.25, 4);
    var cDirt = cnv(512); grain(cDirt[1], "#9a7f5c", ["#8a6f4e", "#ab8f66", "#7c6244", "#b89a6e"], 6000, 0.22, 6);
    /* water bump (animated offset) */
    var cWat = cnv(256); x = cWat[1];
    x.fillStyle = "#808080"; x.fillRect(0, 0, 256, 256);
    for (var wv = 0; wv < 46; wv++){
      x.strokeStyle = "rgba(" + (140 + (rnd() * 90) | 0) + "," + (140 + (rnd() * 90) | 0) + ",255,.5)";
      x.lineWidth = 1 + rnd() * 2; x.beginPath();
      var wy2 = rnd() * 256; x.moveTo(-10, wy2);
      for (var wx2 = 0; wx2 <= 266; wx2 += 32) x.lineTo(wx2, wy2 + Math.sin(wx2 * 0.05 + wv * 1.7) * 4);
      x.stroke();
    }
    /* moucharabieh lattice (alpha) */
    var cLat = cnv(256); x = cLat[1];
    x.fillStyle = "#000"; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = "#fff"; x.lineWidth = 15;
    for (var d = -256; d < 512; d += 64){
      x.beginPath(); x.moveTo(d, 0); x.lineTo(d + 256, 256); x.stroke();
      x.beginPath(); x.moveTo(d + 256, 0); x.lineTo(d, 256); x.stroke();
    }
    x.lineWidth = 22; x.strokeRect(0, 0, 256, 256);
    /* palm frond (colour + alpha in one canvas) */
    var cFrond = cnv(256); x = cFrond[1];
    x.clearRect(0, 0, 256, 256);
    x.strokeStyle = "#3f7a34"; x.lineWidth = 5;
    x.beginPath(); x.moveTo(8, 240); x.quadraticCurveTo(90, 120, 248, 26); x.stroke();
    for (var lf = 0; lf < 26; lf++){
      var lt = lf / 26, lx = 8 + 240 * lt * lt + 40 * lt, ly = 240 - 214 * lt;
      x.strokeStyle = lf % 2 ? "#4c8a3e" : "#356e2f"; x.lineWidth = 3.4;
      x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + 16 + lt * 8, ly + 44 - lt * 26); x.stroke();
      x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx - 20 + lt * 26, ly + 40 - lt * 20); x.stroke();
    }
    /* curtains: soft vertical folds */
    var cCurt = cnv(256); x = cCurt[1];
    for (var cf = 0; cf < 256; cf += 4){
      var sh = 0.5 + 0.5 * Math.sin(cf * 0.11);
      x.fillStyle = "rgb(" + (232 + sh * 18) + "," + (216 + sh * 16) + "," + (188 + sh * 14) + ")";
      x.fillRect(cf, 0, 4, 256);
    }
    /* glass sheen: soft diagonal band (used as roughnessMap -> one sharp reflection streak) */
    var cSheen = cnv(256); x = cSheen[1];
    x.fillStyle = "#8c8c8c"; x.fillRect(0, 0, 256, 256);
    var shg = x.createLinearGradient(0, 256, 256, 0);
    shg.addColorStop(0.30, "rgba(140,140,140,0)");
    shg.addColorStop(0.50, "rgba(10,10,10,0.95)");
    shg.addColorStop(0.70, "rgba(140,140,140,0)");
    x.fillStyle = shg; x.fillRect(0, 0, 256, 256);
    /* pool caustics: light web pattern painted on the pool floor */
    var cCaus = cnv(512); x = cCaus[1];
    x.fillStyle = "#124e6a"; x.fillRect(0, 0, 512, 512);
    for (var ci = 0; ci < 330; ci++){
      x.strokeStyle = "rgba(190,240,255," + (0.07 + rnd() * 0.18) + ")";
      x.lineWidth = 1 + rnd() * 2.2;
      x.beginPath(); x.arc(rnd() * 512, rnd() * 512, 6 + rnd() * 30, rnd() * 3, rnd() * 3 + 1.2 + rnd() * 2.4); x.stroke();
    }
    for (var cj = 0; cj < 84; cj++){
      x.strokeStyle = "rgba(235,252,255," + (0.14 + rnd() * 0.22) + ")";
      x.lineWidth = 1;
      x.beginPath(); x.arc(rnd() * 512, rnd() * 512, 3 + rnd() * 12, rnd() * 3, rnd() * 3 + 2 + rnd() * 3); x.stroke();
    }
    /* AO gradient strips: dark at the wall base fading up / dark under a slab fading down */
    var cAO = cnv(256); x = cAO[1];
    var aog = x.createLinearGradient(0, 256, 0, 0);
    aog.addColorStop(0, "rgba(10,14,10,0.85)"); aog.addColorStop(1, "rgba(10,14,10,0)");
    x.fillStyle = aog; x.fillRect(0, 0, 256, 256);
    var cAOt = cnv(256); x = cAOt[1];
    var aog2 = x.createLinearGradient(0, 0, 0, 256);
    aog2.addColorStop(0, "rgba(10,14,10,0.7)"); aog2.addColorStop(1, "rgba(10,14,10,0)");
    x.fillStyle = aog2; x.fillRect(0, 0, 256, 256);
    /* radial contact shadow (soft dark disc that grounds objects) */
    var cShad = cnv(256); x = cShad[1];
    var shd = x.createRadialGradient(128, 128, 10, 128, 128, 128);
    shd.addColorStop(0, "rgba(8,12,8,0.62)"); shd.addColorStop(0.7, "rgba(8,12,8,0.30)"); shd.addColorStop(1, "rgba(8,12,8,0)");
    x.fillStyle = shd; x.fillRect(0, 0, 256, 256);
    /* sky gradient (redrawn as the sun travels) */
    var cSky = cnv(512); 
    var skyTex = new THREE.CanvasTexture(cSky[0]);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    scene.background = skyTex;
    scene.fog = new THREE.Fog(0xd8c9a8, 42, 130);

    /* ---------------- lights ---------------- */
    var hemi = new THREE.HemisphereLight(0xdfeaf2, 0x39503f, 0.5);
    scene.add(hemi);
    var sun = new THREE.DirectionalLight(0xffcf9c, 2.3);
    sun.position.set(17, 6, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(window.innerWidth >= 1024 ? 2048 : 1024, window.innerWidth >= 1024 ? 2048 : 1024);
    sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
    sun.shadow.camera.near = 2; sun.shadow.camera.far = 80;
    sun.shadow.bias = -0.00035; sun.shadow.normalBias = 0.03;
    scene.add(sun); scene.add(sun.target);
    var innerLight = new THREE.PointLight(0xffb066, 0, 11, 1.8); innerLight.position.set(0, 2.6, 0.5); scene.add(innerLight);
    var lampLight = new THREE.PointLight(0xffc766, 0, 13, 1.8); lampLight.position.set(0, 2.3, 5.4); scene.add(lampLight);
    var poolLight = new THREE.PointLight(0x9fd8e8, 0, 7, 1.8); poolLight.position.set(9.6, 0.7, 0.5); scene.add(poolLight);

    /* stars (fade in at dusk) */
    var starGeo = new THREE.BufferGeometry();
    var starPos = new Float32Array(180 * 3);
    for (var si = 0; si < 180; si++){
      var th = rnd() * Math.PI * 2, ph = rnd() * Math.PI * 0.42;
      starPos[si * 3] = Math.cos(th) * Math.cos(ph) * 110;
      starPos[si * 3 + 1] = Math.sin(ph) * 110 + 4;
      starPos[si * 3 + 2] = Math.sin(th) * Math.cos(ph) * 110;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    var starMat = new THREE.PointsMaterial({ color: 0xf5f0e8, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
    scene.add(new THREE.Points(starGeo, starMat));

    /* ---------------- materials (MeshStandardMaterial everywhere) ---------------- */
    function std(o){ return new THREE.MeshStandardMaterial(o); }
    var concTex = tex(cConc[0], 1, 1, true), concBmp = tex(cConc[0], 1, 1, false);
    var M = {
      conc:  std({ map: concTex, bumpMap: concBmp, bumpScale: 1.0, roughness: 0.94 }),
      concD: std({ map: tex(cConc[0], 2, 1, true), color: 0xb9bcb2, roughness: 0.96 }),
      cream: std({ map: tex(cCream[0], 2, 1, true), bumpMap: tex(cCream[0], 2, 1, false), bumpScale: 0.55, roughness: 0.92 }),
      trav:  std({ map: tex(cTrav[0], 2, 1, true), bumpMap: tex(cTrav[0], 2, 1, false), bumpScale: 0.3, roughness: 0.8 }),
      zel:   std({ map: tex(cZel[0], 2, 2, true), roughnessMap: tex(cZelR[0], 2, 2, false), roughness: 1.0, envMapIntensity: 0.9 }),
      wood:  std({ map: tex(cWood[0], 1, 1, true), bumpMap: tex(cWood[0], 1, 1, false), bumpScale: 0.4, roughness: 0.72 }),
      woodD: std({ map: tex(cWood[0], 1, 2, true), color: 0xa8845c, roughness: 0.8 }),
      gold:  std({ color: 0xc9a227, roughness: 0.3, metalness: 1.0, envMapIntensity: 1.35 }),
      steel: std({ color: 0xb9bdc0, roughness: 0.42, metalness: 0.85 }),
      darkMetal: std({ color: 0x2e3532, roughness: 0.5, metalness: 0.7 }),
      rebar: std({ color: 0x6e4a38, roughness: 0.62, metalness: 0.6 }),
      dirt:  std({ map: tex(cDirt[0], 7, 7, true), bumpMap: tex(cDirt[0], 7, 7, false), bumpScale: 0.5, roughness: 1 }),
      lawn:  std({ map: tex(cLawn[0], 9, 9, true), bumpMap: tex(cLawn[0], 9, 9, false), bumpScale: 0.35, roughness: 1 }),
      sand:  std({ map: tex(cDirt[0], 2, 2, true), color: 0xe2c491, roughness: 1 }),
      leaf:  std({ color: 0x3f7a34, roughness: 0.9 }),
      trunk: std({ map: tex(cWood[0], 2, 3, true), color: 0xb59a78, roughness: 0.95 })
    };
    var glassMat = std({ color: 0xd6e6ee, roughness: 0.38, roughnessMap: tex(cSheen[0], 1, 1, false), metalness: 0.85, envMapIntensity: 2.1, transparent: true, opacity: 0.46, emissive: 0xffb066, emissiveIntensity: 0, side: THREE.DoubleSide });
    var waterTex = tex(cWat[0], 3, 3, false);
    var waterMat = std({ color: 0x2f7292, roughness: 0.05, metalness: 0.1, envMapIntensity: 2.0, bumpMap: waterTex, bumpScale: 1.4, transparent: true, opacity: 0.85 });
    /* pool floor (caustics), AO strips and contact-shadow discs */
    var causTex = tex(cCaus[0], 2, 4, true);
    var poolFloorMat = std({ map: causTex, roughness: 0.35, metalness: 0.05, envMapIntensity: 0.95 });
    var aoMat = new THREE.MeshBasicMaterial({ map: tex(cAO[0], 1, 1, false), transparent: true, depthWrite: false });
    var aoMatT = new THREE.MeshBasicMaterial({ map: tex(cAOt[0], 1, 1, false), transparent: true, depthWrite: false });
    function aoStrip(w, h, topDark){
      var g = new THREE.PlaneGeometry(w, h); g.translate(0, topDark ? -h / 2 : h / 2, 0);
      var m = new THREE.Mesh(g, topDark ? aoMatT : aoMat);
      m.renderOrder = 2; m.castShadow = false; m.receiveShadow = false;
      return m;
    }
    var shadTex = tex(cShad[0], 1, 1, false);
    function shadowDisc(w, d, op){
      var g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
      var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: shadTex, transparent: true, opacity: op, depthWrite: false }));
      m.renderOrder = 2; m.castShadow = false; m.receiveShadow = false;
      return m;
    }
    var latMat = std({ color: 0x7a5228, roughness: 0.7, alphaMap: tex(cLat[0], 1, 1, false), alphaTest: 0.45, side: THREE.DoubleSide });
    var frondTex = tex(cFrond[0], 1, 1, true);
    var frondMat = std({ map: frondTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 });
    var curtMat = std({ map: tex(cCurt[0], 1, 1, true), roughness: 0.95, transparent: true, opacity: 0.94, emissive: 0xffa860, emissiveIntensity: 0 });
    var netMat = std({ color: 0xe8641c, roughness: 0.8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    var lampHeadMat = std({ color: 0xffe2a8, emissive: 0xffc766, emissiveIntensity: 0.15, roughness: 0.4 });
    var solarMat = std({ color: 0x14263e, roughness: 0.22, metalness: 0.65, envMapIntensity: 1.4 });

    /* ---------------- helpers (v1 discipline, extended) ---------------- */
    var world = new THREE.Group(); scene.add(world);
    var boxGeoCache = {};
    function B(w, h, d, mat){
      var key = w + "x" + h + "x" + d;
      var g = boxGeoCache[key];
      if (!g){ g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); boxGeoCache[key] = g; }
      var mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = true; mesh.receiveShadow = true;
      return mesh;
    }
    function reg(items, mesh, mode, delay, span, until){
      mesh.userData.mode = mode || "y";
      mesh.userData.delay = delay || 0;
      if (span != null) mesh.userData.span = span;
      if (until != null) mesh.userData.until = until;
      items.push(mesh);
      return mesh;
    }
    function clamp01(v){ return v < 0 ? 0 : (v > 1 ? 1 : v); }
    function easeOut(t){ return 1 - Math.pow(1 - t, 3); }
    function applyItems(items, t){
      for (var i = 0; i < items.length; i++){
        var m = items[i], u = m.userData, d = u.delay || 0, sp = u.span != null ? u.span : (1 - d || 1);
        var ti = easeOut(clamp01((t - d) / sp));
        if (u.until != null && t > u.until) ti = 0;
        m.visible = ti > 0.002;
        var s = Math.max(ti, 0.0001), md = u.mode;
        if (md === "y") m.scale.set(1, s, 1);
        else if (md === "x") m.scale.set(s, 1, 1);
        else if (md === "z") m.scale.set(1, 1, s);
        else if (md === "xz") m.scale.set(s, 1, s);
        else m.scale.set(s, s, s);
      }
    }
    function winT(p, a, b){ return clamp01((p - a) / (b - a)); }

    /* ---------------- stage groups ---------------- */
    var g1 = [], g2 = [], g3 = [], g4 = [];
    var COLX = [-4.9, -1.65, 1.65, 4.9], COLZ = [-3.9, 3.9];
    var FLOOR = [0.45, 3.7]; /* slab-top heights: plinth + 3.0 m floor + 0.25 m slab */

    /* --- Stage 1: bare-earth plot, footings, grade beams --- */
    var dirt = B(34, 0.3, 26, M.dirt); dirt.position.set(0, -0.3, 0); dirt.castShadow = false;
    world.add(reg(g1, dirt, "xz", 0));
    var fi = 0;
    for (var a = 0; a < COLX.length; a++) for (var b = 0; b < COLZ.length; b++){
      var pad = B(1.7, 0.55, 1.7, M.conc); pad.position.set(COLX[a], 0, COLZ[b]);
      world.add(reg(g1, pad, "xyz", 0.07 * fi)); fi++;
    }
    for (var c = 0; c < COLZ.length; c++){
      var lb = B(10.6, 0.4, 0.45, M.concD); lb.position.set(0, 0.2, COLZ[c]);
      world.add(reg(g1, lb, "x", 0.3 + 0.1 * c));
    }
    for (var d2 = 0; d2 < COLX.length; d2++){
      var lb2 = B(0.45, 0.4, 7.8, M.concD); lb2.position.set(COLX[d2], 0.2, 0);
      world.add(reg(g1, lb2, "z", 0.36 + 0.07 * d2));
    }
    var plinth = B(11.4, 0.45, 9.4, M.concD); plinth.position.set(0, 0, 0);
    world.add(reg(g1, plinth, "xz", 0.55));
    /* soft contact shadow grounding the structure on the bare earth */
    var vDisc1 = shadowDisc(15.5, 13, 0.5); vDisc1.position.set(0, 0.02, 0);
    world.add(reg(g1, vDisc1, "xz", 0.1));

    /* --- Stage 2: rebar cages -> columns -> beams -> slabs (real proportions) --- */
    var cageGeoV = new THREE.CylinderGeometry(0.021, 0.021, 1, 5); cageGeoV.translate(0, 0.5, 0);
    var cageEdgeMat = new THREE.LineBasicMaterial({ color: 0x5d4033, transparent: true, opacity: 0.85 });
    function rebarCage(x, z, y0, h, dl, sp){
      var grp = new THREE.Group(); grp.position.set(x, y0, z);
      var offs = [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]];
      for (var i = 0; i < 4; i++){
        var bar = new THREE.Mesh(cageGeoV, M.rebar);
        bar.scale.y = h; bar.position.set(offs[i][0], 0, offs[i][1]); bar.castShadow = false;
        grp.add(bar);
      }
      var ring = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.24, h, 0.24)), cageEdgeMat);
      ring.geometry.translate(0, h / 2, 0); ring.castShadow = false;
      grp.add(ring);
      world.add(reg(g2, grp, "y", dl, sp || 0.4));
      return grp;
    }
    var formGroup = new THREE.Group(); world.add(formGroup); /* wooden formwork: stripped late in stage 2 */
    var formMat = std({ map: tex(cWood[0], 1, 2, true), roughness: 0.85, transparent: true });
    for (var f = 0; f < 2; f++){
      var by = FLOOR[f];
      /* SEATED growth (live-QA fix): a beam starts only once its columns have grown past
         the beam's seat (beam bottom = 2.5 m of the 3.0 m column), and the slab starts only
         once the columns are complete — nothing ever floats above unfinished columns.
         The upper floor runs on a compressed clock so everything still lands by t = 0.93. */
      var TM = f === 0
        ? { cage: 0.00, cageSp: 0.34, col: 0.08, colSp: 0.30, bz: 0.30, bx: 0.33, bSp: 0.32, sl: 0.50, slSp: 0.32, feSp: 0.32 }
        : { cage: 0.64, cageSp: 0.18, col: 0.63, colSp: 0.17, bz: 0.76, bx: 0.78, bSp: 0.14, sl: 0.85, slSp: 0.13, feSp: 0.11 };
      for (var a2 = 0; a2 < COLX.length; a2++) for (var b2 = 0; b2 < COLZ.length; b2++){
        rebarCage(COLX[a2], COLZ[b2], by, f === 0 ? 3.55 : 3.3, TM.cage + 0.01 * a2, TM.cageSp);
        var col = B(0.3, 3.0, 0.3, M.conc); col.position.set(COLX[a2], by, COLZ[b2]);
        world.add(reg(g2, col, "y", TM.col + 0.012 * a2, TM.colSp));
        var shell = B(0.38, 3.0, 0.38, formMat); shell.position.set(COLX[a2], by, COLZ[b2]); shell.castShadow = true;
        formGroup.add(reg(g2, shell, "y", TM.col + 0.012 * a2, TM.colSp));
      }
      for (var c2 = 0; c2 < COLZ.length; c2++){
        var bm = B(10.1, 0.5, 0.3, M.conc); bm.position.set(0, by + 2.5, COLZ[c2]);
        world.add(reg(g2, bm, "x", TM.bz, TM.bSp));
      }
      for (var d3 = 0; d3 < COLX.length; d3++){
        var bm2 = B(0.3, 0.5, 7.8, M.conc); bm2.position.set(COLX[d3], by + 2.5, 0);
        world.add(reg(g2, bm2, "z", TM.bx, TM.bSp));
      }
      var slab = B(11.4, 0.25, 9.4, M.conc); slab.position.set(0, by + 3.0, 0);
      world.add(reg(g2, slab, "xz", TM.sl, TM.slSp));
      /* slab edge formwork boards */
      var fe1 = B(11.5, 0.3, 0.06, formMat); fe1.position.set(0, by + 2.98, 4.73); formGroup.add(reg(g2, fe1, "x", TM.sl, TM.feSp));
      var fe2 = B(11.5, 0.3, 0.06, formMat); fe2.position.set(0, by + 2.98, -4.73); formGroup.add(reg(g2, fe2, "x", TM.sl + 0.02, TM.feSp));
      var fe3 = B(0.06, 0.3, 9.5, formMat); fe3.position.set(-5.73, by + 2.98, 0); formGroup.add(reg(g2, fe3, "z", TM.sl + 0.03, TM.feSp));
      var fe4 = B(0.06, 0.3, 9.5, formMat); fe4.position.set(5.73, by + 2.98, 0); formGroup.add(reg(g2, fe4, "z", TM.sl + 0.04, TM.feSp));
    }

    /* --- Stage 3: walls with real-scale openings, parapet --- */
    function wallRun(len, h, t, mat, openings, archMat){
      var grp = new THREE.Group();
      var items = [];
      var sorted = openings.slice().sort(function(p, q){ return p.c - q.c; });
      var cursor = -len / 2, i, op;
      function seg(w, xx, y, hh, mode, dl){
        if (w <= 0.01 || hh <= 0.01) return;
        var s = B(w, hh, t, mat); s.position.set(xx, y, 0);
        grp.add(reg(items, s, mode, dl));
      }
      for (i = 0; i < sorted.length; i++){
        op = sorted[i];
        seg(op.c - op.w / 2 - cursor, cursor + (op.c - op.w / 2 - cursor) / 2, 0, h, "y", 0.05 * i);
        seg(op.w, op.c, op.top, h - op.top, "x", 0.25 + 0.05 * i);
        if (op.sill > 0) seg(op.w, op.c, 0, op.sill, "x", 0.15 + 0.05 * i);
        if (op.arch){
          var tor = new THREE.Mesh(new THREE.TorusGeometry(op.w / 2, 0.05, 8, 24, Math.PI), archMat);
          tor.position.set(op.c, op.top, t / 2 + 0.02); tor.castShadow = true;
          grp.add(reg(items, tor, "y", 0.35 + 0.05 * i));
        }
        cursor = op.c + op.w / 2;
      }
      seg(len / 2 - cursor, cursor + (len / 2 - cursor) / 2, 0, h, "y", 0.3);
      grp.userData.items = items;
      return grp;
    }
    var glassPanes = [], curtainPanes = [], latPanes = [];
    function glassFor(grp, openings, curt){
      for (var i = 0; i < openings.length; i++){
        var op = openings[i], gh = op.top - op.sill;
        var gg = new THREE.PlaneGeometry(op.w - 0.05, gh); gg.translate(0, gh / 2, 0);
        var pane = new THREE.Mesh(gg, glassMat); pane.position.set(op.c, op.sill, 0);
        grp.add(pane); glassPanes.push(pane);
        if (op.arch){
          var disc = new THREE.Mesh(new THREE.CircleGeometry(op.w / 2 - 0.03, 24, -Math.PI / 2, Math.PI), glassMat);
          disc.position.set(op.c, op.top, 0); grp.add(disc); glassPanes.push(disc);
        }
        if (curt){
          var cg = new THREE.PlaneGeometry(op.w - 0.12, gh - 0.04); cg.translate(0, (gh - 0.04) / 2, 0);
          var cp = new THREE.Mesh(cg, curtMat); cp.position.set(op.c, op.sill + 0.02, -0.17);
          grp.add(cp); curtainPanes.push(cp);
        }
      }
    }
    var F1 = [ { c: -3.1, w: 1.9, sill: 0.55, top: 2.45, arch: true },
               { c: 0,    w: 1.14, sill: 0,   top: 2.2,  arch: false },
               { c: 3.1,  w: 1.5, sill: 0.9,  top: 2.4,  arch: false } ];
    var F2 = [ { c: -3.1, w: 1.5, sill: 0.85, top: 2.45, arch: false },
               { c: 0,    w: 1.5, sill: 0.85, top: 2.45, arch: false },
               { c: 3.1,  w: 1.5, sill: 0.85, top: 2.45, arch: false } ];
    var BK = [ { c: -2.6, w: 1.3, sill: 0.95, top: 2.35, arch: false },
               { c: 2.6,  w: 1.3, sill: 0.95, top: 2.35, arch: false } ];
    var SD = [ { c: 0, w: 1.4, sill: 0.9, top: 2.4, arch: false } ];
    var wallGroups = [];
    function addWall(ops, xx, y, z, ry){
      var w = wallRun(ops.len, 3.0, 0.25, M.cream, ops.list, M.gold);
      w.position.set(xx, y, z); w.rotation.y = ry;
      world.add(w); wallGroups.push(w);
      return w;
    }
    for (var f3 = 0; f3 < 2; f3++){
      var by3 = FLOOR[f3];
      var front = addWall({ len: 10.9, list: f3 === 0 ? F1 : F2 }, 0, by3, 4.32, 0);
      var back = addWall({ len: 10.9, list: BK }, 0, by3, -4.32, Math.PI);
      var sideL = addWall({ len: 8.4, list: SD }, -5.32, by3, 0, Math.PI / 2);
      var sideR = addWall({ len: 8.4, list: SD }, 5.32, by3, 0, -Math.PI / 2);
      glassFor(front, f3 === 0 ? F1 : F2, f3 === 0);
      glassFor(back, BK, false); glassFor(sideL, SD, false); glassFor(sideR, SD, false);
      if (f3 === 1){
        var latOps = [F2[0], F2[2]];
        for (var li = 0; li < latOps.length; li++){
          var lp = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.68), latMat);
          lp.position.set(latOps[li].c, by3 + 0.82, 4.32 + 0.24);
          world.add(lp); latPanes.push(lp);
        }
      }
    }
    for (var wg = 0; wg < wallGroups.length; wg++){
      var wItems = wallGroups[wg].userData.items, base = (wg >= 4) ? 0.3 : 0;
      for (var wi = 0; wi < wItems.length; wi++){
        wItems[wi].userData.delay = Math.min(0.6, (wItems[wi].userData.delay || 0) + base);
        g3.push(wItems[wi]);
      }
    }
    /* AO strips: gradient shadow at every wall base + a shadow line under each slab,
       so the flat render reads with depth at distance */
    for (var af = 0; af < 2; af++){
      var ay = FLOOR[af], adl = af === 0 ? 0 : 0.3;
      var adefs = [
        [10.9, 0, ay, 4.46, 0, false], [10.9, 0, ay, -4.46, Math.PI, false],
        [8.4, -5.46, ay, 0, -Math.PI / 2, false], [8.4, 5.46, ay, 0, Math.PI / 2, false],
        [10.9, 0, ay + 3.0, 4.46, 0, true], [10.9, 0, ay + 3.0, -4.46, Math.PI, true]
      ];
      for (var adi = 0; adi < adefs.length; adi++){
        var ad = adefs[adi];
        var ast = aoStrip(ad[0], ad[5] ? 0.42 : 0.55, ad[5]);
        ast.position.set(ad[1], ad[2], ad[3]); ast.rotation.y = ad[4];
        world.add(reg(g3, ast, "y", adl + 0.05 + 0.04 * adi));
      }
    }
    for (var gp = 0; gp < glassPanes.length; gp++) reg(g4, glassPanes[gp], "y", 0.04 * (gp % 5));
    for (var cu = 0; cu < curtainPanes.length; cu++) reg(g4, curtainPanes[cu], "y", 0.1 + 0.05 * cu);
    for (var lp2 = 0; lp2 < latPanes.length; lp2++) reg(g4, latPanes[lp2], "y", 0.3 + 0.08 * lp2);
    /* parapet + gold coping */
    var par = [ [11.4, 0.25, 0, 6.95, 4.58, "x"], [11.4, 0.25, 0, 6.95, -4.58, "x"],
                [0.25, 9.4, -5.58, 6.95, 0, "z"], [0.25, 9.4, 5.58, 6.95, 0, "z"] ];
    for (var pi = 0; pi < par.length; pi++){
      var pp = B(par[pi][0], 0.8, par[pi][1], M.cream); pp.position.set(par[pi][2], par[pi][3], par[pi][4]);
      world.add(reg(g3, pp, par[pi][5], 0.55 + 0.06 * pi));
      var cp2 = B(par[pi][0] === 0.25 ? 0.35 : par[pi][0], 0.08, par[pi][1] === 0.25 ? 0.35 : par[pi][1], M.gold);
      cp2.position.set(par[pi][2], par[pi][3] + 0.8, par[pi][4]);
      world.add(reg(g3, cp2, par[pi][5], 0.7 + 0.06 * pi));
    }

    /* --- Stage 4: finishes — door, zellige, bands, pergola, solar, lanterns --- */
    var door = B(1.08, 2.2, 0.09, M.wood); door.position.set(0, 0.45, 4.36);
    world.add(reg(g4, door, "y", 0.08));
    var knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), M.gold);
    knob.position.set(0.4, 1.5, 4.45); world.add(reg(g4, knob, "xyz", 0.35));
    var step = B(1.7, 0.14, 0.7, M.trav); step.position.set(0, 0.31, 4.75);
    world.add(reg(g4, step, "xz", 0.12));
    var zel1 = B(0.95, 2.35, 0.06, M.zel); zel1.position.set(-1.72, 0.45, 4.48);
    world.add(reg(g4, zel1, "y", 0.15));
    var zel2 = B(0.95, 2.35, 0.06, M.zel); zel2.position.set(1.72, 0.45, 4.48);
    world.add(reg(g4, zel2, "y", 0.2));
    var zelBand = B(10.2, 0.5, 0.06, M.zel); zelBand.position.set(0, 4.32, 4.48);
    world.add(reg(g4, zelBand, "x", 0.25));
    var travBand = B(10.9, 0.32, 0.06, M.trav); travBand.position.set(0, 3.86, 4.48);
    world.add(reg(g4, travBand, "x", 0.3));
    /* rooftop pergola (wood) */
    var pg = [[1.9, -1.7], [5.1, -1.7], [1.9, 1.7], [5.1, 1.7]];
    for (var pgi = 0; pgi < 4; pgi++){
      var post = B(0.13, 2.3, 0.13, M.wood); post.position.set(pg[pgi][0], 6.95, pg[pgi][1]);
      world.add(reg(g4, post, "y", 0.4 + 0.05 * pgi));
    }
    for (var pgb = 0; pgb < 2; pgb++){
      var pbeam = B(3.5, 0.14, 0.16, M.wood); pbeam.position.set(3.5, 9.25, pgb === 0 ? -1.7 : 1.7);
      world.add(reg(g4, pbeam, "x", 0.55 + 0.05 * pgb));
    }
    for (var pgs = 0; pgs < 6; pgs++){
      var slat = B(0.14, 0.09, 3.8, M.woodD); slat.position.set(2.05 + pgs * 0.58, 9.42, 0);
      world.add(reg(g4, slat, "z", 0.6 + 0.04 * pgs));
    }
    /* solar panel */
    var solar = B(2.3, 0.09, 1.5, solarMat); solar.position.set(-3.1, 7.28, 0.8); solar.rotation.x = -0.4;
    world.add(reg(g4, solar, "xyz", 0.7));
    var solarLeg = B(0.08, 0.5, 0.08, M.darkMetal); solarLeg.position.set(-3.1, 6.95, 1.35);
    world.add(reg(g4, solarLeg, "y", 0.66));
    /* wall lanterns flanking the door */
    for (var ln = 0; ln < 2; ln++){
      var lx = ln === 0 ? -0.95 : 0.95;
      var lbox = B(0.14, 0.3, 0.14, M.darkMetal); lbox.position.set(lx, 2.35, 4.5);
      world.add(reg(g4, lbox, "y", 0.42 + 0.05 * ln));
      var lhead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), lampHeadMat);
      lhead.position.set(lx, 2.52, 4.52); world.add(reg(g4, lhead, "xyz", 0.5 + 0.05 * ln));
    }

    /* --- Garden: lawn, driveway, pool, palms, boundary wall + gate --- */
    var lawn = B(31, 0.06, 23, M.lawn); lawn.position.set(0, -0.02, 0); lawn.castShadow = false;
    world.add(reg(g4, lawn, "xz", 0.02));
    var vDisc2 = shadowDisc(15.5, 13, 0.42); vDisc2.position.set(0, 0.055, 0);
    world.add(reg(g4, vDisc2, "xz", 0.03));
    var drive = B(3.4, 0.05, 6.4, M.trav); drive.position.set(0, 0.03, 7.9); drive.castShadow = false;
    world.add(reg(g4, drive, "z", 0.06));
    var poolBase = B(4.1, 0.4, 7.1, M.trav); poolBase.position.set(9.6, 0, 0.5);
    world.add(reg(g4, poolBase, "y", 0.3));
    var poDisc = shadowDisc(5.6, 8.6, 0.35); poDisc.position.set(9.6, 0.055, 0.5);
    world.add(reg(g4, poDisc, "xz", 0.32));
    var poolFloorGeo = new THREE.PlaneGeometry(3.5, 6.5); poolFloorGeo.rotateX(-Math.PI / 2);
    var poolFloor = new THREE.Mesh(poolFloorGeo, poolFloorMat); poolFloor.position.set(9.6, 0.41, 0.5); poolFloor.receiveShadow = true;
    world.add(reg(g4, poolFloor, "xz", 0.42));
    var waterGeo = new THREE.PlaneGeometry(3.5, 6.5); waterGeo.rotateX(-Math.PI / 2);
    var water = new THREE.Mesh(waterGeo, waterMat); water.position.set(9.6, 0.44, 0.5); water.receiveShadow = true;
    world.add(reg(g4, water, "xz", 0.45));
    function palm(px, pz, dl, ps){
      var grp = new THREE.Group(); grp.position.set(px, 0, pz);
      var inner = new THREE.Group(); inner.scale.setScalar(ps || 1); grp.add(inner);
      var segH = 0.95;
      for (var s = 0; s < 5; s++){
        var tg = new THREE.CylinderGeometry(0.16 - s * 0.013, 0.19 - s * 0.013, segH, 7);
        tg.translate(0, segH / 2, 0);
        var tm = new THREE.Mesh(tg, M.trunk);
        tm.position.set(s * 0.07, s * segH, s * 0.03); tm.rotation.z = -0.07; tm.castShadow = true;
        inner.add(tm);
      }
      var topY = 5 * segH;
      for (var fr = 0; fr < 16; fr++){
        var fg = new THREE.PlaneGeometry(2.9, 1.0); fg.translate(1.32, 0, 0);
        var fm = new THREE.Mesh(fg, frondMat);
        fm.position.set(0.3, topY, 0.12);
        fm.rotation.y = (fr / 16) * Math.PI * 2 + px + (fr % 3) * 0.13;
        fm.rotation.z = -0.22 - (fr % 4) * 0.17;
        fm.rotation.x = (fr % 5) * 0.05 - 0.1;
        fm.castShadow = true;
        inner.add(fm);
      }
      world.add(reg(g4, grp, "y", dl, 0.5));
      var pd = shadowDisc(3.6, 3.6, 0.5); pd.position.set(px, 0.055, pz);
      world.add(reg(g4, pd, "xz", dl));
      return grp;
    }
    palm(-8.6, 6.8, 0.5); palm(13.1, 6.4, 0.58); palm(-10.2, -6.4, 0.66); palm(7.6, -7.8, 0.72, 0.72);
    /* shrubs: flat-shaded leaf blobs along the façade and around the garden */
    var shrubMat = std({ color: 0x39682f, roughness: 0.95, flatShading: true });
    var shrubMat2 = std({ color: 0x4c7d38, roughness: 0.95, flatShading: true });
    var shrubSpots = [[-4.4, 5.6], [-2.2, 5.75], [2.4, 5.75], [4.5, 5.6], [-6.8, -5.4], [6.9, -5.5], [12.4, 5.4]];
    for (var shi = 0; shi < shrubSpots.length; shi++){
      var shg2 = new THREE.Group(); shg2.position.set(shrubSpots[shi][0], 0.02, shrubSpots[shi][1]);
      for (var shb = 0; shb < 3; shb++){
        var sph = new THREE.Mesh(new THREE.SphereGeometry(0.34 + ((shi + shb) % 3) * 0.09, 7, 6), (shb + shi) % 2 ? shrubMat : shrubMat2);
        sph.position.set((shb - 1) * 0.3, 0.26 + (shb % 2) * 0.12, (shb % 2) * 0.22 - 0.1);
        sph.scale.y = 0.78; sph.castShadow = true; sph.receiveShadow = true;
        shg2.add(sph);
      }
      world.add(reg(g4, shg2, "xyz", 0.5 + 0.05 * shi));
    }
    /* boundary wall + pillars + gate */
    var bw = [ [29.5, 0.25, 0, 2.0, 11, "x"], [29.5, 0.25, 0, 2.0, -11, "x"],
               [0.25, 22, -14.6, 2.0, 0, "z"], [0.25, 22, 14.6, 2.0, 0, "z"] ];
    for (var bwi = 0; bwi < 4; bwi++){
      if (bwi === 0){ /* front wall split for the gate */
        var w1 = B(12.6, 2.0, 0.25, M.cream); w1.position.set(-8.15, 0, 11); world.add(reg(g4, w1, "x", 0.1));
        var w2 = B(12.6, 2.0, 0.25, M.cream); w2.position.set(8.15, 0, 11); world.add(reg(g4, w2, "x", 0.14));
        continue;
      }
      var bwm = B(bw[bwi][0], bw[bwi][3], bw[bwi][1], M.cream);
      bwm.position.set(bw[bwi][2], 0, bw[bwi][4]);
      world.add(reg(g4, bwm, bw[bwi][5], 0.1 + 0.05 * bwi));
    }
    for (var pli = 0; pli < 8; pli++){
      var plx = [-14.6, -7.3, 0, 7.3, 14.6][pli % 5], plz = pli < 5 ? 11 : -11;
      if (pli >= 5) plx = [-14.6, 0, 14.6][pli - 5];
      var pil = B(0.4, 2.35, 0.4, M.cream); pil.position.set(plx, 0, plz);
      world.add(reg(g4, pil, "y", 0.2 + 0.03 * pli));
    }
    for (var gt = 0; gt < 2; gt++){
      var leaf = B(1.85, 1.9, 0.07, M.darkMetal); leaf.position.set(gt === 0 ? -1.9 : 0.05, 0.05, 11);
      world.add(reg(g4, leaf, "y", 0.3 + 0.06 * gt));
      var trim = B(1.85, 0.09, 0.1, M.gold); trim.position.set(gt === 0 ? -1.9 : 0.05, 1.86, 11);
      world.add(reg(g4, trim, "x", 0.4 + 0.06 * gt));
    }
    /* garden lamps */
    for (var lm = 0; lm < 2; lm++){
      var lx2 = lm === 0 ? -5.9 : 5.9;
      var poleGeo = new THREE.CylinderGeometry(0.05, 0.07, 2.6, 8); poleGeo.translate(0, 1.3, 0);
      var pole = new THREE.Mesh(poleGeo, M.darkMetal); pole.position.set(lx2, 0, 6.2); pole.castShadow = true;
      world.add(reg(g4, pole, "y", 0.45 + 0.07 * lm));
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), lampHeadMat);
      head.position.set(lx2, 2.72, 6.2);
      world.add(reg(g4, head, "xyz", 0.6 + 0.07 * lm));
    }

    /* --- Chantier props (grow with stage 1, cleared away during stage 4) --- */
    var siteGroup = new THREE.Group(); world.add(siteGroup);
    var siteFadeMats = [];
    function siteMat(m){ var c = m.clone(); c.transparent = true; siteFadeMats.push(c); return c; }
    var mixerMat = siteMat(M.steel), mixerDark = siteMat(M.darkMetal), sandMat = siteMat(M.sand), blockMat = siteMat(M.concD);
    var drumGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.95, 14); drumGeo.rotateZ(0.5);
    var drum = new THREE.Mesh(drumGeo, mixerMat); drum.position.set(-8.4, 1.05, -3.4); drum.castShadow = true;
    siteGroup.add(reg(g1, drum, "xyz", 0.6));
    var mframe = B(1.3, 0.5, 0.8, mixerDark); mframe.position.set(-8.4, 0.1, -3.4);
    siteGroup.add(reg(g1, mframe, "y", 0.55));
    for (var wh = 0; wh < 2; wh++){
      var wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.12, 12); wheelGeo.rotateX(Math.PI / 2);
      var wheel = new THREE.Mesh(wheelGeo, mixerDark); wheel.position.set(-8.75 + wh * 0.7, 0.3, -2.92); wheel.castShadow = true;
      siteGroup.add(reg(g1, wheel, "xyz", 0.65 + 0.05 * wh));
    }
    var sand = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.95, 18), sandMat);
    sand.position.set(-7.2, 0, -0.6); sand.castShadow = true; sand.receiveShadow = true;
    siteGroup.add(reg(g1, sand, "xz", 0.7));
    var blockGeo = new THREE.BoxGeometry(0.39, 0.19, 0.19); blockGeo.translate(0, 0.095, 0);
    for (var st2 = 0; st2 < 2; st2++){
      var bx0 = -6.4 + st2 * 1.5, bz0 = 3.1;
      var pallet = B(1.15, 0.1, 1.0, siteMat(M.woodD)); pallet.position.set(bx0, 0, bz0);
      siteGroup.add(reg(g1, pallet, "xz", 0.72 + 0.06 * st2));
      for (var bl = 0; bl < 18; bl++){
        var blk = new THREE.Mesh(blockGeo, blockMat);
        blk.position.set(bx0 - 0.4 + (bl % 3) * 0.41, 0.1 + Math.floor(bl / 6) * 0.2, bz0 - 0.22 + (Math.floor(bl / 3) % 2) * 0.42);
        blk.castShadow = true; blk.receiveShadow = true;
        siteGroup.add(reg(g1, blk, "y", 0.76 + 0.012 * bl + 0.06 * st2));
      }
    }

    /* --- Scaffolding + material hoist (stages 2-3, orange safety netting) --- */
    var scafGroup = new THREE.Group(); world.add(scafGroup);
    var scafMats = [];
    function scafMat(m){ var c = m.clone(); c.transparent = true; c.opacity = 0; scafMats.push(c); return c; }
    var tubeMat = scafMat(M.steel), plankMat = scafMat(M.woodD);
    var tubeGeoV = new THREE.CylinderGeometry(0.032, 0.032, 6.2, 6); tubeGeoV.translate(0, 3.1, 0);
    var tubeGeoH = new THREE.CylinderGeometry(0.028, 0.028, 9.9, 6); tubeGeoH.rotateZ(Math.PI / 2); tubeGeoH.translate(0, 0, 0);
    for (var sx = 0; sx < COLX.length; sx++) for (var sz = 0; sz < 2; sz++){
      var tube = new THREE.Mesh(tubeGeoV, tubeMat);
      tube.position.set(COLX[sx], 0.45, 5.35 + sz * 0.85); tube.castShadow = true;
      scafGroup.add(tube);
    }
    for (var sl = 0; sl < 2; sl++) for (var sz2 = 0; sz2 < 2; sz2++){
      var led = new THREE.Mesh(tubeGeoH, tubeMat);
      led.position.set(0, 3.35 + sl * 2.9, 5.35 + sz2 * 0.85);
      scafGroup.add(led);
      var plank = B(9.9, 0.07, 0.8, plankMat); plank.position.set(0, 3.38 + sl * 2.9, 5.78);
      scafGroup.add(plank);
    }
    var diag = B(0.06, 7.2, 0.06, tubeMat); diag.position.set(-3.3, 0.45, 5.35); diag.rotation.z = 0.62;
    scafGroup.add(diag);
    var net = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 6.1), netMat);
    net.position.set(0, 3.5, 6.28); netMat.opacity = 0; scafGroup.add(net);
    scafMats.push(netMat);
    /* hoist: rails + platform on the right side */
    for (var hr = 0; hr < 2; hr++){
      var rail = B(0.09, 7.4, 0.09, tubeMat); rail.position.set(6.15 + hr * 0.55, 0.45, 4.9);
      scafGroup.add(rail);
    }
    var hplat = B(1.15, 0.14, 0.95, plankMat); hplat.position.set(6.42, 3.5, 4.9);
    scafGroup.add(hplat);
    var hcage = B(1.15, 0.7, 0.05, tubeMat); hcage.position.set(6.42, 3.64, 5.36);
    scafGroup.add(hcage);

    /* --- Crane: fades IN with stage 1. NO airborne load (live-QA fix): the cable stays
       retracted with its hook block parked under the jib, and the concrete panels rest
       stacked on the ground beside the crane base for the crane's whole presence. --- */
    var craneMat = std({ color: 0xc9a227, roughness: 0.45, metalness: 0.7, transparent: true, opacity: 0 });
    var craneMat2 = std({ color: 0x8a6d1f, roughness: 0.5, metalness: 0.6, transparent: true, opacity: 0 });
    var craneMats = [craneMat, craneMat2];
    var crane = new THREE.Group(); crane.position.set(10.6, 0, -1.6); crane.visible = false;
    var cbase = B(1.4, 0.4, 1.4, M.concD); crane.add(cbase);
    var mast = B(0.42, 11.6, 0.42, craneMat); mast.position.y = 0.4; crane.add(mast);
    var jib = B(9.4, 0.3, 0.3, craneMat); jib.position.set(-6.1, 11.75, 0); crane.add(jib);
    var cjib = B(2.6, 0.3, 0.3, craneMat2); cjib.position.set(1.5, 11.75, 0); crane.add(cjib);
    var apex = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.3, 4), craneMat); apex.position.set(0, 12.6, 0); crane.add(apex);
    var cableGeo = new THREE.CylinderGeometry(0.02, 0.02, 1, 5); cableGeo.translate(0, -0.5, 0);
    var cable = new THREE.Mesh(cableGeo, craneMat2); cable.position.set(-6.2, 11.7, 0); cable.scale.y = 1.5; crane.add(cable);
    var hook = B(0.2, 0.34, 0.2, craneMat2); hook.position.set(-6.2, 9.86, 0); crane.add(hook);
    var loadMat = M.conc.clone(); loadMat.transparent = true; craneMats.push(loadMat);
    var load = B(1.6, 0.26, 1.1, loadMat); load.position.set(2.3, 0.02, 1.5); load.rotation.y = 0.12; load.castShadow = true; crane.add(load);
    var load2 = B(1.6, 0.26, 1.1, loadMat); load2.position.set(2.3, 0.30, 1.5); load2.rotation.y = -0.06; load2.castShadow = true; crane.add(load2);
    world.add(crane);

    /* ---------------- post: bloom for the dusk glow, capable devices only ---------------- */
    var composer = null, bloomPass = null;
    var capable = window.matchMedia && window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 1024 && !reduced;
    if (capable){
      try {
        var post = await Promise.all([
          import("three/addons/postprocessing/EffectComposer.js"),
          import("three/addons/postprocessing/RenderPass.js"),
          import("three/addons/postprocessing/UnrealBloomPass.js"),
          import("three/addons/postprocessing/OutputPass.js")
        ]);
        composer = new post[0].EffectComposer(renderer);
        composer.setPixelRatio(DPR);
        composer.setSize(W, H);
        composer.addPass(new post[1].RenderPass(scene, camera));
        bloomPass = new post[2].UnrealBloomPass(new THREE.Vector2(W, H), 0, 0.55, 0.82);
        composer.addPass(bloomPass);
        composer.addPass(new post[3].OutputPass());
      } catch (e) { composer = null; bloomPass = null; }
    }

    /* ---------------- interaction: orbit clamps, pinch zoom, double-tap reset, intro ---------------- */
    var sticky = track.querySelector(".journey-sticky") || sceneEl;
    var AZ0 = 0.62, azT = AZ0, az = AZ0 + 0.55, tiltT = 0.35, tilt = tiltT, zoomT = 1, zoom = 1;
    var lastTouch = 0, driftDir = 1, introT = 0;
    var pointers = new Map(), pinchD0 = 0, pinchZ0 = 1, lastTap = 0, lastTapX = -999, lastTapY = -999;
    function resetView(){ azT = AZ0; tiltT = 0.35; zoomT = 1; lastTouch = performance.now(); }
    /* Orbit input (live-QA fix): the old build listened for pointermove on the sticky
       container and relied on events bubbling up from whichever overlay child received
       the pointer — two ample drags produced no visible rotation. Now: pointerdown is
       taken on the canvas itself (and on the sticky for overlay-originated presses,
       de-duplicated), the canvas takes pointer capture, and move/up are tracked on
       window (the pattern that verifiably worked in the r128 scene), so a drag rotates
       no matter which element the press started on. Azimuth is applied from dx on every
       move (no dominant-axis gate), and the user's azT persists across stage changes —
       nothing in the frame loop ever writes azT except the idle drift after 2.6 s. */
    var cvs = renderer.domElement;
    function onDown(e){
      if (pointers.has(e.pointerId)) return;
      if (e.target && e.target !== cvs && e.target.closest && e.target.closest("a,button,input,textarea,select")) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      lastTouch = performance.now();
      try { cvs.setPointerCapture(e.pointerId); } catch (err) {}
      if (pointers.size === 2){
        var pts = Array.from(pointers.values());
        pinchD0 = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        pinchZ0 = zoomT;
      } else if (pointers.size === 1){
        var nowD = performance.now();
        if (nowD - lastTap < 330 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 42) resetView();
        lastTap = nowD; lastTapX = e.clientX; lastTapY = e.clientY;
      }
    }
    cvs.addEventListener("pointerdown", onDown);
    sticky.addEventListener("pointerdown", function(e){ if (e.target !== cvs) onDown(e); });
    window.addEventListener("pointermove", function(e){
      if (!pointers.has(e.pointerId)) return;
      var prev = pointers.get(e.pointerId);
      var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      lastTouch = performance.now();
      if (pointers.size === 2){
        var pts = Array.from(pointers.values());
        var dNow = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        zoomT = Math.max(0.55, Math.min(1.65, pinchZ0 * pinchD0 / dNow));
      } else if (pointers.size === 1){
        azT -= dx * 0.0052;
        tiltT = Math.max(0.04, Math.min(1, tiltT - dy * 0.0028));
        azT = Math.max(-2.35, Math.min(2.35, azT));
      }
    }, { passive: true });
    function endPointer(e){ if (pointers.delete(e.pointerId)) lastTouch = performance.now(); }
    window.addEventListener("pointerup", endPointer);
    window.addEventListener("pointercancel", endPointer);
    cvs.addEventListener("dblclick", function(){ resetView(); });
    /* numeric state hook so a visual QA can verify rotation instead of eyeballing it */
    window.__J3D_ULT_STATE = function(){ return { az: az, azT: azT, tilt: tilt, tiltT: tiltT, zoom: zoom, fitR: fitR }; };

    /* ---------------- sizing: distance SOLVED from the villa bounding box ----------------
       The old fit used a fixed half-span around the target (6.5 m / tan) — but the
       pergola's near corner is much closer to the camera than the target, so it
       projected past the top of the frustum and the roof was cut at stages 04-05.
       solveFitR instead projects every corner of the villa box (ground -> pergola
       top) over the full orbit/tilt range and bisects the smallest radius that keeps
       all corners inside with >=15% sky margin above and >=10% ground margin below
       (pool box also fitted horizontally on wide screens). Pure math between the
       FITMATH markers so the offline fit-check script can extract and verify it. */
    /*FITMATH-START*/
    function solveFitR(aspect){
      var fovT = Math.tan(38 * Math.PI / 360); /* camera.fov = 38 */
      var TX = 0, TY = 3.55, TZ = 0;           /* camera target (frame() lookAt) */
      var boxA = [[-5.75, 0, -4.75], [5.75, 9.55, 4.75]];  /* villa + pergola */
      var boxB = [[7.5, 0, -3.1], [11.7, 0.9, 4.1]];       /* pool */
      var azs = [-2.47, -2.16, -1.85, -1.54, -1.23, -0.92, -0.62, -0.31, 0, 0.31, 0.62, 0.93, 1.24, 1.55, 1.86, 2.17, 2.47];
      var tilts = [0.04, 0.2, 0.35, 0.55, 0.7, 0.85, 1.0]; /* camY = 2.5 + tilt * 6.6 */
      function corners(b){
        var cs = [];
        for (var i = 0; i < 8; i++) cs.push([i & 1 ? b[1][0] : b[0][0], i & 2 ? b[1][1] : b[0][1], i & 4 ? b[1][2] : b[0][2]]);
        return cs;
      }
      var cA = corners(boxA), cB = corners(boxB);
      function fits(R){
        for (var a = 0; a < azs.length; a++) for (var t = 0; t < tilts.length; t++){
          var az = azs[a], camY = 2.5 + tilts[t] * 6.6;
          var ex = Math.sin(az) * R, ez = Math.cos(az) * R;
          var fx = TX - ex, fy = TY - camY, fz = TZ - ez;
          var fl = Math.sqrt(fx * fx + fy * fy + fz * fz); fx /= fl; fy /= fl; fz /= fl;
          var rx = -fz, rz = fx; var rl = Math.sqrt(rx * rx + rz * rz) || 1; rx /= rl; rz /= rl;
          var ux = -fy * rz, uy = rz * fx - rx * fz, uz = fy * rx;
          for (var i = 0; i < cA.length; i++){
            var dx = cA[i][0] - ex, dy = cA[i][1] - camY, dz = cA[i][2] - ez;
            var df = dx * fx + dy * fy + dz * fz;
            if (df < 1) return false;
            var ny = (dx * ux + dy * uy + dz * uz) / (df * fovT);
            if (ny > 0.85 || ny < -0.90) return false;
            var nx = (dx * rx + dz * rz) / (df * fovT * aspect);
            if (nx > 0.94 || nx < -0.94) return false;
          }
          if (aspect >= 4 / 3) for (var j = 0; j < cB.length; j++){
            var bx = cB[j][0] - ex, by2 = cB[j][1] - camY, bz = cB[j][2] - ez;
            var bf = bx * fx + by2 * fy + bz * fz;
            if (bf < 1) return false;
            var bx2 = (bx * rx + bz * rz) / (bf * fovT * aspect);
            if (bx2 > 0.97 || bx2 < -0.97) return false;
          }
        }
        return true;
      }
      var lo = 10, hi = 80;
      if (!fits(hi)) return hi;
      for (var it = 0; it < 24; it++){ var mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
      return hi * 1.01; /* 1% guard band for inter-grid worst cases */
    }
    /*FITMATH-END*/
    var fitR = 20;
    function fit(){
      var w = box3d.clientWidth || sceneEl.clientWidth || W;
      var h = box3d.clientHeight || sceneEl.clientHeight || H;
      if (!w || !h) return;
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      fitR = solveFitR(camera.aspect);
    }
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(box3d);
    window.addEventListener("resize", fit);

    /* ---------------- sun journey + sky (keyframed by scroll progress) ---------------- */
    var SUN_KEYS = [
      [0.00, [17, 6, 6],    0xffcf9c, 2.3, 0.50, 0.50, 0x6f9fd0, 0xf6d9a8],
      [0.30, [13, 15, 8],   0xffe9c4, 2.9, 0.62, 0.56, 0x5f9fd8, 0xcfe4ee],
      [0.50, [5, 23, 7],    0xfff3e0, 3.1, 0.70, 0.60, 0x4f97d8, 0xd8ecf2],
      [0.70, [-13, 8.5, 10], 0xffbe78, 2.5, 0.50, 0.45, 0x5a7fb0, 0xffc98a],
      [0.88, [-16, 3, 7],   0xff8f52, 0.9, 0.26, 0.22, 0x2c3d63, 0xf08a4e],
      [1.00, [-16, 1.8, 7], 0xff7a40, 0.25, 0.14, 0.10, 0x0a1626, 0x27354f]
    ];
    var cA = new THREE.Color(), cB = new THREE.Color(), sunPos = new THREE.Vector3();
    var lastSkyP = -1;
    function drawSky(top, hor){
      var x = cSky[1], gr = x.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, "#" + top.getHexString());
      gr.addColorStop(0.55, "#" + hor.getHexString());
      gr.addColorStop(0.78, "#" + hor.getHexString());
      gr.addColorStop(1, "#0a241a");
      x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
      skyTex.needsUpdate = true;
    }
    function applySun(p){
      var i = 0;
      while (i < SUN_KEYS.length - 2 && p > SUN_KEYS[i + 1][0]) i++;
      var k0 = SUN_KEYS[i], k1 = SUN_KEYS[i + 1], t = clamp01((p - k0[0]) / (k1[0] - k0[0] || 1));
      sunPos.set(k0[1][0] + (k1[1][0] - k0[1][0]) * t, k0[1][1] + (k1[1][1] - k0[1][1]) * t, k0[1][2] + (k1[1][2] - k0[1][2]) * t);
      sun.position.copy(sunPos);
      cA.setHex(k0[2]); cB.setHex(k1[2]); sun.color.copy(cA).lerp(cB, t);
      sun.intensity = k0[3] + (k1[3] - k0[3]) * t;
      hemi.intensity = k0[4] + (k1[4] - k0[4]) * t;
      if ("environmentIntensity" in scene) scene.environmentIntensity = k0[5] + (k1[5] - k0[5]) * t;
      cA.setHex(k0[7]); cB.setHex(k1[7]); scene.fog.color.copy(cA).lerp(cB, t);
      hemi.color.copy(scene.fog.color).lerp(cB.setHex(0xffffff), 0.4);
      if (Math.abs(p - lastSkyP) > 0.015){
        lastSkyP = p;
        cA.setHex(k0[6]); cB.setHex(k1[6]); var top = cA.clone().lerp(cB, t);
        cA.setHex(k0[7]); cB.setHex(k1[7]); var hor = cA.clone().lerp(cB, t);
        drawSky(top, hor);
      }
    }

    /* ---------------- progress + render loop (pauses fully off-screen) ---------------- */
    function progress(){
      var r = track.getBoundingClientRect();
      var total = track.offsetHeight - window.innerHeight;
      return total > 0 ? clamp01(-r.top / total) : 0;
    }
    var pS = progress(), inView = false, rafId = null, lastTs = 0;
    function frame(ts){
      if (!inView || document.hidden){ rafId = null; return; }
      rafId = requestAnimationFrame(frame);
      var dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
      lastTs = ts;
      var p = progress();
      pS += (p - pS) * Math.min(1, dt * 7 + 0.04);
      if (Math.abs(p - pS) < 0.0004) pS = p;
      var t1 = winT(pS, 0.0, 0.15), t2 = winT(pS, 0.13, 0.37), t3 = winT(pS, 0.35, 0.57), t4 = winT(pS, 0.55, 0.77);
      applyItems(g1, t1); applyItems(g2, t2); applyItems(g3, t3); applyItems(g4, t4);
      var dusk = winT(pS, 0.75, 0.96);
      /* formwork stripped as stage 2 completes */
      var fOp = 1 - winT(t2, 0.8, 0.97);
      formGroup.visible = fOp > 0.02; formMat.opacity = fOp;
      /* chantier props cleared during stage 4 */
      var sOp = 1 - winT(pS, 0.55, 0.66);
      siteGroup.visible = sOp > 0.02;
      if (siteGroup.visible) for (var sm = 0; sm < siteFadeMats.length; sm++) siteFadeMats[sm].opacity = sOp;
      /* scaffolding + hoist: arrive mid stage 2, leave at end of stage 3 */
      var scOp = winT(pS, 0.2, 0.3) * (1 - winT(pS, 0.56, 0.67));
      scafGroup.visible = scOp > 0.02;
      if (scafGroup.visible){
        for (var sc = 0; sc < scafMats.length; sc++) scafMats[sc].opacity = scOp * (scafMats[sc] === netMat ? 0.38 : 1);
      }
      /* crane: fades in with stage 1, fully static (no airborne load), out before stage 5 */
      var cOp = winT(pS, 0.005, 0.05) * (1 - winT(pS, 0.58, 0.72));
      crane.visible = cOp > 0.02;
      if (crane.visible) for (var cm = 0; cm < craneMats.length; cm++) craneMats[cm].opacity = cOp;
      /* dusk: interior glow, curtains, lamps, pool light, stars, bloom */
      glassMat.emissiveIntensity = dusk * 0.9;
      curtMat.emissiveIntensity = dusk * 0.5;
      innerLight.intensity = dusk * 55;
      lampLight.intensity = dusk * 22;
      poolLight.intensity = dusk * 9;
      lampHeadMat.emissiveIntensity = 0.15 + dusk * 2.4;
      starMat.opacity = dusk * 0.9;
      if (bloomPass) bloomPass.strength = dusk * 0.55;
      waterTex.offset.x = ts * 0.000008; waterTex.offset.y = Math.sin(ts * 0.00022) * 0.03;
      causTex.offset.x = Math.sin(ts * 0.00011) * 0.04; causTex.offset.y = Math.cos(ts * 0.00007) * 0.04;
      applySun(pS);
      /* camera: clamped orbit, locked target, idle drift, one soft intro */
      if (introT < 1) introT = Math.min(1, introT + dt / 2.8);
      var introE = easeOut(introT);
      if (pointers.size === 0 && ts - lastTouch > 2600){
        azT += driftDir * dt * 0.045;
        if (azT > 2.3) driftDir = -1; else if (azT < -2.3) driftDir = 1;
      }
      az += (azT - az) * Math.min(1, dt * 8 + 0.05);
      tilt += (tiltT - tilt) * Math.min(1, dt * 8 + 0.05);
      zoom += (zoomT - zoom) * Math.min(1, dt * 7 + 0.05);
      var azUse = az + 0.12 * Math.sin(pS * Math.PI);
      var radius = Math.max(8, Math.min(90, fitR * zoom * (1.28 - 0.28 * introE)));
      camera.position.set(Math.sin(azUse) * radius, 2.5 + tilt * 6.6, Math.cos(azUse) * radius);
      camera.lookAt(0, 3.55, 0);
      if (composer) composer.render(); else renderer.render(scene, camera);
    }
    function play(){ if (rafId === null && inView && !document.hidden) rafId = requestAnimationFrame(frame); }
    if ("IntersectionObserver" in window){
      new IntersectionObserver(function(entries){
        for (var i = 0; i < entries.length; i++){
          inView = entries[i].isIntersecting;
          if (inView) play();
        }
      }, { rootMargin: "10% 0px 10% 0px" }).observe(sceneEl);
    } else { inView = true; play(); }
    document.addEventListener("visibilitychange", function(){ if (!document.hidden) play(); });

    /* Success: swap the 2D placeholder for the live 3D scene, fade the photo backdrop out */
    var svg = sceneEl.querySelector("svg");
    if (svg) svg.style.display = "none";
    box3d.hidden = false;
    box3d.classList.add("on");
    sticky.classList.add("j3d-clean");
    if (hint) hint.hidden = false;
    window.__J3D_ULT_OK = true;
    if (watchdog) clearTimeout(watchdog);
    fit();
    applySun(pS);
    inView = true;
    play();
    return true;
  }
})();
