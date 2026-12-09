import { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, ArrowRight, ClipboardCheck, GraduationCap, ChartNoAxesCombined, LockKeyhole, GlobeLock, Fingerprint, MailWarning, Activity, Menu, X, ChevronRight, Target, CheckCircle2, Layers } from 'lucide-react';
import Register from './Register';
import Login from './Login';
import Dashboard from './Dashboard';
import Assessment from './Assessment';
import AssessmentResult from './AssessmentResult';
import './App.css';

const API_URL = 'https://humanshield-backend.vercel.app';
const features = [
  [ClipboardCheck, 'Awareness Assessment', 'Test your cybersecurity knowledge with scenario-based questions.'],
  [ShieldAlert, 'Risk Analysis', 'Identify your security weaknesses and understand your personal risk profile.'],
  [GraduationCap, 'Personalized Training', 'Improve your knowledge through training tailored to your weaknesses.'],
  [ChartNoAxesCombined, 'Progress Tracking', 'Track your assessments, training completion and improvement over time.'],
];
const categories = [
  [MailWarning, 'Phishing', 'Recognize suspicious emails, messages and malicious links.'],
  [LockKeyhole, 'Password Security', 'Build stronger passwords and protect your accounts.'],
  [Fingerprint, 'Social Engineering', 'Recognize manipulation and protect sensitive information.'],
  [GlobeLock, 'Safe Browsing', 'Develop safer habits when navigating the internet.'],
];

