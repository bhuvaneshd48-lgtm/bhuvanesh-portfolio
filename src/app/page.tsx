'use client';

import { Cormorant_Garamond } from 'next/font/google';
import { Sword } from 'lucide-react';

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from 'react';

import KatanaBackdrop from './components/KatanaBackdrop';
import KatanaHero from './components/KatanaHero';
const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['700'], display: 'swap' });

type Lang = 'en' | 'ja' | 'kn' | 'hi';
const LANGS: [Lang, string][] = [['en', 'EN'], ['ja', '日本語'], ['kn', 'ಕನ್ನಡ'], ['hi', 'हिन्दी']];

const EN = {
  chapters: 'Chapters', systems: 'Systems', honors: 'Honors', dispatch: 'Dispatch', recruiter: 'Recruiter Mode',
  chapter: 'Prologue: The Unwritten Scroll', badge: 'B.Tech CSE, BMSIT&M Bengaluru, class of 2029',
  subtitle: 'Developer of AI, systems and web software', bio: 'I build tools that verify, remember and survive failure, and apps that people can use without friction.',
  explore: 'Explore the Chapters', draw: 'Draw Katana', slash: 'Draw / Slash', resume: 'Resume',
  craft: 'Chapter I: The Craft', blades: 'Chapter II: The Four Blades', skills: 'Skills Matrix',
  trials: 'Chapter III: Trials and Honors', epilogue: 'Epilogue: Send a Dispatch',
  name: 'Name', email: 'Email', message: 'Message', send: 'Send dispatch', sending: 'Sending',
  sent: 'Your dispatch has been sent.', failed: 'Your dispatch could not be sent. Please try again.',
};

