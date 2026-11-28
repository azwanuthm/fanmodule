"use client";

import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FanParams, FanPerformance, getNaca4412Points } from "@/lib/fanPhysics";

export type CameraView = "isometric" | "front" | "side" | "top";

export interface FanCanvasHandle {
  setCameraView: (view: CameraView) => void;
  exportSTL: () => void;
}

interface Props {
  params: FanParams;
  perf: FanPerformance;
  isSpinning: boolean;
}

const FanCanvas3D = forwardRef<FanCanvasHandle, Props>(({ params, perf, isSpinning }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const fanGroupRef = useRef<THREE.Group | null>(null);
  const spinningRef = useRef(isSpinning);

  spinningRef.current = isSpinning;

  useImperativeHandle(ref, () => ({
    setCameraView(view: CameraView) {
      const cam = cameraRef.current;
      const ctrl = controlsRef.current;
      if (!cam || !ctrl) return;
      const dist = 0.62;
      if (view === "isometric") cam.position.set(dist * 0.72, dist * 0.55, dist * 0.82);
      else if (view === "front") cam.position.set(0, 0, dist * 1.15);
      else if (view === "side") cam.position.set(dist * 1.15, 0, 0);
      else if (view === "top") cam.position.set(0, dist * 1.15, 0.01);
      ctrl.target.set(0, 0, 0);
      ctrl.update();
    },
    exportSTL() {
      const group = fanGroupRef.current;
      if (!group) return;
      let stl = "solid AxialFanRotor\n";
      const vA = new THREE.Vector3();
      const vB = new THREE.Vector3();
      const vC = new THREE.Vector3();
      const cb = new THREE.Vector3();
      const ab = new THREE.Vector3();

      group.updateMatrixWorld(true);
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.geometry) {
          const geom = obj.geometry;
          const pos = geom.attributes.position;
          const idx = geom.index;
          const mat = obj.matrixWorld;

          const writeTri = (i1: number, i2: number, i3: number) => {
            vA.fromBufferAttribute(pos, i1).applyMatrix4(mat);
            vB.fromBufferAttribute(pos, i2).applyMatrix4(mat);
            vC.fromBufferAttribute(pos, i3).applyMatrix4(mat);
            cb.subVectors(vC, vB);
            ab.subVectors(vA, vB);
            cb.cross(ab).normalize();
            stl += `facet normal ${cb.x} ${cb.y} ${cb.z}\n  outer loop\n`;
            stl += `    vertex ${vA.x * 1000} ${vA.y * 1000} ${vA.z * 1000}\n`;
            stl += `    vertex ${vB.x * 1000} ${vB.y * 1000} ${vB.z * 1000}\n`;
            stl += `    vertex ${vC.x * 1000} ${vC.y * 1000} ${vC.z * 1000}\n`;
            stl += `  endloop\nendfacet\n`;
          };

          if (idx) {
            for (let i = 0; i < idx.count; i += 3) {
              writeTri(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
            }
          } else if (pos) {
            for (let i = 0; i < pos.count; i += 3) {
              writeTri(i, i + 1, i + 2);
            }
          }
        }
      });
      stl += "endsolid AxialFanRotor\n";

      const blob = new Blob([stl], { type: "application/sla" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kipas-paksi-${Math.round(perf.diameterMm)}mm-${params.bladeCount}bilah.stl`;
      a.click();
      URL.revokeObjectURL(url);
    },
  }));

  // Initialize Three.js scene once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / container.clientHeight,
      0.01,
      20
    );
    camera.position.set(0.45, 0.34, 0.52);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controlsRef.current = controls;

    // Lighting (Clean engineering studio)
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const dir1 = new THREE.DirectionalLight(0xffffff, 1.15);
    dir1.position.set(2, 3, 2);
    scene.add(dir1);

    const dir2 = new THREE.DirectionalLight(0x93c5fd, 0.55);
    dir2.position.set(-2, -1, -2);
    scene.add(dir2);

    // Subtle engineering floor grid
    const grid = new THREE.GridHelper(1.2, 24, 0xcbd5e1, 0xe2e8f0);
    grid.position.y = -0.24;
    scene.add(grid);

    // Airflow axis arrow (blue): Udara masuk dari depan kon hidung (+Z) ke belakang (-Z)
    const arrowDir = new THREE.Vector3(0, 0, -1);
    const airflowArrow = new THREE.ArrowHelper(
      arrowDir,
      new THREE.Vector3(0, 0, 0.28),
      0.56,
      0x2563eb,
      0.048,
      0.024
    );
    scene.add(airflowArrow);

    // Rotor group
    const fanGroup = new THREE.Group();
    scene.add(fanGroup);
    fanGroupRef.current = fanGroup;

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      // Putaran ikut jam (clockwise) apabila dilihat dari depan (+Z): bilah atas bergerak ke +X
      if (spinningRef.current && fanGroupRef.current) {
        fanGroupRef.current.rotation.z -= 0.025;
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

  // Rebuild 3D Fan Geometry whenever parameters change
  useEffect(() => {
    const fanGroup = fanGroupRef.current;
    if (!fanGroup) return;

    while (fanGroup.children.length > 0) {
      const child = fanGroup.children[0];
      fanGroup.remove(child);
    }

    const rHub = params.hubRadiusMm / 1000;
    const rTip = (params.hubRadiusMm + params.bladeSpanMm) / 1000;
    const hubDepth = Math.max(0.05, rHub * 0.9);

    // 1. Hub Cylinder + Nose Cone menghadap aliran masuk (+Z)
    const hubMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.45,
    });
    const hubCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(rHub, rHub, hubDepth, 36),
      hubMat
    );
    hubCyl.rotation.x = Math.PI / 2;
    fanGroup.add(hubCyl);

    const noseDome = new THREE.Mesh(
      new THREE.SphereGeometry(rHub, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      hubMat
    );
    noseDome.rotation.x = Math.PI / 2;
    noseDome.position.z = hubDepth / 2;
    fanGroup.add(noseDome);

    // 2. Lofted NACA 4412 Blades (Leading Edge menghadap arah putaran +X & aliran masuk +Z)
    const airfoil2D = getNaca4412Points(16);
    const nProf = airfoil2D.length;
    const nStations = perf.stations.length;

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.28,
      metalness: 0.65,
      side: THREE.DoubleSide,
    });

    const createBladeGeometry = () => {
      const positions: number[] = [];
      const indices: number[] = [];

      for (let s = 0; s < nStations; s++) {
        const st = perf.stations[s];
        const r = s === 0 ? rHub * 0.94 : st.rMm / 1000;
        const chord = st.chordMm / 1000;
        const twistRad = (st.twistDeg * Math.PI) / 180;
        const sweepOffset = (params.sweepMm / 1000) * Math.pow(st.rFraction, 1.5);

        for (let p = 0; p < nProf; p++) {
          // x=0 (Leading Edge) di +X; x=1 (Trailing Edge) di -X
          // y>0 (Permukaan sedutan/camber atas) menghadap aliran masuk (+Z)
          const localX = (0.35 - airfoil2D[p].x) * chord;
          const localZ = airfoil2D[p].y * chord;

          // Putaran sudut twist: LE (+localX) condong ke depan (+Z), TE (-localX) ke belakang (-Z)
          const rx = localX * Math.cos(twistRad) - localZ * Math.sin(twistRad) + sweepOffset;
          const rz = localX * Math.sin(twistRad) + localZ * Math.cos(twistRad);

          positions.push(rx, r, rz);
        }
      }

      for (let s = 0; s < nStations - 1; s++) {
        for (let p = 0; p < nProf - 1; p++) {
          const a = s * nProf + p;
          const b = (s + 1) * nProf + p;
          const c = (s + 1) * nProf + (p + 1);
          const d = s * nProf + (p + 1);
          indices.push(a, b, d);
          indices.push(b, c, d);
        }
      }

      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      return geom;
    };

    const singleBladeGeom = createBladeGeometry();

    for (let b = 0; b < params.bladeCount; b++) {
      const angle = (b / params.bladeCount) * Math.PI * 2;
      const bladeMesh = new THREE.Mesh(singleBladeGeom, bladeMat);
      bladeMesh.rotation.z = angle;
      fanGroup.add(bladeMesh);
    }

    // 3. Subtle Tip Shroud Reference Ring
    const ringGeom = new THREE.RingGeometry(rTip + 0.002, rTip + 0.005, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeom, ringMat);
    fanGroup.add(ring);
  }, [params, perf]);

  return <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
});

FanCanvas3D.displayName = "FanCanvas3D";
export default FanCanvas3D;
