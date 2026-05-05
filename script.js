(function(){

/* ──────────────────────────────────────────────
   LOADER ANIMATION
────────────────────────────────────────────── */
(function initLoader(){
  const loader    = document.getElementById('loader');
  const parts     = loader.querySelectorAll('.m-part');
  const dots      = loader.querySelectorAll('.m-dot');
  const wordmark  = document.getElementById('loader-wordmark');
  const barWrap   = document.getElementById('loader-bar-wrap');
  const bar       = document.getElementById('loader-bar');

  // Stagger M parts in with GSAP
  const tl = gsap.timeline({
    onComplete: () => {
      // Wait for page assets to be ready before dismissing
      function dismissLoader() {
        gsap.to(bar, { width: '100%', duration: .55, ease: 'power2.in', onComplete: () => {
          gsap.to(loader, {
            opacity: 0, duration: .7, ease: 'power2.inOut', delay: .18,
            onComplete: () => {
              loader.classList.add('hidden');
              document.body.style.overflow = '';
            }
          });
        }});
      }
      // If window already loaded, dismiss immediately; else wait
      if(document.readyState === 'complete') {
        setTimeout(dismissLoader, 200);
      } else {
        window.addEventListener('load', () => setTimeout(dismissLoader, 200), { once: true });
      }
    }
  });

  // Step 1: fade in bar background
  tl.to(barWrap, { opacity: 1, duration: .25 }, 0)
  // Step 2: stagger M parts draw-in (stroke draw-on)
    .fromTo(parts,
      { opacity: 0, strokeDashoffset: 200 },
      { opacity: 1, strokeDashoffset: 0, duration: .55, stagger: .1, ease: 'power2.out' }
    , .15)
  // Step 3: dots pop in with scale
    .fromTo(dots,
      { opacity: 0, scale: 0 },
      { opacity: 1, scale: 1, duration: .34, stagger: .1, ease: 'back.out(2.2)' }
    , .58)
  // Step 4: wordmark slides up
    .fromTo(wordmark,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: .42, ease: 'power3.out' }
    , .68);

  // Lock scroll during load
  document.body.style.overflow = 'hidden';
})();

'use strict';
gsap.registerPlugin(ScrollTrigger);

/* ──────────────────────────────────────────────
   DEVICE DETECTION
────────────────────────────────────────────── */
const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
const isTouch  = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ──────────────────────────────────────────────
   SMOOTH SCROLL (RAF-based Lenis-style)
────────────────────────────────────────────── */
const SmoothScroll = {
  current: 0, target: 0, velocity: 0,
  ease: isMobile ? 0.12 : 0.085,
  init() {
    window.addEventListener('scroll', () => { this.target = window.scrollY; }, { passive: true });
    this.tick();
  },
  tick() {
    const prev = this.current;
    this.current += (this.target - this.current) * this.ease;
    this.velocity = this.current - prev;
    ScrollTrigger.update();
    requestAnimationFrame(() => this.tick());
  },
  getProgress() {
    const total = Math.max(1, document.body.scrollHeight - window.innerHeight);
    return Math.min(1, this.current / total);
  }
};
SmoothScroll.init();

/* ──────────────────────────────────────────────
   CURSOR (desktop/fine pointer only)
────────────────────────────────────────────── */
if (!isTouch && window.matchMedia('(pointer:fine)').matches) {
  const dot  = document.getElementById('cur-dot');
  const ring = document.getElementById('cur-ring');
  let mx=0, my=0, rx=0, ry=0;
  document.body.classList.add('cursor-active');
  document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; });
  document.querySelectorAll('a,button,.proj-card,.svc-card,.pkg-card,.stat-box,.tech-logo-item').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cur-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cur-hover'));
  });
  (function cursorLoop(){
    rx += (mx-rx)*0.15; ry += (my-ry)*0.15;
    dot.style.transform  = `translate(${mx-4}px,${my-4}px)`;
    ring.style.transform = `translate(${rx-18}px,${ry-18}px)`;
    requestAnimationFrame(cursorLoop);
  })();
}

