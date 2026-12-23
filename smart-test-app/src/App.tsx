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
import { FormulaPage } from './pages/FormulaPage';
import { Trainer } from './pages/Trainer';
import { Quiz } from './pages/Quiz';
import { Guard } from './components/Guard';
import { Icon } from './components/Icon';
import { useToasts } from './store/learn';
import { canFullscreen, useAppFullscreen } from './components/fullscreen';
import { SUBJECTS, subjectOfQuestion } from './content/subjects';
import { LESSONS, subjectOf } from './content/lessons';
import { SEQUENCES } from './content/sequences';
import { FORMULAS } from './content/formulas';
import { QUESTIONS } from './content/questions';
import type { SubjectId } from './content/types';

const NAV: [string, string, string][][] = [
  [['dashboard', 'Dashboard', 'home'], ['syllabus', 'Syllabus explorer', 'map'], ['tutor', 'Animated tutor', 'play'], ['formulas', 'Formula library', 'sigma']],
  [['trainer', 'Memory trainer', 'brain'], ['quiz', 'Quick quiz', 'bolt'], ['practice', 'Practice questions', 'pencil'], ['exam', 'Test simulator', 'clock']],
  [['results', 'Results and analytics', 'chart'], ['progress', 'My progress', 'medal']],
];
const TABS = [['dashboard', 'Home', 'home'], ['syllabus', 'Lessons', 'book'], ['trainer', 'Memory', 'brain'], ['quiz', 'Quiz', 'bolt'], ['practice', 'Practice', 'pencil']];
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
  useEffect(() => { document.documentElement.dataset.subject = sid; }, [sid]);
  const toasts = useToasts(), testing = page === 'exam' && !!s.live;
  const pick = (id: SubjectId) => { set({ subject: id }); setOpen(false); go(arg ? active : page); };
  const view = page === 'syllabus' ? <Syllabus sid={sid} /> : page === 'lesson' ? <LessonPage id={arg} key={arg} /> : page === 'formula' ? <FormulaPage id={arg} /> : page === 'formulas' ? <Formulas sid={sid} /> : page === 'trainer' ? <Trainer sid={sid} /> : page === 'quiz' ? <Quiz sid={sid} /> : page === 'tutor' ? <Tutor id={arg} sid={sid} />
    : page === 'practice' ? <Practice id={arg} sid={sid} /> : page === 'key' ? <AnswerKey sid={sid} /> : page === 'exam' ? <Exam sid={sid} /> : page === 'results' ? <Results id={arg} /> : page === 'progress' ? <Progress sid={sid} /> : <Dashboard sid={sid} />;
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[256px_minmax(0,1fr)]">
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="sr-only focus:not-sr-only">Skip to content</a>
      <aside className="z-20 border-line bg-panel max-lg:sticky max-lg:top-0 max-lg:max-h-screen max-lg:overflow-y-auto max-lg:border-b lg:border-r">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto lg:p-4">
          <div className="flex items-center justify-between p-3 lg:p-1 lg:pb-5">
            <a href="#dashboard" className="flex items-center gap-3 leading-tight"><span className="grid size-10 place-items-center rounded-full bg-[var(--subj)] text-white"><Icon n="wheel" size={24} /></span><span><span className="block text-lg font-bold">Smart Test Tutor</span><span className="block text-sm text-soft">{SUBJECTS.find((x) => x.id === sid)!.short}</span></span></a>
            <button className="btn lg:hidden" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
          </div>
          <nav id="nav" aria-label="Main" className={`${open ? 'block' : 'hidden'} px-3 pb-24 lg:block lg:flex-1 lg:px-0 lg:pb-0`}>
            <div role="group" aria-label="Subject" className="mb-5 rounded-xl bg-page p-1">{SUBJECTS.map((x) => <button key={x.id} aria-pressed={sid === x.id} onClick={() => pick(x.id)} className={`block min-h-10 w-full rounded-lg px-3 text-left font-medium ${sid === x.id ? 'bg-[var(--subj)] text-white' : 'text-soft hover:text-ink'}`}>{x.short}</button>)}</div>
            {NAV.map((g, i) => <div key={i} className="mb-3 border-b border-line pb-3">{g.map(([h, t, ic]) => <a key={h} href={`#${h}`} aria-current={active === h ? 'page' : undefined} onClick={() => setOpen(false)} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium ${active === h ? 'bg-page text-act' : 'hover:bg-page'}`}><span className={active === h ? '' : 'text-soft'}><Icon n={ic} /></span>{t}{h === 'exam' && s.live && <span className="ml-auto rounded-full bg-sig px-2 text-sm font-bold text-[var(--sigink)]">running</span>}</a>)}</div>)}
            <button className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-medium hover:bg-page" onClick={() => set({ dark: !s.dark })}><span className="text-soft"><Icon n={s.dark ? 'sun' : 'moon'} /></span>{s.dark ? 'Switch to light mode' : 'Switch to dark mode'}</button>
            {canFullscreen() && <button className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-medium hover:bg-page" onClick={() => { toggleFull(); setOpen(false); }}><span className="text-soft"><Icon n="full" /></span>{full ? 'Exit full screen' : 'Use full screen'}</button>}
          </nav>
        </div>
      </aside>
      <main id="main" ref={main} tabIndex={-1} className="mx-auto w-full max-w-[1180px] px-4 pt-6 pb-28 outline-none sm:px-8 sm:pt-9 lg:pb-12">
        {!storageOk && <p className="mb-4 rounded-lg border border-un p-3 text-un">This browser is not letting the app save, so progress will be lost when the page closes.</p>}
        <div key={page + arg + sid} className="page-in"><Guard>{view}</Guard></div>
      </main>
      {!testing && <nav aria-label="Quick links" className="tabbar lg:hidden">{TABS.map(([h, t, ic]) => <a key={h} href={`#${h}`} aria-current={active === h ? 'page' : undefined}><Icon n={ic} />{t}</a>)}</nav>}
      <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-20 z-50 flex flex-col items-end gap-2 lg:bottom-6">{toasts.map((t) => <div key={t.id} className={`toast rounded-xl px-4 py-2 font-semibold shadow-card ${t.big ? 'bg-sig text-lg text-[var(--sigink)]' : 'bg-ink text-page'}`}>{t.text}</div>)}</div>
    </div>
  );
}