const T: Record<Lang, typeof EN> = {
  en: EN,
  ja: {
    chapters: '章', systems: 'システム', honors: '実績', dispatch: '連絡', recruiter: '採用担当モード',
    chapter: '序章：未完の巻物', badge: 'BMSIT&M（ベンガルール）情報工学専攻・2029年卒業予定',
    subtitle: 'AI・システム・ウェブの開発者', bio: '検証し、記憶し、障害に耐えるツールと、迷わず使えるアプリを作っています。',
    explore: '章を読む', draw: '抜刀', slash: '抜刀 / 斬撃', resume: '履歴書',
    craft: '第一章：技', blades: '第二章：四振りの刀', skills: '技能一覧',
    trials: '第三章：試練と栄誉', epilogue: '終章：便りを送る',
    name: 'お名前', email: 'メール', message: '本文', send: '送信する', sending: '送信中',
    sent: '送信しました。', failed: '送信できませんでした。もう一度お試しください。',
  },
  kn: {
    chapters: 'ಅಧ್ಯಾಯಗಳು', systems: 'ವ್ಯವಸ್ಥೆಗಳು', honors: 'ಗೌರವಗಳು', dispatch: 'ಸಂದೇಶ', recruiter: 'ನೇಮಕಾತಿ ಮೋಡ್',
    chapter: 'ಮುನ್ನುಡಿ: ಬರೆಯದ ಸುರುಳಿ', badge: 'ಬಿ.ಟೆಕ್ ಸಿಎಸ್‌ಇ, BMSIT&M ಬೆಂಗಳೂರು, 2029',
    subtitle: 'AI, ಸಿಸ್ಟಮ್ಸ್ ಮತ್ತು ವೆಬ್ ಡೆವಲಪರ್', bio: 'ಪರಿಶೀಲಿಸುವ, ನೆನಪಿಡುವ ಮತ್ತು ವೈಫಲ್ಯವನ್ನು ತಡೆದುಕೊಳ್ಳುವ ಸಾಧನಗಳನ್ನು ನಾನು ನಿರ್ಮಿಸುತ್ತೇನೆ.',
    explore: 'ಅಧ್ಯಾಯಗಳನ್ನು ನೋಡಿ', draw: 'ಕತ್ತಿ ಎಳೆಯಿರಿ', slash: 'ಎಳೆ / ಸೀಳು', resume: 'ರೆಸ್ಯೂಮೆ',
    craft: 'ಅಧ್ಯಾಯ I: ಕೌಶಲ', blades: 'ಅಧ್ಯಾಯ II: ನಾಲ್ಕು ಖಡ್ಗಗಳು', skills: 'ಕೌಶಲಗಳ ಪಟ್ಟಿ',
    trials: 'ಅಧ್ಯಾಯ III: ಸವಾಲುಗಳು ಮತ್ತು ಗೌರವಗಳು', epilogue: 'ಉಪಸಂಹಾರ: ಸಂದೇಶ ಕಳುಹಿಸಿ',
    name: 'ಹೆಸರು', email: 'ಇಮೇಲ್', message: 'ಸಂದೇಶ', send: 'ಕಳುಹಿಸಿ', sending: 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ',
    sent: 'ನಿಮ್ಮ ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಿದೆ.', failed: 'ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  },
  hi: {
    chapters: 'अध्याय', systems: 'सिस्टम', honors: 'सम्मान', dispatch: 'संदेश', recruiter: 'रिक्रूटर मोड',
    chapter: 'प्रस्तावना: अनलिखा पत्र', badge: 'बी.टेक सीएसई, BMSIT&M बेंगलुरु, 2029',
    subtitle: 'AI, सिस्टम और वेब डेवलपर', bio: 'मैं ऐसे टूल बनाता हूँ जो जाँचते हैं, याद रखते हैं और विफलता झेल लेते हैं।',
    explore: 'अध्याय देखें', draw: 'कटाना निकालें', slash: 'निकालें / वार', resume: 'रिज़्यूमे',
    craft: 'अध्याय I: हुनर', blades: 'अध्याय II: चार तलवारें', skills: 'कौशल सूची',
    trials: 'अध्याय III: परीक्षाएँ और सम्मान', epilogue: 'उपसंहार: संदेश भेजें',
    name: 'नाम', email: 'ईमेल', message: 'संदेश', send: 'भेजें', sending: 'भेजा जा रहा है',
    sent: 'आपका संदेश भेज दिया गया है।', failed: 'संदेश नहीं भेजा जा सका। फिर कोशिश करें।',
  },
};

const GH = 'https://github.com/bhuvaneshd48-lgtm';
const LI = 'https://in.linkedin.com/in/bhuvanesh-d-40bb88384';

const PROJECTS = [
  { name: 'VeriModern', date: 'Dec 2026', repo: 'verimodern', live: '',
    stack: 'Python, FastAPI, React, Docker, Tree-sitter, Gemini API, Ed25519',
    summary: 'C-to-Python translation, checked by differential verification.',
    points: ['5-stage differential verification pipeline', 'Locked-down Docker sandbox', '50+ boundary tests', '3-retry auto-repair', 'Ed25519-signed SHA-256 manifests'] },
  { name: 'PagerLore', date: 'Nov 2026', repo: 'PagerLore', live: '',
    stack: 'Next.js, TypeScript, Three.js, Recharts, Vectorize Hindsight',
    summary: 'Agentic memory for site reliability incidents.',
    points: ['RECALL, REFLECT and RETAIN memory loop', 'Simulated MTTR cut from 84 to 14 minutes (83%)'] },
  { name: 'Project NIGHTHAWK', date: 'Dec 2026', repo: 'project-nighthawk', live: '',
    stack: 'Rust, Tokio, Axum, React 19, Three.js, Docker, Blake3',
    summary: 'Erasure-coded distributed storage that survives dead nodes.',
    points: ['5-crate Rust workspace', 'RS(8,4) coding: overhead down from 3.0x to 1.50x (50% savings)', 'Survives 4 of 12 nodes failing', 'Blake3 Merkle checks reject bit rot'] },
  { name: 'KisanLens', date: 'Oct 2026', repo: 'kisanlens', live: 'https://kisanlens.vercel.app',
    stack: 'Next.js 14, TypeScript, Dexie.js, Framer Motion, Open-Meteo API',
    summary: 'Zero-text smart agriculture app in 8 languages.',
    points: ['Offline-ready with IndexedDB', '94.4% multimodal fusion', 'Karnataka APMC Mandi radar'] },
];
type Project = (typeof PROJECTS)[number];

const SKILLS: Record<string, string[]> = {
  Languages: ['Python', 'TypeScript', 'Rust'],
  'Frontend & UI': ['React', 'Next.js', 'Three.js', 'Recharts', 'Framer Motion', 'Dexie.js'],
  'Backend & Infra': ['FastAPI', 'Axum', 'Tokio', 'Docker'],
  'AI & Systems': ['Gemini API', 'Vectorize Hindsight', 'Tree-sitter', 'Ed25519', 'Blake3', 'Erasure coding'],
};

const HONORS: [string, string, string?][] = [
  ['1st Place, Syntax & Stakes 2.0', 'Built for Fest Casino Night.', `${GH}/fest-casino-night`],
  ['Class Representative', 'Representing 60+ students.'],
  ['L&T Techgium, Stage 2 shortlist', 'SentinelTower.'],
  ['Protocol X, #68 of 201', '90/100 for UI/UX.', `${GH}/PrototypeWithSmoothTransitions`],
  ['Smart India Hackathon, internal round', 'Led a 6-member team.'],
  ['Writing and Gemini for Bharat 2026', 'PagerLore article on LinkedIn, and Sakala Saathi.'],
];

interface Stats { totalRepos: number; totalStars: number; repos: { language: string | null }[]; fallback?: boolean }

function GitHubStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    fetch('/api/github', { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((data: Stats) => (data.fallback ? setFailed(true) : setStats(data)))
      .catch(() => { if (!abort.signal.aborted) setFailed(true); });
    return () => abort.abort();
  }, []);

  if (failed) return <p>Live stats are unavailable. <a href={GH} target="_blank" rel="noopener noreferrer">View GitHub</a></p>;
  if (!stats) return <p role="status">Loading GitHub stats…</p>;

  const counts = new Map<string, number>();
  stats.repos.forEach(({ language }) => language && counts.set(language, (counts.get(language) ?? 0) + 1));
  const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([l]) => l).join(', ');

  return (
    <p>
      Live from GitHub: <b>{stats.totalRepos}</b> repositories, <b>{stats.totalStars}</b> stars.
      Top languages: <b>{top || 'none listed'}</b>.
    </p>
  );
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="modal-title"
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
      <div className="modal">
        <h3 id="modal-title">{project.name}</h3>
        <p>{project.summary}</p>
        <h4>Architecture</h4>
        <ul>{project.points.map((p) => <li key={p}>{p}</li>)}</ul>
        <p className="muted">{project.stack}</p>
        <div className="row">
          <a className="btn" href={`${GH}/${project.repo}`} target="_blank" rel="noopener noreferrer">Repository</a>
          {project.live && <a className="btn" href={project.live} target="_blank" rel="noopener noreferrer">Live app</a>}
          <button type="button" className="btn" onClick={() => ref.current?.close()} autoFocus>Close</button>
        </div>
      </div>
    </dialog>
  );
}

