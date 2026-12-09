import { useEffect, useState } from 'react';
import { Activity, Target, Trophy, ArrowDown, ChartNoAxesCombined, TrendingUp, GraduationCap, ClipboardCheck } from 'lucide-react';
import './ProgressAnalytics.css';
const cardIcons = [Target, Activity, Trophy, ArrowDown, ChartNoAxesCombined, TrendingUp, Activity, GraduationCap];

const percent = n => Number.isFinite(n) ? `${n}%` : '—';
const change = n => Number.isFinite(n) ? `${n > 0 ? '+' : ''}${n} pp` : '—';
const tone = n => n > 0 ? 'positive' : n < 0 ? 'negative' : '';

export default function ProgressAnalytics({ token, onStartAssessment, onTraining }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setData(null); setError('');
    if (!token) { setError('Please log in again.'); return; }
    fetch('https://humanshield-backend.vercel.app/progress/analysis', { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('Unable to load analytics.'); return r.json(); })
      .then(raw => {
        const d = { ...raw,
          history: raw.history ?? raw.assessment_trend,
          category_results: raw.category_results ?? raw.category_comparison?.map(c => ({...c, first_score: c.initial_score, improvement: c.score_change})),
          first_score: raw.first_score ?? raw.initial_score,
          best_score: raw.best_score ?? raw.highest_score,
          overall_improvement: raw.overall_improvement ?? raw.score_change,
          training_progress: raw.training_progress ?? raw.training,
        };
        if (d.latest_change === undefined && Array.isArray(d.history) && d.history.length >= 2) d.latest_change = Math.round((d.history.at(-1).score - d.history.at(-2).score)*100)/100;
        if (!Array.isArray(d.history) || !Array.isArray(d.category_results)) throw new Error('Unexpected analytics response.'); if (!controller.signal.aborted) setData(d); })
      .catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => controller.abort();
  }, [token]);
  if (error || !data) return <section className="module-section hs-analytics"><h2>Performance Analytics</h2><p role={error ? 'alert' : 'status'}>{error || 'Loading analytics...'}</p></section>;
  const history = data.history.filter(a => Number.isFinite(a.score));
  const categories = data.category_results;
  const modules = data.training_progress?.modules ?? [];
  const allDone = modules.length > 0 && modules.every(m => m.is_completed && Number.isFinite(Date.parse(m.completed_at)));
  const firstStart = allDone && modules.every(m => Number.isFinite(Date.parse(m.started_at))) ? Math.min(...modules.map(m => Date.parse(m.started_at))) : null;
  const lastCompletion = allDone ? Math.max(...modules.map(m => Date.parse(m.completed_at))) : null;
  const fallbackBefore = firstStart === null ? null : history.filter(a => Date.parse(a.created_at) < firstStart).at(-1);
  const fallbackAfter = lastCompletion === null ? null : history.filter(a => Number.isFinite(Date.parse(a.started_at)) && Date.parse(a.started_at) >= lastCompletion).at(-1);
  const before = data.post_training ? data.post_training.before : fallbackBefore;
  const after = data.post_training ? data.post_training.after : fallbackAfter;
  const width = Math.max(640, history.length * 65 + 90);
  const x = i => history.length === 1 ? width / 2 : 48 + i * (width - 90) / Math.max(1, history.length - 1);
  const y = n => 220 - n * 1.9;
  const cards = [['Initial score', percent(data.first_score)], ['Latest score', percent(data.latest_score)], ['Best score', percent(data.best_score)], ['Lowest score', percent(history.length ? Math.min(...history.map(a => a.score)) : null)], ['Average score', percent(data.average_score)], ['Overall change', change(data.overall_improvement), tone(data.overall_improvement)], ['Latest change', change(data.latest_change), tone(data.latest_change)], ['Training completion', percent(data.training_progress?.progress_percentage)]];
  return <section className="module-section hs-analytics">
    <h2><ChartNoAxesCombined size={25} aria-hidden="true"/> Cybersecurity Performance Analytics</h2><p>Track your assessment results and learning progress.</p>
    <div className="hs-analytics-grid">{cards.map(([label,value,cls], index) => { const Icon = cardIcons[index]; return <div className="hs-analytics-card" key={label}><Icon size={22} aria-hidden="true"/><span>{label}</span><strong className={cls || ''}>{value}</strong></div>; })}</div>
    <h3><Activity size={20} aria-hidden="true"/> Assessment Performance Trend</h3>
    {history.length ? <div className="hs-analytics-scroll"><svg viewBox={`0 0 ${width} 260`} style={{minWidth: Math.max(320, history.length * 48 + 70)}} role="img" aria-label="Assessment score trend; exact values are in assessment history below">
      {[0,25,50,75,100].map(n => <g key={n}><line x1="48" x2={width-25} y1={y(n)} y2={y(n)} stroke="#303b30"/><text x="40" y={y(n)+4} textAnchor="end" fontSize="12" fill="#a9b5a8">{n}%</text></g>)}
      <polyline points={history.map((a,i)=>`${x(i)},${y(a.score)}`).join(' ')} fill="none" stroke="#b4e52e" strokeWidth="3"/>
      {history.map((a,i)=><g key={a.id}><circle cx={x(i)} cy={y(a.score)} r="5" fill="#b4e52e"><title>{`Attempt ${a.attempt}: ${a.score}%`}</title></circle><text x={x(i)} y={y(a.score)-10} textAnchor="middle" fontSize="12" fill="#7dd3fc">{a.score}%</text><text x={x(i)} y="244" textAnchor="middle" fontSize="11" fill="#a9b5a8">#{a.attempt}</text></g>)}
    </svg></div> : <p>No completed assessments yet.</p>}
    <h3>Category-wise Performance</h3><p>Initial score (ice blue) and latest score (lime green).</p>
    {categories.map(c => <div className="hs-category" key={c.category}><div className="hs-category-title"><strong>{c.category}</strong><strong className={tone(c.improvement)}>{change(c.improvement)}</strong></div>{[['Initial',c.first_score],['Latest',c.latest_score]].map(([label,n])=><div className="hs-category-row" key={label}><span>{label}</span><div className="hs-category-track"><div style={{width:`${Number.isFinite(n)?Math.max(0,Math.min(100,n)):0}%`,background:label==='Initial'?'#7dd3fc':'#b4e52e'}}/></div><span>{percent(n)}</span></div>)}</div>)}
    <h3><GraduationCap size={20} aria-hidden="true"/> Before and After Training</h3>
    {before && after ? <p>Last assessment before training: {percent(before.score)}. Latest assessment after all modules: {percent(after.score)}. Change: {change(Math.round((after.score-before.score)*100)/100)}.</p> : <p>{!allDone ? 'Complete all training modules to enable this comparison.' : !before ? 'No assessment recorded before training began.' : 'A post-training assessment with a verified start time is needed for this comparison.'}</p>}
    <h3><ClipboardCheck size={20} aria-hidden="true"/> Personalized Improvement Feedback</h3>
    {categories.filter(c=>Number.isFinite(c.latest_score)).sort((a,b)=>a.latest_score-b.latest_score).map(c=><p key={c.category}><strong>{c.category}:</strong> {c.latest_score<60?'Review this topic and practice safe responses.':c.latest_score<80?'Continue practicing to strengthen awareness.':'Maintain your awareness with regular review.'}</p>)}
    {!history.length && <p>Complete an assessment to receive feedback.</p>}
    <h3>Assessment History</h3>
    <div className="hs-analytics-scroll"><table className="hs-history"><thead><tr><th>Attempt</th><th>Date</th><th>Score</th><th>Correct answers</th></tr></thead><tbody>{history.map(a=><tr key={a.id}><td>#{a.attempt}</td><td>{new Date(a.created_at).toLocaleString()}</td><td>{percent(a.score)}</td><td>{a.correct_answers} / {a.total_questions}</td></tr>)}</tbody></table>{!history.length&&<p>No assessments yet.</p>}</div>
    <h3>Training Progress</h3><p>{data.training_progress?.completed_modules ?? 0} / {data.training_progress?.total_modules ?? 0} modules completed</p>
    <div className="hs-analytics-scroll"><table className="hs-history"><thead><tr><th>Category</th><th>Status</th><th>Completed on</th></tr></thead><tbody>{modules.map(m=><tr key={m.category}><td>{m.category}</td><td>{m.is_completed?'Completed':m.status==='in_progress'?'In progress':'Not started'}</td><td>{m.completed_at?new Date(m.completed_at).toLocaleDateString():'—'}</td></tr>)}</tbody></table></div>
    <button className="assessment-btn" onClick={onTraining}>Go to Training</button>
    <p className="hs-analytics-note">Score changes are percentage points. Different assessment questions may affect scores; changes do not prove training caused improvement.</p>
    <button className="assessment-btn" onClick={onStartAssessment}>{history.length?'Retake Assessment':'Start Assessment'}</button>
  </section>;
}
