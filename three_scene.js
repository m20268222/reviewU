/* ============================================================
   리뷰유 가이드 PPT — 3D (절제 · 주제 맞춤)
   별점 인플레 시각화: 골드 ★5 별이 대부분, 회색 저별점은 소수
   라이트 아이보리 위 골드 별 — '옹기' 아님, 리뷰/별점 주제 전용
   ============================================================ */
window.threeScene = (function () {
  let started = false, renderer = null, raf = null;

  function starShape(THREE) {
    const s = new THREE.Shape();
    const r1 = 0.5, r2 = 0.21, pts = 5;
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? r1 : r2;
      const a = (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i === 0 ? s.moveTo(x, y) : s.lineTo(x, y);
    }
    s.closePath();
    return s;
  }

  function activate() {
    if (started) return;
    const host = document.getElementById('star-3d');
    if (!host || !window.THREE) return;
    started = true;
    const THREE = window.THREE;
    let w = host.clientWidth || 800, h = host.clientHeight || 500;

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(0, 0, 9);

    // 따뜻한 조명 — 크림 배경 위 골드가 살도록
    scene.add(new THREE.AmbientLight(0xfff4e0, 0.95));
    const key = new THREE.DirectionalLight(0xffe7bd, 1.6); key.position.set(4, 6, 8); scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.55); fill.position.set(-6, -2, 5); scene.add(fill);

    const geo = new THREE.ExtrudeGeometry(starShape(THREE), {
      depth: 0.18, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2
    });
    geo.center();

    const GOLD = 0xB0852F, GOLD_S = 0xC9A557, GREY = 0xB8B0A0;
    const group = new THREE.Group(); scene.add(group);
    const items = [];
    for (let i = 0; i < 36; i++) {
      const five = Math.random() < 0.86;             // 86% ★5 — 별점 인플레
      const color = five ? (Math.random() < 0.5 ? GOLD : GOLD_S) : GREY;
      const mat = new THREE.MeshStandardMaterial({
        color, metalness: 0.45, roughness: 0.34,
        emissive: five ? 0x3a2c0a : 0x1a1a16, emissiveIntensity: five ? 0.28 : 0.1
      });
      const m = new THREE.Mesh(geo, mat);
      const sc = (five ? 0.5 : 0.3) + Math.random() * 0.28;
      m.scale.setScalar(sc);
      m.position.set((Math.random() - 0.5) * 10.5, (Math.random() - 0.5) * 5.6, (Math.random() - 0.5) * 3.5);
      m.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * Math.PI, Math.random() * Math.PI);
      m.userData = { spin: (Math.random() - 0.5) * 0.28, fy: 0.2 + Math.random() * 0.3, ph: Math.random() * 6 };
      group.add(m); items.push(m);
    }

    const clock = new THREE.Clock();
    let warned = false;
    function loop() {
      raf = requestAnimationFrame(loop);            // 먼저 예약 → 체인 안 끊김
      try {
        const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
        group.rotation.y = Math.sin(t * 0.12) * 0.26;
        group.rotation.x = Math.sin(t * 0.08) * 0.06;
        items.forEach(m => {
          m.rotation.z += m.userData.spin * dt;
          m.position.y += Math.sin(t * m.userData.fy + m.userData.ph) * dt * 0.07;
        });
        renderer.render(scene, camera);
      } catch (e) { if (!warned) { console.warn('star 3D recover:', e); warned = true; } }
    }
    // headless(인쇄)에서는 무한 루프 대신 1프레임만 — virtual-time이 빠져 인쇄가 진행됨
    if (navigator.userAgent.indexOf('HeadlessChrome') !== -1) {
      try { renderer.render(scene, camera); } catch (e) {}
    } else {
      loop();
    }

    window.addEventListener('resize', () => {
      if (!renderer) return;
      w = host.clientWidth || w; h = host.clientHeight || h;
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    }, { passive: true });
  }

  return { activate };
})();
