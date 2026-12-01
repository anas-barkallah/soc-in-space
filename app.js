(() => {
  const loader = document.querySelector('.loader');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionToggle = document.querySelector('#motion-toggle');
  let motionEnabled = !reduceMotion;
  if (reduceMotion) {
    motionToggle.hidden = false;
    updateMotionToggle();
  }
  const reveal = new Reveal({
    hash: true,
    controls: false,
    progress: false,
    center: false,
    transition: 'fade',
    transitionSpeed: 'slow',
    backgroundTransition: 'fade',
    keyboard: true,
    touch: true,
    loop: false,
    width: '100%',
    height: '100%',
    margin: 0,
    minScale: .45,
    maxScale: 1,
    viewDistance: 3
  });

  reveal.initialize().then(() => {
    setTimeout(() => loader.classList.add('done'), 520);
    updateHud();
    animateSlide(reveal.getCurrentSlide());
  });
  reveal.on('slidechanged', e => { updateHud(); animateSlide(e.currentSlide); });
  function updateHud() {
    const current = reveal.getIndices().h + 1;
    const total = document.querySelectorAll('.reveal .slides>section').length;
    document.querySelector('.counter b').textContent = String(current).padStart(2, '0');
    document.querySelector('.progress-fill').style.width = `${current / total * 100}%`;
    document.querySelectorAll('.slide-index').forEach((el, i) => el.innerHTML = `${String(i + 1).padStart(2, '0')} <span>/ ${String(total).padStart(2, '0')}</span>`);
  }
  document.querySelector('.nav-prev').addEventListener('click', () => reveal.prev());
  document.querySelector('.nav-next').addEventListener('click', () => reveal.next());
  motionToggle.addEventListener('click', () => {
    motionEnabled = !motionEnabled;
    updateMotionToggle();
    if (motionEnabled) {
      startAmbientAnimations();
      animateSlide(reveal.getCurrentSlide());
    } else if (window.gsap) {
      gsap.killTweensOf('.signal-dot, .progress-fill, .future-sat');
      gsap.killTweensOf(document.querySelectorAll('.hero-copy > *, .section-heading > *, .effects-top > *, .effect-card, .tiers-head > *, .tier-card, .arch-copy > *, .sat-copy > *, .trade-head > *, .future-main > *'));
    }
  });
  document.querySelector('#fullscreen').addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (e) { console.warn('Fullscreen is unavailable in this browser context.', e); }
  });
  function animateSlide(slide) {
    if (!slide || !window.gsap || !motionEnabled) return;
    const selectors = ['.hero-copy > *', '.section-heading > *', '.effects-top > *', '.effect-card', '.tiers-head > *', '.tier-card', '.arch-copy > *', '.sat-copy > *', '.trade-head > *', '.future-main > *'];
    for (const selector of selectors) {
      const targets = slide.querySelectorAll(selector);
      if (!targets.length) continue;
      gsap.fromTo(targets, { y: 15, opacity: 0 }, { y: 0, opacity: 1, duration: .72, stagger: .07, ease: 'power2.out', clearProps: 'transform' });
    }
  }
  function updateMotionToggle() {
    document.documentElement.classList.toggle('motion-enabled', motionEnabled);
    motionToggle.textContent = motionEnabled ? 'MOTION ON' : 'MOTION OFF';
    motionToggle.setAttribute('aria-label', motionEnabled ? 'Disable animations' : 'Enable animations');
    motionToggle.setAttribute('aria-pressed', String(motionEnabled));
  }
  function startAmbientAnimations() {
    if (!window.gsap || !motionEnabled) return;
    gsap.killTweensOf('.signal-dot, .progress-fill, .future-sat');
    gsap.to('.signal-dot', { opacity: .35, repeat: -1, yoyo: true, duration: 1.2, ease: 'sine.inOut' });
    gsap.to('.progress-fill', { boxShadow: '0 0 15px #49baff', repeat: -1, yoyo: true, duration: 2, ease: 'sine.inOut' });
    gsap.to('.future-sat', { x: 5, y: -6, repeat: -1, yoyo: true, duration: 3.5, ease: 'sine.inOut' });
  }
  startAmbientAnimations();

  // Component approach comparison.
  const tierDetails = {
    cots: 'COTS can suit missions with acceptable risk, short exposure, and effective system safeguards. Radiation response still needs evidence.',
    tolerant: 'Radiation-tolerant parts are chosen or designed to operate through a defined environment. Qualification limits remain effect- and mission-specific.',
    hardened: 'Radiation-hardened parts use process, layout or circuit techniques for specified effects. Hardening improves a measured response; it does not make a part immune.'
  };
  document.querySelectorAll('.tier-card').forEach(card => card.addEventListener('click', () => {
    document.querySelectorAll('.tier-card').forEach(c => { c.classList.toggle('selected', c === card); c.setAttribute('aria-selected', c === card ? 'true' : 'false'); });
    document.querySelector('#tier-detail').textContent = tierDetails[card.dataset.tier];
  }));

  // Clickable architecture callouts.
  document.querySelectorAll('.arch-node').forEach(node => node.addEventListener('click', () => {
    document.querySelectorAll('.arch-node').forEach(n => n.classList.toggle('active', n === node));
    document.querySelector('#arch-title').textContent = node.dataset.name;
    document.querySelector('#arch-copy').textContent = node.dataset.copy;
  }));

  // Conceptual, normalized design trade-off visualization; not a component benchmark.
  const tradeSlider = document.querySelector('#trade-slider');
  function updateTrade() {
    const t = Number(tradeSlider.value), vals = {
      rad: Math.round(18 + t * .77),
      power: Math.round(25 + t * .43),
      cost: Math.round(22 + t * .69),
      compute: Math.round(83 - t * .38)
    };
    document.querySelector('#slider-value').textContent = `${t}%`;
    for (const [key, value] of Object.entries(vals)) {
      document.querySelector(`#bar-${key}`).style.width = `${value}%`;
      document.querySelector(`#num-${key}`).textContent = value;
    }
    const radius = n => 8 + n * .42;
    const points = [
      [50, 50 - radius(vals.rad)],
      [50 + radius(vals.compute) * .72, 50],
      [50, 50 + radius(vals.power)],
      [50 - radius(100 - vals.cost) * .72, 50]
    ];
    document.querySelector('#radar-shape').style.clipPath = `polygon(${points.map(p => `${p[0]}% ${p[1]}%`).join(',')})`;
  }
  tradeSlider.addEventListener('input', updateTrade); updateTrade();

  // Three.js 1U CubeSat model with pointer drag orbit and touch support.
  const canvasHost = document.querySelector('#sat-canvas');
  let renderer, scene, camera, satellite;
  if (window.THREE && canvasHost) {
    try {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
      camera.position.set(3.1, 2.1, 3.4);
      camera.lookAt(0, 0, 0);
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
      canvasHost.appendChild(renderer.domElement);
      scene.add(new THREE.AmbientLight(0x9cc8e2, 1.6));
      const keyLight = new THREE.DirectionalLight(0xbdeeff, 3.2); keyLight.position.set(4, 5, 6); scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0x328cff, 2.3); rimLight.position.set(-4, 1, -2); scene.add(rimLight);
      satellite = new THREE.Group(); scene.add(satellite);
      const metal = new THREE.MeshStandardMaterial({ color: 0x8398a5, metalness: .78, roughness: .29 });
      const darkMetal = new THREE.MeshStandardMaterial({ color: 0x263747, metalness: .68, roughness: .38 });
      const gold = new THREE.MeshStandardMaterial({ color: 0xb99a60, metalness: .8, roughness: .3 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1.135, 1), darkMetal); satellite.add(body);
      // Structural corner rails.
      for (const x of [-.48, .48]) for (const z of [-.48, .48]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(.055, 1.17, .055), metal); rail.position.set(x, 0, z); satellite.add(rail);
        for (const y of [-.48, .48]) { const screw = new THREE.Mesh(new THREE.CylinderGeometry(.031, .031, .014, 12), gold); screw.rotation.x = Math.PI/2; screw.position.set(x, y, z + (z > 0 ? .03 : -.03)); satellite.add(screw); }
      }
      // Front electronics bay with layered boards and component packages.
      const face = new THREE.Mesh(new THREE.BoxGeometry(.72, .77, .035), metal); face.position.set(0, 0, .515); satellite.add(face);
      const board = new THREE.Mesh(new THREE.BoxGeometry(.59, .62, .018), new THREE.MeshStandardMaterial({ color: 0x113b48, metalness: .18, roughness: .7 })); board.position.set(0, 0, .54); satellite.add(board);
      for (let i = 0; i < 3; i++) {
        const chip = new THREE.Mesh(new THREE.BoxGeometry(.17, .14, .045), new THREE.MeshStandardMaterial({ color: i === 1 ? 0x8d805f : 0x344a5a, metalness: .4, roughness: .35 }));
        chip.position.set((i - 1) * .19, i === 1 ? .09 : -.11, .58); satellite.add(chip);
      }
      // Blue photovoltaic wings on opposing faces.
      const panelMat = new THREE.MeshStandardMaterial({ color: 0x14528b, metalness: .48, roughness: .3, emissive: 0x07264b });
      const gridMat = new THREE.LineBasicMaterial({ color: 0x60c9ff, transparent: true, opacity: .65 });
      for (const side of [-1, 1]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(.88, .035, .62), panelMat); panel.position.set(side * .94, 0, 0); satellite.add(panel);
        const points = [];
        for (let i = -3; i <= 3; i++) { const x = i * .11; points.push(new THREE.Vector3(side * .94 + x, .021, -.31), new THREE.Vector3(side * .94 + x, .021, .31)); }
        for (let i = -2; i <= 2; i++) { const z = i * .12; points.push(new THREE.Vector3(side * .94 - .44, .022, z), new THREE.Vector3(side * .94 + .44, .022, z)); }
        const geo = new THREE.BufferGeometry().setFromPoints(points); satellite.add(new THREE.LineSegments(geo, gridMat));
        for (const end of [-1, 1]) { const hinge = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .08, 12), gold); hinge.rotation.z = Math.PI/2; hinge.position.set(side * .49, 0, end * .31); satellite.add(hinge); }
      }
      // Top antenna stub.
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(.009, .012, .37, 8), metal); antenna.position.set(.3, .75, -.24); satellite.add(antenna);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(.027, 12, 8), gold); tip.position.set(.3, .94, -.24); satellite.add(tip);
      satellite.rotation.set(-.19, -.48, .08);
      const stars = new THREE.BufferGeometry(), vertices = [];
      for (let i = 0; i < 170; i++) vertices.push((Math.random() - .5) * 10, (Math.random() - .5) * 7, (Math.random() - .5) * 7);
      stars.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      const starCloud = new THREE.Points(stars, new THREE.PointsMaterial({ color: 0x8cc9e8, size: .018, transparent: true, opacity: .5 })); scene.add(starCloud);
      const resize = () => { const w = canvasHost.clientWidth, h = canvasHost.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
      new ResizeObserver(resize).observe(canvasHost); resize();
      let dragging = false, previous = { x: 0, y: 0 }, moved = false;
      canvasHost.addEventListener('pointerdown', e => { dragging = true; moved = false; previous = { x: e.clientX, y: e.clientY }; canvasHost.setPointerCapture(e.pointerId); });
      canvasHost.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - previous.x, dy = e.clientY - previous.y; if (Math.abs(dx) + Math.abs(dy) > 1) moved = true; satellite.rotation.y += dx * .009; satellite.rotation.x += dy * .007; previous = { x: e.clientX, y: e.clientY }; });
      canvasHost.addEventListener('pointerup', () => { dragging = false; });
      canvasHost.addEventListener('pointercancel', () => { dragging = false; });
      const tick = () => { if (!dragging && motionEnabled) satellite.rotation.y += .0017; renderer.render(scene, camera); requestAnimationFrame(tick); };
      tick();
    } catch (error) { console.error('3D CubeSat initialization failed.', error); canvasHost.innerHTML = '<div class="three-fallback">3D model unavailable in this browser.</div>'; }
  }
})();
