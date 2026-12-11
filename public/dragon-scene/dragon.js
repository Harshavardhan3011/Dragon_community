/* =========================================================
   DRAGON UP — procedural jade dragon (Three.js r160)
   Scaled body with belly plates, sculpted head, curved horns,
   flowing whiskers and mane, fin crest, four clawed legs and
   breathes fire when a section or scroll story asks. Sections steer it with
   data-dragon="x y z scale". Needs the import map in <head>.
   ========================================================= */
(function () {
  const canvas = document.getElementById('dragon-canvas');
  if (!canvas) return;

  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOBILE = matchMedia('(max-width: 760px)').matches;

  const root = document.documentElement;
  const api = (window.DragonScene = {
    ready: false,
    // set by a scroll story: { x, y, z, s, face, fire, hx, hy, hz, dx, dy } or null
    drive: null,
    revealed: canvas.dataset.intro !== 'true',
    reveal() { this.revealed = true; },
  });

  Promise.all([
    import('three'),
    import('three/addons/environments/RoomEnvironment.js').catch(() => null),
  ])
    .then(([THREE, env]) => init(THREE, env && env.RoomEnvironment))
    .catch((err) => {
      console.warn('[dragon] 3D scene disabled:', err);
      canvas.classList.add('is-off');
    });

  function init(THREE, RoomEnvironment) {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      canvas.classList.add('is-off');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x031109, 16, 40);

    if (RoomEnvironment) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    }

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 140);
    camera.position.set(0, 0, 17);

    scene.add(new THREE.HemisphereLight(0xd6ffe9, 0x031109, 0.55));
    const key = new THREE.DirectionalLight(0xfff6e0, 2.4);
    key.position.set(5, 9, 9);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x3dffa2, 3.4);
    rim.position.set(-7, 2, -9);
    scene.add(rim);
    const under = new THREE.DirectionalLight(0x1d8f5f, 1.2);
    under.position.set(0, -8, 4);
    scene.add(under);

    const world = new THREE.Group();
    const rig = new THREE.Group();
    rig.rotation.x = 0.38;
    world.add(rig);
    scene.add(world);

    /* ================= textures ================= */
    // Seamless reptile skin: colour map + height map of overlapping shield scales
    // (u = along the body, toward the tail; v = around it, 0 spine, 0.5 belly), then a normal map from the height.
    function skinMaps() {
      const W = MOBILE ? 512 : 1024, H = W;
      const k = W / 1024;
      const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
      const [cc, g] = mk();
      const [hc, h] = mk();
      const band = (v) => {
        // spine dark jade -> flank emerald -> pale belly
        const d = Math.abs(v - 0.5) * 2; // 0 belly .. 1 spine
        const stops = [[0, [196, 222, 168]], [0.24, [150, 196, 130]], [0.3, [34, 128, 74]], [0.55, [16, 96, 56]], [0.8, [9, 66, 40]], [1, [5, 38, 24]]];
        for (let i = 1; i < stops.length; i++) if (d <= stops[i][0]) {
          const [a, ca] = stops[i - 1], [b, cb] = stops[i], t = (d - a) / (b - a);
          return ca.map((x, j) => x + (cb[j] - x) * t);
        }
        return stops[stops.length - 1][1];
      };
      const bg = g.createLinearGradient(0, 0, 0, H);
      for (let s = 0; s <= 20; s++) { const c = band(s / 20); bg.addColorStop(s / 20, `rgb(${c.map(Math.round).join(',')})`); }
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      h.fillStyle = '#404040'; h.fillRect(0, 0, W, H);

      // belly plates (wide bands across the underside)
      const plate = 40 * k;
      for (let x = 0; x < W; x += plate) {
        const pg = h.createLinearGradient(x, 0, x + plate, 0);
        pg.addColorStop(0, '#202020'); pg.addColorStop(0.12, '#9a9a9a'); pg.addColorStop(0.7, '#c8c8c8'); pg.addColorStop(1, '#303030');
        h.fillStyle = pg; h.fillRect(x, H * 0.36, plate, H * 0.28);
        const cg = g.createLinearGradient(x, 0, x + plate, 0);
        cg.addColorStop(0, 'rgba(40,70,40,.45)'); cg.addColorStop(0.2, 'rgba(255,255,230,.12)'); cg.addColorStop(1, 'rgba(30,60,30,.25)');
        g.fillStyle = cg; g.fillRect(x, H * 0.36, plate, H * 0.28);
      }

      // shield scales on back and flanks, drawn tail-first so front scales overlap
      const colW = 64 * k, rowH = 32 * k;
      const cols = Math.round(W / colW), rows = Math.round(H / rowH);
      const scalePath = (c, x, y) => {
        const w = colW * 0.62, hh = rowH * 0.62;
        c.beginPath();
        c.moveTo(x - w * 0.35, y - hh);
        c.quadraticCurveTo(x + w * 0.55, y - hh * 1.05, x + w, y);
        c.quadraticCurveTo(x + w * 0.55, y + hh * 1.05, x - w * 0.35, y + hh);
        c.quadraticCurveTo(x - w * 0.6, y, x - w * 0.35, y - hh);
        c.closePath();
      };
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let col = cols + 1; col >= -1; col--) {
        for (let row = -1; row <= rows; row++) {
          const y = row * rowH + rowH / 2;
          const v = ((y / H) % 1 + 1) % 1;
          if (v > 0.355 && v < 0.645) continue;
          const x = col * colW + (row % 2 ? colW / 2 : 0);
          const c = band(v);
          const j = 0.85 + rand() * 0.3;
          const hue = rand() * 14 - 7;
          const base = `rgb(${Math.min(255, c[0] * j + hue)},${Math.min(255, c[1] * j)},${Math.min(255, c[2] * j - hue)})`;
          const sg = g.createRadialGradient(x + colW * 0.1, y - rowH * 0.2, 1, x + colW * 0.15, y, colW * 0.7);
          sg.addColorStop(0, 'rgba(210,255,220,.35)');
          sg.addColorStop(0.35, base);
          sg.addColorStop(1, 'rgba(2,20,10,.9)');
          scalePath(g, x, y); g.fillStyle = sg; g.fill();
          g.lineWidth = 1.4 * k; g.strokeStyle = v < 0.12 || v > 0.88 ? 'rgba(216,178,90,.45)' : 'rgba(0,14,6,.7)'; g.stroke();
          const hg = h.createRadialGradient(x + colW * 0.05, y, 1, x, y, colW * 0.62);
          hg.addColorStop(0, '#f0f0f0'); hg.addColorStop(0.6, '#a0a0a0'); hg.addColorStop(1, '#101010');
          scalePath(h, x, y); h.fillStyle = hg; h.fill();
          h.lineWidth = 2 * k; h.strokeStyle = '#000'; h.stroke();
          // keel ridge down the middle of each scale
          h.strokeStyle = 'rgba(255,255,255,.5)'; h.lineWidth = 1.6 * k;
          h.beginPath(); h.moveTo(x - colW * 0.1, y); h.lineTo(x + colW * 0.5, y); h.stroke();
        }
      }

      // normal map from the height (wrapping, so it tiles)
      const hd = h.getImageData(0, 0, W, H).data;
      const [nc, n] = mk();
      const out = n.createImageData(W, H);
      const o = out.data, str = 2.4;
      const at = (x, y) => hd[(((y + H) % H) * W + ((x + W) % W)) * 4] / 255;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = (at(x + 1, y) - at(x - 1, y)) * str, dy = (at(x, y + 1) - at(x, y - 1)) * str;
        const l = Math.hypot(dx, dy, 1);
        const i = (y * W + x) * 4;
        o[i] = (-dx / l * 0.5 + 0.5) * 255; o[i + 1] = (dy / l * 0.5 + 0.5) * 255; o[i + 2] = (1 / l * 0.5 + 0.5) * 255; o[i + 3] = 255;
      }
      n.putImageData(out, 0, 0);
      const tex = (canvas, srgb) => {
        const t = new THREE.CanvasTexture(canvas);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.anisotropy = 8;
        return t;
      };
      return { map: tex(cc, true), normal: tex(nc, false) };
    }
    const skin = skinMaps();
    const scaleTex = skin.map;
    const normTex = skin.normal;

    const glowTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.22, 'rgba(200,255,225,.6)');
      grd.addColorStop(1, 'rgba(120,255,180,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();

    /* ================= materials ================= */
    // reptile skin: normal-mapped scales, wet clearcoat and a thin-film sheen that shifts colour as it turns
    const skinMat = new THREE.MeshPhysicalMaterial({
      map: scaleTex, normalMap: normTex, normalScale: new THREE.Vector2(1.3, 1.3),
      roughness: 0.42, metalness: 0.1, clearcoat: 0.55, clearcoatRoughness: 0.32,
      iridescence: 0.4, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 520],
      sheen: 0.25, sheenColor: new THREE.Color(0x5dffa8), sheenRoughness: 0.5,
      envMapIntensity: 0.9, side: THREE.DoubleSide,
    });
    const mapRepeat = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
    const limbMat = skinMat.clone();
    limbMat.map = mapRepeat(scaleTex, 0.6, 0.6); limbMat.normalMap = mapRepeat(normTex, 0.6, 0.6); limbMat.side = THREE.FrontSide;
    const headMat = skinMat.clone();
    headMat.map = mapRepeat(scaleTex, 1.6, 1); headMat.normalMap = mapRepeat(normTex, 1.6, 1);
    headMat.side = THREE.FrontSide;
    const jawMat = new THREE.MeshPhysicalMaterial({ color: 0xb4d9a2, roughness: 0.5, metalness: 0.02, clearcoat: 0.4, normalMap: mapRepeat(normTex, 2, 0.5), normalScale: new THREE.Vector2(0.6, 0.6) });
    const hornMat = new THREE.MeshPhysicalMaterial({ color: 0xd9c79a, roughness: 0.48, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.3, sheen: 0.3, sheenColor: new THREE.Color(0xfff2c8) });
    const clawMat = new THREE.MeshPhysicalMaterial({ color: 0xcfa64e, roughness: 0.28, metalness: 0.7, clearcoat: 1 });
    const finMat = new THREE.MeshPhysicalMaterial({ color: 0x2fd085, emissive: 0x0a6a3a, emissiveIntensity: 0.35, roughness: 0.38, metalness: 0.02, transparent: true, opacity: 0.82, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color(0xb8ffd8) });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0xbfe3c4, emissive: 0x1e5a3a, emissiveIntensity: 0.15, roughness: 0.75, metalness: 0, side: THREE.DoubleSide });
    const toothMat = new THREE.MeshPhysicalMaterial({ color: 0xf1ead2, roughness: 0.25, clearcoat: 0.6 });

    /* ================= tube helper ================= */
    const Y = new THREE.Vector3(0, 1, 0);
    function computeFrames(P, F, N, S) {
      const n = P.length;
      for (let i = 0; i < n; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
        F[i].subVectors(a, b).normalize();
        const v = N[i].copy(Y).addScaledVector(F[i], -Y.dot(F[i]));
        if (v.lengthSq() < 1e-5) v.copy(i ? N[i - 1] : Y);
        v.normalize();
        if (i) v.lerp(N[i - 1], 0.3).normalize();
        S[i].crossVectors(F[i], v).normalize();
      }
    }
    function makeTube(nr, rs, mat, uRepeat) {
      const vc = nr * (rs + 1);
      const pos = new Float32Array(vc * 3), nor = new Float32Array(vc * 3), uv = new Float32Array(vc * 2);
      for (let i = 0; i < nr; i++) for (let j = 0; j <= rs; j++) {
        const k = i * (rs + 1) + j;
        uv[k * 2] = (i / (nr - 1)) * uRepeat;
        uv[k * 2 + 1] = j / rs;
      }
      const idx = [];
      for (let i = 0; i < nr - 1; i++) for (let j = 0; j < rs; j++) {
        const a = i * (rs + 1) + j, b = a + 1, c = a + rs + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setIndex(idx);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      const tmp = new THREE.Vector3();
      return {
        mesh,
        update(P, N, S, R, flatten = 1) {
          let k = 0;
          for (let i = 0; i < nr; i++) {
            for (let j = 0; j <= rs; j++) {
              const a = (j / rs) * Math.PI * 2;
              const ca = Math.cos(a), sa = Math.sin(a);
              const r = R[i] * (ca < 0 ? flatten : 1);
              tmp.copy(N[i]).multiplyScalar(ca).addScaledVector(S[i], sa);
              pos[k] = P[i].x + tmp.x * r;
              pos[k + 1] = P[i].y + tmp.y * r;
              pos[k + 2] = P[i].z + tmp.z * r;
              nor[k] = tmp.x; nor[k + 1] = tmp.y; nor[k + 2] = tmp.z;
              k += 3;
            }
          }
          geo.attributes.position.needsUpdate = true;
          geo.attributes.normal.needsUpdate = true;
        },
      };
    }
    const vecs = (n) => Array.from({ length: n }, () => new THREE.Vector3());

    /* ================= body ================= */
    const NR = MOBILE ? 110 : 170;
    const RS = MOBILE ? 14 : 22;
    const BODY_LEN = 2.15;
    const P = vecs(NR), F = vecs(NR), N = vecs(NR), S = vecs(NR), R = new Array(NR).fill(0);
    N.forEach((n) => n.copy(Y));
    const body = makeTube(NR, RS, skinMat, 7);
    rig.add(body.mesh);
    const radiusAt = (t) => {
      const neck = t < 0.06 ? 0.68 + (t / 0.06) * 0.32 : 1;
      const chest = 1 + 0.12 * Math.exp(-(((t - 0.14) / 0.07) ** 2));
      const hips = 1 + 0.06 * Math.exp(-(((t - 0.45) / 0.06) ** 2));
      const tail = 1 - Math.pow(Math.max(0, (t - 0.12) / 0.88), 1.25) * 0.96;
      return 0.47 * neck * chest * hips * tail;
    };

    /* ================= dorsal crest (sawtooth fin membrane) ================= */
    const C0 = 4, C1 = NR - 6, CN = C1 - C0;
    const finPos = new Float32Array(CN * 2 * 3);
    const finIdx = [];
    for (let i = 0; i < CN - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      finIdx.push(a, b, c, b, d, c);
    }
    const finGeo = new THREE.BufferGeometry();
    finGeo.setAttribute('position', new THREE.BufferAttribute(finPos, 3).setUsage(THREE.DynamicDrawUsage));
    finGeo.setIndex(finIdx);
    const fin = new THREE.Mesh(finGeo, finMat);
    fin.frustumCulled = false;
    rig.add(fin);

    /* ================= strands (mane, beard, elbow tufts, tail tuft) ================= */
    const strandGeo = new THREE.ConeGeometry(0.035, 1, 3);
    strandGeo.translate(0, 0.5, 0);
    const strands = [];
    for (let i = 2; i < 42; i += 1) {
      [-1, 1].forEach((s) => {
        strands.push({ ring: i, side: s, len: 0.45 + Math.random() * 0.5 * (1 - i / 46), ph: Math.random() * 6, up: 0.6 });
        if (i < 26) strands.push({ ring: i, side: s * 0.6, len: 0.35 + Math.random() * 0.35, ph: Math.random() * 6, up: 0.85 });
      });
    }
    const tailStart = NR - 12;
    for (let i = 0; i < 26; i++) strands.push({ ring: tailStart + (i % 10), side: i % 2 ? 1 : -1, len: 0.45 + Math.random() * 0.55, ph: Math.random() * 6, up: (i % 3) - 1, tail: true });
    const hair = new THREE.InstancedMesh(strandGeo, hairMat, strands.length);
    hair.frustumCulled = false;
    rig.add(hair);

    /* ================= head ================= */
    const head = new THREE.Group();
    rig.add(head);
    const bump = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
    function sculpt(geo, fn) {
      const p = geo.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        fn(v);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      return geo;
    }
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // A long reptile skull built from profiles along x (forward): width, crown height and lip depth,
    // then mirrored gaussian "features" push out brow ridges, sink eye sockets, raise cheekbones and nostrils.
    const HL0 = -0.48, HL1 = 1.46;
    const skW = (t) => 0.112 + 0.215 * bump(t, 0.24, 0.27) + 0.032 * bump(t, 0.9, 0.05);
    const skTop = (t) => 0.085 + 0.2 * bump(t, 0.17, 0.24) + 0.07 * (1 - t) + 0.045 * bump(t, 0.5, 0.07) + 0.03 * bump(t, 0.9, 0.045);
    const skBot = (t) => 0.058 + 0.11 * bump(t, 0.14, 0.26);
    const tOf = (X) => (X - HL0) / (HL1 - HL0);
    // where the skull surface sits at a given forward position and height
    const zSurf = (X, y) => { const t = tOf(X); return skW(t) * Math.sqrt(Math.max(0, 1 - (y / skTop(t)) ** 2)); };
    const EYE_X = 0.5, EYE_Y = 0.095;
    const feats = [];
    [-1, 1].forEach((s) => {
      feats.push({ c: V(EYE_X - 0.02, 0.165, s * zSurf(EYE_X, 0.15)), r: 0.1, d: V(0.03, 0.05, s * 0.06) });        // brow ridge, overhangs the eye
      feats.push({ c: V(EYE_X + 0.02, EYE_Y, s * zSurf(EYE_X, EYE_Y)), r: 0.07, d: V(0, -0.005, -s * 0.045) });     // eye socket
      feats.push({ c: V(1.29, 0.07, s * zSurf(1.29, 0.07) * 0.75), r: 0.06, d: V(0.012, 0.035, s * 0.022) });       // nostril bulge
      feats.push({ c: V(0.2, -0.01, s * zSurf(0.2, 0)), r: 0.13, d: V(0, -0.012, s * 0.05) });                       // cheekbone
      feats.push({ c: V(-0.28, 0.2, s * zSurf(-0.28, 0.2)), r: 0.12, d: V(-0.03, 0.03, s * 0.025) });                // back of the skull
      feats.push({ c: V(0.95, 0.02, s * zSurf(0.95, 0.02)), r: 0.09, d: V(0, 0, s * 0.012) });                       // muzzle side
    });
    const tmpV = new THREE.Vector3();
    function applyFeats(v) {
      for (const f of feats) {
        const g = Math.exp(-(tmpV.copy(v).sub(f.c).lengthSq() / (f.r * f.r)));
        if (g > 1e-3) v.addScaledVector(f.d, g);
      }
    }
    // Sphere with its poles on the x axis; UVs swapped so the skin texture's spine band runs along the top
    function longSphere(ws, hs, lenRepeat) {
      const g = new THREE.SphereGeometry(1, ws, hs);
      g.rotateZ(Math.PI / 2);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * lenRepeat, uv.getX(i) + 0.5);
      return g;
    }
    function shape(geo, fn) {
      const p = geo.attributes.position;
      const col = new Float32Array(p.count * 3);
      const v = new THREE.Vector3(), u = new THREE.Vector3(), c = new THREE.Color();
      for (let i = 0; i < p.count; i++) {
        u.fromBufferAttribute(p, i);
        fn(v, u, c);
        p.setXYZ(i, v.x, v.y, v.z);
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.computeVertexNormals();
      return geo;
    }
    const MOUTH_COL = new THREE.Color(0.62, 0.13, 0.12), WHITE = new THREE.Color(1, 1, 1), CROWN_COL = new THREE.Color(0.72, 0.8, 0.7);
    headMat.vertexColors = true;
    headMat.normalScale.set(1.6, 1.6);
    headMat.roughness = 0.36;
    headMat.map = mapRepeat(scaleTex, 2.4, 1); headMat.normalMap = mapRepeat(normTex, 2.4, 1);
    // eyelids are plain spheres with no colour attribute: they need a copy of the skin without vertex colours
    const lidMat = headMat.clone();
    lidMat.vertexColors = false;
    lidMat.map = mapRepeat(scaleTex, 0.5, 0.5); lidMat.normalMap = mapRepeat(normTex, 0.5, 0.5);
    const skull = new THREE.Mesh(shape(longSphere(64, 48, 1), (v, u, c) => {
      const t = (u.x + 1) / 2;
      const X = HL0 + t * (HL1 - HL0);
      const top = skTop(t), bot = skBot(t), w = skW(t);
      v.set(X, u.y > 0 ? u.y * top : u.y * bot, u.z * w * (u.y > 0 ? 1 - 0.12 * u.y : 1));
      // a low ridge down the middle of the muzzle
      if (u.y > 0) v.y += 0.014 * Math.exp(-((v.z / 0.035) ** 2)) * bump(t, 0.72, 0.18);
      applyFeats(v);
      // inside of the mouth is dark red, the crown a shade darker than the cheeks
      c.copy(WHITE).lerp(MOUTH_COL, smoothstep(-0.45, -0.8, u.y) * smoothstep(0.05, 0.3, t)).lerp(CROWN_COL, smoothstep(0.55, 0.95, u.y) * 0.6);
    }), headMat);
    head.add(skull);

    // lower jaw, pivot at its back: deep at the hinge, a squared chin, pale throat plates, red gums
    jawMat.vertexColors = true;
    jawMat.color.set(0xffffff);
    const JAW_PALE = new THREE.Color(0xc4e3b0), JAW_SIDE = new THREE.Color(0x3f8f55);
    const JL0 = -0.06, JL1 = 1.4;
    const jwW = (t) => 0.082 + 0.15 * bump(t, 0.18, 0.4) + 0.016 * bump(t, 0.92, 0.05);
    const jwBot = (t) => 0.045 + 0.075 * bump(t, 0.25, 0.33) + 0.02 * bump(t, 0.9, 0.06);
    const jaw = new THREE.Mesh(shape(longSphere(48, 32, 1), (v, u, c) => {
      const t = (u.x + 1) / 2;
      v.set(JL0 + t * (JL1 - JL0), u.y > 0 ? u.y * 0.032 : u.y * jwBot(t), u.z * jwW(t));
      // green flanks, pale throat plates underneath, red gums on top
      c.copy(JAW_PALE).lerp(JAW_SIDE, smoothstep(-0.55, -0.15, u.y)).lerp(MOUTH_COL, smoothstep(0.35, 0.75, u.y) * smoothstep(0.08, 0.3, t));
    }), jawMat);
    jaw.position.set(-0.12, -0.1, 0);
    head.add(jaw);
    // forked tongue resting in the lower jaw
    const tongueMat = new THREE.MeshPhysicalMaterial({ color: 0xa3303a, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 });
    const tongue = new THREE.Group();
    const tBody = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), tongueMat);
    tBody.scale.set(0.42, 0.024, 0.065);
    tBody.position.x = 0.42;
    tongue.add(tBody);
    [-1, 1].forEach((s) => {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.16, 6), tongueMat);
      tip.geometry.rotateZ(-Math.PI / 2);
      tip.position.set(0.9, 0, s * 0.022);
      tip.rotation.y = -s * 0.25;
      tongue.add(tip);
    });
    tongue.position.set(0.12, 0.035, 0);
    jaw.add(tongue);

    function cone(parent, mat, r, h, base, dir, seg = 6) {
      const g = new THREE.ConeGeometry(r, h, seg);
      g.translate(0, h / 2, 0);
      const m = new THREE.Mesh(g, mat);
      m.position.copy(base);
      m.quaternion.setFromUnitVectors(Y, dir.clone().normalize());
      parent.add(m);
      return m;
    }
    // tapered tube; ridges > 0 adds growth rings like a real horn
    function taperedTube(points, r0, segs, mat, ridges = 0) {
      const curve = new THREE.CatmullRomCurve3(points);
      const geo = new THREE.TubeGeometry(curve, segs, r0, 8, false);
      const p = geo.attributes.position;
      const c = new THREE.Vector3(), v = new THREE.Vector3();
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        curve.getPointAt(t, c);
        const k = (1 - t * 0.92) * (1 + (ridges ? 0.075 * Math.max(0, Math.sin(t * Math.PI * 2 * ridges)) * (1 - t) : 0));
        for (let j = 0; j <= 8; j++) {
          const idx = i * 9 + j;
          v.fromBufferAttribute(p, idx).sub(c).multiplyScalar(k).add(c);
          p.setXYZ(idx, v.x, v.y, v.z);
        }
      }
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    }
    const eyeGlows = [];
    const lids = [];

    // iris: molten gold to ember with radial fibres, a dark limbal ring and a narrow slit pupil
    const irisTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const g = c.getContext('2d');
      const rg = g.createRadialGradient(128, 128, 8, 128, 128, 128);
      rg.addColorStop(0, '#fff7b0'); rg.addColorStop(0.3, '#ffcf2e'); rg.addColorStop(0.66, '#ee7d0c'); rg.addColorStop(0.9, '#7a2c03'); rg.addColorStop(1, '#1d0a01');
      g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 220; i++) {
        const a = Math.random() * Math.PI * 2, r0 = 20 + Math.random() * 30, r1 = 70 + Math.random() * 50;
        g.strokeStyle = Math.random() > 0.5 ? 'rgba(255,240,170,.22)' : 'rgba(90,30,0,.28)';
        g.lineWidth = 0.6 + Math.random() * 1.4;
        g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); g.stroke();
      }
      g.fillStyle = '#050302';
      g.beginPath(); g.ellipse(128, 128, 11, 96, 0, 0, Math.PI * 2); g.fill();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const irisMat = new THREE.MeshStandardMaterial({ map: irisTex, emissive: 0xffffff, emissiveMap: irisTex, emissiveIntensity: 0.9, roughness: 0.4 });
    const corneaMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0, clearcoat: 1, clearcoatRoughness: 0, depthWrite: false });
    const socketMat = new THREE.MeshStandardMaterial({ color: 0x140a04, roughness: 0.8 });
    const ER = 0.072;

    [-1, 1].forEach((s) => {
      // main horns: ridged, sweeping back from the crown; a short tine branches up from each
      head.add(taperedTube([V(-0.02, 0.26, s * 0.15), V(-0.42, 0.47, s * 0.27), V(-0.92, 0.6, s * 0.37), V(-1.42, 0.55, s * 0.35), V(-1.8, 0.7, s * 0.27)], 0.092, 40, hornMat, 11));
      head.add(taperedTube([V(-0.62, 0.56, s * 0.33), V(-0.72, 0.86, s * 0.45), V(-0.66, 1.08, s * 0.48)], 0.042, 14, hornMat, 4));
      // lower horns behind the jaw hinge
      head.add(taperedTube([V(-0.18, -0.02, s * 0.26), V(-0.55, -0.08, s * 0.4), V(-0.92, 0.02, s * 0.44)], 0.05, 18, hornMat, 6));

      // eye: dark socket, glowing iris, wet cornea, heavy lids that blink
      const eye = new THREE.Group();
      eye.position.set(EYE_X + 0.02, EYE_Y, s * (zSurf(EYE_X, EYE_Y) - 0.012));
      eye.rotation.y = s > 0 ? 0.45 : Math.PI - 0.45;
      eye.rotation.x = s * 0.08;
      head.add(eye);
      eye.add(new THREE.Mesh(new THREE.SphereGeometry(ER * 0.92, 20, 14), socketMat));
      const iris = new THREE.Mesh(new THREE.CircleGeometry(ER * 0.86, 28), irisMat);
      iris.position.z = ER * 0.95;
      eye.add(iris);
      eye.add(new THREE.Mesh(new THREE.SphereGeometry(ER * 1.02, 24, 16), corneaMat));
      const upper = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.16, 24, 10, 0, Math.PI * 2, 0, 0.98), lidMat);
      const lower = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.13, 24, 8, 0, Math.PI * 2, Math.PI - 0.86, 0.86), lidMat);
      eye.add(upper, lower);
      lids.push({ upper, lower });
      const eg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffc23a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 }));
      eg.position.set(0, 0, ER * 0.9);
      eg.scale.setScalar(0.2);
      eye.add(eg);
      eyeGlows.push(eg);

      // spikes: behind the brow, along the cheekbone; a frill fin under the cheek
      cone(head, hornMat, 0.034, 0.3, V(EYE_X - 0.1, 0.2, s * 0.15), V(-1, 0.42, s * 0.32), 6);
      cone(head, hornMat, 0.028, 0.22, V(EYE_X - 0.22, 0.19, s * 0.2), V(-1, 0.3, s * 0.45), 6);
      cone(head, hornMat, 0.04, 0.34, V(0.12, -0.03, s * zSurf(0.12, 0)), V(-1, -0.12, s * 0.6), 6);
      cone(head, hornMat, 0.03, 0.24, V(0.3, -0.04, s * zSurf(0.3, 0)), V(-1, -0.2, s * 0.5), 6);
      cone(head, finMat, 0.07, 0.5, V(0.02, -0.08, s * 0.3), V(-0.7, -0.3, s * 0.9), 4);

      // flared nostril on top of the muzzle
      const nos = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), socketMat);
      nos.position.set(1.31, 0.072, s * zSurf(1.29, 0.07) * 0.72);
      nos.scale.set(1.5, 0.32, 0.7);
      nos.rotation.y = s * 0.5;
      head.add(nos);

      // teeth follow the lip line: small saw teeth, long fangs near the front
      for (let k = 0; k < 10; k++) {
        const X = 0.36 + k * 0.1;
        const t = tOf(X);
        const fang = k === 7, big = k === 3;
        const len = fang ? 0.17 : big ? 0.1 : 0.055 + (k % 2) * 0.02;
        cone(head, toothMat, fang ? 0.028 : 0.015, len, V(X, -skBot(t) * 0.4, s * skW(t) * 0.8), V(-0.18, -1, s * 0.1), 6);
      }
      for (let k = 0; k < 9; k++) {
        const Xj = 0.42 + k * 0.1;
        const t = (Xj - JL0) / (JL1 - JL0);
        const fang = k === 6;
        const len = fang ? 0.14 : 0.05 + (k % 2) * 0.018;
        cone(jaw, toothMat, fang ? 0.024 : 0.014, len, V(Xj, 0.018, s * jwW(t) * 0.78), V(0.12, 1, s * 0.08), 6);
      }
    });
    // three spikes down the back of the skull
    for (let i = 0; i < 3; i++) cone(head, hornMat, 0.03 - i * 0.005, 0.24 - i * 0.04, V(-0.08 - i * 0.14, 0.27 - i * 0.03, 0), V(-1, 0.75, 0), 6);
    const mouthGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x7cffb2, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.7 }));
    mouthGlow.position.set(0.95, -0.12, 0);
    mouthGlow.scale.setScalar(0.55);
    head.add(mouthGlow);

    // whiskers: flowing tapered tubes driven per frame (head-local)
    const WK = 22;
    const whiskers = [-1, 1].map((s) => {
      const tube = makeTube(WK, 5, hornMat, 1);
      head.add(tube.mesh);
      return { s, tube, P: vecs(WK), F: vecs(WK), N: vecs(WK).map((n) => n.copy(Y)), S: vecs(WK), R: Array.from({ length: WK }, (_, i) => 0.022 * (1 - i / WK) + 0.003) };
    });
    // beard
    const beard = [];
    // beard hangs from the chin (rides on the jaw so it never pokes through an open mouth)
    for (let k = 0; k < 9; k++) beard.push({ x: 0.5 + k * 0.06, z: (k - 4) * 0.022, len: 0.2 + Math.random() * 0.16, ph: Math.random() * 6 });
    const beardMesh = new THREE.InstancedMesh(strandGeo, hairMat, beard.length);
    jaw.add(beardMesh);
    head.scale.setScalar(1.42);

    /* ================= legs ================= */
    const legRings = [Math.round(NR * 0.15), Math.round(NR * 0.46)];
    const legs = [];
    // muscular limb segment: lathe profile that bulges near the top and tapers to the joint
    const limbGeo = (r, l) => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const w = r * (0.55 + 0.55 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * (1 - t * 0.35)) * (t > 0.96 ? 0.6 : 1);
        pts.push(new THREE.Vector2(Math.max(0.004, w), -t * l));
      }
      pts.unshift(new THREE.Vector2(0.001, r * 0.4));
      pts.push(new THREE.Vector2(0.001, -l - r * 0.2));
      const g = new THREE.LatheGeometry(pts, 14);
      g.computeVertexNormals();
      return g;
    };
    const jointGeo = new THREE.SphereGeometry(1, 14, 10);
    legRings.forEach((ring, li) => {
      [-1, 1].forEach((s) => {
        const hip = new THREE.Group();
        const upper = new THREE.Group();
        hip.add(upper);
        upper.add(new THREE.Mesh(limbGeo(0.13, 0.5), limbMat));
        const elbow = new THREE.Group();
        elbow.position.y = -0.5;
        upper.add(elbow);
        const knob = new THREE.Mesh(jointGeo, limbMat); knob.scale.setScalar(0.075); elbow.add(knob);
        elbow.add(new THREE.Mesh(limbGeo(0.09, 0.42), limbMat));
        // elbow spur and tuft
        cone(elbow, finMat, 0.05, 0.36, V(0, 0, 0), V(-0.9, 0.5, 0), 4);
        cone(elbow, hairMat, 0.03, 0.3, V(-0.03, -0.05, 0), V(-1, 0.2, 0.3), 3);
        const hand = new THREE.Group();
        hand.position.y = -0.44;
        elbow.add(hand);
        const palm = new THREE.Mesh(jointGeo, limbMat); palm.scale.set(0.1, 0.06, 0.11); hand.add(palm);
        for (let c = 0; c < 5; c++) {
          const a = (c - 2) * 0.42;
          const base = V(0.05, -0.02, Math.sin(a) * 0.08);
          const toe = new THREE.Mesh(jointGeo, limbMat); toe.scale.setScalar(0.03); toe.position.copy(base); hand.add(toe);
          cone(hand, clawMat, c === 0 ? 0.022 : 0.028, c === 0 ? 0.15 : 0.24, base, V(0.85, -0.5, Math.sin(a) * 0.9), 6);
        }
        rig.add(hip);
        legs.push({ hip, upper, elbow, ring, s, phase: li * 1.9 + (s > 0 ? 0 : Math.PI * 0.8) });
      });
    });

    /* ================= fire breath ================= */
    // world-space particles spawned at the mouth, aimed along the head
    const FN = MOBILE ? 700 : 1600;
    const fPos = new Float32Array(FN * 3), fVel = new Float32Array(FN * 3);
    const fAge = new Float32Array(FN).fill(1), fLife = new Float32Array(FN), fSize = new Float32Array(FN);
    const fireGeo = new THREE.BufferGeometry();
    fireGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3).setUsage(THREE.DynamicDrawUsage));
    fireGeo.setAttribute('aAge', new THREE.BufferAttribute(fAge, 1).setUsage(THREE.DynamicDrawUsage));
    fireGeo.setAttribute('aSize', new THREE.BufferAttribute(fSize, 1));
    const fireMat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 500 } },
      vertexShader: `
        attribute float aAge; attribute float aSize; varying float vAge; uniform float uScale;
        void main() {
          vAge = aAge;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aAge >= 1.0 ? 0.0 : aSize * mix(0.5, 3.2, aAge) * uScale / -mv.z;
        }`,
      fragmentShader: `
        varying float vAge;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float soft = pow(smoothstep(0.5, 0.0, d), 1.6);
          vec3 hot = vec3(1.0, 0.97, 0.78), mid = vec3(1.0, 0.6, 0.12), cool = vec3(0.9, 0.2, 0.04), smoke = vec3(0.1, 0.13, 0.11);
          vec3 col = vAge < 0.15 ? mix(hot, mid, vAge / 0.15) : vAge < 0.55 ? mix(mid, cool, (vAge - 0.15) / 0.4) : mix(cool, smoke, (vAge - 0.55) / 0.45);
          float a = soft * (1.0 - vAge) * (vAge < 0.55 ? 0.95 : 0.5);
          gl_FragColor = vec4(col * a, a);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true,
    });
    const fire = new THREE.Points(fireGeo, fireMat);
    fire.frustumCulled = false;
    scene.add(fire);
    const fireLight = new THREE.PointLight(0xff8a2a, 0, 14, 1.4);
    scene.add(fireLight);
    let fCursor = 0, fireLevel = 0, spawnAcc = 0;
    const MOUTH = new THREE.Vector3(1.35, -0.12, 0);
    const mouthW = new THREE.Vector3(), fDir = new THREE.Vector3(), hq = new THREE.Quaternion(), rnd = new THREE.Vector3();
    function stepFire(dt, scale) {
      head.updateWorldMatrix(true, false);
      mouthW.copy(MOUTH).applyMatrix4(head.matrixWorld);
      head.getWorldQuaternion(hq);
      fDir.set(1, -0.12, 0).applyQuaternion(hq).normalize();
      spawnAcc += dt * fireLevel * (MOBILE ? 520 : 1150);
      while (spawnAcc >= 1) {
        spawnAcc -= 1;
        const i = fCursor;
        fCursor = (fCursor + 1) % FN;
        rnd.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.34);
        const sp = (11 + Math.random() * 7) * scale;
        fPos[i * 3] = mouthW.x; fPos[i * 3 + 1] = mouthW.y; fPos[i * 3 + 2] = mouthW.z;
        fVel[i * 3] = (fDir.x + rnd.x) * sp; fVel[i * 3 + 1] = (fDir.y + rnd.y) * sp; fVel[i * 3 + 2] = (fDir.z + rnd.z) * sp;
        fAge[i] = 0; fLife[i] = 0.45 + Math.random() * 0.45; fSize[i] = (0.14 + Math.random() * 0.26) * scale;
      }
      const drag = Math.exp(-dt * 2.2);
      for (let i = 0; i < FN; i++) {
        if (fAge[i] >= 1) continue;
        fAge[i] = Math.min(1, fAge[i] + dt / fLife[i]);
        fVel[i * 3] *= drag; fVel[i * 3 + 1] = fVel[i * 3 + 1] * drag + dt * 2.4; fVel[i * 3 + 2] *= drag;
        fPos[i * 3] += fVel[i * 3] * dt; fPos[i * 3 + 1] += fVel[i * 3 + 1] * dt; fPos[i * 3 + 2] += fVel[i * 3 + 2] * dt;
      }
      fireGeo.attributes.position.needsUpdate = true;
      fireGeo.attributes.aAge.needsUpdate = true;
      fireGeo.attributes.aSize.needsUpdate = true;
      fireLight.position.copy(mouthW).addScaledVector(fDir, 1.5 * scale);
      fireLight.intensity = fireLevel * 40;
      mouthGlow.material.color.setHex(fireLevel > 0.05 ? 0xffb347 : 0x7cffb2);
    }

    /* ================= embers ================= */
    const EC = MOBILE ? 220 : 560;
    const ep = new Float32Array(EC * 3);
    const ev = new Float32Array(EC);
    for (let i = 0; i < EC; i++) {
      ep[i * 3] = (Math.random() - 0.5) * 34;
      ep[i * 3 + 1] = (Math.random() - 0.5) * 20;
      ep[i * 3 + 2] = -16 + Math.random() * 20;
      ev[i] = 0.2 + Math.random() * 0.6;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(ep, 3));
    const embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({ map: glowTex, color: 0x9dffcb, size: 0.12, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(embers);

    /* ================= path ================= */
    function knot(u, out) {
      const cu = Math.cos(3 * u);
      const rr = 2.9 + 0.9 * cu;
      return out.set(rr * Math.cos(2 * u), 1.25 * Math.sin(3 * u) + 0.3 * Math.sin(5 * u), rr * Math.sin(2 * u) * 0.8);
    }
    // spiral: the dragon winds down a vertical helix like a snake descending a pole
    // A: radians per path unit, so the body (BODY_LEN) wraps about 1.6 coils
    const HX = { A: 4.6, R: 2.75, PITCH: 3.35, Y0: 0, PER_TURN: 5, U0: 1.1 };
    HX.B = (HX.PITCH * HX.A) / (Math.PI * 2);
    HX.DU = (Math.PI * 2) / HX.PER_TURN / HX.A; // path units between neighbouring cards
    function helix(u, out) {
      const a = HX.A * u;
      return out.set(HX.R * Math.cos(a), HX.Y0 - HX.B * u, HX.R * Math.sin(a));
    }

    /* ================= game cards that sit between the coils ================= */
    const cards = new THREE.Group();
    cards.visible = false;
    rig.add(cards);
    // only pages with a spiral section build the cards (and load their art)
    const games = document.querySelector('.spiral') ? ((window.DU_DATA && window.DU_DATA.games) || []).slice(0, 16) : [];
    const CW = 1.65, CHh = 2.2;
    // cards are curved panels that follow the column, centred on their own origin
    const CR = HX.R + 0.05, CHALF = CW / 2 / CR;
    const cardGeo = new THREE.CylinderGeometry(CR, CR, CHh, 24, 1, true, -CHALF, CHALF * 2);
    cardGeo.translate(0, 0, -CR);
    // card back: one shared branded face
    const backCv = document.createElement('canvas'); backCv.width = 256; backCv.height = 358;
    function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function drawBack() {
      const g = backCv.getContext('2d'), W = 256, H = 358;
      g.clearRect(0, 0, W, H);
      roundRect(g, 0, 0, W, H, 18); g.save(); g.clip();
      const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0f6e43'); bg.addColorStop(1, '#03200f');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.restore();
      g.strokeStyle = 'rgba(157,255,203,.35)'; g.lineWidth = 3; roundRect(g, 10, 10, W - 20, H - 20, 12); g.stroke();
      g.fillStyle = 'rgba(157,255,203,.28)'; g.font = '150px "Zen Antique", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('龍', W / 2, H / 2 + 6);
    }
    drawBack();
    const backTex = new THREE.CanvasTexture(backCv); backTex.colorSpace = THREE.SRGBColorSpace;
    backTex.wrapS = THREE.RepeatWrapping; backTex.repeat.x = -1; // seen from inside the curve, so mirror it back
    if (document.fonts) document.fonts.ready.then(() => { drawBack(); backTex.needsUpdate = true; });
    const backMat = new THREE.MeshBasicMaterial({ map: backTex, toneMapped: false, side: THREE.BackSide, transparent: true, alphaTest: 0.05 });
    const cardMeshes = [];
    function drawCard(cv, gm, img) {
      const g = cv.getContext('2d'), W = cv.width, H = cv.height;
      g.clearRect(0, 0, W, H);
      g.save(); roundRect(g, 0, 0, W, H, 34); g.clip();
      const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#16a062'); bg.addColorStop(1, '#063421');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      if (img) {
        if (gm.cover) g.drawImage(img, 0, 0, W, H);
        else {
          const s = W * 0.56;
          g.save(); g.filter = 'blur(26px) saturate(1.4)'; g.globalAlpha = 0.55; g.drawImage(img, -W * 0.3, -H * 0.1, W * 1.6, W * 1.6); g.restore();
          g.save(); roundRect(g, (W - s) / 2, H * 0.22, s, s, s * 0.22); g.clip();
          if (gm.logo) { g.fillStyle = '#fff'; g.fillRect((W - s) / 2, H * 0.22, s, s); g.drawImage(img, (W - s) / 2 + s * 0.12, H * 0.22 + s * 0.12, s * 0.76, s * 0.76); }
          else g.drawImage(img, (W - s) / 2, H * 0.22, s, s);
          g.restore();
        }
      }
      const sh = g.createLinearGradient(0, H * 0.45, 0, H); sh.addColorStop(0, 'rgba(3,17,9,0)'); sh.addColorStop(1, 'rgba(3,17,9,.95)');
      g.fillStyle = sh; g.fillRect(0, H * 0.45, W, H * 0.55);
      g.fillStyle = '#eaf3ed'; g.font = '600 40px "Clash Display", "Satoshi", sans-serif'; g.textBaseline = 'alphabetic';
      const words = gm.name.toUpperCase().split(' '); let line = '', lines = [];
      words.forEach((w) => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > W - 60) { lines.push(line); line = w; } else line = t; });
      lines.push(line); lines = lines.slice(-3);
      lines.forEach((l, i) => g.fillText(l, 30, H - 70 - (lines.length - 1 - i) * 42));
      g.font = '500 24px "Satoshi", sans-serif'; g.fillStyle = 'rgba(234,243,237,.75)';
      g.fillText(`${gm.dev}, ${gm.year}`, 30, H - 32);
      if (gm.onStream) { roundRect(g, 26, 26, 160, 44, 22); g.fillStyle = '#1fd187'; g.fill(); g.fillStyle = '#031109'; g.font = '700 22px "Satoshi", sans-serif'; g.fillText('ON STREAM', 46, 56); }
      g.restore();
      g.strokeStyle = 'rgba(157,255,203,.55)'; g.lineWidth = 4; roundRect(g, 2, 2, W - 4, H - 4, 32); g.stroke();
    }
    games.forEach((gm, k) => {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 716;
      drawCard(cv, gm, null);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const front = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, toneMapped: false }));
      const back = new THREE.Mesh(cardGeo, backMat);
      const card = new THREE.Group(); card.add(front, back);
      const u = HX.U0 + k * HX.DU;
      const a = HX.A * u;
      card.position.set(HX.R * Math.cos(a), HX.Y0 - HX.B * u - HX.PITCH / 2, HX.R * Math.sin(a));
      card.rotation.y = Math.PI / 2 - a;
      card.userData.y = card.position.y;
      card.userData.ph = k * 1.7;
      card.scale.setScalar(0.001);
      cards.add(card);
      cardMeshes.push(card);
      const img = new Image(); img.crossOrigin = 'anonymous'; img.referrerPolicy = 'no-referrer';
      img.onload = () => { try { drawCard(cv, gm, img); tex.needsUpdate = true; } catch (e) { /* tainted image: keep the plain card */ } };
      img.src = gm.cover || gm.icon || gm.logo;
      if (document.fonts) document.fonts.ready.then(() => { drawCard(cv, gm, img.complete && img.naturalWidth ? img : null); tex.needsUpdate = true; });
    });
    // head travel along the helix: from just above the first card to just past the last one
    // starts with the body already wound through the first cards so coils and cards interleave
    HX.H0 = HX.U0 + 1.2;
    HX.LAST = HX.U0 + Math.max(0, games.length - 1) * HX.DU;
    HX.H1 = HX.LAST + 0.2;

    /* ================= egg: on the ranks section the dragon hatches and grows ================= */
    const egg = new THREE.Group();
    egg.visible = false;
    scene.add(egg);
    const EGG_CUT = -0.12; // height of the crack line
    const eggPts = (from, to) => {
      const pts = [];
      for (let i = 0; i <= 28; i++) {
        const y = from + (to - from) * (i / 28);
        const r = Math.sqrt(Math.max(0, 1 - y * y)) * (1 - 0.16 * y) * 0.74;
        pts.push(new THREE.Vector2(Math.max(r, 0.001), y));
      }
      return pts;
    };
    // glowing crack lines, drawn once
    const crackCv = document.createElement('canvas'); crackCv.width = 512; crackCv.height = 512;
    (function drawCracks() {
      const g = crackCv.getContext('2d');
      g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
      g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let k = 0; k < 9; k++) {
        let x = (k / 9) * 512 + rnd() * 40, y = 512 * 0.44;
        g.lineWidth = 2 + rnd() * 3;
        g.beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 9; s++) {
          x += (rnd() - 0.5) * 70; y -= 14 + rnd() * 26;
          g.lineTo(x, y);
          if (rnd() > 0.7) { g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 80, y + 20); g.moveTo(x, y); }
        }
        g.stroke();
      }
      // the ring crack where the shell splits
      g.lineWidth = 4; g.beginPath();
      for (let x = 0; x <= 512; x += 16) g.lineTo(x, 512 * 0.44 + (rnd() - 0.5) * 24);
      g.stroke();
    })();
    const crackTex = new THREE.CanvasTexture(crackCv);
    const shellMat = new THREE.MeshPhysicalMaterial({
      map: mapRepeat(scaleTex, 3, 2), normalMap: mapRepeat(normTex, 3, 2), normalScale: new THREE.Vector2(1.1, 1.1),
      color: 0xbfe8cf, roughness: 0.38, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.2, iridescence: 0.5,
      emissive: 0xffc46b, emissiveMap: crackTex, emissiveIntensity: 0, side: THREE.DoubleSide, transparent: true,
    });
    const cup = new THREE.Mesh(new THREE.LatheGeometry(eggPts(-1, EGG_CUT), 40), shellMat);
    egg.add(cup);
    const WEDGES = 7, wedges = [];
    for (let k = 0; k < WEDGES; k++) {
      const phi = (k / WEDGES) * Math.PI * 2, len = (Math.PI * 2) / WEDGES;
      const geo = new THREE.LatheGeometry(eggPts(EGG_CUT, 1), 8, phi, len);
      geo.translate(0, -EGG_CUT, 0); // pivot sits on the crack line
      const piece = new THREE.Mesh(geo, shellMat);
      const pivot = new THREE.Group();
      pivot.position.y = EGG_CUT;
      pivot.add(piece);
      egg.add(pivot);
      const c = phi + len / 2;
      wedges.push({ pivot, out: new THREE.Vector3(Math.sin(c), 0, Math.cos(c)), axis: new THREE.Vector3(Math.cos(c), 0, -Math.sin(c)), spin: (k % 2 ? 1 : -1) * (0.6 + (k % 3) * 0.3) });
    }
    const eggLight = new THREE.PointLight(0xffd07a, 0, 8, 1.6);
    egg.add(eggLight);
    // shell dust when it breaks
    const DUST = 180;
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DUST * 3), 3));
    const dustVel = Array.from({ length: DUST }, () => new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 1.6 + 0.2, (Math.random() - 0.5) * 2).normalize().multiplyScalar(1.5 + Math.random() * 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xd9ffe8, size: 0.07, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    egg.add(dust);
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const HATCH = 0.14; // scroll progress where the shell bursts
    const growth = (p) => (p < HATCH ? 0 : 0.2 + 0.8 * Math.pow(Math.min(1, (p - HATCH) / (0.92 - HATCH)), 0.7));
    let eggP = 0, dustT = -1, prevEggP = 0, growW = 0;
    const tq = new THREE.Quaternion();
    function updateEgg(dt, drv) {
      const isGrow = !!(drv && drv.mode === 'grow');
      growW += ((isGrow ? 1 : 0) - growW) * (1 - Math.exp(-dt * 3));
      egg.visible = growW > 0.01;
      if (!egg.visible) return;
      if (isGrow) {
        eggP += (drv.p - eggP) * (1 - Math.exp(-dt * 8));
        egg.position.set(drv.x, drv.y, drv.z);
        egg.userData.s = drv.egg || 1.1;
      }
      const p = eggP;
      if (prevEggP < HATCH && p >= HATCH) dustT = 0;
      prevEggP = p;
      // before it hatches the egg rocks harder and the cracks glow brighter
      const pre = smooth(0, HATCH, p);
      const open = smooth(HATCH, HATCH + 0.09, p);
      const gone = smooth(HATCH + 0.12, HATCH + 0.3, p);
      egg.scale.setScalar(egg.userData.s * growW * (1 - gone * 0.4));
      egg.rotation.z = Math.sin(time * (6 + pre * 14)) * 0.09 * pre * (1 - open);
      egg.rotation.y += dt * 0.4;
      shellMat.emissiveIntensity = pre * 3.2 * (1 - open * 0.7);
      shellMat.opacity = 1 - gone;
      eggLight.intensity = pre * 6 + Math.max(0, 1 - Math.abs(p - HATCH) * 25) * 30;
      wedges.forEach((w) => {
        w.pivot.position.set(0, EGG_CUT, 0).addScaledVector(w.out, open * 1.1);
        w.pivot.position.y += open * 0.5 - gone * 1.4;
        tq.setFromAxisAngle(w.axis, open * 2.3);
        w.pivot.quaternion.copy(tq);
        w.pivot.rotateY(open * w.spin);
      });
      cup.visible = wedges[0].pivot.visible = gone < 0.999;
      wedges.forEach((w) => { w.pivot.visible = gone < 0.999; });
      if (dustT >= 0) {
        dustT += dt;
        const arr = dustGeo.attributes.position.array;
        for (let i = 0; i < DUST; i++) {
          arr[i * 3] = dustVel[i].x * dustT;
          arr[i * 3 + 1] = dustVel[i].y * dustT - 2.2 * dustT * dustT;
          arr[i * 3 + 2] = dustVel[i].z * dustT;
        }
        dustGeo.attributes.position.needsUpdate = true;
        dust.material.opacity = Math.max(0, 1 - dustT / 1.4);
        if (dustT > 1.4) dustT = -1;
      }
    }
    let frontIdx = -1;
    const cw = new THREE.Vector3(), cp = new THREE.Vector3();
    function pickFrontCard() {
      let best = -1, bz = -Infinity;
      cardMeshes.forEach((c, i) => {
        c.getWorldPosition(cw);
        cp.copy(cw).project(camera);
        if (Math.abs(cp.y) < 0.5 && cw.z > bz) { bz = cw.z; best = i; }
      });
      if (best !== frontIdx) { frontIdx = best; window.dispatchEvent(new CustomEvent('dragon-front', { detail: best })); }
    }

    /* ================= section targets ================= */
    const sections = Array.from(document.querySelectorAll('[data-dragon]'));
    const target = { x: 3, y: 0, z: -2, s: 0.8 };
    // data-dragon="x y z s" for desktop; optional data-dragon-m for screens under 900px
    const parse = (el) => {
      const mob = window.innerWidth < 900;
      const fire = parseFloat(el.dataset.dragonFire) || 0;
      if (mob && el.dataset.dragonM) {
        const [x, y, z, s] = el.dataset.dragonM.split(/\s+/).map(Number);
        return { x, y, z, s, fire };
      }
      const [x, y, z, s] = el.dataset.dragon.split(/\s+/).map(Number);
      return mob ? { x: x * 0.15, y: y * 0.5 + 1.2, z: z - 3.5, s: s * 0.75, fire } : { x, y, z, s, fire };
    };
    function pickTarget() {
      const mid = window.innerHeight * 0.5;
      for (const el of sections) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) { Object.assign(target, parse(el)); return; }
      }
    }
    if (sections[0]) Object.assign(target, parse(sections[0]));
    // light theme: additive glows wash out to white on a pale page, so switch to normal blending and darker colours
    const setFog = () => {
      const light = document.documentElement.dataset.theme === 'light';
      scene.fog.color.set(light ? 0xdfeae2 : 0x031109);
      embers.material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      embers.material.color.setHex(light ? 0x0e6b43 : 0x9dffcb);
      embers.material.opacity = light ? 0.45 : 0.7;
      embers.material.needsUpdate = true;
      fireMat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      fireMat.needsUpdate = true;
      eyeGlows.forEach((g) => { g.visible = !light; });
      mouthGlow.visible = !light;
    };
    setFog();
    window.addEventListener('du-theme', setFog);
    const cur = { ...target };
    window.addEventListener('scroll', pickTarget, { passive: true });

    const mouse = { x: 0, y: 0 };
    window.addEventListener('pointermove', (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    function resize() {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 52 : 36;
      camera.updateProjectionMatrix();
      setPointScale();
      pickTarget();
    }
    function setPointScale() {
      fireMat.uniforms.uScale.value = window.innerHeight * renderer.getPixelRatio() / (2 * Math.tan((camera.fov * Math.PI) / 360));
    }
    window.addEventListener('resize', resize);
    resize();

    /* ================= per-frame ================= */
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    const t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), t3 = new THREE.Vector3();
    let uHead = 0.6, boost = 0, lastY = window.scrollY, time = 0, last = performance.now();
    let reveal = api.revealed ? 1 : 0;
    const perf = { t: 0, n: 0 };
    let faceCur = 0, rotY = 0, burstUntil = -1, helixW = 0, hHeadCur = HX.H0, tiltX = 0.38, wanderW = 1;
    api.burst = (sec) => { burstUntil = time + sec; };
    const bL = new THREE.Matrix4(), bW = new THREE.Matrix4(), qFace = new THREE.Quaternion();
    const dW = new THREE.Vector3(), uW = new THREE.Vector3(), sW = new THREE.Vector3(), hW = new THREE.Vector3();

    function updateDragon() {
      const step = BODY_LEN / (NR - 1);
      for (let i = 0; i < NR; i++) {
        knot(uHead - i * step, P[i]);
        if (helixW > 0.001) P[i].lerp(helix(hHeadCur - i * step, t2), helixW);
      }
      computeFrames(P, F, N, S);
      const rip = 0.035 + helixW * 0.05;
      for (let i = 0; i < NR; i++) {
        R[i] = radiusAt(i / (NR - 1));
        // breathing ripple that travels down the body (a stronger slither on the spiral)
        P[i].addScaledVector(S[i], Math.sin(time * 2.6 - i * 0.12) * rip * (i / NR));
      }
      body.update(P, N, S, R, 0.86);

      // crest
      for (let i = 0; i < CN; i++) {
        const ri = C0 + i;
        const spike = ri % 5 === 0;
        const h = R[ri] * (spike ? 1.55 : 0.7) + 0.02;
        t1.copy(P[ri]).addScaledVector(N[ri], R[ri] * 0.86);
        t2.copy(N[ri]).addScaledVector(F[ri], -0.55).normalize();
        t3.copy(t1).addScaledVector(t2, h);
        finPos.set([t1.x, t1.y, t1.z, t3.x, t3.y, t3.z], i * 6);
      }
      finGeo.attributes.position.needsUpdate = true;
      finGeo.computeVertexNormals();

      // strands
      strands.forEach((st, n) => {
        const i = Math.min(NR - 1, st.ring);
        const r = R[i];
        if (st.tail) {
          t1.copy(P[i]);
          t2.copy(F[i]).multiplyScalar(-1).addScaledVector(N[i], st.up * 0.55).addScaledVector(S[i], st.side * 0.5);
        } else {
          t1.copy(P[i]).addScaledVector(N[i], r * 0.55).addScaledVector(S[i], st.side * r * 0.75);
          t2.copy(F[i]).multiplyScalar(-1.15).addScaledVector(N[i], st.up * 0.6).addScaledVector(S[i], st.side * 0.7);
        }
        t2.addScaledVector(S[i], Math.sin(time * 3.2 + st.ph) * 0.25).addScaledVector(N[i], Math.cos(time * 2.4 + st.ph) * 0.18).normalize();
        q.setFromUnitVectors(Y, t2);
        const k = st.tail ? 1.1 : 1;
        sc.set(1.2, st.len * k, 1.2);
        m4.compose(t1, q, sc);
        hair.setMatrixAt(n, m4);
      });
      hair.instanceMatrix.needsUpdate = true;

      // head
      m4.makeBasis(F[0], N[0], S[0]);
      head.quaternion.setFromRotationMatrix(m4);
      head.position.copy(P[0]).addScaledVector(F[0], 0.12).addScaledVector(N[0], 0.04);
      jaw.rotation.z = -(0.14 + 0.1 * Math.sin(time * 1.3) * (1 - fireLevel) + 0.06 * Math.sin(time * 3.7) + fireLevel * 0.32);
      // blink every few seconds; the lids narrow while it breathes fire
      const bt = time % 4.6, blink = bt < 0.2 ? Math.sin((bt / 0.2) * Math.PI) : 0;
      lids.forEach((l) => {
        l.upper.rotation.x = 0.06 + fireLevel * 0.22 + blink * 0.85;
        l.lower.rotation.x = -(0.04 + fireLevel * 0.1 + blink * 0.3);
      });
      tongue.rotation.y = Math.sin(time * 2.7) * 0.06;
      tongue.rotation.z = fireLevel * 0.12;
      mouthGlow.material.opacity = 0.35 + 0.2 * Math.sin(time * 2.1) + fireLevel * 0.5;
      mouthGlow.scale.setScalar(0.45 + fireLevel * 0.5);

      whiskers.forEach((w) => {
        for (let n = 0; n < WK; n++) {
          const f = n / (WK - 1);
          w.P[n].set(
            1.2 - n * 0.13,
            -0.04 - n * 0.025 + Math.sin(time * 2.4 - n * 0.42) * 0.16 * f,
            w.s * (0.12 + n * 0.06) + Math.cos(time * 1.9 - n * 0.38) * 0.14 * f
          );
        }
        computeFrames(w.P, w.F, w.N, w.S);
        w.tube.update(w.P, w.N, w.S, w.R, 1);
      });
      beard.forEach((b, n) => {
        t1.set(b.x, -0.06, b.z);
        t2.set(-1 + Math.sin(time * 2 + b.ph) * 0.15, -0.7, Math.cos(time * 1.7 + b.ph) * 0.2).normalize();
        q.setFromUnitVectors(Y, t2);
        sc.set(0.6, b.len, 0.6);
        m4.compose(t1, q, sc);
        beardMesh.setMatrixAt(n, m4);
      });
      beardMesh.instanceMatrix.needsUpdate = true;

      // legs: hips follow the body; limbs paddle as it swims
      legs.forEach((L) => {
        const i = L.ring;
        m4.makeBasis(F[i], N[i], S[i]);
        L.hip.quaternion.setFromRotationMatrix(m4);
        L.hip.position.copy(P[i]).addScaledVector(S[i], L.s * R[i] * 0.8).addScaledVector(N[i], -R[i] * 0.2);
        const sw = Math.sin(time * 2.2 + L.phase);
        L.upper.rotation.set(-L.s * (0.9 + 0.15 * sw), 0, -0.4 + sw * 0.55);
        L.elbow.rotation.set(L.s * 0.2, 0, 0.9 + Math.cos(time * 2.2 + L.phase) * 0.35);
      });
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || api.active === false) { last = now; return; }
      const raw = (now - last) / 1000;
      const dt = Math.min(0.1, raw);
      last = now;
      // adaptive quality: drop resolution on slow devices so scrolling stays smooth
      if (raw > 0 && raw < 1) {
        perf.t += raw; perf.n++;
        if (perf.t > 2) {
          const fps = perf.n / perf.t;
          const pr = renderer.getPixelRatio();
          if (fps < 40 && pr > 0.75) { renderer.setPixelRatio(Math.max(0.75, pr * 0.75)); setPointScale(); }
          perf.t = 0; perf.n = 0;
        }
      }
      time += dt;

      const y = window.scrollY;
      const sv = y - lastY;
      lastY = y;
      boost += (Math.min(1, Math.abs(sv) * 0.008) - boost) * 0.05;
      uHead += dt * (0.19 + boost * 0.5) * (REDUCED ? 0.3 : 1);

      // a scroll story (api.drive) overrides the section targets
      const drv = api.drive;
      const goal = drv || target;
      const k = 1 - Math.exp(-dt * (drv ? 5 : 1.4));
      // free flight: away from scroll stories the dragon roams around its section's spot
      wanderW += ((drv ? 0 : 1) - wanderW) * (1 - Math.exp(-dt * 1.5));
      const wa = REDUCED ? 0.2 : wanderW, wx = window.innerWidth < 900 ? 0.35 : 1;
      const gx = goal.x + wa * wx * (Math.sin(time * 0.19) * 2.3 + Math.sin(time * 0.53 + 2) * 0.7);
      const gy = goal.y + wa * (Math.sin(time * 0.27 + 1.3) * 1.1 + Math.sin(time * 0.71) * 0.3);
      const gz = goal.z + wa * Math.sin(time * 0.15 + 0.5) * 2;
      const gs = drv && drv.mode === 'grow' ? drv.s * growth(eggP) : goal.s;
      cur.x += (gx - cur.x) * k;
      cur.y += (gy - cur.y) * k;
      cur.z += (gz - cur.z) * k;
      cur.s += (gs - cur.s) * k;
      faceCur += ((drv ? drv.face || 0 : 0) - faceCur) * k;
      const isHelix = !!(drv && drv.mode === 'helix');
      helixW += ((isHelix ? 1 : 0) - helixW) * (1 - Math.exp(-dt * 2.4));
      if (helixW < 0.0005) helixW = 0;
      if (isHelix) hHeadCur += (HX.H0 + (drv.p || 0) * (HX.H1 - HX.H0) - hHeadCur) * (1 - Math.exp(-dt * 4));
      const burst = Math.max(0, Math.min(1, (Math.sin(time * 1.15) - 0.35) / 0.35));
      // free flight: short breaths every few seconds wherever it is
      const roam = Math.max(0, Math.min(1, (Math.sin(time * 0.85 + 0.6) - 0.55) / 0.25));
      const isGrow = !!(drv && drv.mode === 'grow');
      const fireGoal = time < burstUntil ? 1
        : isHelix ? (drv.fire || 0) * burst
        : isGrow ? (eggP > 0.8 ? burst : 0)
        : drv ? drv.fire || 0
        : Math.max((target.fire || 0) * burst, 0.75 * roam);
      fireLevel += (fireGoal - fireLevel) * (1 - Math.exp(-dt * 7));
      if (REDUCED) fireLevel = Math.min(fireLevel, 0.4);

      if (api.revealed) reveal += (1 - reveal) * (1 - Math.exp(-dt * 0.9));
      const rv = reveal, inv = 1 - rv;

      updateDragon();

      // base orientation: slow spin, scroll adds a twist
      rotY += (dt * 0.04 + sv * 0.0005) * (1 - helixW);
      if (helixW > 0) {
        // on the spiral the column turns with the head, so the head stays at the front
        // and the game cards sweep round past the viewer
        const goalY = HX.A * hHeadCur - (Math.PI / 2 - 0.3);
        let d = (goalY - rotY) % (Math.PI * 2);
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        rotY += d * (1 - Math.exp(-dt * 3.2)) * Math.min(1, helixW * 1.5);
      }
      tiltX = 0.38 + (0.12 - 0.38) * helixW;
      rig.rotation.set(tiltX, rotY, Math.sin(time * 0.3) * 0.05 * (1 - helixW));
      const sNow = cur.s * (0.5 + 0.5 * rv);
      world.scale.setScalar(sNow);
      world.position.set(cur.x - inv * 9, cur.y + inv * 3, cur.z - inv * 14);
      if (helixW > 0) {
        // keep the part of the column where the head is in the middle of the screen
        // frame the middle of the coiled body, not just the head
        const uc = Math.min(HX.LAST - 0.25, Math.max(HX.U0 + 0.45, hHeadCur - 0.55));
        const hy = (HX.Y0 - HX.B * uc) * sNow * helixW;
        world.position.y -= hy * Math.cos(tiltX) - 0.35 * helixW;
        world.position.z -= hy * Math.sin(tiltX);
      }
      cards.visible = helixW > 0.01;
      if (cards.visible) {
        if (helixW > 0.5) pickFrontCard();
        cardMeshes.forEach((c, i) => {
          const g = helixW * (i === frontIdx ? 1.14 : 1);
          c.scale.setScalar(c.scale.x + (g - c.scale.x) * (1 - Math.exp(-dt * 6)) || 0.001);
          c.position.y = c.userData.y + Math.sin(time * 1.3 + c.userData.ph) * 0.07;
        });
      }
      if (helixW <= 0.5 && frontIdx !== -1) frontIdx = -1;
      updateEgg(dt, drv);
      world.visible = sNow > 0.012;
      if (faceCur > 0.001 && drv) {
        // turn the whole dragon so its head faces the viewer, then put the head where the story wants it
        bL.makeBasis(F[0], N[0], S[0]);
        dW.set(drv.dx ?? 0.35, drv.dy ?? 0.05, 1).normalize();
        uW.set(0, 1, 0).addScaledVector(dW, -dW.y).normalize();
        sW.crossVectors(dW, uW);
        bW.makeBasis(dW, uW, sW);
        bL.transpose();
        qFace.setFromRotationMatrix(bW.multiply(bL));
        rig.quaternion.slerp(qFace, faceCur);
        hW.copy(P[0]).applyQuaternion(rig.quaternion).multiplyScalar(sNow);
        world.position.lerp(t3.set(drv.hx - hW.x, drv.hy - hW.y, drv.hz - hW.z), faceCur);
      }

      camera.position.x += (mouse.x * 0.7 - camera.position.x) * 0.035;
      camera.position.y += (-mouse.y * 0.45 - camera.position.y) * 0.035;
      camera.position.z = 17 + inv * 18;
      // a little shake while breathing fire up close
      if (fireLevel > 0.2 && faceCur > 0.5) {
        camera.position.x += (Math.random() - 0.5) * 0.05 * fireLevel;
        camera.position.y += (Math.random() - 0.5) * 0.05 * fireLevel;
      }
      camera.lookAt(0, 0, 0);

      stepFire(dt, sNow);

      const arr = emberGeo.attributes.position.array;
      for (let i = 0; i < EC; i++) {
        arr[i * 3 + 1] += dt * ev[i] * (1 + boost * 3);
        arr[i * 3] += Math.sin(time + i) * dt * 0.06;
        if (arr[i * 3 + 1] > 10) arr[i * 3 + 1] = -10;
      }
      emberGeo.attributes.position.needsUpdate = true;
      embers.material.opacity = (root.dataset.theme === 'light' ? 0.45 : 0.7) * rv;

      renderer.render(scene, camera);
    }

    updateDragon();
    api.ready = true;
    document.documentElement.classList.add('dragon-ready');
    requestAnimationFrame(frame);
  }
})();
