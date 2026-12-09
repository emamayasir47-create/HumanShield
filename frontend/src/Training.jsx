import { GraduationCap, MailWarning, LockKeyhole, GlobeLock, Users, Clock3, BookOpen, CircleCheck, Circle, ArrowRight, Layers, ChartNoAxesColumnIncreasing, Hourglass, ShieldCheck } from 'lucide-react';
import {useEffect,useState} from 'react';
import TrainingModule from './TrainingModule';
import './Training.css';
const API='https://humanshield-backend.vercel.app';
export async function request(token,path,body,signal){
 const r=await fetch(API+path,{method:body?'POST':'GET',headers:{Authorization:`Bearer ${token}`,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal});
 const d=await r.json().catch(()=>null); if(!r.ok) throw Error(r.status===401?'Session expired. Please log in again.':typeof d?.detail==='string'?d.detail:'Training request failed.'); return d;
}
export default function Training({token,onProgressUpdate}){
 const [modules,M]=useState([]),[recs,R]=useState([]),[selected,S]=useState(null),[loading,L]=useState(true),[error,E]=useState(''),[notice,N]=useState(''),[refresh,F]=useState(0);
 useEffect(()=>{const c=new AbortController(); L(true);E('');N('');R([]); (async()=>{try{const m=await request(token,'/training/modules',null,c.signal);if(!Array.isArray(m))throw Error('Invalid module response');if(c.signal.aborted)return;M(m);try{const r=await request(token,'/training/recommendations',null,c.signal);if(!c.signal.aborted)R(r?.recommendations??[]);}catch(e){if(!c.signal.aborted)N('Personalized recommendations unavailable.');}}catch(e){if(!c.signal.aborted)E(e.message);}finally{if(!c.signal.aborted)L(false);}})();return()=>c.abort();},[token,refresh]);
 const rec=c=>recs.find(r=>r.category===c); const done=modules.filter(m=>m.is_completed).length;const pct=modules.length?Math.round(done/modules.length*100):0;
 const back=()=>{S(null);F(x=>x+1);};
 if(selected)return <TrainingModule token={token} category={selected} recommendation={rec(selected)} onBack={back} onComplete={()=>{back();onProgressUpdate?.();}}/>;
 if(loading)return <section className="tr-card">Loading training modules...</section>;
 if(error)return <section className="tr-card" role="alert">{error}<button onClick={()=>F(x=>x+1)}>Try again</button></section>;
 const priority={High:1,Medium:2,Low:3};const sorted=[...modules].sort((a,b)=>(priority[rec(a.category)?.priority]??4)-(priority[rec(b.category)?.priority]??4)||(rec(a.category)?.score??101)-(rec(b.category)?.score??101));
 const icons = {'Phishing':MailWarning,'Password Security':LockKeyhole,'Safe Browsing':GlobeLock,'Social Engineering':Users};
 const stats = [['Total Modules',modules.length,Layers],['Completed',done,CircleCheck],['Remaining',modules.length-done,Hourglass],['Progress',pct+'%',ChartNoAxesColumnIncreasing]];
 return <div className="tr">
   <section className="tr-banner">
     <span className="tr-kicker"><GraduationCap size={18}/> HUMANSHIELD LEARNING</span>
     <h2>Build your <em>cyber resilience.</em></h2>
     <p>Strengthen your cybersecurity knowledge through targeted learning modules.</p>
     <div className="tr-progress-label"><span>{done} of {modules.length} modules completed</span><strong>{pct}%</strong></div>
     <progress aria-label="Training completion" max="100" value={pct}/>
   </section>
   <div className="tr-stats">{stats.map(([k,v,Icon])=><section className="tr-card" key={k}><span className="tr-icon"><Icon size={22}/></span><h3>{k}</h3><h2>{v}</h2></section>)}</div>
   {notice?<p className="tr-notice">{notice}</p>:!recs.length?<p className="tr-notice">Complete an assessment to receive personalized recommendations.</p>:null}
   <h2 className="tr-heading">Available Training Modules</h2>
   <div className="tr-grid">{sorted.map(m=>{
     const r=rec(m.category); const Icon=icons[m.category]||ShieldCheck;
     const Status=m.is_completed?CircleCheck:m.status==='in_progress'?Clock3:Circle;
     return <article className="tr-card tr-module" key={m.category}>
       <div className="tr-card-top"><span className="tr-icon"><Icon size={26}/></span><span className={'tr-priority '+(r?.priority??'').toLowerCase()}>{r?r.priority+' Priority':'Not assessed'}</span></div>
       <h3>{m.title}</h3><p>{m.description}</p>
       <div className="tr-meta"><span><Clock3 size={16}/>{m.duration}</span><span><BookOpen size={16}/>{m.difficulty}</span></div>
       <p>Assessment Score: <strong>{r?.score!=null?r.score+'%':'Not assessed'}</strong></p>
       {[['Identified Knowledge Gaps',r?.knowledge_gaps],['Recommended Training Topics',r?.recommended_training]].map(([title,items])=>items?.length>0&&<details key={title}><summary>{title}</summary><ul>{items.map((x,i)=><li key={i}>{x}</li>)}</ul></details>)}
       <p className={'tr-status '+(m.is_completed?'tr-done':'')}><Status size={17}/>{m.is_completed?'Completed':m.status==='in_progress'?'In Progress':'Not Started'}</p>
       {m.completed_at&&<p>Completed: {new Date(m.completed_at).toLocaleDateString()}</p>}
       <button onClick={()=>S(m.category)}>{m.is_completed?'Review Training':m.status==='in_progress'?'Continue Training':'Start Training'}<ArrowRight size={18}/></button>
     </article>;
   })}</div>
 </div>;
}
