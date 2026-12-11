/* Korean Mastery: a white moon jar (\ub2ec\ud56d\uc544\ub9ac) at night, with Hangul letters as tiles orbiting it.
 * Mid-scroll the letters line up and spell \ud55c\uae00; the taegeuk rises behind the jar at the end. */
export function build({ THREE, scene, camera, quality, mode, glyph }) {
  const scroll = mode === "scroll";
  scene.fog = new THREE.FogExp2(0x070d1f, scroll ? 0.022 : 0.0);
  scene.add(new THREE.AmbientLight(0x6678a8, 1.1));
  const key = new THREE.DirectionalLight(0xfff1d6, 2.6); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.PointLight(0x6e93ff, 70, 40, 1.4); rim.position.set(-6, 2, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xff8a7a, 22, 30, 1.6); fill.position.set(5, -2, 3); scene.add(fill);

  // jar
  const prof = [[0.001, -1.0], [0.45, -1.0], [0.62, -0.97], [0.86, -0.8], [1.0, -0.4], [1.04, 0], [1.0, 0.4], [0.84, 0.78], [0.6, 0.95], [0.5, 1.02], [0.5, 1.12], [0.58, 1.18], [0.58, 1.22], [0.5, 1.22]].map(([x, y]) => new THREE.Vector2(x, y));
  const jar = new THREE.Mesh(new THREE.LatheGeometry(prof, quality ? 64 : 32), new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.32, metalness: 0.02, side: THREE.DoubleSide }));
  const jarGroup = new THREE.Group(); jarGroup.add(jar); jarGroup.scale.setScalar(scroll ? 1.7 : 1.5); scene.add(jarGroup);

  // letter tiles
  const jamo = ["\u314e", "\u314f", "\u3134", "\u3131", "\u3161", "\u3139", "\u3142", "\u3145", "\u3157", "\u315c", "\u3147", "\u3141", "\u3148", "\u314a"];
  const font = '"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","NanumGothic",sans-serif';
  const side = new THREE.MeshStandardMaterial({ color: 0xd9cfb8, roughness: 0.7 });
  const boxGeo = new THREE.BoxGeometry(0.8, 0.8, 0.1);
  const count = scroll ? (quality ? 14 : 8) : 8;
  const tiles = [];
  for (let i = 0; i < count; i++) {
    const front = new THREE.MeshStandardMaterial({ map: glyph(jamo[i], { color: "#12214a", bg: "#f3ecd9", font, size: 256, scale: 0.62, weight: 800 }), roughness: 0.6 });
    const m = new THREE.Mesh(boxGeo, [side, side, side, side, front, front]);
    const ang = (i / count) * Math.PI * 2, rad = 2.7 + (i % 3) * 0.55;
    m.userData = { ang, rad, y: ((i % 5) - 2) * 0.75, sp: 0.16 + (i % 4) * 0.035, tilt: (i % 2 ? 1 : -1) * 0.3 };
    scene.add(m); tiles.push(m);
  }
  // \ud55c\uae00 row: \u314e \u314f \u3134 | \u3131 \u3161 \u3139  (indices 0..5)
  const row = [-3.2, -2.3, -1.4, 0.4, 1.3, 2.2];

  // taegeuk disc
  let disc = null;
  if (scroll) {
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const g = c.getContext("2d"), R = 240;
    g.translate(256, 256);
    g.fillStyle = "#1d3f9c"; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#cd2e3a"; g.beginPath(); g.arc(0, 0, R, Math.PI, 0); g.fill();
    g.fillStyle = "#cd2e3a"; g.beginPath(); g.arc(R / 2, 0, R / 2, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1d3f9c"; g.beginPath(); g.arc(-R / 2, 0, R / 2, 0, Math.PI * 2); g.fill();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    disc = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }));
    disc.position.set(0, 0.4, -4.5); scene.add(disc);
  }

  // stars
  const SN = scroll ? (quality ? 380 : 120) : 60;
  const sp = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) {
    const r = 14 + Math.random() * 12, a = Math.random() * 6.283, b = (Math.random() - 0.5) * 2.2;
    sp[i * 3] = Math.cos(a) * r; sp[i * 3 + 1] = b * 8; sp[i * 3 + 2] = Math.sin(a) * r;
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfdcff, size: 0.1, transparent: true, opacity: 0.8, depthWrite: false })));

  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let aspect = 1;
  const tmp = new THREE.Vector3(), tgt = new THREE.Vector3();
  return {
    resize(a) { aspect = a; },
    update(t, dt, p, ptr, reduced) {
      const k = reduced ? 0 : 1;
      const back = aspect < 1 ? (1 - aspect) * 9 : 0;
      const assemble = scroll ? ss(0.28, 0.42, p) * (1 - ss(0.56, 0.7, p)) : 0;
      jarGroup.rotation.y = t * 0.18 * k;
      jarGroup.scale.setScalar((scroll ? 1.7 : 1.5) * (1 - 0.25 * (scroll ? ss(0.7, 0.95, p) : 0)));
      tiles.forEach((m, i) => {
        const u = m.userData, a = u.ang + t * u.sp * k;
        tmp.set(Math.cos(a) * u.rad, u.y + Math.sin(t * 0.6 + i) * 0.15 * k, Math.sin(a) * u.rad);
        if (i < 6 && assemble > 0) {
          tgt.set(row[i], -0.6, 3.2);
          tmp.lerp(tgt, assemble);
          m.rotation.set(u.tilt * (1 - assemble), (-a + Math.PI / 2) * (1 - assemble), 0);
        } else {
          m.rotation.set(u.tilt, -a + Math.PI / 2, 0);
        }
        m.position.copy(tmp);
      });
      if (scroll) {
        const az = (p - 0.42) * 1.5 + ptr.x * 0.15 * k;
        const R = 10.5 + back;
        camera.position.set(Math.sin(az) * R, 0.9 + Math.sin(p * Math.PI) * 1.2 - ptr.y * 0.5 * k, Math.cos(az) * R);
        camera.lookAt(0, 0.1, 0);
        disc.material.opacity = ss(0.72, 0.92, p);
        disc.rotation.z = t * 0.12 * k;
        disc.scale.setScalar(0.6 + 0.5 * ss(0.7, 0.95, p));
      } else {
        camera.position.set(ptr.x * 0.8 * k, 0.6 - ptr.y * 0.4 * k, 7.6 + back * 0.4);
        camera.lookAt(0, 0, 0);
      }
    },
  };
}