/* ──────────────────────────────────────────────
   NAV
────────────────────────────────────────────── */
const navEl = document.getElementById('nav');
window.addEventListener('scroll', () => {
  navEl.classList.toggle('sticky', window.scrollY > 50);
}, { passive: true });

// Smooth-scroll nav links with offset for sticky nav
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const offset = navEl.offsetHeight + 8;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const id = link.getAttribute('href').slice(1);
    scrollToSection(id);
  });
});

document.getElementById('nav-cta-btn').addEventListener('click', () => scrollToSection('contact'));
document.getElementById('hero-work-btn').addEventListener('click', () => scrollToSection('projects'));
document.getElementById('hero-contact-btn').addEventListener('click', () => scrollToSection('contact'));

// Package CTA buttons
document.querySelectorAll('.pkg-btn').forEach(btn => {
  btn.addEventListener('click', () => scrollToSection('contact'));
});

// Mobile nav
const mobileToggle = document.getElementById('nav-mobile-toggle');
const mobileMenu   = document.getElementById('nav-mobile-menu');
mobileToggle.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  mobileToggle.classList.toggle('open', isOpen);
  mobileToggle.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
});
document.querySelectorAll('#nav-mobile-menu .mob-nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    mobileMenu.classList.remove('open');
    mobileToggle.classList.remove('open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    const id = link.getAttribute('href').slice(1);
    setTimeout(() => scrollToSection(id), 100);
  });
});