function DispatchForm({ lang }: { lang: Lang }) {
  const t = T[lang];
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data: { ok?: boolean; error?: string } = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? '');
        setState('error');
        return;
      }
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  }

  return (
    <form className="spotlight" onMouseMove={trackGlow} onSubmit={submit}>
      <label>{t.name}<input name="name" required maxLength={100} autoComplete="name" /></label>
      <label>{t.email}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label>{t.message}<textarea name="message" required maxLength={5000} rows={5} /></label>
      <button className="btn solid" disabled={state === 'sending'}>
        {state === 'sending' && <span className="spin" aria-hidden="true" />}
        {state === 'sending' ? t.sending : t.send}
      </button>
      <p role="status">
        {state === 'sent' && t.sent}
        {state === 'error' && ((lang === 'en' && error) || t.failed)}
      </p>
    </form>
  );
}

function trackGlow(event: MouseEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

function RevealSection({ id, children }: { id?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('in');
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      el.classList.add('in');
      io.disconnect();
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <section id={id} ref={ref} className="reveal">{children}</section>;
}

function ThemeAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const audio = new Audio('/audio/theme.mp4');
    audio.loop = true;
    audio.volume = 0.35;
    audio.muted = true;
    audio.preload = 'none';
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (on) {
      audio.pause();
      setOn(false);
      return;
    }
    audio.muted = false;
    audio.volume = 0.35;
    void audio.play().then(() => setOn(true)).catch(() => {
      audio.pause();
      setOn(false);
    });
  }

  return (
    <button type="button" className="btn synth" aria-pressed={on} onClick={toggle}>
      {on ? 'Sound on' : 'Sound off'}
    </button>
  );
}

