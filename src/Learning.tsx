import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Clock3, FileText, GraduationCap, History, Pause, Play, Search } from 'lucide-react'
import { archives, days, sources, subjects, type Subject } from './catalog'
import { examNotes, lessons } from './lessons'
import type { State } from './model'
import type { Question } from './questions'
import { BadgeIcon, Code, Empty, External, Formula, PageTitle, SubjectTag } from './ui'
import { Visual } from './Visual'
import { toggleTask, type Change, type RunTimer } from './Tasks'
export function Learn({id,state,change,all,timer,setTimer,day}:{id?:string;state:State;change:Change;all:Question[];timer:RunTimer;setTimer:(value:RunTimer)=>void;day:number}){
  const [subject,setSubject]=useState('')
  const [query,setQuery]=useState('')
  const l=id?lessons[id]:undefined
  useEffect(()=>{
    if(id&&l)change(s=>s.lastLesson===id?s:{...s,lastLesson:id})
  },[id,l,change])
  if(!id||!l){
    const matches=Object.entries(lessons).filter(([,lesson])=>(!subject||lesson.subject===subject)&&lesson.title.toLocaleLowerCase('hu').includes(query.toLocaleLowerCase('hu')))
    return <>
      <PageTitle title="Tananyag" description={`${Object.keys(lessons).length} lecke példákkal, vizsgacsapdákkal és önálló feladatokkal.`}/>
      <div className="card"><div className="actions filters"><label className="search"><Search size={17}/><input aria-label="Lecke keresése" placeholder="Lecke keresése" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Tárgy" value={subject} onChange={e=>setSubject(e.target.value)}><option value="">Minden tárgy</option>{Object.entries(subjects).map(([key,s])=><option key={key} value={key}>{s.name}</option>)}</select></div></div>
      {matches.length?<div className="grid2">{matches.map(([key,item])=><a className="card lessonTile" href={`#tananyag/${key}`} key={key}><BadgeIcon subject={item.subject}/><div><h2>{item.title}</h2><p>{subjects[item.subject].name} · {all.filter(q=>q.topic===key).length} feladat</p></div><ChevronRight size={20}/></a>)}</div>:<div className="card"><Empty>Nincs ilyen lecke.</Empty></div>}
    </>
  }
  const mainDay=days.findIndex(d=>d.topics.includes(id))
  const planDay=state.plans[day].some(t=>t.topic===id)?day:Math.max(mainDay,0)
  const task=state.plans[planDay].find(t=>t.topic===id)
  const active=timer?.day===planDay&&timer.task===(task?.id||id)
  return <>
    <a className="textLink back" href="#tananyag"><ArrowLeft size={17}/> Összes lecke</a>
    <PageTitle title={l.title} description={subjects[l.subject].name} action={<button className={active?'primary':''} onClick={()=>setTimer(active?null:{day:planDay,task:task?.id||id})}>{active?<Pause size={17}/>:<Play size={17}/>} {active?'Időmérés szüneteltetése':'Időmérés indítása'}</button>}/>
    <div className="lessonGrid"><article className="card lessonArticle"><SubjectTag subject={l.subject}/><h2>Magyarázat</h2><p>{l.explanation}</p><h2>Szemléletes példa</h2><p>{l.example}</p>{l.code&&<Code source={l.code} language={l.subject==='db'?'sql':'csharp'}/>}
      {l.visual&&<><h2>Interaktív szemléltetés</h2><Visual key={id} kind={l.visual}/></>}
      <h2>Definíciók és képletek</h2><Formula math={l.rule}/>{examNotes[id]?.map(note=><p className="mt-3" key={note}>{note}</p>)}<h2>Tipikus vizsgacsapda</h2><p className="notice">{l.trap}</p>
      <h2>Kidolgozott feladat</h2><p>{l.worked}</p><h2>Önálló gyakorlás</h2><p>{all.filter(q=>q.topic===id).length} feladat tartozik ehhez a leckéhez.</p><a className="button primary" href={`#gyakorlas/${id}`}>Feladatok megnyitása <ArrowRight size={17}/></a>
      <h2>Rövid összefoglaló</h2><p>{l.summary}</p><External url={sources[1][1]}>Kari tematika és ajánlott irodalom</External>
    </article><aside className="card questionAside"><span className="metricIcon violet"><BookOpen size={19}/></span><h2>{planDay+1}. napi terv</h2><p>{days[planDay].title}</p>{task&&<button aria-pressed={task.done} className={task.done?'violet':''} onClick={()=>toggleTask(change,planDay,task.id)}><Check size={17}/>{task.done?'Lecke teljesítve':'Jelölés elvégzettként'}</button>}<a className="textLink" href={`#napi-terv/${planDay+1}`}>Napi terv <ArrowRight size={16}/></a></aside></div>
  </>
}
export function Archive(){
  const [year,setYear]=useState('')
  return <>
    <PageTitle title="Korábbi vizsgasorok" description="Tényleges vizsgalapok és megoldások a BME VIK és a VIK Wiki archívumából."/>
    <p className="notice">A régebbi sorokban hálózatok és operációs rendszerek is szerepelnek. A jelenlegi gyakorláshoz a kari tematika szerinti négy tárgyblokkot használd.</p>
    <section className="card"><div className="cardHead"><h2><History size={21}/> Évfolyamok</h2><select aria-label="Vizsgaév" value={year} onChange={e=>setYear(e.target.value)}><option value="">Minden év</option>{[...new Set(archives.map(a=>a[0]))].map(y=><option key={y}>{y}</option>)}</select></div>
      {archives.filter(a=>!year||a[0]===year).map(([y,term,paper,key,provider])=><div className="archiveRow" key={y+term}><span className="metricIcon blue"><FileText size={19}/></span><div><strong>{y} · {term}</strong><p>{provider}</p></div><div className="actions"><External url={paper}>Feladatsor</External><External url={key}>Megoldás</External></div></div>)}
      <div className="actions mt-5"><External url={sources[0][1]}>VIK Wiki · további évek és javítások</External><External url={sources[4][1]}>VIK HK · teljes archívum</External></div>
    </section>
  </>
}
export function Sources(){
  return <>
    <PageTitle title="Források" description="Hivatalos tematika, mintafeladatok, szabályzat és közösségi segédanyagok."/>
    <div className="notice"><GraduationCap size={21}/><p>A gyakorlóbank saját feladatokat tartalmaz. A kérdések forráslinkje a kapcsolódó hivatalos mintához vezet. A korábbi vizsgák eredeti lapjai és az elkülönített záróvizsga százalékos osztályzathatárai a lenti gyűjteményekből nyithatók meg.</p></div>
    <div className="grid2">{sources.map(([title,url,description],i)=><section className="card compact" key={title}><span className="metricIcon violet">{i===10?<Clock3 size={19}/>:<FileText size={19}/>}</span><h2>{title}</h2><p>{description}</p><External url={url}>Megnyitás</External></section>)}</div>
  </>
}
