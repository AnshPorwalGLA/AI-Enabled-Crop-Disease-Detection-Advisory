import { useEffect, useState } from 'react'
import { Sprout, LayoutDashboard, ScanLine, CloudSun, History, Languages, Leaf, Upload, ShieldCheck, Wind, Droplets, Thermometer, Menu, X, ArrowRight, CircleHelp, CheckCircle2, AlertTriangle } from 'lucide-react'
import { getHealth, getWeather, getHistory, predict } from './api'

const copy = {
  en: { overview:'Overview', detect:'Detect disease', weather:'Weather', history:'History', welcome:'A healthier harvest starts here.', sub:'Your simple AI-powered crop health companion.', start:'Check crop health', scans:'Scans recorded', status:'System status', today:'Today’s weather', recent:'Recent inspections', quick:'Quick actions', upload:'Upload a clear photo of a crop leaf', uploadSub:'JPG, PNG or WEBP · Up to 8 MB', choose:'Choose image', analyze:'Analyze leaf', advice:'Treatment advisory', symptoms:'Symptoms to look for', actions:'What you can do', prevention:'Prevention', newScan:'New scan', confidence:'Model confidence', demo:'DEMO MODE', model:'AI MODEL', noHistory:'Your scans will appear here after the first inspection.' },
  hi: { overview:'डैशबोर्ड', detect:'रोग पहचानें', weather:'मौसम', history:'इतिहास', welcome:'बेहतर फसल की शुरुआत यहाँ से।', sub:'फसल की देखभाल के लिए आपका सरल AI सहायक।', start:'फसल की जाँच करें', scans:'कुल जाँच', status:'सिस्टम स्थिति', today:'आज का मौसम', recent:'हाल की जाँच', quick:'त्वरित कार्य', upload:'पत्ते की साफ़ तस्वीर अपलोड करें', uploadSub:'JPG, PNG या WEBP · अधिकतम 8 MB', choose:'तस्वीर चुनें', analyze:'जाँच करें', advice:'उपचार सलाह', symptoms:'लक्षण', actions:'क्या करें', prevention:'बचाव', newScan:'नई जाँच', confidence:'मॉडल का विश्वास', demo:'डेमो मोड', model:'AI मॉडल', noHistory:'पहली जाँच के बाद आपका इतिहास यहाँ दिखेगा।' }
}

