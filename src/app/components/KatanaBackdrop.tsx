'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface KatanaBackdropProps {
  recruiterMode: boolean;
  grandLineMode: boolean;
  slashTrigger: number;
}

function KatanaMesh({ grandLineMode, slashTrigger }: { grandLineMode: boolean; slashTrigger: number }) {
  const { scene } = useGLTF('/models/katana.glb');
  const groupRef = useRef<THREE.Group>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const scrollPct = useRef(0);
  const slashProgress = useRef(0);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 3.6 / maxDim;
    clone.scale.setScalar(scale);
    clone.position.sub(center.multiplyScalar(scale));
    return clone;
  }, [scene]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollPct.current = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (slashTrigger > 0) slashProgress.current = 1;
  }, [slashTrigger]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const p = scrollPct.current; // 0 (Hero) -> 1 (Epilogue)
    const t = state.clock.elapsedTime;

    // Choreographed 3D path from Prologue to Epilogue
    const targetX = Math.sin(p * Math.PI * 2) * 1.45 + mouse.current.x * 0.45;
    const targetY = 0.25 - p * 0.45 + Math.sin(t * 1.3) * 0.1 + mouse.current.y * 0.3;
    const targetZ = -0.4 + Math.cos(p * Math.PI * 2) * 0.35;

    let targetRotX = 0.18 + p * 0.9 + mouse.current.y * 0.22;
    let targetRotY = -0.35 + p * Math.PI * 1.85 + mouse.current.x * 0.35;
    let targetRotZ = -0.45 + Math.sin(p * Math.PI) * 0.7;

    // High-impact Draw/Slash swing impulse
    if (slashProgress.current > 0.001) {
      const s = slashProgress.current;
      targetRotZ -= Math.sin(s * Math.PI) * 2.4;
      targetRotY += Math.sin(s * Math.PI) * 1.3;
      slashProgress.current = Math.max(0, s - delta * 2.1);
    }

    const lerp = Math.min(1, delta * 5.5);
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, lerp);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, lerp);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, lerp);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, lerp);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, lerp);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, lerp);
  });

  const rimColor = grandLineMode ? '#F59E0B' : '#E63946';

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color="#E2E8F0" />
      <pointLight position={[-3, -2, 3]} intensity={5} distance={14} color={rimColor} />
      <Environment preset="city" />
      <group ref={groupRef}>
        <primitive object={normalized} />
      </group>
    </>
  );
}

export function playKatanaShing() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1600, now);
    osc.frequency.exponentialRampToValueAtTime(5200, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.42);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3200, now);
    filter.Q.value = 6;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  } catch {
    // ignore if browser blocks audio
  }
}

export default function KatanaBackdrop({ recruiterMode, grandLineMode, slashTrigger }: KatanaBackdropProps) {
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (slashTrigger === 0 || recruiterMode) return;
    playKatanaShing();
    setFlash(true);
    document.body.style.transform = 'translate3d(4px, -3px, 0)';
    const t1 = setTimeout(() => { document.body.style.transform = 'translate3d(-3px, 2px, 0)'; }, 60);
    const t2 = setTimeout(() => { document.body.style.transform = ''; }, 140);
    const t3 = setTimeout(() => setFlash(false), 520);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); document.body.style.transform = ''; };
  }, [slashTrigger, recruiterMode]);

  if (recruiterMode) return null;

  const accent = grandLineMode ? '#F59E0B' : '#E63946';

  return (
    <>
      <div className="fixed inset-0 pointer-events-none z-0 opacity-85">
        <Canvas camera={{ position: [0, 0, 5.2], fov: 42 }} dpr={[1, 1.75]}>
          <Suspense fallback={null}>
            <KatanaMesh grandLineMode={grandLineMode} slashTrigger={slashTrigger} />
          </Suspense>
        </Canvas>
      </div>
      {flash && (
        <div
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
          style={{ background: `radial-gradient(circle, ${accent}26 0%, transparent 70%)` }}
        >
          <div
            style={{
              position: 'absolute',
              left: '-10%',
              top: '50%',
              width: '125%',
              height: '4px',
              transform: 'translateY(-50%) rotate(-15deg)',
              background: `linear-gradient(90deg, transparent, #FFFFFF, ${accent}, #FFFFFF, transparent)`,
              boxShadow: `0 0 28px 6px ${accent}`,
            }}
          />
        </div>
      )}
    </>
  );
}

useGLTF.preload('/models/katana.glb');