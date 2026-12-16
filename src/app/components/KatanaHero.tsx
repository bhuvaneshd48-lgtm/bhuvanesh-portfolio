'use client';

import {
  Component, Suspense, useCallback, useEffect, useMemo, useRef, useState,
  type CSSProperties, type MutableRefObject, type ReactNode, type RefObject,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ArrowUpRight, ChevronDown, Sword } from 'lucide-react';
import { Cormorant_Garamond } from 'next/font/google';

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '700'], display: 'swap' });
const MODEL_URL = '/models/katana.glb';
const INK = '#07080B';

export interface KatanaHeroProps {
  lang: 'en' | 'ja' | 'kn' | 'hi';
  recruiterMode: boolean;
  grandLineMode: boolean;
  onSlash?: () => void;
  copy: {
    chapter: string;
    badge: string;
    subtitle: string;
    bio: string;
    ctaPrimary: string;
    ctaSlash: string;
  };
}

type Pointer = MutableRefObject<{ x: number; y: number }>;

class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface KatanaProps {
  swingRef: RefObject<THREE.Group | null>;
  pointer: Pointer;
  still: boolean;
  onReady: (ready: boolean) => void;
}

function Katana({ swingRef, pointer, still, onReady }: KatanaProps) {
  const { scene } = useGLTF(MODEL_URL);
  const { viewport, size } = useThree();
  const rig = useRef<THREE.Group>(null);

  // Measure once: center the model, lay its longest axis along X, normalise length to 1.
  const fit = useMemo(() => {
    const object = scene.clone(true);
    object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(object);
    const dims = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const longest = Math.max(dims.x, dims.y, dims.z) || 1;
    const axis =
      longest === dims.x ? new THREE.Vector3(1, 0, 0)
      : longest === dims.y ? new THREE.Vector3(0, 1, 0)
      : new THREE.Vector3(0, 0, 1);
    const align = new THREE.Quaternion().setFromUnitVectors(axis, new THREE.Vector3(1, 0, 0));
    return { object, align, scale: 1 / longest, offset: center.negate() };
  }, [scene]);

  useEffect(() => {
    onReady(true);
    return () => onReady(false);
  }, [onReady]);

  const wide = size.width >= 900;
  const length = wide
    ? Math.min(viewport.width * 0.58, viewport.height * 1.1)
    : Math.min(viewport.width * 0.95, viewport.height * 0.55);

  useFrame(({ clock }, delta) => {
    const g = rig.current;
    if (!g || still) return;
    const t = clock.elapsedTime;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.current.x * 0.45, 4, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, pointer.current.y * 0.22, 4, delta);
    g.position.y = Math.sin(t * 0.9) * 0.07;
    g.rotation.z = Math.sin(t * 0.55) * 0.02;
  });

  return (
    <group position={wide ? [viewport.width * 0.2, 0, 0] : [0, viewport.height * 0.22, 0]}>
      <group ref={rig}>
        <group ref={swingRef}>
          <group rotation={[0, 0, wide ? 0.85 : 0.35]} scale={length}>
            <group scale={fit.scale} quaternion={fit.align}>
              <group position={fit.offset}>
                <primitive object={fit.object} />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
const Spinner = () => null;

const EMBERS = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  width: 2 + (i % 3),
  height: 2 + (i % 3),
  animationDuration: `${7 + (i % 7)}s`,
  animationDelay: `-${(i * 1.3) % 11}s`,
}) satisfies CSSProperties);