export default function App() {
  const [page, setPage] = useState('overview')
  const [language, setLanguage] = useState('en')
  const [health, setHealth] = useState(null)
  const [weather, setWeather] = useState(null)
  const [history, setHistory] = useState([])
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const t = copy[language]

  async function refresh() {
    try {
      const [h, w, hist] = await Promise.all([getHealth(), getWeather(), getHistory()])
      setHealth(h); setWeather(w); setHistory(hist.items || [])
    } catch (e) { setError('Cannot connect to backend. Start FastAPI at 127.0.0.1:8000.') }
  }
  useEffect(() => { refresh() }, [])

  function selectFile(f) {
    if (!f) return
    if (!['image/jpeg','image/png','image/webp'].includes(f.type)) { setError('Please select a JPG, PNG or WEBP image.'); return }
    if (f.size > 8 * 1024 * 1024) { setError('Image must be smaller than 8 MB.'); return }
    setError(''); setFile(f); setResult(null); setPreview(URL.createObjectURL(f))
  }
  async function runPrediction() {
    if (!file) { setError('Choose a leaf image first.'); return }
    setBusy(true); setError('')
    try {
      const data = await predict(file, language)
      setResult(data); await refresh()
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  const nav = [
    ['overview',LayoutDashboard,t.overview],['detect',ScanLine,t.detect],['weather',CloudSun,t.weather],['history',History,t.history]
  ]
  const go = p => { setPage(p); setMobileMenu(false); setError('') }
  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu?'open':''}`}>
      <div className="brand"><div className="brand-icon"><Sprout size={23}/></div><div><b>AgriVision<span>AI</span></b><small>FARMER COMPANION</small></div><button className="close-menu" onClick={()=>setMobileMenu(false)}><X/></button></div>
      <div className="farm-label">WORKSPACE</div>
      <nav>{nav.map(([id,Icon,label])=><button key={id} className={`nav-item ${page===id?'active':''}`} onClick={()=>go(id)}><Icon size={18}/>{label}{id==='detect'&&<span className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><b>Need farming help?</b><p>For local crop advice, contact your nearest KVK or agriculture officer.</p><a href="https://kvk.icar.gov.in/" target="_blank" rel="noreferrer">Find a KVK <ArrowRight size={13}/></a></div><div className="sidebar-foot"><span className="online-dot"/> Your farm assistant</div></div>
    </aside>
    {mobileMenu&&<div className="scrim" onClick={()=>setMobileMenu(false)}/>}
    <main className="main">
      <header className="topbar"><button className="menu-btn" onClick={()=>setMobileMenu(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{nav.find(n=>n[0]===page)?.[2]}</b></div><div className="top-actions"><div className="live-status"><span className="online-dot"/>{health?.status==='ok'?'System online':'Connecting'}</div><button className="lang-btn" onClick={()=>setLanguage(language==='en'?'hi':'en')}><Languages size={16}/>{language==='en'?'हिन्दी':'English'}</button><div className="avatar">F</div></div></header>
      <div className="content">
        {error&&<div className="error-banner"><AlertTriangle size={17}/>{error}<button onClick={()=>setError('')}>Dismiss</button></div>}
        {page==='overview'&&<><section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> SMART FARMING, MADE SIMPLE</div><h1>{t.welcome}</h1><p>{t.sub}</p><button className="primary-btn" onClick={()=>go('detect')}>{t.start}<ArrowRight size={17}/></button><div className="hero-trust"><ShieldCheck size={15}/> Practical guidance for informed decisions</div></div><div className="hero-art"><div className="sun"/><div className="hero-leaf"><Leaf size={92}/></div><div className="art-chip"><span className="chip-check"><CheckCircle2 size={15}/></span><div><b>Crop care, simplified</b><small>Detect · Understand · Act</small></div></div></div></section>
          <div className="section-heading"><div><h2>Farm overview</h2><p>A quick look at your crop health workspace</p></div><span className="date-pill">● Live workspace</span></div>
          <div className="stats-grid"><Stat icon={<ScanLine/>} label={t.scans} value={history.length} tone="green"/><Stat icon={<ShieldCheck/>} label={t.status} value={health?.status==='ok'?'Operational':'Offline'} tone="blue"/><Stat icon={<CloudSun/>} label={t.today} value={weather?.available?`${Math.round(weather.current.temperature_2m)}°C`:'—'} tone="orange"/></div>
          <div className="dashboard-grid"><div className="panel"><div className="panel-head"><div><h3>{t.quick}</h3><p>Start with one simple step</p></div></div><button className="quick-action" onClick={()=>go('detect')}><div className="quick-icon"><ScanLine/></div><div><b>Scan a crop leaf</b><small>Upload a photo to check for common diseases</small></div><ArrowRight/></button><button className="quick-action" onClick={()=>go('weather')}><div className="quick-icon blue"><CloudSun/></div><div><b>Check local weather</b><small>View conditions that may affect your crops</small></div><ArrowRight/></button></div><div className="panel weather-panel"><div className="panel-head"><div><h3>{t.today}</h3><p>Mathura region · Approximate location</p></div><CloudSun className="weather-head-icon"/></div>{weather?.available?<><div className="weather-main"><div><strong>{Math.round(weather.current.temperature_2m)}°</strong><span>Current temperature</span></div><div className="weather-sun">☀️</div></div><div className="weather-metrics"><Metric icon={<Droplets/>} label="Humidity" value={`${weather.current.relative_humidity_2m}%`}/><Metric icon={<Wind/>} label="Wind" value={`${weather.current.wind_speed_10m} km/h`}/><Metric icon={<Thermometer/>} label="Rainfall" value={`${weather.current.precipitation} mm`}/></div></>:<p className="muted">Weather data unavailable right now.</p>}</div></div>
          <div className="panel recent-panel"><div className="panel-head"><div><h3>{t.recent}</h3><p>Your latest crop inspections</p></div><button className="text-btn" onClick={()=>go('history')}>View history <ArrowRight size={14}/></button></div><HistoryTable rows={history.slice(0,4)} empty={t.noHistory}/></div>
        </>}
        {page==='detect'&&<><div className="page-title"><div className="eyebrow">CROP HEALTH CHECK</div><h1>Detect crop disease</h1><p>Upload a clear photo of a single leaf for a visual check.</p></div><div className="detect-layout"><div className="panel upload-panel"><div className="panel-head"><div><h3>Upload leaf image</h3><p>Use a well-lit photo with the leaf in focus</p></div><span className="step-tag">STEP 01</span></div><label className={`dropzone ${preview?'has-preview':''}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();selectFile(e.dataTransfer.files[0])}}>{preview?<img src={preview} alt="Selected leaf"/>:<><div className="upload-symbol"><Upload size={25}/></div><b>{t.upload}</b><span>{t.uploadSub}</span></>}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>selectFile(e.target.files[0])}/></label><button className="secondary-btn choose-btn" onClick={()=>document.getElementById('hidden-file').click()}>{t.choose}</button><input id="hidden-file" type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e=>selectFile(e.target.files[0])}/>{file&&<div className="file-row"><Leaf size={17}/><span>{file.name}</span><button onClick={()=>{setFile(null);setPreview('');setResult(null)}}>Remove</button></div>}<button className="primary-btn full-btn" disabled={!file||busy} onClick={runPrediction}>{busy?'Analyzing image…':t.analyze}<ArrowRight size={17}/></button><p className="privacy-note"><ShieldCheck size={14}/> Your image is processed by this project backend.</p></div><div className="panel tips-panel"><div className="tips-illustration"><Leaf size={48}/></div><h3>Tips for a better result</h3><ul><li>Photograph one affected leaf at a time.</li><li>Use natural daylight and avoid harsh shadows.</li><li>Keep the leaf fully visible and in focus.</li><li>Include both sides of the leaf if possible.</li></ul><div className="important-note"><AlertTriangle size={17}/><span>AI results are an initial screening only. Confirm uncertain cases with an agricultural expert.</span></div></div></div>
          {result&&<div className="panel result-panel"><div className="result-top"><div><span className="result-kicker">ANALYSIS RESULT</span><h2>{result.disease}</h2><p>{result.crop} · {result.mode==='DEMO'?'Demonstration result':'Model prediction'}</p></div><span className={`mode-pill ${result.mode==='DEMO'?'demo':'real'}`}>{result.mode==='DEMO'?t.demo:t.model}</span></div>{result.mode==='DEMO'&&<div className="demo-warning"><AlertTriangle size={17}/> Demo output only — this is not an AI diagnosis. Train and install the CNN model before relying on predictions.</div>}<div className="confidence"><div><span>{t.confidence}</span><b>{result.confidence}%</b></div><div className="progress"><i style={{width:`${result.confidence}%`}}/></div></div><div className="advice-grid"><AdviceBlock title={t.symptoms} text={result.advisory.symptoms}/><AdviceBlock title={t.actions} items={result.advisory.actions}/><AdviceBlock title={t.prevention} items={result.advisory.prevention}/></div><p className="notice">{result.advisory.notice}</p><button className="secondary-btn" onClick={()=>{setFile(null);setPreview('');setResult(null)}}>{t.newScan}</button></div>}
        </>}
        {page==='weather'&&<><div className="page-title"><div className="eyebrow">LOCAL CONDITIONS</div><h1>Weather & crop tips</h1><p>Weather can influence irrigation, spraying and disease pressure.</p></div><div className="panel weather-detail">{weather?.available?<><div className="weather-big"><div><span>Current temperature</span><strong>{Math.round(weather.current.temperature_2m)}°C</strong><small>Mathura region · Approximate coordinates</small></div><div className="weather-sun large">🌤️</div></div><div className="weather-metrics"><Metric icon={<Droplets/>} label="Relative humidity" value={`${weather.current.relative_humidity_2m}%`}/><Metric icon={<Wind/>} label="Wind speed" value={`${weather.current.wind_speed_10m} km/h`}/><Metric icon={<Thermometer/>} label="Precipitation" value={`${weather.current.precipitation} mm`}/></div></>:<p>Weather service is unavailable. Please try again later.</p>}</div><div className="panel"><h3>Weather-aware reminders</h3><ul className="reminder-list"><li>Check soil moisture before irrigating; temperature alone is not enough.</li><li>Avoid spraying during strong winds or when rain is expected; follow the product label.</li><li>High humidity and prolonged leaf wetness can favour some fungal diseases. Inspect crops regularly.</li></ul></div></>}
        {page==='history'&&<><div className="page-title"><div className="eyebrow">YOUR FARM RECORDS</div><h1>Inspection history</h1><p>Review previous crop image checks saved on this device.</p></div><div className="panel recent-panel"><HistoryTable rows={history} empty={t.noHistory}/></div></>}
        <footer className="footer"><span>© 2026 AgriVision AI</span><span>Built to support healthier crops and informed farming.</span></footer>
      </div>
    </main>
  </div>
}

function Stat({icon,label,value,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div> }
function Metric({icon,label,value}) { return <div className="metric">{icon}<div><span>{label}</span><b>{value}</b></div></div> }
function AdviceBlock({title,text,items}) { return <div className="advice-block"><h4>{title}</h4>{text?<p>{text}</p>:<ul>{items?.map((x,i)=><li key={i}>{x}</li>)}</ul>}</div> }
function HistoryTable({rows,empty}) { return rows.length?<div className="table-wrap"><table><thead><tr><th>DATE</th><th>CROP</th><th>RESULT</th><th>CONFIDENCE</th><th>MODE</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{new Date(r.created_at).toLocaleString()}</td><td>{r.crop}</td><td><span className="disease-name">{r.disease}</span></td><td>{r.confidence}%</td><td><span className={`mode-pill ${r.mode==='DEMO'?'demo':'real'}`}>{r.mode}</span></td></tr>)}</tbody></table></div>:<div className="empty-state"><div><History size={23}/></div><p>{empty}</p></div> }
