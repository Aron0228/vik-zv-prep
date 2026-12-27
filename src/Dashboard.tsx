import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, CheckCircle2, Clock3, Crosshair, Flag, GraduationCap, ListChecks, RotateCcw, Target, Trophy } from 'lucide-react'
import { days, previous, subjects, type Subject } from './catalog'
import { lessons } from './lessons'
import { addDays, dateKey, dayIndex, displayDate, duration, localEpoch, overall, pct, planProgress, reviewSchedule, type State } from './model'
import type { Question } from './questions'
import { BadgeIcon, Meter } from './ui'
import { TaskList, taskPath, type Change } from './Tasks'
export function Dashboard({state,change,now,all}:{state:State;change:Change;now:number;all:Question[]}){
  const actual=dayIndex(state.settings.start,now)
  const day=Math.max(0,Math.min(6,actual))
  const plan=state.plans[day], progress=planProgress(plan), done=plan.filter(t=>t.done).length
  const next=plan.find(t=>!t.done&&t.kind!=='break')
  const exam=state.results.filter(r=>r.session.mode==='exam').at(-1)
  const time=state.study.reduce((a,x)=>a+x.seconds,0)
  const hist=overall(state)
  const due=[...reviewSchedule(state.attempts)].filter(([,a])=>a.due<=dateKey(now)).length
  const until=Math.max(0,Math.floor((localEpoch(state.settings.examDate,state.settings.examTime)-now)/1000))
  const active=state.active.exam||state.active.quiz||state.active.practice
  const resume=active?{exam:'#probavizsgak/aktiv',quiz:'#napi-kviz/aktiv',practice:'#gyakorlas/aktiv'}[active.mode]:state.lastLesson?`#tananyag/${state.lastLesson}`:next?taskPath(day,next):`#napi-terv/${day+1}`
  const countdown=[['nap',Math.floor(until/86400)],['óra',Math.floor(until/3600)%24],['perc',Math.floor(until/60)%60],['mp',until%60]] as const
  const weak=Object.keys(lessons).map(topic=>{
    const ids=new Set(all.filter(q=>q.topic===topic).map(q=>q.id))
    const attempts=state.attempts.filter(a=>ids.has(a.id))
    return {topic,attempts,rate:pct(attempts.filter(a=>a.earned===a.max).length,attempts.length)}
  }).filter(x=>x.attempts.length).sort((a,b)=>a.rate-b.rate).slice(0,4)
  return <>
    <div className="pageTitle dashboardTitle"><div><h1>Áttekintés</h1><p>A személyes felkészülésed a mérnökinformatikus záróvizsgára.</p></div><span className="datePill"><CalendarDays size={16}/>{displayDate(dateKey(now),true)}</span></div>
    <section className="hero">
      <div className="heroArt" aria-hidden="true"><div className="orbit o1"/><div className="orbit o2"/><div className="orbit o3"/><div className="orbit o4"/><div className="orbitCore"><GraduationCap size={43} strokeWidth={1.35}/></div><i className="orbitDot d1"/><i className="orbitDot d2"/><i className="orbitDot d3"/><i className="spark s1">+</i><i className="spark s2">+</i></div>
      <div className="heroContent"><span className="heroTag"><span/> ZÁRÓVIZSGA VISSZASZÁMLÁLÓ</span><h2>{until?'Készülj fel a záróvizsgára!':'Elérkezett a vizsga időpontja'}</h2><p><CalendarDays size={16}/>{displayDate(state.settings.examDate,true)} · {state.settings.examTime} · Europe/Budapest</p>
        <div className="countdown" aria-label="Hátralévő idő">{countdown.map(([label,value])=><div key={label}><strong>{String(value).padStart(2,'0')}</strong><span>{label}</span></div>)}</div>
      </div>
    </section>
    <div className="statGrid">
      <Metric icon={Target} tone="violet" label="Napi haladás" value={`${progress}%`} detail={`${done} / ${plan.length} feladat kész`} />
      <Metric icon={Clock3} tone="blue" label="Tanulási idő" value={duration(time)} detail="Összes mért aktív idő" />
      <Metric icon={CheckCircle2} tone="green" label="Helyes válaszok" value={`${pct(hist.correct,hist.total)}%`} detail={`${hist.correct} helyes válasz / ${hist.total}`} />
      <Metric icon={Trophy} tone="amber" label="Legutóbbi próbavizsga" value={exam?`${exam.score} / ${exam.max}`:'—'} detail={exam?`Cél: 24/45 pont`:'Még nem adtál be próbavizsgát'} />
    </div>
    <div className="dashboardGrid">
      <section className="card today"><div className="cardHead"><div><div className="sectionCaption"><CalendarDays size={14}/> {actual<0?'KÖVETKEZŐ FELKÉSZÜLÉSI NAP':actual>6?'UTOLSÓ FELKÉSZÜLÉSI NAP':'MAI TANULÁSI TERV'}</div><h2>{day+1}. nap · {days[day].title}</h2><p>{displayDate(addDays(state.settings.start,day))} · {days[day].description}</p></div><a className="squareLink" href={`#napi-terv/${day+1}`} aria-label="Napi terv megnyitása"><ArrowUpRight size={19}/></a></div>
        <div className="progressInline"><Meter value={progress}/><strong>{progress}%</strong></div>
        <TaskList state={state} change={change} day={day} limit={4}/>
        <a className="textLink" href={`#napi-terv/${day+1}`}>Teljes napi terv <ArrowRight size={16}/></a>
      </section>
      <section className="card levels"><div className="cardHead"><div><div className="sectionCaption"><Target size={14}/> CÉL ÉS KIINDULÓPONT</div><h2>Tárgyankénti tudásszint</h2><p>Kezdeti önértékelés</p></div></div>
        <div className="levelList">{(Object.keys(subjects) as Subject[]).map(sub=><div className="levelRow" key={sub}><BadgeIcon subject={sub}/><div><strong>{subjects[sub].name}</strong><div className="segments" aria-hidden="true">{Array.from({length:5},(_,i)=><span key={i} style={i<subjects[sub].initial?{background:subjects[sub].color}:undefined}/>)}</div></div><b style={{color:subjects[sub].color}}>{subjects[sub].initial}<small> / 5</small></b></div>)}</div>
      </section>
    </div>
    <div className="grid2">
      <section className="card compact nextCard"><span className="metricIcon violet"><Flag size={19}/></span><h2>Tanulás folytatása</h2><p>{active?.title||(state.lastLesson?lessons[state.lastLesson].title:next?.title)||'A napi terv feladatai elkészültek.'}</p><a className="button primary" href={resume}>Folytatás <ArrowRight size={17}/></a>{next&&(active||state.lastLesson)&&<div className="linkStack mt-3"><a href={taskPath(day,next)}><span>Következő teendő · {next.title}</span><ArrowRight size={15}/></a></div>}</section>
      <section className="card compact"><div className="cardHead"><div><span className="metricIcon green"><RotateCcw size={19}/></span><h2>Esedékes ismétlés</h2><p>{due?`${due} kérdés vár ismétlésre.`:'Jelenleg nincs esedékes ismétlés.'}</p></div></div><a className="textLink" href="#hibanaplo">Hibanapló és ismétlés <ArrowRight size={16}/></a></section>
      <section className="card compact"><div className="cardHead"><div><span className="metricIcon amber"><Crosshair size={19}/></span><h2>Leggyengébb témakörök</h2></div></div>{weak.length?<div className="linkStack">{weak.map(w=><a href={`#tananyag/${w.topic}`} key={w.topic}>{lessons[w.topic].title}<strong>{w.rate}%</strong></a>)}</div>:<p>A témakörök rangsora az alkalmazásban megoldott feladatokból készül.</p>}</section>
      <section className="card compact"><div className="cardHead"><div><span className="metricIcon blue"><ListChecks size={19}/></span><h2>Korábbi gyakorlás</h2></div><strong>10 / 11</strong></div><div className="linkStack">{previous.map(p=><div key={p.title}><BookOpen size={15}/>{p.title}<strong>{p.correct}/{p.total}</strong></div>)}</div><p>Speciális rendezések és hash-táblák átvéve. A teszt még hátravan.</p></section>
    </div>
  </>
}
function Metric({icon:Icon,tone,label,value,detail}:{icon:typeof Target;tone:string;label:string;value:string;detail:string}){
  return <div className="card metric"><div><span className={`metricIcon ${tone}`}><Icon size={19}/></span><span>{label}</span></div><strong>{value}</strong><small>{detail}</small></div>
}
