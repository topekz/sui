import { lesson, lessonsIn, topicsIn } from '../content/lessons';
import { formula } from '../content/formulas';
import { subject } from '../content/subjects';
import type { SubjectId } from '../content/types';
import { Columns, Disc, Flywheel } from '../components/Charts';
import { Bar, H2, Panel, Rich, pct, toneFor } from '../components/ui';
import { WheelView } from '../components/Visuals';
import { FlowView, PlotView } from '../components/Visuals2';
import { dailyIds, isDue, lastDays, memoryStats, stagesDone, streak } from '../store/learn';
import { coverage, lessonStats, nextLesson, questionFor, revisionPlan, topicPct } from '../store/stats';
import { dayKey, useStore } from '../store/store';

const Hero = ({ sid }: { sid: SubjectId }) => sid === 'mech' ? <WheelView mr="unbalance mr" f="F = mrω²" spin={4} />
  : sid === 'de' ? <PlotView xl="x" yl="y" y={[-0.2, 3.4]} curves={[0.4, 1, 1.7, 2.5, 3.2].map((c, i) => ({ role: i === 2 ? 'answer' as const : 'known' as const, pts: Array.from({ length: 50 }, (_, k) => { const x = k * 0.07; return [x, x - 1 + (c + 1 - 0.4) * Math.exp(-x) + 0.4] as [number, number]; }) }))} />
    : <FlowView nodes={[{ t: 'Boiler' }, { t: 'Turbine', on: true }, { t: 'Condenser' }, { t: 'Pump' }]} states={['3', '4', '1', '2']} />;
