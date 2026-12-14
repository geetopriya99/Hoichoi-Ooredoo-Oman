import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';

const CITIES = [
  { name: 'Kolkata', sub: 'hoichoi HQ', lat: 22.57, lon: 88.36 },
  { name: 'Muscat', sub: 'Ooredoo Oman', lat: 23.59, lon: 58.38 },
];

const toVec = (lat, lon, r = 1) => {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
};

// Rasterise world land to an equirectangular mask once, then sample per dot
function landMask() {
  const W = 720, H = 360;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  const geo = feature(land110, land110.objects.land);
  for (const f of geo.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of polys) {
      g.beginPath();
      for (const ring of poly) ring.forEach(([lo, la], i) => {
        const x = ((lo + 180) / 360) * W, y = ((90 - la) / 180) * H;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.fill('evenodd');
    }
  }
  const data = g.getImageData(0, 0, W, H).data;
  return (lat, lon) => {
    const x = Math.min(W - 1, Math.floor(((lon + 180) / 360) * W));
    const y = Math.min(H - 1, Math.floor(((90 - lat) / 180) * H));
    return data[(y * W + x) * 4 + 3] > 0;
  };
}

export default function Globe({ className }) {
  const mount = useRef(null);
  const labels = useRef([]);

  useEffect(() => {
    const el = mount.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.35, 4.6);
    camera.lookAt(0, 0, 0);

    const world = new THREE.Group();
    scene.add(world);

    // occluding core so back-facing dots fade out
    world.add(new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 64), new THREE.MeshBasicMaterial({ color: 0xffffff })));

    // land dots
    const isLand = landMask();
    const N = 26000, pos = [], col = [];
    const grey = new THREE.Color('#9e9e9e'), warm = new THREE.Color('#e9a3ac');
    const focus = toVec(23, 73);
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i;
      const v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r);
      const lat = Math.asin(v.y) * 180 / Math.PI;
      const lon = (Math.atan2(v.z, -v.x) * 180) / Math.PI - 180;
      const L = ((lon + 540) % 360) - 180;
      if (!isLand(lat, L)) continue;
      pos.push(v.x, v.y, v.z);
      const c = grey.clone().lerp(warm, Math.max(0, 1 - v.distanceTo(focus) / 0.55) * 0.9);
      col.push(c.r, c.g, c.b);
    }
    const dotsGeo = new THREE.BufferGeometry();
    dotsGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    dotsGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    world.add(new THREE.Points(dotsGeo, new THREE.PointsMaterial({ size: 0.019, vertexColors: true, sizeAttenuation: true })));

    // arc Kolkata → Muscat
    const [a, b] = CITIES.map((c) => toVec(c.lat, c.lon, 1.003));
    const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(1.32);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const SEG = 160;
    const tube = new THREE.TubeGeometry(curve, SEG, 0.0065, 8, false);
    const tc = [], red = new THREE.Color('#d20820'), velvet = new THREE.Color('#6d0550');
    const tp = tube.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const t = Math.floor(i / 9) / SEG;
      const c = red.clone().lerp(velvet, t);
      tc.push(c.r, c.g, c.b);
    }
    tube.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3));
    const arc = new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ vertexColors: true }));
    world.add(arc);
    const totalIdx = tube.index.count;
    tube.setDrawRange(0, reduce ? totalIdx : 0);

    // travelling pulse
    const comet = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), new THREE.MeshBasicMaterial({ color: 0xd20820 }));
    world.add(comet);

    // city markers + pulsing rings
    const rings = CITIES.map((c, i) => {
      const p = toVec(c.lat, c.lon, 1.004);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 16), new THREE.MeshBasicMaterial({ color: i ? 0x6d0550 : 0xd20820 }));
      dot.position.copy(p);
      world.add(dot);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.03, 0.04, 48),
        new THREE.MeshBasicMaterial({ color: i ? 0x6d0550 : 0xd20820, transparent: true, side: THREE.DoubleSide })
      );
      ring.position.copy(p);
      ring.lookAt(p.clone().multiplyScalar(2));
      world.add(ring);
      return { ring, p, phase: i * 0.5 };
    });

    // face the corridor
    const baseY = Math.PI / 2 - ((73 + 180) * Math.PI) / 180;
    world.rotation.set(0.32, baseY, 0);

    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const pointer = { x: 0, y: 0 };
    const onMove = (e) => { pointer.x = e.clientX / window.innerWidth - 0.5; pointer.y = e.clientY / window.innerHeight - 0.5; };
    window.addEventListener('pointermove', onMove);

    let raf, t0 = performance.now(), visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const v = new THREE.Vector3(), camDir = new THREE.Vector3();

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = (now - t0) / 1000;
      if (!reduce) {
        world.rotation.y += ((baseY + Math.sin(t * 0.18) * 0.35 + pointer.x * 0.25) - world.rotation.y) * 0.04;
        world.rotation.x += ((0.32 + pointer.y * 0.12) - world.rotation.x) * 0.04;
        tube.setDrawRange(0, Math.min(totalIdx, Math.floor(((t - 0.4) / 1.6) * totalIdx)) | 0);
        const k = ((t * 0.32) % 1);
        comet.position.copy(curve.getPoint(k));
        comet.visible = t > 2;
        rings.forEach(({ ring, phase }) => {
          const s = ((t * 0.6 + phase) % 1);
          ring.scale.setScalar(1 + s * 2.6);
          ring.material.opacity = 1 - s;
        });
      } else comet.position.copy(curve.getPoint(0.5));
      renderer.render(scene, camera);

      // HTML labels follow the markers
      const { width, height } = el.getBoundingClientRect();
      camera.getWorldDirection(camDir);
      rings.forEach(({ p }, i) => {
        const lab = labels.current[i];
        if (!lab) return;
        v.copy(p).applyMatrix4(world.matrixWorld);
        const facing = v.clone().normalize().dot(camDir) < -0.15;
        v.project(camera);
        lab.style.transform = `translate(${(v.x * 0.5 + 0.5) * width}px, ${(-v.y * 0.5 + 0.5) * height}px)`;
        lab.style.opacity = facing && t > 1.2 ? 1 : 0;
      });
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className={className} aria-label="Globe showing the hoichoi Kolkata to Ooredoo Muscat corridor" role="img">
      <div ref={mount} className="absolute inset-0" />
      {CITIES.map((c, i) => (
        <div
          key={c.name}
          ref={(n) => (labels.current[i] = n)}
          className="pointer-events-none absolute left-0 top-0 opacity-0 transition-opacity duration-500"
        >
          <div className={i ? '-translate-x-[110%] -translate-y-1/2 pr-4 text-right' : 'translate-x-4 -translate-y-1/2'}>
            <div className="font-display text-sm font-semibold text-soot">{c.name}</div>
            <div className="eyebrow !text-[9px] text-lg">{c.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
