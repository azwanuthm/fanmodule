"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface Props {
  damperOpenPct: number;
  rpm: number;
  inStallZone: boolean;
}

export default function DuctLabCanvas3D({ damperOpenPct, rpm, inStallZone }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const damperRef = useRef<THREE.Mesh | null>(null);
  const rotorRef = useRef<THREE.Group | null>(null);
  const rpmRef = useRef(rpm);
  const damperValRef = useRef(damperOpenPct);

  rpmRef.current = rpm;
  damperValRef.current = damperOpenPct;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.01,
      20
    );
    camera.position.set(1.15, 0.65, 1.35);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(2, 3, 2);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(2.4, 24, 0xcbd5e1, 0xe2e8f0);
    grid.position.y = -0.32;
    scene.add(grid);

    // Transparent Duct Cylinder (400mm diameter -> radius 0.2)
    const ductGeom = new THREE.CylinderGeometry(0.21, 0.21, 1.4, 36, 1, true);
    const ductMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.22,
      roughness: 0.1,
      side: THREE.DoubleSide,
    });
    const duct = new THREE.Mesh(ductGeom, ductMat);
    duct.rotation.z = Math.PI / 2;
    scene.add(duct);

    // Inlet & Outlet Flanges
    const flangeMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
    [-0.7, 0.7].forEach((xPos) => {
      const flange = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.014, 12, 36), flangeMat);
      flange.rotation.y = Math.PI / 2;
      flange.position.x = xPos;
      scene.add(flange);
    });

    // Rotor inside duct (x = -0.35)
    const rotorGroup = new THREE.Group();
    rotorGroup.position.x = -0.35;
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    hub.rotation.z = Math.PI / 2;
    rotorGroup.add(hub);

    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.3 });
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.13, 0.045), bladeMat);
      b.position.y = 0.125;
      b.rotation.y = 0.45;
      const pivot = new THREE.Group();
      pivot.add(b);
      pivot.rotation.x = (i / 6) * Math.PI * 2;
      rotorGroup.add(pivot);
    }
    scene.add(rotorGroup);
    rotorRef.current = rotorGroup;

    // Flow Straightener (x = 0.05)
    const straightener = new THREE.Mesh(
      new THREE.CylinderGeometry(0.205, 0.205, 0.06, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x475569, wireframe: true })
    );
    straightener.rotation.z = Math.PI / 2;
    straightener.position.x = 0.05;
    scene.add(straightener);

    // Adjustable Damper Plate (x = 0.55)
    const damper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.195, 0.012, 32),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.3 })
    );
    damper.position.x = 0.55;
    scene.add(damper);
    damperRef.current = damper;

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (rotorRef.current) {
        rotorRef.current.rotation.x += (rpmRef.current / 1450) * 0.08;
      }
      if (damperRef.current) {
        // 100% open = flat horizontal (rotation.z = 0), 0% closed = vertical (Math.PI / 2)
        const targetAngle = ((100 - damperValRef.current) / 100) * (Math.PI / 2);
        damperRef.current.rotation.z = targetAngle;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2">
        <span className="rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200">
          Rig Duktus 400 mm • Damper: {damperOpenPct}% Terbuka
        </span>
        {inStallZone && (
          <span className="rounded-lg bg-amber-50/95 px-2.5 py-1 text-[11px] font-bold text-amber-800 shadow-sm ring-1 ring-amber-300">
            Zon Stall / Aliran Tak Stabil
          </span>
        )}
      </div>
    </div>
  );
}