/* ──────────────────────────────────────────────
   THREE.JS SCENE
────────────────────────────────────────────── */
const ThreeScene = (function(){
  const canvas   = document.getElementById('three-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth/window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 14);

  const clock = new THREE.Clock();
  let logoGroup=null, logoMeshes=[], dots=[], panels=[], particles=null, pPositions=null, pSpeeds=null;
  let rings=[], connLines=null, techNodes=[];
  let keyLight=null, fillLight=null;
  const mouse = { x:0, y:0, tx:0, ty:0 };

  /* LIGHTING */
  scene.add(new THREE.AmbientLight(0xffffff, 0.12));
  keyLight = new THREE.PointLight('#e8317a', 8, 35);
  keyLight.position.set(-6, 6, 10); scene.add(keyLight);
  fillLight = new THREE.PointLight('#7c3aed', 5, 28);
  fillLight.position.set(6, -4, 8); scene.add(fillLight);
  const rim = new THREE.DirectionalLight('#d0d8ff', 0.3);
  rim.position.set(0, 12, -6); scene.add(rim);

  /* ── LOGO 3D — exact M from logo image ──
     Geometry matches the logo precisely:
     • Outer legs: slightly angled inward using CylinderGeometry tubes
     • Inner V: two diagonal tubes from top-outer to low-center
     • Dots: spheres between V base and outer legs
     • Pink→purple gradient via per-piece color
  ── */
  (function buildLogo(){
    logoGroup = new THREE.Group();

    // Tube material factory (rounded stroke look)
    function tubeMat(hex, emInt) {
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        emissive: new THREE.Color(hex),
        emissiveIntensity: emInt || 0.18,
        metalness: 0.6,
        roughness: 0.25
      });
    }

    // Build a rounded tube between two 3D points
    function makeTube(x1,y1,z1, x2,y2,z2, radius, mat) {
      const start = new THREE.Vector3(x1,y1,z1);
      const end   = new THREE.Vector3(x2,y2,z2);
      const dir   = new THREE.Vector3().subVectors(end, start);
      const len   = dir.length();
      const mid   = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

      const geo = new THREE.CylinderGeometry(radius, radius, len, 16, 1, false);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(mid);

      // Orient cylinder from start to end
      const up = new THREE.Vector3(0, 1, 0);
      const axis = new THREE.Vector3().crossVectors(up, dir.normalize());
      const angle = Math.acos(up.dot(dir.normalize()));
      if(axis.length() > 0.001) mesh.quaternion.setFromAxisAngle(axis.normalize(), angle);

      return mesh;
    }

    const R = 0.13; // tube radius — thin like the logo strokes

    // ── COORDINATES (normalized to match logo proportions) ──
    // viewBox 0 0 100 115 scaled to Three.js units (-1 to 1 range → *2.2)
    // Logo: outer legs top at (10,8) and (90,8), base at (8,100) and (92,100)
    // Inner V: from (10,8)→(50,62) and (90,8)→(50,62)
    // Scaled: x: (val-50)/50 * 1.1,  y: -(val-57.5)/57.5 * 1.2

    function sx(v) { return (v - 50) / 50 * 1.1; }
    function sy(v) { return -(v - 57.5) / 57.5 * 1.15; }

    // ── LEFT OUTER LEG ──
    const lLegMesh = makeTube(sx(10),sy(8),0, sx(8),sy(100),0, R, tubeMat('#e8317a', 0.22));
    logoGroup.add(lLegMesh); logoMeshes.push(lLegMesh);

    // ── RIGHT OUTER LEG ──
    const rLegMesh = makeTube(sx(90),sy(8),0, sx(92),sy(100),0, R, tubeMat('#7c3aed', 0.22));
    logoGroup.add(rLegMesh); logoMeshes.push(rLegMesh);

    // ── LEFT INNER DIAGONAL ──
    const lDiagMesh = makeTube(sx(10),sy(8),0, sx(50),sy(62),0, R, tubeMat('#d0287e', 0.20));
    logoGroup.add(lDiagMesh); logoMeshes.push(lDiagMesh);

    // ── RIGHT INNER DIAGONAL ──
    const rDiagMesh = makeTube(sx(90),sy(8),0, sx(50),sy(62),0, R, tubeMat('#9230e0', 0.20));
    logoGroup.add(rDiagMesh); logoMeshes.push(rDiagMesh);

    // ── DOTS ──
    // Left dot: between left outer leg and inner diagonal base (~x=34, y=93)
    // Right dot: mirrors (~x=66, y=93)
    const dotGeo = new THREE.SphereGeometry(0.155, 24, 24);
    const matDL = new THREE.MeshStandardMaterial({ color:'#e8317a', emissive:'#e8317a', emissiveIntensity:.8, metalness:.9, roughness:.06 });
    const matDR = new THREE.MeshStandardMaterial({ color:'#7c3aed', emissive:'#7c3aed', emissiveIntensity:.8, metalness:.9, roughness:.06 });

    const dL = new THREE.Mesh(dotGeo, matDL);
    dL.position.set(sx(34), sy(93), 0);
    const dR = new THREE.Mesh(dotGeo.clone(), matDR);
    dR.position.set(sx(66), sy(93), 0);

    // Glow halos on dots
    [dL, dR].forEach((d, i) => {
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 12),
        new THREE.MeshBasicMaterial({ color: i===0?'#e8317a':'#7c3aed', transparent:true, opacity:.06, side:THREE.BackSide, depthWrite:false })
      );
      d.add(halo);
    });
    logoGroup.add(dL, dR); dots.push(dL, dR);

    // ── CAP SPHERES on tube ends (round terminations like the logo) ──
    function capSphere(x,y,color) {
      return new THREE.Mesh(new THREE.SphereGeometry(R, 14, 14),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .15, metalness: .6, roughness: .25 }));
    }
    // Bottom of outer legs
    const capLL = capSphere(sx(8),  sy(100), '#e8317a'); logoGroup.add(capLL);
    const capRL = capSphere(sx(92), sy(100), '#7c3aed'); logoGroup.add(capRL);
    // Top of outer legs (start caps)
    const capLT = capSphere(sx(10), sy(8),   '#e8317a'); logoGroup.add(capLT);
    const capRT = capSphere(sx(90), sy(8),   '#7c3aed'); logoGroup.add(capRT);
    // Center V meeting point
    const capC  = capSphere(sx(50), sy(62),  '#a0259e'); logoGroup.add(capC);

    logoGroup.scale.set(2.0, 2.0, 2.0);
    logoGroup.position.set(0, 0.1, 0);
    scene.add(logoGroup);
  })();

  /* PANELS */
  if (!isMobile) {
    const pdefs = [
      {w:2.5,h:1.4,x:-5.0,y:1.2,z:-2.5,rx:.12,ry:.42,c:'#e8317a',o:.07},
      {w:1.9,h:2.3,x:4.8,y:-.8,z:-3.2,rx:-.1,ry:-.38,c:'#7c3aed',o:.06},
      {w:1.7,h:1.0,x:-3.4,y:-2.0,z:-1.5,rx:.22,ry:.28,c:'#b0277e',o:.065},
      {w:2.1,h:1.2,x:4.4,y:2.4,z:-2.8,rx:-.14,ry:-.22,c:'#e8317a',o:.055},
      {w:1.5,h:2.0,x:-5.8,y:-.3,z:-4.5,rx:.06,ry:.52,c:'#7c3aed',o:.05},
    ];
    pdefs.forEach((d, i) => {
      const geo = new THREE.BoxGeometry(d.w, d.h, 0.05);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(d.c), transparent:true, opacity:d.o, roughness:.3, metalness:.7, side:THREE.DoubleSide }));
      m.position.set(d.x, d.y, d.z); m.rotation.set(d.rx, d.ry, 0);
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: new THREE.Color(d.c), transparent:true, opacity:.22 })));
      m.userData = { bx:d.x, by:d.y, bz:d.z, sp:.28+Math.random()*.5, amp:.1+Math.random()*.2, ph:i*1.1 };
      scene.add(m); panels.push(m);
    });
  }

  /* PARTICLES */
  (function buildParticles(){
    const COUNT = isMobile ? 220 : 600;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(COUNT*3);
    const spd = new Float32Array(COUNT);
    const col = new Float32Array(COUNT*3);
    const c1 = new THREE.Color('#e8317a'), c2 = new THREE.Color('#7c3aed');
    for(let i=0;i<COUNT;i++){
      pos[i*3]=(Math.random()-.5)*38; pos[i*3+1]=(Math.random()-.5)*24; pos[i*3+2]=(Math.random()-.5)*22-4;
      spd[i]=.0012+Math.random()*.0035;
      const c=c1.clone().lerp(c2,Math.random());
      col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b;
    }
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.BufferAttribute(col,3));
    pPositions=pos; pSpeeds=spd;
    particles = new THREE.Points(geo, new THREE.PointsMaterial({ size:isMobile?.04:.044, vertexColors:true, transparent:true, opacity:.5, sizeAttenuation:true, depthWrite:false }));
    scene.add(particles);
  })();

  /* RINGS */
  [[3.0,.013,'#b0277e',.2,Math.PI*.32],[4.3,.009,'#7c3aed',.13,-Math.PI*.2],[5.5,.007,'#e8317a',.09,Math.PI*.1]].forEach((d,i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(d[0],d[1],8,120), new THREE.MeshBasicMaterial({color:d[2],transparent:true,opacity:d[3]}));
    m.rotation.x=d[4]; m.rotation.y=i*.15;
    m.userData={ sp:(.0016-i*.0004)*(i%2===0?1:-1) };
    scene.add(m); rings.push(m);
  });

  /* CONNECTION LINES */
  (function buildLines(){
    const nodes=[[-2.1,1.1,2.1],[2.1,1.1,2.1],[0,2.3,1.1],[2.4,-1.1,2.1],[-2.4,-1.1,2.1],[0,-2.4,1.1],[-1.7,0,3.1],[1.7,0,3.1]];
    const edges=[[0,2],[2,1],[1,3],[3,4],[4,5],[5,0],[0,6],[1,7],[6,7],[2,6]];
    const pts=[]; edges.forEach(([a,b])=>{pts.push(...nodes[a],...nodes[b]);});
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pts),3));
    connLines=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:'#7c3aed',transparent:true,opacity:.1}));
    connLines.position.z=-5; scene.add(connLines);
  })();

  /* RESIZE */
  window.addEventListener('resize', () => {
    camera.aspect=window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth,window.innerHeight);
  });

  /* MOUSE */
  if(!isTouch) document.addEventListener('mousemove',e=>{
    mouse.tx=(e.clientX/window.innerWidth-.5)*2;
    mouse.ty=(e.clientY/window.innerHeight-.5)*2;
  },{passive:true});

  /* RENDER LOOP */
  let frameCount=0;
  (function loop(){
    requestAnimationFrame(loop);
    frameCount++;
    if(isMobile && frameCount%2!==0) return;
    const t = clock.getElapsedTime();
    const sp = Math.abs(SmoothScroll.velocity);
    const prog = SmoothScroll.getProgress();

    // mouse lerp
    mouse.x += (mouse.tx-mouse.x)*.038;
    mouse.y += (mouse.ty-mouse.y)*.038;

    // camera
    const tz = 14 - prog*6.5;
    const ty = -prog*2.2;
    camera.position.z += (tz - camera.position.z)*.05;
    camera.position.x += (mouse.x*.9 - camera.position.x)*.036;
    camera.position.y += ((ty + mouse.y*-.45) - camera.position.y)*.036;
    camera.lookAt(0, -prog*.8, 0);

    // logo — very slow Y rotation only, eased, physically natural
    if(logoGroup){
      // Y: 0.0006 rad/frame = ~2°/s base. Vel barely contributes.
      logoGroup.rotation.y += 0.0006 + sp * 0.008;
      // X: tiny sine nod ±4°, very heavy lerp (0.018) = no snapping ever
      logoGroup.rotation.x = THREE.MathUtils.lerp(
        logoGroup.rotation.x, Math.sin(t * 0.22) * 0.065, 0.018
      );
      // Z: micro drift ±1°
      logoGroup.rotation.z = THREE.MathUtils.lerp(
        logoGroup.rotation.z, Math.sin(t * 0.15) * 0.018, 0.015
      );
      logoGroup.position.y = .2 + Math.sin(t*.5)*.12;
      // fade on scroll
      const opac = Math.max(0, 1 - prog*2.0);
      logoMeshes.forEach(m => { m.material.opacity=opac; m.material.transparent=true; });
    }

    // dots pulse
    dots.forEach((d,i)=>{ const s=1+Math.sin(t*2.6+i*Math.PI)*.09; d.scale.set(s,s,s); });

    // panels
    panels.forEach((p,i)=>{ const u=p.userData; p.position.y=u.by+Math.sin(t*u.sp+u.ph)*u.amp; p.position.x=u.bx+Math.cos(t*u.sp*.65+u.ph)*u.amp*.4; p.rotation.y+=.0007; });

    // particles
    if(pPositions){ const c=pPositions.length/3; for(let i=0;i<c;i++){ pPositions[i*3+1]+=pSpeeds[i]; if(pPositions[i*3+1]>12) pPositions[i*3+1]=-12; } particles.geometry.attributes.position.needsUpdate=true; particles.rotation.y+=.00018; }

    // rings
    rings.forEach(r=>{ r.rotation.z+=r.userData.sp; r.rotation.x+=r.userData.sp*.35; });

    // connection lines
    if(connLines){ connLines.rotation.y=Math.sin(t*.18)*.1; }

    // lights react to velocity
    if(keyLight) keyLight.intensity = 8+sp*9;
    if(fillLight) fillLight.intensity = 5+sp*6;

    renderer.render(scene, camera);
  })();

  return {
    getLogoGroup: () => logoGroup
  };
})();