export default function Page() {
  const [lang, setLang] = useState<Lang>('en');
  const [recruiterMode, setRecruiter] = useState(false);
  const [grandLineMode, setGrandLine] = useState(false);
  const [slashTrigger, setSlashTrigger] = useState(0);
  const [filter, setFilter] = useState('All');
  const [project, setProject] = useState<Project | null>(null);
  const progress = useRef<HTMLDivElement>(null);
  const t = T[lang];

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);

  const skills = filter === 'All' ? Object.values(SKILLS).flat() : SKILLS[filter];
  const slash = () => setSlashTrigger((n) => n + 1);

  return (
    <div className="page" style={{ '--accent': grandLineMode ? '#F59E0B' : '#E63946' } as CSSProperties}>
      <KatanaBackdrop recruiterMode={recruiterMode} grandLineMode={grandLineMode} slashTrigger={slashTrigger} />
      <style>{CSS}</style>
      <div ref={progress} className="progress" aria-hidden="true" />

      <header>
        <a href="#top" className={`brand ${serif.className}`}>BHUVANESH D</a>
        <nav>
          <a href="#chapters">{t.chapters}</a><a href="#systems">{t.systems}</a>
          <a href="#honors">{t.honors}</a><a href="#dispatch">{t.dispatch}</a>
          <a className="btn" href="/Bhuvanesh_D_Resume.pdf" target="_blank" rel="noopener noreferrer">{t.resume}</a>
        </nav>
        <div className="row" role="group" aria-label="Language">
          {LANGS.map(([code, label]) => (
            <button type="button" key={code} lang={code} className="chip" aria-pressed={lang === code} onClick={() => setLang(code)}>{label}</button>
          ))}
        </div>
        <button type="button" className="chip" aria-pressed={recruiterMode} onClick={() => setRecruiter(!recruiterMode)}>{t.recruiter}</button>
        <button type="button" className="chip" onClick={slash}>{t.slash}</button>
      </header>

      {recruiterMode && (
        <aside className="summary">
          <b>Bhuvanesh D</b>: B.Tech CSE, BMSIT&M (2029), CGPA 8.68. Flagship work in verification, SRE memory, Rust storage and agri-tech.
          {' '}<a href="mailto:bhuvaneshd48@gmail.com">Email</a> · <a href={GH}>GitHub</a> · <a href={LI}>LinkedIn</a>
          {' '}· <a href="/Bhuvanesh_D_Resume.pdf" target="_blank" rel="noopener noreferrer">{t.resume}</a>
        </aside>
      )}

      <main id="top">
        <KatanaHero lang={lang} recruiterMode={recruiterMode} grandLineMode={grandLineMode} onSlash={slash}
          copy={{ chapter: t.chapter, badge: t.badge, subtitle: t.subtitle, bio: t.bio, ctaPrimary: t.explore, ctaSlash: t.draw }} />

        <RevealSection id="chapters">
          <h2 className={serif.className}>{t.craft}</h2>
          <div className="grid" lang="en">
            <div className="card spotlight" onMouseMove={trackGlow}><h3>B.Tech, Computer Science</h3><p>BMSIT&M Bengaluru, expected 2029</p><p><b>8.68</b> CGPA</p></div>
            <div className="card spotlight" onMouseMove={trackGlow}><h3>Schooling</h3><p>Class XII: <b>94.6%</b></p><p>Class X: <b>93.4%</b></p></div>
            <div className="card spotlight" onMouseMove={trackGlow}><h3>Leadership</h3><p>Class Representative for 60+ peers.</p></div>
          </div>
          <div lang="en"><GitHubStats /></div>
        </RevealSection>

        <RevealSection id="systems">
          <h2 className={serif.className}>{t.blades}</h2>
          <div className="grid two" lang="en">
            {PROJECTS.map((p) => (
              <button type="button" key={p.name} className="card blade spotlight" aria-haspopup="dialog" onMouseMove={trackGlow} onClick={() => setProject(p)}>
                <span className="muted">{p.date}</span>
                <strong className={serif.className}>{p.name}</strong>
                <span>{p.summary}</span>
                <span className="muted">{p.stack}</span>
              </button>
            ))}
          </div>
        </RevealSection>

        <section>
          <h2 className={serif.className}>{t.skills}</h2>
          <div className="row" lang="en">
            {['All', ...Object.keys(SKILLS)].map((c) => (
              <button type="button" key={c} className="chip" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>
            ))}
          </div>
          <ul className="row skills" lang="en">{skills.map((s) => <li key={s}>{s}</li>)}</ul>
        </section>

        <RevealSection id="honors">
          <h2 className={serif.className}>{t.trials}</h2>
          <ol className="scroll" lang="en">
            {HONORS.map(([title, detail, url]) => (
              <li key={title} className="spotlight" onMouseMove={trackGlow}>
                <h3>{title}</h3>
                <p>{detail} {url && <a href={url} target="_blank" rel="noopener noreferrer">Repository</a>}</p>
              </li>
            ))}
          </ol>
        </RevealSection>

        <RevealSection id="dispatch">
          <h2 className={serif.className}>{t.epilogue}</h2>
          <DispatchForm lang={lang} />
          <div className="row">
            <a href="mailto:bhuvaneshd48@gmail.com">bhuvaneshd48@gmail.com</a>
            <a href="tel:+919019953700">+91 9019953700</a>
            <a href={GH} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={LI} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        </RevealSection>
      </main>

      <footer>
        <button type="button" className="roger" aria-label="Toggle Grand Line Mode" title="Grand Line Mode"
          aria-pressed={grandLineMode} onClick={() => setGrandLine(!grandLineMode)}>
          <svg viewBox="0 0 48 48" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M14 20a10 10 0 1 1 20 0c0 4-2 6-4 7v5H18v-5c-2-1-4-3-4-7ZM22 28v4m4-4v4M8 34l32 11M40 34 8 45" />
            <circle cx="20" cy="20" r="2.5" /><circle cx="28" cy="20" r="2.5" />
          </svg>
        </button>
      </footer>

      <button type="button" className="btn quick-slash" aria-label={t.slash} title={t.slash} onClick={slash}>
        <Sword size={18} aria-hidden="true" />
      </button>
      <ThemeAudio />
      {project && <ProjectModal project={project} onClose={() => setProject(null)} />}
    </div>
  );
}

