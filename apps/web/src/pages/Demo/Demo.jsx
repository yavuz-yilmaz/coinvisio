import React, { useMemo, useState } from 'react';
import { Activity, ArrowUpRight, ArrowDownRight, BarChart3, Brain, ChevronDown, CircleHelp, GitBranch, Globe, Layers, Menu, Search, ShieldCheck, Signal, Sparkles, TrendingUp, Wallet, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { assets, intervals, priceSeries, activity } from './demoData';
import './Demo.css';

const usd = (v) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);
const pct = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
const Change = ({ value }) => <span className={`cv-change ${value >= 0 ? 'positive' : 'negative'}`}>{value >= 0 ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>} {pct(value)}</span>;

const nav = [
  ['Overview', Layers], ['Market', BarChart3], ['Insights', Sparkles], ['Anomalies', Activity],
];
export default function Demo() {
  const [selected, setSelected] = useState(assets[0]);
  const [period, setPeriod] = useState('7d');
  const [filter, setFilter] = useState('');
  const [active, setActive] = useState('Overview');
  const [mobile, setMobile] = useState(false);
  const data = useMemo(() => priceSeries(selected, period), [selected, period]);
  const filtered = assets.filter(a => `${a.symbol} ${a.name}`.toLowerCase().includes(filter.toLowerCase()));
  const show = (section) => {
    setActive(section); setMobile(false);
    document.getElementById(section === 'Market' ? 'market' : section === 'Insights' ? 'insights' : section === 'Anomalies' ? 'anomalies' : 'overview')?.scrollIntoView({ behavior: 'smooth' });
  };
  return <div className="cv-demo">
    <aside className={`cv-sidebar ${mobile ? 'open' : ''}`}>
      <Link to="/" className="cv-brand"><span><Layers size={24}/></span><div>CoinVisio <small>PORTFOLIO EDITION</small></div></Link>
      <div className="cv-nav-label">WORKSPACE</div>
      <nav>{nav.map(([label,Icon])=><button key={label} onClick={()=>show(label)} className={active===label?'active':''}><Icon size={19}/>{label}</button>)}</nav>
      <div className="cv-nav-label">ABOUT</div>
      <a className="cv-side-link" href="#method"><Brain size={18}/> Architecture</a>
      <Link className="cv-side-link" to="/"><Globe size={18}/> Original landing</Link>
      <div className="cv-sidebar-bottom"><ShieldCheck size={22}/><strong>Safe demo mode</strong><p>No external market feeds or API keys. Data is synthetic.</p></div>
    </aside>
    <main className="cv-main">
      <header className="cv-topbar"><button className="cv-mobile-menu" onClick={()=>setMobile(!mobile)} aria-label="Toggle navigation">{mobile?<X/>:<Menu/>}</button><div><span>Workspace</span><i>/</i><strong>Market overview</strong></div><span className="cv-demo-badge"><span/> DEMO · SYNTHETIC DATA</span></header>
      <section id="overview" className="cv-intro"><div><div className="cv-kicker"><Signal size={14}/> MARKET INTELLIGENCE</div><h1>Market overview<span>.</span></h1><p>Explore the architecture and interface with a deterministic sample dataset.</p></div><button className="cv-outline" onClick={()=>show('Market')}><BarChart3 size={16}/> Explore market <ArrowUpRight size={14}/></button></section>
      <div className="cv-metrics">
        <div className="cv-panel cv-metric"><div><Wallet size={16}/> DEMO MARKET CAP</div><strong>$2.48T</strong><span><Change value={1.82}/> Sample movement</span></div>
        <div className="cv-panel cv-metric"><div><Activity size={16}/> 24H VOLUME</div><strong>$82.6B</strong><span><Change value={5.32}/> Synthetic aggregate</span></div>
        <div className="cv-panel cv-metric"><div><Signal size={16}/> REGIME</div><strong>Sideways</strong><span><i className="cv-status-dot"/> Moderate volatility</span></div>
        <div className="cv-panel cv-metric"><div><Sparkles size={16}/> ANALYTICS</div><strong>3 events</strong><span>Illustrative alerts</span></div>
      </div>
      <section id="market" className="cv-main-grid">
        <div className="cv-panel cv-chart-panel"><div className="cv-card-head"><div className="cv-asset-title"><div className="cv-coin-icon" style={{color:selected.color}}>{selected.symbol.substring(0,1)}</div><div><strong>{selected.name} <small>{selected.symbol}/USD</small></strong><p>Simulated price series</p></div></div><div className="cv-periods">{Object.keys(intervals).map(p=><button key={p} className={period===p?'active':''} onClick={()=>setPeriod(p)}>{p}</button>)}</div></div>
          <div className="cv-price"><h2>{usd(selected.price)}</h2><Change value={selected.change}/></div>
          <div className="cv-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{top:12,right:12,bottom:4,left:0}}><defs><linearGradient id="cvFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#38bdf8" stopOpacity=".28"/><stop offset="100%" stopColor="#38bdf8" stopOpacity="0"/></linearGradient></defs><CartesianGrid stroke="#263244" strokeDasharray="3 6" vertical={false}/><XAxis dataKey="label" tickLine={false} axisLine={false} tick={{fill:'#8491a5',fontSize:11}} minTickGap={45}/><YAxis domain={['dataMin','dataMax']} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(1)}k`:v.toFixed(1)} tickLine={false} axisLine={false} tick={{fill:'#8491a5',fontSize:11}} width={57}/><Tooltip contentStyle={{background:'#142033',border:'1px solid #2f4059',borderRadius:8,color:'#e5eaf2'}} formatter={v=>[usd(v),'Synthetic price']}/><Area type="monotone" dataKey="price" stroke="#38bdf8" strokeWidth={2.4} fill="url(#cvFill)" isAnimationActive={false}/></AreaChart></ResponsiveContainer></div>
          <div className="cv-chart-foot"><span><i/> SAMPLE PRICE SERIES</span><span>Not live market data</span></div>
        </div>
        <div className="cv-panel cv-watch"><div className="cv-card-head"><div><h3>Watchlist</h3><p>Choose an asset to inspect</p></div><ChevronDown size={17}/></div><div className="cv-search"><Search size={15}/><input aria-label="Search assets" placeholder="Search assets" value={filter} onChange={e=>setFilter(e.target.value)}/></div><div>{filtered.map(a=><button key={a.symbol} className={`cv-asset-row ${selected.symbol===a.symbol?'active':''}`} onClick={()=>setSelected(a)}><span className="cv-row-name"><span className="cv-coin-icon" style={{color:a.color}}>{a.symbol[0]}</span><span><strong>{a.symbol}</strong><small>{a.name}</small></span></span><span className="cv-row-value"><strong>{usd(a.price)}</strong><Change value={a.change}/></span></button>)}</div></div>
      </section>
      <section className="cv-bottom-grid">
        <div id="insights" className="cv-panel cv-insight"><div className="cv-card-head"><div><div className="cv-kicker"><Brain size={15}/> IRIS · SAMPLE SUMMARY</div><h3>From signals to context</h3></div><span className="cv-chip">Fixture</span></div><p>The sample dataset shows a mixed market with moderated volatility and an illustrative volume anomaly. The original analytics pipeline combines statistical indicators, model outputs, and retrieved context.</p><div id="method" className="cv-pipeline"><span>Data intake</span><GitBranch size={16}/><span>Feature engine</span><GitBranch size={16}/><span>AI summary</span></div></div>
        <div id="anomalies" className="cv-panel cv-activity"><div className="cv-card-head"><div><h3>Recent sample events</h3><p>Deterministic fixture, not trading signals</p></div><Activity size={20}/></div>{activity.map(a=><div className="cv-event" key={a.title}><i className={a.severity}/><div><strong>{a.title} <small>· {a.asset}</small></strong><p>{a.detail}</p></div><small>{a.time}</small></div>)}</div>
      </section>
      <footer><CircleHelp size={14}/> Educational portfolio preview · No financial advice · No live account access</footer>
    </main>
  </div>;
}