/* ──────────────────────────────────────────────
   HERO BG M — ULTRA-SUBTLE PARALLAX + IDLE DRIFT
   Zero rotation. Barely moves. Premium ambient feel.
────────────────────────────────────────────── */
const heroBgM   = document.getElementById('hero-m-bg');
const heroBgSvg = heroBgM ? heroBgM.querySelector('svg') : null;
if(heroBgM && heroBgSvg && !prefersReducedMotion) {
  let bgYCur = 0, bgYTgt = 0;
  let t0 = 0;

  window.addEventListener('scroll', () => {
    bgYTgt = window.scrollY * 0.06; // very gentle upward drift
  }, { passive: true });

  (function bgLoop(){
    t0 += 0.005;
    bgYCur += (bgYTgt - bgYCur) * 0.04; // heavy lerp = weighted
    // Idle: near-imperceptible sine float (±3px)
    const idleX = Math.sin(t0 * 0.6) * 3;
    const idleY = Math.sin(t0 * 0.9) * 3;
    heroBgSvg.style.transform = `translate(${idleX}px, ${(bgYCur + idleY).toFixed(2)}px)`;
    requestAnimationFrame(bgLoop);
  })();
}

/* ──────────────────────────────────────────────
   3D TILT — proj cards (desktop only)
────────────────────────────────────────────── */
if (!isTouch) {
  document.querySelectorAll('.proj-card[data-tilt]').forEach(card => {
    const MAX = 10;
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width-.5;
      const y = (e.clientY-r.top)/r.height-.5;
      card.style.transform = `perspective(800px) rotateY(${x*MAX}deg) rotateX(${-y*MAX}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform .5s cubic-bezier(0.22,1,0.36,1),border-color .3s,box-shadow .4s';
      card.style.transform = '';
      setTimeout(()=>{ card.style.transition=''; }, 520);
    });
  });
}

/* ──────────────────────────────────────────────
   GSAP SCROLL ANIMATIONS
────────────────────────────────────────────── */
function st(el, props, trigger, start='top 78%') {
  return gsap.to(el, { scrollTrigger:{ trigger: trigger||el, start, toggleActions:'play none none reverse' }, opacity:1, ...props, duration:props.duration||.85, ease:'power3.out' });
}

window.addEventListener('load', () => {

  /* ─ HERO ─ */
  const ht = gsap.timeline({ defaults:{ ease:'power3.out' } });
  ht.to('#h-eyebrow', { opacity:1, y:0, duration:.7, delay:.35 })
    .to('#h-title',   { opacity:1, y:0, duration:1.0 }, '-=.42')
    .to('#h-sub',     { opacity:1, y:0, duration:.85 }, '-=.6')
    .to('#h-actions', { opacity:1, y:0, duration:.7  }, '-=.5')
    .to('#h-beacon',  { opacity:1, duration:.6 }, '-=.3');

  const lg = ThreeScene.getLogoGroup();
  if(lg && !prefersReducedMotion) gsap.from(lg.scale, { x:0, y:0, z:0, duration:1.8, ease:'elastic.out(1,.55)', delay:.45 });

  /* ─ ABOUT ─ */
  st('#ab-eye',   {x:0});
  st('#ab-line',  {scaleX:1,opacity:1});
  st('#ab-head',  {y:0});
  st('#ab-body',  {y:0});
  st('#ab-body2', {y:0, delay:.1});
  st('#ab-stats', {y:0}, '#about', 'top 58%');
  st('#ab-quote', {x:0}, '#about', 'top 62%');

  /* ─ STATS COUNT-UP ─ */
  ScrollTrigger.create({
    trigger: '#ab-stats', start: 'top 72%', once: true,
    onEnter: () => {
      document.querySelectorAll('.stat-val[data-count]').forEach(el => {
        const target = +el.dataset.count;
        const suffix = el.dataset.suffix || '';
        const obj = { val: 0 };
        el.textContent = '0' + suffix;
        gsap.to(obj, {
          val: target, duration: 1.4, ease: 'power2.out',
          onUpdate: function() { el.textContent = Math.round(obj.val) + suffix; }
        });
      });
    }
  });

  /* ─ SERVICES ─ */
  st('#sv-eye',  {x:0});
  st('#sv-line', {scaleX:1,opacity:1});
  st('#sv-head', {y:0});
  gsap.to('#sv-grid', { scrollTrigger:{trigger:'#sv-grid',start:'top 72%',toggleActions:'play none none reverse'}, opacity:1, y:0, duration:.9, ease:'power3.out', delay:.18 });
  gsap.from('.svc-card', { scrollTrigger:{trigger:'#sv-grid',start:'top 72%'}, opacity:0, y:38, duration:.62, stagger:.065, ease:'power3.out', delay:.22 });

  /* ─ PACKAGES ─ */
  st('#pk-eye',  {x:0}, '#services', 'top 35%');
  st('#pk-line', {scaleX:1,opacity:1}, '#services', 'top 32%');
  st('#pk-head', {y:0}, '#services', 'top 30%');
  st('#pkg-row', {y:0}, '#pkg-row', 'top 78%');
  st('#addons-block', {y:0}, '#addons-block', 'top 80%');
  gsap.from('.pkg-card', { scrollTrigger:{trigger:'#pkg-row',start:'top 75%'}, opacity:0, y:40, duration:.7, stagger:.12, ease:'power3.out', delay:.25 });

  /* ─ PROJECTS ─ */
  st('#pj-eye',  {x:0});
  st('#pj-line', {scaleX:1,opacity:1});
  st('#pj-head', {y:0});
  gsap.to('.proj-card', { scrollTrigger:{trigger:'#pj-grid',start:'top 72%',toggleActions:'play none none reverse'}, opacity:1, y:0, duration:.75, stagger:.11, ease:'power3.out', delay:.18 });

  /* ─ TECH ─ */
  st('#tk-eye',     {x:0});
  st('#tk-line',    {scaleX:1,opacity:1});
  st('#tk-head',    {y:0});
  st('#tk-body',    {y:0});
  st('#tk-clusters',{y:0}, '#tk-clusters', 'top 72%');
  gsap.from('.why-card', { scrollTrigger:{trigger:'#tk-clusters',start:'top 70%'}, opacity:0, y:35, duration:.65, stagger:.1, ease:'power3.out', delay:.2 });
  st('#process-block', {y:0}, '#process-block', 'top 78%');
  gsap.from('.process-step', { scrollTrigger:{trigger:'#process-block',start:'top 75%'}, opacity:0, x:-20, duration:.6, stagger:.12, ease:'power3.out', delay:.25 });
  gsap.from('.tech-logo-item', { scrollTrigger:{trigger:'#tk-clusters',start:'top 70%'}, opacity:0, y:18, duration:.48, stagger:.02, ease:'power2.out', delay:.3 });

  /* ─ CONTACT ─ */
  st('#ct-eye',  {x:0});
  st('#ct-head', {y:0}, '#contact', 'top 72%');
  st('#ct-sub',  {y:0}, '#contact', 'top 66%');
  gsap.to('#ct-form', { scrollTrigger:{trigger:'#contact',start:'top 60%',toggleActions:'play none none reverse'}, opacity:1, y:0, duration:.95, ease:'power3.out', delay:.32 });

  /* ─ LOGO SCALE ON SCROLL ─ */
  ScrollTrigger.create({
    trigger: '#hero', start: 'top top', end: 'bottom top',
    onUpdate: self => {
      const lg = ThreeScene.getLogoGroup();
      if(!lg) return;
      const p = self.progress;
      const s = 2.0 - p*.65;
      lg.scale.set(s,s,s);
      lg.position.z = p*2.2;
    }
  });

});

/* ──────────────────────────────────────────────
   SERVICE CROSS-HIGHLIGHT
────────────────────────────────────────────── */
const relatedPairs = [[0,1],[0,2],[1,5],[2,3],[3,4],[4,5],[5,6],[6,7]];
const svcCards = document.querySelectorAll('.svc-card');
svcCards.forEach((card,i) => {
  const activate = () => relatedPairs.forEach(([a,b]) => {
    if(a===i && svcCards[b]) svcCards[b].style.borderColor='rgba(124,58,237,.35)';
    if(b===i && svcCards[a]) svcCards[a].style.borderColor='rgba(232,49,122,.3)';
  });
  const deactivate = () => svcCards.forEach(c => c.style.borderColor='');
  card.addEventListener('mouseenter', activate);
  card.addEventListener('mouseleave', deactivate);
  card.addEventListener('touchstart', activate, { passive:true });
  card.addEventListener('touchend', () => setTimeout(deactivate, 600), { passive:true });
});

/* ──────────────────────────────────────────────
   CONTACT FORM — WhatsApp redirect
   Opens wa.me on the user's own WhatsApp with
   a pre-filled structured inquiry message sent
   directly to +94729698990.
   No external libraries. Production ready.
────────────────────────────────────────────── */
const formBtn    = document.getElementById('f-sub-btn');
const successMsg = document.getElementById('f-success');

if (formBtn) {
  formBtn.addEventListener('click', function (e) {
    e.preventDefault();

    // ── Field references ──
    var nameEl    = document.getElementById('f-name');
    var emailEl   = document.getElementById('f-email');
    var phoneEl   = document.getElementById('f-phone');
    var projectEl = document.getElementById('f-project') || document.querySelector('input[name="project"]');
    var msgEl     = document.getElementById('f-msg');

    // ── Validation ──
    var valid = true;

    function check(input, parentId, testFn) {
      var parent = document.getElementById(parentId);
      var val    = input ? input.value.trim() : '';
      if (!testFn(val)) {
        if (input)  { input.classList.add('error'); }
        if (parent) { parent.classList.add('has-error'); }
        valid = false;
      } else {
        if (input)  { input.classList.remove('error'); }
        if (parent) { parent.classList.remove('has-error'); }
      }
    }

    check(nameEl,  'ff-name',  function(v){ return v.length >= 2; });
    check(emailEl, 'ff-email', function(v){ return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); });
    check(phoneEl, 'ff-phone', function(v){ return v.length >= 6; });
    check(msgEl,   'ff-msg',   function(v){ return v.length >= 10; });

    if (!valid) return;

    // ── Collect values ──
    var name    = nameEl.value.trim();
    var email   = emailEl.value.trim();
    var phone   = phoneEl.value.trim();
    var project = (projectEl && projectEl.value.trim()) ? projectEl.value.trim() : 'Not specified';
    var message = msgEl.value.trim();

    // ── Build structured WhatsApp message ──
    var waText =
      'Hello, I have a new project inquiry:\n\n' +
      '🧑 Name: '           + name    + '\n' +
      '📧 Email: '          + email   + '\n' +
      '📱 Phone: '          + phone   + '\n' +
      '🛠️ Project Type: ' + project + '\n' +
      '📝 Project Details:\n'   + message;

    // ── Encode and build URL ──
    var waURL = 'https://wa.me/94729698990?text=' + encodeURIComponent(waText);

    // ── Button loading state ──
    var origText        = formBtn.textContent;
    formBtn.textContent = 'Opening WhatsApp…';
    formBtn.disabled    = true;

    // ── Show success feedback ──
    successMsg.style.display     = 'block';
    successMsg.textContent       = '✓ Opening WhatsApp with your inquiry…';
    successMsg.style.background  = 'rgba(21,128,61,.12)';
    successMsg.style.borderColor = 'rgba(34,197,94,.25)';
    successMsg.style.color       = 'rgba(134,239,172,.9)';

    // ── Open WhatsApp in new tab (user sends from their own number) ──
    setTimeout(function () {
      window.open(waURL, '_blank', 'noopener,noreferrer');

      // ── Reset all fields ──
      [nameEl, emailEl, phoneEl, msgEl].forEach(function (el) {
        if (el) el.value = '';
      });
      if (projectEl) projectEl.value = '';

      // ── Reset UI after 4s ──
      setTimeout(function () {
        successMsg.style.display = 'none';
        formBtn.style.display    = 'block';
        formBtn.textContent      = origText;
        formBtn.disabled         = false;
      }, 4000);
    }, 500);
  });
}

/* ──────────────────────────────────────────────
   WHATSAPP GSAP FLOAT — no CSS animation conflict
   (clean RAF-based, no jitter)
────────────────────────────────────────────── */
const waBtn = document.getElementById('wa-btn');
if(waBtn && !prefersReducedMotion) {
  // Remove CSS animation to avoid conflict
  waBtn.style.animation = 'none';
  let waY = 0, waDir = 1, waSpeed = 0.022;
  (function waFloat(){
    waY += waDir * waSpeed;
    if(waY > 6)  { waY=6;  waDir=-1; }
    if(waY < 0)  { waY=0;  waDir=1; }
    waBtn.style.transform = `translateY(${-waY}px)`;
    requestAnimationFrame(waFloat);
  })();
  // Pause on hover/touch
  waBtn.addEventListener('mouseenter', () => { waSpeed=0; });
  waBtn.addEventListener('mouseleave', () => { waSpeed=.022; });
  waBtn.addEventListener('touchstart', () => { waSpeed=0; }, { passive:true });
  waBtn.addEventListener('touchend',   () => { setTimeout(()=>waSpeed=.022, 500); }, { passive:true });
}

})();