const CSS = `
html{scroll-behavior:smooth}
body{margin:0;background:#07080B}
.page{color:#EDE8DF;background:#07080B;font-family:system-ui,sans-serif;line-height:1.6}
.page *{box-sizing:border-box}
.page a{color:inherit;text-underline-offset:4px}
.page :focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.progress{position:fixed;inset:0 0 auto;height:3px;background:var(--accent);transform-origin:left;transform:scaleX(0);z-index:30}
header{position:sticky;top:0;z-index:20;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1.25rem;padding:.75rem 1.25rem;background:#07080BEB;border-bottom:1px solid #ffffff18}
.brand{font-size:1.35rem;text-decoration:none;margin-right:auto}
nav,.row{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center}
nav{gap:1.25rem}
.chip,.btn{font:inherit;color:inherit;background:#11131A;border:1px solid #ffffff2b;border-radius:3px;cursor:pointer;text-decoration:none}
.chip{padding:.25rem .65rem;font-size:.85rem}
.btn{display:inline-flex;align-items:center;gap:.5rem;padding:.55rem 1.1rem}
.chip[aria-pressed=true],.btn[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 -2px var(--accent)}
.summary{padding:.75rem 1.25rem;background:#11131A;border-bottom:2px solid var(--accent)}
main section:not(.kh){max-width:1080px;margin:0 auto;padding:5rem 1.25rem;scroll-margin-top:7rem}
h2{font-size:clamp(2rem,5vw,3.25rem);line-height:1.15;margin:0 0 2rem;padding-left:1rem;border-left:4px solid var(--accent)}
h3{margin:0;font-size:1.15rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:1rem}
.two{grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}
.card{background:#11131A;border:1px solid #ffffff18;border-radius:4px;padding:1.5rem}
.blade{display:flex;flex-direction:column;gap:.5rem;text-align:left;font:inherit;color:inherit;cursor:pointer;border-top:3px solid var(--accent);transition:transform .2s}
.blade:hover{transform:translateY(-4px)}
.blade strong{font-size:2rem;line-height:1.1}
.muted{color:#A6A9B4;font-size:.9rem}
.skills{list-style:none;padding:0;margin-top:1.5rem}
.skills li{padding:.4rem .9rem;background:#11131A;border-bottom:2px solid var(--accent)}
.scroll{list-style:none;margin:0;padding:0;border-left:1px solid var(--accent)}
.scroll li{padding:0 0 1.5rem 1.5rem}
.scroll p{margin:.25rem 0}
form{display:grid;gap:1rem;max-width:560px;margin-bottom:2rem}
label{display:grid;gap:.35rem}
input,textarea{font:inherit;color:inherit;background:#11131A;border:1px solid #ffffff2b;border-radius:3px;padding:.7rem;width:100%}
.solid{justify-content:center;background:var(--accent);color:#07080B;font-weight:700}
.btn:disabled{opacity:.6;cursor:wait}
.spin{width:1em;height:1em;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
dialog{padding:0;width:min(92vw,560px);color:#EDE8DF;background:#11131A;border:1px solid var(--accent);border-radius:4px}
dialog::backdrop{background:#000c}
.modal{padding:1.5rem}
main,footer,.summary{position:relative;z-index:1}
.reveal{opacity:0;transform:translateY(2rem);transition:opacity .75s ease,transform .75s ease}
.reveal.in{opacity:1;transform:none}
.spotlight{position:relative;--mx:50%;--my:30%}
.spotlight::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;background:radial-gradient(180px circle at var(--mx) var(--my), var(--accent), transparent 68%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);mask-composite:exclude;pointer-events:none;opacity:0;transition:opacity .2s ease}
.spotlight:hover::before,.spotlight:focus-visible::before{opacity:1}
form.spotlight{padding:1.25rem;background:#11131A;border:1px solid #ffffff18;border-radius:4px}
.quick-slash{position:fixed;left:1rem;bottom:calc(1rem + env(safe-area-inset-bottom,0px));z-index:25;width:3rem;height:3rem;justify-content:center;padding:0;border-radius:999px}
footer{display:flex;justify-content:center;padding:2rem 1rem 5rem}
.roger{background:none;border:0;color:#A6A9B4;cursor:pointer;padding:.5rem}
.roger:hover,.roger[aria-pressed=true]{color:var(--accent)}
.synth{position:fixed;right:1rem;bottom:calc(1rem + env(safe-area-inset-bottom,0px));z-index:25;font-size:.85rem}
@media (max-width:700px){header{gap:.35rem .75rem;padding:.5rem .75rem}nav{order:3;width:100%;justify-content:space-between;gap:.5rem;font-size:.85rem}main section:not(.kh){scroll-margin-top:10rem}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.blade,.reveal{transition:none}.reveal{opacity:1;transform:none}}
`;