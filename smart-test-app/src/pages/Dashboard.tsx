import { LESSONS, TOPICS, lesson } from '../content/lessons';
import { COURSE } from '../content/sources';
import { QUESTIONS } from '../content/questions';
import { Bar, H2, Rich, pct, toneFor } from '../components/ui';
import { WheelView } from '../components/Visuals';
import { coverage, lessonStats, questionFor, revisionPlan, topicPct } from '../store/stats';
import { useStore } from '../store/store';

export function Dashboard() {
  const s = useStore(), st = lessonStats(s), plan = revisionPlan(st), cov = coverage(LESSONS.map((l) => l.id), st), next = plan[0], done = new Set(s.practice.map((a) => a.q)).size, last = s.exams[0];
  const weak = plan.filter((p) => p.why !== 'Not studied yet');
  return <>
    <section className="mb-8 grid items-center gap-6 overflow-hidden rounded-2xl bg-[var(--navy)] p-6 text-white sm:p-8 md:grid-cols-[1.15fr_1fr]">
      <div>
        <h1 className="text-3xl sm:text-[2.6rem]">Know which formula to use, and why</h1>
        <p className="mt-3 max-w-[52ch] text-[#d3ddef]">{COURSE.name}, {COURSE.test}. Past papers have {COURSE.questions} questions of {COURSE.marksPerQuestion} marks in {COURSE.duration} minutes: shaft balancing, engine balancing and flywheels.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {next ? <a className="btn !border-white !bg-white !text-[#0b1d3a]" href={`#lesson-${next.id}`}>{cov === 0 ? 'Start' : 'Continue'}: {lesson(next.id).title}</a> : <a className="btn !border-white !bg-white !text-[#0b1d3a]" href="#exam">Take a timed test</a>}
          <a className="btn !border-white/50 !bg-transparent !text-white" href="#practice">Practise</a>
        </div>
      </div>
      <div data-mode="dark"><WheelView mr="unbalance mr" f="F = mrω²" spin={4} /></div>
    </section>
    <section className="mb-9 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
      {[[pct(cov), 'of the syllabus covered'], [`${LESSONS.filter((l) => s.read[l.id]).length} of ${LESSONS.length}`, 'lessons studied'], [`${done} of ${QUESTIONS.length}`, 'practice questions tried'], [last ? pct(last.items.reduce((a, i) => a + i.parts.reduce((x, p) => x + p.got, 0), 0) / last.items.reduce((a, i) => a + i.parts.reduce((x, p) => x + p.marks, 0), 0)) : 'None', last ? 'in your latest test' : 'tests taken yet']].map(([a, b]) => <div key={b}><div className="text-3xl font-bold">{a}</div><div className="text-soft">{b}</div></div>)}
    </section>
    <H2>Topics</H2>
    <div className="mb-9 grid gap-4 lg:grid-cols-3">
      {TOPICS.map((t) => { const c = coverage(t.lessons, st), p = topicPct(t.id, st); return <article key={t.id} className="flex flex-col rounded-xl bg-panel p-5">
        <h3 className="mb-2 text-lg">{t.title}</h3><p className="mb-4 text-soft"><Rich t={t.summary} /></p>
        <ul className="mb-5 space-y-0.5">{t.lessons.map((id) => <li key={id}><a href={`#lesson-${id}`} className="flex min-h-10 items-center justify-between gap-3 hover:text-act"><span>{lesson(id).title}</span><span className="shrink-0 text-sm text-soft">{st[id].pct !== null ? pct(st[id].pct!) : st[id].read ? 'studied' : ''}</span></a></li>)}</ul>
        <div className="mt-auto space-y-2 text-sm"><div className="flex justify-between"><span>Covered</span><span>{pct(c)}</span></div><Bar v={c} label={`${t.title} covered`} /><div className="flex justify-between"><span>Score</span><span>{p === null ? 'no answers yet' : pct(p)}</span></div><Bar v={p ?? 0} label={`${t.title} score`} tone={toneFor(p ?? 0)} /></div>
      </article>; })}
    </div>
    <H2>{weak.length ? 'Work on these first' : 'What to do next'}</H2>
    {plan.length === 0 ? <p>You have studied everything and no lesson is below 70%. Keep fresh with a <a className="prose-link" href="#exam">timed test</a>.</p> :
      <ol className="divide-y divide-line border-y border-line">{(weak.length ? weak : plan).slice(0, 4).map((p) => { const q = questionFor(p.id); return <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3"><div className="min-w-0 flex-1 basis-56"><span className="font-semibold">{lesson(p.id).title}</span><span className="block text-sm text-soft">{p.why}</span></div><a className="btn" href={`#lesson-${p.id}`}>Study</a>{q && <a className="btn" href={`#practice-${q.id}`}>Practise Q{q.n}</a>}</li>; })}</ol>}
  </>;
}