export function Dashboard({ sid }: { sid: SubjectId }) {
  const S = subject(sid), LS = lessonsIn(sid), T = topicsIn(sid), s = useStore(), st = lessonStats(s), next = nextLesson(s, st, sid), cov = coverage(LS, st), mastered = LS.filter((l) => stagesDone(s, l) === 7).length, ms = memoryStats(s, sid), daily = dailyIds(s, sid);
  const run = streak(s.days), today = s.days[dayKey()] ?? 0, week = lastDays(s.days, 7), quiz = s.quiz.filter((q) => q.sid === sid && q.level !== 'drill').slice(0, 8).reverse(), weak = revisionPlan(st, sid).filter((p) => p.why !== 'Not studied yet'), scored = T.map((t) => ({ t, p: topicPct(t.id, st) })).filter((x) => x.p !== null), forgotten = daily.filter((f) => isDue(s.cards[f]));
  return <div className="space-y-10">
    <section className="grid items-center gap-6 overflow-hidden rounded-3xl bg-[var(--subj)] p-6 text-white sm:p-9 md:grid-cols-[1.15fr_1fr]">
      <div><h1 className="text-[2rem] sm:text-[2.7rem]">{S.heading}</h1>
        {next ? <><p className="mt-4 max-w-[46ch] text-lg text-white/85">{next.why}</p><div className="mt-6 flex flex-wrap gap-3"><a className="btn btn-main text-lg" href={`#lesson-${next.id}`}>{stagesDone(s, next.id) ? 'Continue' : 'Start'}: {lesson(next.id).title}</a><a className="btn !border-white/45 !bg-transparent !text-white" href="#trainer">Daily revision</a></div></>
          : <><p className="mt-4 text-lg text-white/85">You have mastered every lesson. Check yourself against the clock.</p><a className="btn btn-main mt-6 text-lg" href="#exam">Take a timed test</a></>}</div>
      <div data-mode="dark" className="mx-auto w-full max-w-md"><Hero sid={sid} /></div>
    </section>
    <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr_1fr]">
      <Panel><H2>Today</H2><div className="flex items-center gap-5"><Flywheel days={run} today={today > 0} /><div><p className="font-semibold">{run === 0 ? 'Start your streak' : `${run} ${run === 1 ? 'day' : 'days'} in a row`}</p><p className="text-sm text-soft">{today ? 'The flywheel is turning. Come back tomorrow.' : run ? 'Study a little today to keep it turning.' : 'One question is enough to set it turning.'}</p></div></div>
        <div className="mt-5 mb-1 flex justify-between"><span className="font-semibold">Daily goal</span><span className="tabular-nums">{today} of {s.goal} XP</span></div><Bar v={today / s.goal} label="Daily goal" tone="bg-sig" /></Panel>
      <Panel><H2>This week</H2><Columns data={week.map((d, i) => ({ t: i === 6 ? 'Today' : d.name, v: d.xp, tip: `${i === 6 ? 'Today' : d.name}: ${d.xp} XP` }))} max={Math.max(s.goal * 1.15, ...week.map((d) => d.xp))} mark={{ v: s.goal, t: `goal ${s.goal}` }} label={`${week.reduce((a, d) => a + d.xp, 0)} XP this week, ${s.xp} in all`} /></Panel>
      <Panel><H2>Formula memory</H2><p className="text-4xl font-bold tabular-nums">{ms.known}<span className="text-xl font-semibold text-soft"> of {ms.total} remembered</span></p><div className="my-3"><Bar v={ms.known / ms.total} label="Formulas remembered" tone="bg-an" /></div><p className="text-sm text-soft">{ms.started ? forgotten.length ? <>Due now: {forgotten.slice(0, 2).map((f) => formula(f).name).join(', ')}{ms.due > 2 && ` and ${ms.due - 2} more`}.</> : 'Nothing is due right now.' : 'Meet your first five formulas. It takes about three minutes.'}</p><a className="btn mt-4" href="#trainer">{ms.due ? `Revise ${ms.due} now` : 'Open the trainer'}</a></Panel>
    </div>
    <section><div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2"><div><H2>Your path</H2><p className="text-soft">Each lesson is a disc on the shaft. Its ring fills as you finish the seven steps.</p></div><p><strong className="text-2xl">{mastered}</strong> of {LS.length} lessons mastered, <strong className="text-2xl">{pct(cov)}</strong> of the syllabus covered</p></div>
      <div className="space-y-6">{T.map((t) => { const steps = t.lessons.reduce((a, l) => a + stagesDone(s, l), 0) / (7 * t.lessons.length); return <Panel key={t.id}><div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-6"><h3 className="text-xl">{t.title}</h3><span className="text-sm font-semibold tabular-nums text-soft">{pct(steps)} complete</span></div><p className="mb-6 max-w-[75ch] text-soft"><Rich t={t.summary} /></p><ol className="shaft">{t.lessons.map((l) => <li key={l}><Disc s={s} id={l} n={LS.indexOf(l) + 1} next={next?.id === l} /></li>)}</ol></Panel>; })}</div></section>
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel><H2>Quiz results</H2>{quiz.length ? <Columns data={quiz.map((q, i) => ({ t: String(i + 1), v: q.got / q.total, tip: `${q.topic === 'all topics' ? 'All topics' : q.topic}, ${q.level}: ${q.got} of ${q.total}` }))} max={1} fmt={pct} mark={{ v: 0.7, t: '70%' }} label={`Your latest ${quiz.length === 1 ? 'quiz' : `${quiz.length} quizzes, oldest first`}`} /> : <p>No quizzes yet. Ten easy questions will show you where you stand.</p>}<a className="btn mt-4" href="#quiz">{quiz.length ? 'Take another quiz' : 'Take your first quiz'}</a></Panel>
      <Panel><H2>Score by topic</H2>{scored.length ? <ul className="space-y-3">{scored.map(({ t, p }) => <li key={t.id}><div className="mb-1 flex justify-between gap-3"><span>{t.title}</span><span className="font-semibold tabular-nums">{pct(p!)}</span></div><Bar v={p!} label={`${t.title} score`} tone={toneFor(p!)} /></li>)}</ul> : <p>Your scores appear here once you have answered some questions.</p>}{scored.length > 0 && scored.length < T.length && <p className="mt-3 text-sm text-soft">No answers yet: {T.filter((t) => !scored.some((x) => x.t === t)).map((t) => t.title).join(', ')}.</p>}</Panel>
    </div>
    <section><H2>Weak topics</H2>{weak.length ? <ol className="divide-y divide-line rounded-2xl bg-panel px-5 shadow-card">{weak.slice(0, 5).map((p) => { const q = questionFor(p.id); return <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5"><div className="min-w-0 flex-1 basis-56"><span className="font-semibold">{lesson(p.id).title}</span><span className="block text-sm text-soft">{p.why}</span></div><a className="btn" href={`#lesson-${p.id}`}>Study</a>{q && <a className="btn" href={`#practice-${q.id}`}>Practise question {q.n}</a>}</li>; })}</ol> : <p>{scored.length ? 'No lesson is below 70% on your recent questions.' : 'Lessons where you score below 70% will be listed here, lowest first.'}</p>}</section>
  </div>;
}
