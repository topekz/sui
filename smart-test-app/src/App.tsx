import { useEffect, useRef, useState } from 'react';
import { useRoute } from './router';
import { get, set, storageOk, useStore } from './store/store';
import { Dashboard } from './pages/Dashboard';
import { Syllabus } from './pages/Syllabus';
import { LessonPage } from './pages/LessonPage';
import { Formulas } from './pages/Formulas';
import { Tutor } from './pages/Tutor';
import { AnswerKey, Practice } from './pages/Practice';
import { Exam, finishExam } from './pages/Exam';
import { Results } from './pages/Results';
import { Progress } from './pages/Progress';

const NAV = [['dashboard', 'Dashboard'], ['syllabus', 'Syllabus explorer'], ['tutor', 'Animated tutor'], ['formulas', 'Formula library'], ['practice', 'Practice questions'], ['exam', 'Test simulator'], ['results', 'Results and analytics'], ['progress', 'My progress']];
const PARENT: Record<string, string> = { lesson: 'syllabus', formula: 'formulas', key: 'practice' };

export default function App() {
  const s = useStore(), { page, arg } = useRoute(), [open, setOpen] = useState(false), main = useRef<HTMLElement>(null), firstRender = useRef(true);
  useEffect(() => { document.documentElement.dataset.mode = s.dark ? 'dark' : 'light'; }, [s.dark]);
  useEffect(() => { setOpen(false); scrollTo(0, 0); if (firstRender.current) firstRender.current = false; else main.current?.focus({ preventScroll: true }); }, [page, arg]);
  // A test left running keeps its clock, even if the page was closed.
  useEffect(() => { const id = setInterval(() => { const l = get().live; if (l && Date.now() >= l.endsAt) finishExam(); }, 1000); return () => clearInterval(id); }, []);
  const active = PARENT[page] ?? page;
  const view = page === 'syllabus' ? <Syllabus /> : page === 'lesson' ? <LessonPage id={arg} key={arg} /> : page === 'formulas' || page === 'formula' ? <Formulas focus={arg} /> : page === 'tutor' ? <Tutor id={arg} />
    : page === 'practice' ? <Practice id={arg} /> : page === 'key' ? <AnswerKey /> : page === 'exam' ? <Exam /> : page === 'results' ? <Results id={arg} /> : page === 'progress' ? <Progress /> : <Dashboard />;
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[250px_minmax(0,1fr)]">
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="sr-only focus:not-sr-only">Skip to content</a>
      <aside className="z-20 bg-[var(--navy)] text-white max-lg:sticky max-lg:top-0">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:p-4">
          <div className="flex items-center justify-between p-3 lg:p-2 lg:pb-6">
            <a href="#dashboard" className="leading-tight text-white no-underline"><span className="block text-lg font-bold">Machines Test 2 Tutor</span><span className="block text-sm text-[#b9c8e2]">SEMM2223 revision</span></a>
            <button className="min-h-11 rounded-lg border border-white/40 px-4 font-semibold lg:hidden" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
          </div>
          <nav id="nav" aria-label="Main" className={`${open ? 'block' : 'hidden'} px-3 pb-4 lg:block lg:flex-1 lg:px-0`}>
            {NAV.map(([h, t]) => <a key={h} href={`#${h}`} aria-current={active === h ? 'page' : undefined} onClick={() => setOpen(false)} className={`mb-1 flex min-h-11 items-center justify-between rounded-lg px-3 font-medium no-underline ${active === h ? 'bg-white text-[#0b1d3a]' : 'text-white hover:bg-white/10'}`}>{t}{h === 'exam' && s.live && <span className="rounded-full bg-[#ffb27d] px-2 text-sm font-bold text-[#0b1d3a]">running</span>}</a>)}
            <button className="mt-4 min-h-11 w-full rounded-lg border border-white/40 px-3 text-left font-medium hover:bg-white/10" onClick={() => set({ dark: !s.dark })}>{s.dark ? 'Switch to light mode' : 'Switch to dark mode'}</button>
          </nav>
        </div>
      </aside>
      <main id="main" ref={main} tabIndex={-1} className="mx-auto w-full max-w-[1180px] px-4 py-6 outline-none sm:px-8 sm:py-9">
        {!storageOk && <p className="mb-4 rounded-lg border border-un p-3 text-un">This browser is not letting the app save, so progress will be lost when the page closes.</p>}
        <div key={page + arg} className="page-in">{view}</div>
      </main>
    </div>
  );
}