export default function App() {
  const [result, setResult] = useState(null);
  const [page, setPage] = useState('home');
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [backendMessage, setBackendMessage] = useState('Connecting to backend...');
  const [backendOnline, setBackendOnline] = useState(false);
  function navigateTo(next) { setMenuOpen(false); setPage(next); }
  function handleLogin(accessToken) { setUser(null); setToken(accessToken); navigateTo('dashboard'); }
  function handleLogout() { setToken(null); setUser(null); setResult(null); navigateTo('home'); }
  function handleGetStarted() { navigateTo(token ? 'dashboard' : 'register'); }
  function handleStartAssessment() { navigateTo(token ? 'assessment' : 'login'); }
  function handleBack() { navigateTo(token ? 'dashboard' : 'login'); }
  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  useEffect(() => {
    if (!token) return;
    const c = new AbortController();
    fetch(`${API_URL}/me`, { headers: { Authorization: `Bearer ${token}` }, signal: c.signal })
      .then(async r => { if (!r.ok) throw new Error('Session invalid'); return r.json(); })
      .then(data => { if (!c.signal.aborted) setUser(data); })
      .catch(() => { if (!c.signal.aborted) { setToken(null); setUser(null); setPage('login'); } });
    return () => c.abort();
  }, [token]);
  useEffect(() => {
    const c = new AbortController();
    fetch(`${API_URL}/health`, { signal: c.signal }).then(async r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { if (!c.signal.aborted) { setBackendOnline(true); setBackendMessage(data.message || 'Backend connected'); } })
      .catch(() => { if (!c.signal.aborted) { setBackendOnline(false); setBackendMessage('Backend connection failed'); } });
    return () => c.abort();
  }, []);
  const protectedPage = ['dashboard', 'assessment', 'result'].includes(page);
  if (protectedPage && token) {
    if (!user) return <div className="hs-loading"><ShieldCheck size={48}/><h2>Loading your profile...</h2><button onClick={handleLogout}>Logout</button></div>;
    if (page === 'assessment') return <Assessment token={token} onBack={handleBack} onComplete={data=>{setResult(data);navigateTo('result');}}/>;
    if (page === 'result') return <AssessmentResult result={result} onBack={handleBack} onRetake={handleStartAssessment}/>;
    return <Dashboard user={user} token={token} onLogout={handleLogout} onStartAssessment={handleStartAssessment}/>;
  }
  const showLogin = page === 'login' || (protectedPage && !token);
  function sectionLink(e, id) {
    e.preventDefault(); setMenuOpen(false);
    if (page === 'home') document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
    else { setPage('home'); requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({behavior:'smooth'}))); }
  }
  return <div className="app">
    <header className="header">
      <a className="logo" href="#home" onClick={e=>{e.preventDefault();navigateTo('home');}}><span className="hs-logo-icon"><ShieldCheck size={29}/></span><span>Human</span><span>Shield</span></a>
      <button className="hs-menu-toggle" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={()=>setMenuOpen(v=>!v)}>{menuOpen?<X/>:<Menu/>}</button>
      <nav className={`hs-nav ${menuOpen?'hs-nav-open':''}`}>
        <a href="#home" onClick={e=>{e.preventDefault();navigateTo('home');}}>Home</a>
        <a href="#features" onClick={e=>sectionLink(e,'features')}>Features</a>
        <a href="#about" onClick={e=>sectionLink(e,'about')}>About</a>
        {token?<a href="#logout" onClick={e=>{e.preventDefault();handleLogout();}}>Logout</a>:<a href="#login" onClick={e=>{e.preventDefault();navigateTo('login');}}>Login</a>}
        <button className="hs-nav-cta" onClick={handleGetStarted}>{token?'Dashboard':'Get Started'}<ArrowRight size={16}/></button>
      </nav>
    </header>
    {page==='home' && <>
      <section className="hero" id="home">
        <div className="hs-orbit" aria-hidden="true"/>
        <div className="hs-hero-content">
          <div className="hs-eyebrow"><ShieldCheck size={16}/> HUMAN-CENTERED CYBERSECURITY</div>
          <h1>Think Secure. Stay Aware.<span>Become HumanShield.</span></h1>
          <p>Assess your cybersecurity awareness, identify your weaknesses, and build safer digital habits through personalized training.</p>
          <div className="hs-hero-actions"><button className="start-btn" onClick={handleGetStarted}>Get Started <ArrowRight size={18}/></button><a className="hs-secondary-btn" href="#features" onClick={e=>sectionLink(e,'features')}>Explore Features</a></div>
          <div className="hs-system-status"><span className={`hs-status-dot ${backendOnline?'online':'offline'}`}/>{backendMessage}</div>
        </div>
        <div className="hs-preview-grid">
          <article className="hs-preview-card"><ClipboardCheck size={30}/><span>Awareness Assessment</span><strong>20 Questions</strong><p>Scenario-based cybersecurity knowledge assessment.</p></article>
          <article className="hs-preview-card"><Layers size={30}/><span>Security Domains</span><strong>04 Categories</strong><p>Focused learning across essential cybersecurity topics.</p></article>
          <article className="hs-preview-card hs-chart-card"><div className="hs-chart-heading"><span>Learning Progress</span><Activity size={22}/></div><small>Illustrative progress preview</small><svg className="hs-preview-chart" viewBox="0 0 320 110" role="img" aria-label="Illustrative upward learning progress graph"><defs><linearGradient id="hsChartFill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b4e52e" stopOpacity=".3"/><stop offset="1" stopColor="#b4e52e" stopOpacity="0"/></linearGradient></defs>{[20,45,70,95].map(y=><line key={y} x1="0" y1={y} x2="320" y2={y} stroke="#293329"/>)}<path d="M0 92 L53 75 L106 81 L160 50 L213 59 L266 25 L320 10 V110 H0 Z" fill="url(#hsChartFill)"/><path d="M0 92 L53 75 L106 81 L160 50 L213 59 L266 25 L320 10" fill="none" stroke="#b4e52e" strokeWidth="3"/></svg><div className="hs-chart-labels"><span>Start</span><span>Learn</span><span>Improve</span></div></article>
        </div>
      </section>
      <section className="features" id="features"><div className="hs-section-label">PLATFORM FEATURES</div><h2>Build a stronger <span>human firewall.</span></h2><p className="hs-section-description">Everything you need to assess, understand and improve your cybersecurity awareness.</p><div className="feature-cards">{features.map(([Icon,title,description],i)=><article className="hs-feature-card" key={title}><div className="hs-card-top"><div className="hs-feature-icon"><Icon size={27}/></div><span>0{i+1}</span></div><h3>{title}</h3><p>{description}</p><button className="hs-text-button" onClick={handleGetStarted}>Explore <ChevronRight size={16}/></button></article>)}</div></section>
      <section className="about" id="about"><div className="hs-about-layout"><div className="hs-about-content"><div className="hs-section-label">OUR APPROACH</div><h2>Cybersecurity starts <span>with you.</span></h2><p>HumanShield helps you recognize everyday cyber threats and develop the knowledge to make safer digital decisions.</p><div className="hs-about-list">{['Assess your current cybersecurity awareness','Identify your personal knowledge gaps','Learn through personalized training','Track your improvement over time'].map(t=><span key={t}><CheckCircle2 size={20}/>{t}</span>)}</div><button className="start-btn" onClick={handleGetStarted}>Start Your Journey <ArrowRight size={18}/></button></div><div className="hs-shield-visual" aria-hidden="true"><div className="hs-ring hs-ring-one"/><div className="hs-ring hs-ring-two"/><div className="hs-ring hs-ring-three"/><div className="hs-center-shield"><ShieldCheck/></div><div className="hs-floating-icon hs-float-one"><LockKeyhole/></div><div className="hs-floating-icon hs-float-two"><GlobeLock/></div><div className="hs-floating-icon hs-float-three"><Fingerprint/></div><div className="hs-floating-icon hs-float-four"><MailWarning/></div></div></div></section>
      <section className="hs-categories"><div className="hs-section-label">SECURITY DOMAINS</div><h2>Master the essentials of <span>cybersecurity.</span></h2><p className="hs-section-description">Four core areas of cybersecurity awareness.</p><div className="hs-category-grid">{categories.map(([Icon,title,description])=><article className="hs-category-card" key={title}><Icon size={32}/><h3>{title}</h3><p>{description}</p></article>)}</div></section>
      <section className="hs-final-cta"><Target size={42}/><h2>Ready to become <span>HumanShield?</span></h2><p>Take the first step toward a safer digital future.</p><button className="start-btn" onClick={handleGetStarted}>Get Started <ArrowRight size={18}/></button></section>
    </>}
    {page==='register'&&!token&&<section className="features hs-auth-page"><Register onNavigate={navigateTo}/></section>}
    {showLogin&&!token&&<section className="features hs-auth-page"><Login onLogin={handleLogin} onNavigate={navigateTo}/></section>}
    <footer className="hs-footer"><div className="hs-footer-brand"><ShieldCheck size={27}/>HumanShield</div><p>Building a safer digital world through cybersecurity awareness.</p><div className="hs-footer-bottom">© 2026 HumanShield. All Rights Reserved.</div></footer>
  </div>;
}
