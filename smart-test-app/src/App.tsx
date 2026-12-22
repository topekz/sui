import { useEffect, useRef, useState } from 'react';
import { go, useRoute } from './router';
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
import { canFullscreen, useAppFullscreen } from './components/fullscreen';
import { SUBJECTS, subjectOfQuestion } from './content/subjects';
import { LESSONS, subjectOf } from './content/lessons';
import { SEQUENCES } from './content/sequences';
import { FORMULAS } from './content/formulas';
import { QUESTIONS } from './content/questions';
import type { SubjectId } from './content/types';

const NAV = [['dashboard', 'Dashboard'], ['syllabus', 'Syllabus explorer'], ['tutor', 'Animated tutor'], ['formulas', 'Formula library'], ['practice', 'Practice questions'], ['exam', 'Test simulator'], ['results', 'Results and analytics'], ['progress', 'My progress']];
const PARENT: Record<string, string> = { lesson: 'syllabus', formula: 'formulas', key: 'practice' };

/** A link to one lesson, animation, formula or question decides the subject; every other page keeps the chosen one. */
function routeSubject(page: string, arg: string): SubjectId | null {
  const l = page === 'lesson' ? arg : page === 'tutor' ? SEQUENCES.find((x) => x.id === `seq-${arg}`)?.lesson : page === 'formula' ? FORMULAS.find((x) => x.id === arg)?.lesson : undefined;
  if (l && LESSONS.some((x) => x.id === l)) return subjectOf(l);
  return page === 'practice' && QUESTIONS.some((q) => q.id === arg) ? subjectOfQuestion(arg) : null;
}
export default function App() {
  const [full, toggleFull] = useAppFullscreen();
  const s = useStore(), { page, arg } = useRoute(), [open, setOpen] = useState(false), main = useRef<HTMLElement>(null), firstRender = useRef(true);
  useEffect(() => { document.documentElement.dataset.mode = s.dark ? 'dark' : 'light'; }, [s.dark]);
  useEffect(() => { setOpen(false); scrollTo(0, 0); if (firstRender.current) firstRender.current = false; else main.current?.focus({ preventScroll: true }); }, [page, arg]);
  // A test left running keeps its clock, even if the page was closed.
  useEffect(() => { const id = setInterval(() => { const l = get().live; if (l && Date.now() >= l.endsAt) finishExam(); }, 1000); return () => clearInterval(id); }, []);
  const sid = routeSubject(page, arg) ?? s.subject, active = PARENT[page] ?? page;
  useEffect(() => { if (get().subject !== sid) set({ subject: sid }); }, [sid]);
  const pick = (id: SubjectId) => { set({ subject: id }); setOpen(false); go(arg ? active : page); };
  const view = page === 'syllabus' ? <Syllabus sid={sid} /> : page === 'lesson' ? <LessonPage id={arg} key={arg} /> : page === 'formulas' || page === 'formula' ? <Formulas focus={page === 'formula' ? arg : ''} sid={sid} /> : page === 'tutor' ? <Tutor id={arg} sid={sid} />
    : page === 'practice' ? <Practice id={arg} sid={sid} /> : page === 'key' ? <AnswerKey sid={sid} /> : page === 'exam' ? <Exam sid={sid} /> : page === 'results' ? <Results id={arg} /> : page === 'progress' ? <Progress sid={sid} /> : <Dashboard sid={sid} />;
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[250px_minmax(0,1fr)]">
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="sr-only focus:not-sr-only">Skip to content</a>
      <aside className="z-20 bg-[var(--navy)] text-white max-lg:sticky max-lg:top-0 max-lg:max-h-screen max-lg:overflow-y-auto">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:p-4">
          <div className="flex items-center justify-between p-3 lg:p-2 lg:pb-6">
            <a href="#dashboard" className="leading-tight text-white no-underline"><span className="block text-lg font-bold">Smart Test Tutor</span><span className="block text-sm text-[#b9c8e2]">{SUBJECTS.find((x) => x.id === sid)!.short}</span></a>
            <button className="min-h-11 rounded-lg border border-white/40 px-4 font-semibold lg:hidden" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
          </div>
          <nav id="nav" aria-label="Main" className={`${open ? 'block' : 'hidden'} px-3 pb-4 lg:block lg:flex-1 lg:px-0`}>
            <div role="group" aria-label="Subject" className="mb-4 rounded-lg bg-white/10 p-1">{SUBJECTS.map((x) => <button key={x.id} aria-pressed={sid === x.id} onClick={() => pick(x.id)} className={`block min-h-10 w-full rounded-md px-2.5 text-left font-medium ${sid === x.id ? 'bg-white text-[#0b1d3a]' : 'text-white hover:bg-white/10'}`}>{x.short}</button>)}</div>
            {NAV.map(([h, t]) => <a key={h} href={`#${h}`} aria-current={active === h ? 'page' : undefined} onClick={() => setOpen(false)} className={`mb-0.5 flex min-h-11 items-center justify-between rounded-lg px-3 font-medium no-underline ${active === h ? 'bg-white text-[#0b1d3a]' : 'text-white hover:bg-white/10'}`}>{t}{h === 'exam' && s.live && <span className="rounded-full bg-[#ffb27d] px-2 text-sm font-bold text-[#0b1d3a]">running</span>}</a>)}
            <button className="mt-4 min-h-11 w-full rounded-lg border border-white/40 px-3 text-left font-medium hover:bg-white/10" onClick={() => set({ dark: !s.dark })}>{s.dark ? 'Switch to light mode' : 'Switch to dark mode'}</button>
            {canFullscreen() && <button className="mt-2 min-h-11 w-full rounded-lg border border-white/40 px-3 text-left font-medium hover:bg-white/10" onClick={() => { toggleFull(); setOpen(false); }}>{full ? 'Exit full screen' : 'Use full screen'}</button>}
          </nav>
        </div>
      </aside>
      <main id="main" ref={main} tabIndex={-1} className="mx-auto w-full max-w-[1180px] px-4 py-6 outline-none sm:px-8 sm:py-9">
        {!storageOk && <p className="mb-4 rounded-lg border border-un p-3 text-un">This browser is not letting the app save, so progress will be lost when the page closes.</p>}
        <div key={page + arg + sid} className="page-in">{view}</div>
      </main>
    </div>
  );
}