export default function KatanaHero({ lang, recruiterMode, grandLineMode, copy, onSlash }: KatanaHeroProps) {
  const accent = grandLineMode ? '#F59E0B' : '#E63946';
  const sectionRef = useRef<HTMLElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const swingRef = useRef<THREE.Group>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (recruiterMode) return;
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move, { passive: true });
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      window.removeEventListener('pointermove', move);
      observer.disconnect();
      timeline.current?.kill();
      timeline.current = null;
    };
  }, [recruiterMode]);

  const draw = useCallback(() => {
    const blade = swingRef.current;
    if (!blade || timeline.current?.isActive()) return;
    onSlash?.();
    const tl = gsap.timeline();
    // 0.25s wind-up, 0.18s cut, 0.47s recovery = 0.9s
    tl.to(blade.rotation, { z: 0.9, y: -0.6, duration: 0.25, ease: 'power2.out' })
      .to(blade.position, { x: 0.5, y: 0.35, duration: 0.25, ease: 'power2.out' }, 0)
      .to(blade.rotation, { z: -1.7, y: 0.5, duration: 0.18, ease: 'power4.in' })
      .to(blade.position, { x: -0.7, y: -0.35, duration: 0.18, ease: 'power4.in' }, 0.25)
      .to(blade.rotation, { z: 0, y: 0, duration: 0.47, ease: 'power3.out' })
      .to(blade.position, { x: 0, y: 0, duration: 0.47, ease: 'power3.out' }, 0.43);
    if (!reduced && flashRef.current) {
      tl.fromTo(flashRef.current, { opacity: 0 }, { opacity: 0.75, duration: 0.06 }, 0.35)
        .to(flashRef.current, { opacity: 0, duration: 0.3, ease: 'power2.out' }, 0.41);
    }
    timeline.current = tl;
  }, [reduced, onSlash]);

  const explore = () => {
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
    const target = document.getElementById('chapters');
    if (target) target.scrollIntoView({ behavior });
    else window.scrollBy({ top: window.innerHeight, behavior });
  };

  return (
    <section
      ref={sectionRef}
      lang={lang}
      className={`kh${recruiterMode ? ' kh-static' : ''}`}
      style={{ '--accent': accent } as CSSProperties}
    >
      <style>{CSS}</style>

      {!recruiterMode && (
        <>
          <div className="kh-stage" aria-hidden="true">
            <Boundary fallback={<p className="kh-error">The 3D katana could not be displayed.</p>}>
              <Canvas
                camera={{ position: [0, 0, 8], fov: 35 }}
                dpr={[1, 1.75]}
                frameloop={visible ? 'always' : 'never'}
              >
                <color attach="background" args={[INK]} />
                <fog attach="fog" args={[INK, 8, 18]} />
                <ambientLight intensity={0.25} />
                <directionalLight position={[-4, 5, 6]} color="#C7DBFF" intensity={3} />
                <pointLight position={[3, -1, -2]} color={accent} intensity={90} distance={20} />
                <pointLight position={[-3, -2, 1]} color={accent} intensity={18} distance={12} />
                {/* Separate boundary: a failed HDR download must not remove the sword. */}
                <Boundary fallback={null}>
                  <Suspense fallback={null}>
                    <Environment preset="city" />
                  </Suspense>
                </Boundary>
                <Suspense fallback={<Spinner />}>
                  <Katana swingRef={swingRef} pointer={pointer} still={reduced} onReady={setReady} />
                </Suspense>
              </Canvas>
            </Boundary>
          </div>
          {!reduced && (
            <div className="kh-embers" aria-hidden="true">
              {EMBERS.map((style, i) => <span key={i} style={style} />)}
            </div>
          )}
        </>
      )}

      <div className="kh-wash" aria-hidden="true" />
      <div ref={flashRef} className="kh-flash" aria-hidden="true" />

      <div className={`kh-content ${serif.className}`}>
        <p className="kh-chapter">{copy.chapter}</p>
        <h1>BHUVANESH D</h1>
        <p className="kh-subtitle">{copy.subtitle}</p>
        <p className="kh-badge">{copy.badge}</p>
        <p className="kh-bio">{copy.bio}</p>
        <div className="kh-actions">
          <button type="button" className="kh-btn kh-primary" onClick={explore}>
            {copy.ctaPrimary} <ChevronDown size={18} aria-hidden="true" />
          </button>
          {!recruiterMode && (
            <button type="button" className="kh-btn" onClick={draw} disabled={!ready}>
              <Sword size={18} aria-hidden="true" /> {copy.ctaSlash}
            </button>
          )}
          <a className="kh-btn" href="https://github.com/bhuvaneshd48-lgtm" target="_blank" rel="noopener noreferrer">
            GitHub <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <a className="kh-btn" href="https://in.linkedin.com/in/bhuvanesh-d-40bb88384" target="_blank" rel="noopener noreferrer">
            LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

const CSS = `
.kh{position:relative;isolation:isolate;overflow:hidden;min-height:100svh;display:flex;align-items:center;background:${INK};color:#EDE8DF}
.kh-static{min-height:70svh}
.kh-stage,.kh-wash,.kh-embers,.kh-flash{position:absolute;inset:0;pointer-events:none}
.kh-wash{z-index:1;background:
  radial-gradient(60% 45% at 0% 100%,#000 0%,transparent 70%),
  radial-gradient(45% 35% at 85% 0%,color-mix(in srgb,var(--accent) 14%,transparent),transparent 70%),
  linear-gradient(90deg,${INK}F2 0%,${INK}B3 38%,transparent 68%)}
.kh-embers{z-index:2;overflow:hidden}
.kh-embers span{position:absolute;bottom:-8px;border-radius:50%;background:var(--accent);box-shadow:0 0 10px 2px var(--accent);opacity:0;animation:kh-rise linear infinite}
.kh-flash{z-index:4;opacity:0;mix-blend-mode:screen;background:linear-gradient(145deg,transparent 35%,var(--accent) 49%,#fff 50%,var(--accent) 51%,transparent 65%)}
.kh-content{position:relative;z-index:3;width:min(100%,1280px);margin:0 auto;padding:6rem clamp(1.25rem,6vw,5rem)}
.kh-content>*{max-width:36rem}
.kh-chapter{margin:0 0 1rem;font-size:1.25rem;color:var(--accent)}
.kh h1{margin:0;max-width:none;font-size:clamp(2.75rem,9vw,7rem);font-weight:700;line-height:.95;letter-spacing:.01em;text-wrap:balance}
.kh-subtitle{margin:1.25rem 0 0;font-size:clamp(1.35rem,2.6vw,2rem);line-height:1.25}
.kh-badge{margin:.75rem 0 0;padding-left:.75rem;border-left:3px solid var(--accent);color:#AEB8C8;font-size:1.05rem}
.kh-bio{margin:1.25rem 0 2rem;color:#C9C6C0;font-size:1.2rem;line-height:1.65}
.kh-actions{display:flex;flex-wrap:wrap;gap:.75rem}
.kh-btn{display:inline-flex;align-items:center;gap:.5rem;min-height:46px;padding:.65rem 1.15rem;border:1px solid #EDE8DF40;border-radius:3px;background:${INK}99;color:inherit;font-family:inherit;font-size:1.05rem;font-weight:700;line-height:1;text-decoration:none;cursor:pointer;transition:border-color .2s,background .2s}
.kh-btn:hover:not(:disabled){border-color:var(--accent)}
.kh-btn:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.kh-btn:disabled{opacity:.45;cursor:wait}
.kh-primary{background:#EDE8DF;color:${INK};border-color:#EDE8DF}
.kh-primary:hover{border-width:1px;box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 55%,transparent)}
.kh-spinner{width:40px;height:40px;border-radius:50%;border:2px solid #EDE8DF26;border-top-color:var(--accent,#E63946);animation:kh-spin .8s linear infinite}
.kh-error{position:absolute;right:1.5rem;bottom:1rem;color:#AEB8C8}
@keyframes kh-spin{to{transform:rotate(360deg)}}
@keyframes kh-rise{0%{transform:translate(0,0);opacity:0}15%{opacity:.8}100%{transform:translate(40px,-90svh);opacity:0}}
@media (max-width:899px){
  .kh:not(.kh-static){align-items:flex-end}
  .kh:not(.kh-static) .kh-content{padding-top:45svh;padding-bottom:2.5rem}
  .kh-wash{background:linear-gradient(0deg,${INK} 0%,${INK}D9 48%,transparent 75%)}
}
`;