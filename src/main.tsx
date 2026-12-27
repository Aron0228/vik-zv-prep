import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookMarked, BookOpen, CalendarDays, ChartNoAxesColumn, ChevronRight, ClipboardList, Clock3, FileText, FlaskConical, GraduationCap, History, LayoutGrid, Menu, Moon, Pause, Play, Settings2, Sun, Target, X } from 'lucide-react'
import { Dashboard } from './Dashboard'
import { Plan, type RunTimer } from './Tasks'
import { Archive, Learn, Sources } from './Learning'
import { Errors, Exams, Practice, QuizHome, ResultView, SessionView } from './Assess'
import { Settings, Stats } from './DataPages'
import { readBank, readPdfs, type LocalPdf } from './library'
import { bank, type Question } from './questions'
import { clock, dateKey, dayIndex, expire, fresh, parseState, SAVE_KEY, type Mode, type State } from './model'
import './styles.css'
const navigation = [
  {group:'Felkészülés',links:[
    ['attekintes','Áttekintés',LayoutGrid],['napi-terv','Napi terv',CalendarDays],['tananyag','Tananyag',BookOpen],['gyakorlas','Gyakorlás',FlaskConical],['napi-kviz','Napi kvíz',ClipboardList],
  ]},
  {group:'Vizsga és eredmények',links:[
    ['probavizsgak','Próbavizsgák',GraduationCap],['korabbi-vizsgasorok','Korábbi vizsgasorok',History],['hibanaplo','Hibanapló',BookMarked],['statisztikak','Statisztikák',ChartNoAxesColumn],
  ]},
  {group:'Egyéb',links:[['forrasok','Források',FileText],['beallitasok','Beállítások',Settings2]]},
] as const
const routes=navigation.flatMap(n=>[...n.links])
const readRoute=()=>location.hash.replace(/^#\/?/,'').split('/').filter(Boolean)
function initial(){
  try{
    const value=localStorage.getItem(SAVE_KEY)
    return {state:value?parseState(JSON.parse(value)):fresh(),error:''}
  } catch{
    return {state:fresh(),error:'A meglévő mentés nem olvasható. A kiinduló állapot töltődött be.'}
  }
}
function App({initialImported,initialPdfs,libraryError}:{initialImported:Question[];initialPdfs:LocalPdf[];libraryError:boolean}){
  const [stored]=useState(initial)
  const [state,setState]=useState(stored.state)
  const [saveError,setSaveError]=useState(stored.error)
  const [imported,setImported]=useState(initialImported)
  const [pdfs,setPdfs]=useState(initialPdfs)
  const [route,setRoute]=useState(readRoute)
  const [menu,setMenu]=useState(false)
  const [now,setNow]=useState(Date.now)
  const [timer,setTimerState]=useState<RunTimer>(null)
  const [elapsed,setElapsed]=useState(0)
  const activity=useRef(Date.now())
  const timerAt=useRef(Date.now())
  const [timerNotice,setTimerNotice]=useState('')
  const all=useMemo(()=>[...bank,...imported],[imported])
  const lookup=useMemo(()=>new Map(all.map(q=>[q.id,q])),[all])
  const change=useCallback((fn:(s:State)=>State)=>setState(fn),[])
  const screen=routes.find(item=>item[0]===route[0])||routes[0]
  const currentDay=Math.max(0,Math.min(6,dayIndex(state.settings.start,now)))
  const targetDay=route[1]&&/^[1-7]$/.test(route[1])?Number(route[1])-1:currentDay
  const setTimer=useCallback((next:RunTimer)=>{
    timerAt.current=Date.now();activity.current=Date.now()
    setTimerState(next);setElapsed(0);setTimerNotice('')
  },[])
  useEffect(()=>{
    const onHash=()=>{setRoute(readRoute());setMenu(false);window.scrollTo(0,0)}
    window.addEventListener('hashchange',onHash)
    return ()=>window.removeEventListener('hashchange',onHash)
  },[])
  useEffect(()=>{
    document.documentElement.dataset.theme=state.settings.theme
    document.documentElement.style.colorScheme=state.settings.theme
    if(stored.error&&state===stored.state)return
    try{localStorage.setItem(SAVE_KEY,JSON.stringify(state))}
    catch{setSaveError('A böngésző nem tudta menteni az adatokat. Exportáld a mentést a Beállításokban.')}
  },[state,stored])
  useEffect(()=>{
    const tick=()=>setNow(Date.now())
    const id=window.setInterval(tick,1000)
    window.addEventListener('focus',tick)
    return ()=>{window.clearInterval(id);window.removeEventListener('focus',tick)}
  },[])
  useEffect(()=>{
    const exam=state.active.exam
    if(!exam?.deadline||now<exam.deadline)return
    change(s=>expire(s,lookup,now))
    if(location.hash==='#probavizsgak/aktiv')location.hash=`probavizsgak/eredmeny/${exam.id}`
  },[state.active.exam,now,lookup,change])
  useEffect(()=>{
    if(!timer)return
    const mark=()=>{activity.current=Date.now()}
    const events=['pointerdown','keydown','pointermove','scroll'] as const
    events.forEach(event=>window.addEventListener(event,mark,{passive:true}))
    const visibility=()=>{timerAt.current=Date.now()}
    document.addEventListener('visibilitychange',visibility)
    const id=window.setInterval(()=>{
      const stamp=Date.now(), drift=Math.floor((stamp-timerAt.current)/1000)
      if(stamp-activity.current>5*60_000){
        setTimerState(null);setTimerNotice('Az aktív időmérés inaktivitás miatt szünetel.');return
      }
      if(document.hidden||drift>4){timerAt.current=stamp;return}
      if(drift<1)return
      const begin=timerAt.current
      timerAt.current+=drift*1000
      const split=new Map<string,number>()
      for(let i=1;i<=drift;i++){ const date=dateKey(begin+i*1000);split.set(date,(split.get(date)||0)+1) }
      setElapsed(t=>t+drift)
      change(s=>{
        const study=[...s.study]
        for(const [date,seconds] of split){
          const at=study.findIndex(r=>r.day===timer.day&&r.task===timer.task&&r.date===date)
          if(at<0)study.push({...timer,date,seconds})
          else study[at]={...study[at],seconds:study[at].seconds+seconds}
        }
        return {...s,study}
      })
    },1000)
    return ()=>{events.forEach(event=>window.removeEventListener(event,mark));document.removeEventListener('visibilitychange',visibility);window.clearInterval(id)}
  },[timer,change])
  function page(){
    switch(screen[0]){
      case 'napi-terv':return <Plan key={targetDay} state={state} day={targetDay} change={change} timer={timer} setTimer={setTimer}/>
      case 'tananyag':return <Learn id={route[1]} day={currentDay} state={state} change={change} all={all} timer={timer} setTimer={setTimer}/>
      case 'gyakorlas':
      case 'napi-kviz':
      case 'probavizsgak':{
        const mode:Mode=screen[0]==='gyakorlas'?'practice':screen[0]==='napi-kviz'?'quiz':'exam'
        if(route[1]==='aktiv')return <SessionView state={state} change={change} lookup={lookup} mode={mode} now={now}/>
        if(route[1]==='eredmeny')return <ResultView result={state.results.find(r=>r.session.id===route[2]&&r.session.mode===mode)} lookup={lookup}/>
        if(mode==='exam')return <Exams state={state} change={change} all={all} day={currentDay}/>
        if(mode==='quiz')return <QuizHome state={state} change={change} all={all} day={targetDay}/>
        return <Practice state={state} change={change} all={all} topic={route[1]} day={currentDay}/>
      }
      case 'korabbi-vizsgasorok':return <Archive/>
      case 'hibanaplo':return <Errors state={state} change={change} lookup={lookup} day={currentDay} now={now}/>
      case 'statisztikak':return <Stats state={state} lookup={lookup}/>
      case 'forrasok':return <Sources/>
      case 'beallitasok':return <Settings state={state} change={change} imported={imported} setImported={setImported} pdfs={pdfs} setPdfs={setPdfs} stopTimer={()=>setTimer(null)}/>
      default:return <Dashboard state={state} change={change} now={now} all={all}/>
    }
  }
  return <div className="appShell">
    <a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>Ugrás a tartalomra</a>
    {menu&&<button className="scrim" aria-label="Menü bezárása" onClick={()=>setMenu(false)}/>}
    <aside className={`sidebar ${menu?'open':''}`}>
      <a className="brand" href="#attekintes" onClick={()=>setMenu(false)}><span className="brandIcon"><GraduationCap size={24} strokeWidth={2}/></span><span><strong>VIK ZV Prep</strong><small>BME VIK · AUT</small></span></a>
      <nav aria-label="Fő navigáció">{navigation.map(group=><div className="navGroup" key={group.group}><div>{group.group}</div>{group.links.map(([id,label,Icon])=><a href={`#${id}`} className={screen[0]===id?'active':''} aria-current={screen[0]===id?'page':undefined} onClick={()=>setMenu(false)} key={id}><Icon size={18} strokeWidth={1.85}/><span>{label}</span>{screen[0]===id&&<span className="navActiveDot"/>}</a>)}</div>)}</nav>
      <div className="sidebarFoot"><div className="goal"><span><Target size={18}/></span><div><small>Személyes cél</small><strong>24 / 45 pont</strong></div></div><div className="local"><span/> Helyi mentés{saveError?' · ellenőrizd':''}</div></div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="breadcrumbs"><button className="iconButton mobileMenu" aria-label={menu?'Menü bezárása':'Menü megnyitása'} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X size={21}/>:<Menu size={21}/>}</button><span className="crumbRoot">Felkészülés</span><ChevronRight size={14} className="crumbRoot"/><strong>{screen[1]}</strong></div><div className="topActions"><button className={`timerButton ${timer?'running':''}`} onClick={()=>setTimer(timer?null:{day:currentDay,task:'általános'})} aria-label={timer?'Tanulási időmérés szüneteltetése':'Tanulási időmérés indítása'}>{timer?<Pause size={16}/>:<Clock3 size={17}/>}<span>{timer?clock(elapsed):'Időmérő'}</span>{!timer&&<Play size={11} className="timerPlay"/>}</button><button className="iconButton themeToggle" aria-label={state.settings.theme==='light'?'Sötét mód':'Világos mód'} onClick={()=>change(s=>({...s,settings:{...s.settings,theme:s.settings.theme==='dark'?'light':'dark'}}))}>{state.settings.theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button></div></header>
      <main id="main" tabIndex={-1} className="content">
        {saveError&&<p className="notice" role="status">{saveError}</p>}
        {libraryError&&<p className="notice" role="status">A helyi tartalomkönyvtár nem érhető el ebben a böngészőben.</p>}
        {timerNotice&&<p className="notice" role="status">{timerNotice}</p>}
        {page()}
      </main>
    </div>
  </div>
}
async function boot(){
  const [imported,pdfs]=await Promise.allSettled([readBank(),readPdfs()])
  createRoot(document.getElementById('root')!).render(<App initialImported={imported.status==='fulfilled'?imported.value:[]} initialPdfs={pdfs.status==='fulfilled'?pdfs.value:[]} libraryError={imported.status==='rejected'||pdfs.status==='rejected'}/>)
}
void boot()
if(import.meta.env.PROD&&'serviceWorker' in navigator){
  window.addEventListener('load',()=>{void navigator.serviceWorker.register('./sw.js').catch(()=>undefined)})
}
