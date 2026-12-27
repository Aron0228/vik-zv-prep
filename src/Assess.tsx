import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleAlert, ClipboardList, Flag, FlaskConical, HelpCircle, Lightbulb, Play, RotateCcw, Search, Shuffle, Timer, Trophy } from 'lucide-react'
import { days, subjects, type Subject } from './catalog'
import { lessons } from './lessons'
import { attemptFor, clock, dailyQuiz, earned, examQuestions, finish, grade, pct, presets, reviewSchedule, startSession, type Mode, type Result, type Session, type State, dateKey, displayDate } from './model'
import { kindLabels, origins, type Question } from './questions'
import { Code, Empty, External, Meter, PageTitle, SubjectTag } from './ui'
import { Diagram } from './Visual'
import type { Change } from './Tasks'
export const modePath = {practice:'gyakorlas',quiz:'napi-kviz',exam:'probavizsgak'}
export const modeName = {practice:'Gyakorlás',quiz:'Napi kvíz',exam:'Próbavizsga'}
export function useStart(state:State,change:Change){
  return (mode:Mode,title:string,list:Question[],day:number)=>{
    if(!list.length)return
    if(state.active[mode]){
      if(!window.confirm('Új feladatsor indítása? A félbehagyott sor már mentett válaszai megmaradnak a statisztikában.'))return
    }
    const session=startSession(mode,title,list,day,state)
    change(s=>({...s,active:{...s.active,[mode]:session}}))
    location.hash=`${modePath[mode]}/aktiv`
  }
}
function Resume({session}:{session?:Session}){
  return session?<div className="notice resume"><div><strong>Folyamatban · {session.title}</strong><p>{Object.values(session.answers).filter(a=>a.length).length} / {session.ids.length} válasz</p></div><a className="button primary" href={`#${modePath[session.mode]}/aktiv`}>Folytatás <ArrowRight size={16}/></a></div>:null
}
export function Practice({state,change,all,topic,day}:{state:State;change:Change;all:Question[];topic?:string;day:number}){
  const [subject,setSubject]=useState('')
  const [search,setSearch]=useState('')
  const [difficulty,setDifficulty]=useState('')
  const start=useStart(state,change)
  const list=all.filter(q=>(!subject||q.subject===subject)&&(!difficulty||q.difficulty===Number(difficulty))&&(!topic||(topic==='day1'?['linear','hash'].includes(q.topic):q.topic===topic))&&(!search||`${q.text} ${lessons[q.topic].title}`.toLocaleLowerCase('hu').includes(search.toLocaleLowerCase('hu'))))
  return <>
    <PageTitle title="Gyakorlás" description="Válassz témakört, és ellenőrizd a válaszaidat azonnali magyarázattal."/>
    <Resume session={state.active.practice}/>
    <div className="card"><div className="cardHead"><div><h2>{topic==='day1'?'Speciális rendezések és hash-táblák':topic?lessons[topic]?.title||'Feladatbank':'Feladatbank'}</h2><p>{list.length} találat · {all.length} feladat</p></div><button className="primary" disabled={!list.length} onClick={()=>start('practice',topic&&lessons[topic]?lessons[topic].title:'Célzott gyakorlás',list.slice(0,15),day)}><Play size={16}/> Gyakorlás indítása</button></div>
      <div className="actions filters"><label className="search"><Search size={17}/><input aria-label="Kérdés keresése" placeholder="Keresés a kérdések között" value={search} onChange={e=>setSearch(e.target.value)}/></label><select aria-label="Tárgy szűrése" value={subject} onChange={e=>setSubject(e.target.value)}><option value="">Minden tárgy</option>{Object.entries(subjects).map(([id,s])=><option key={id} value={id}>{s.name}</option>)}</select><select aria-label="Nehézség szűrése" value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="">Minden nehézség</option><option value="1">Alap</option><option value="2">Közepes</option><option value="3">Haladó</option></select>{topic&&<a className="button" href="#gyakorlas">Téma törlése</a>}</div>
      {list.length?<div className="linkStack questionList">{list.map(q=><button key={q.id} onClick={()=>start('practice',lessons[q.topic].title,[q],day)}><div><SubjectTag subject={q.subject}/><strong>{q.text}</strong><small>{kindLabels[q.kind]} · {q.points} pont · {origins[q.origin]}</small></div><ArrowRight size={16}/></button>)}</div>:<Empty>Nincs találat ezekkel a szűrőkkel.</Empty>}
    </div>
  </>
}
export function QuizHome({state,change,day,all}:{state:State;change:Change;day:number;all:Question[]}){
  const start=useStart(state,change)
  return <>
    <PageTitle title="Napi kvíz" description="25 kérdés a kiválasztott nap anyagából, személyre szabott ismétléssel."/>
    <Resume session={state.active.quiz}/>
    <nav className="dayTabs" aria-label="Kvíz napja">{days.map((d,i)=><a key={d.title} href={`#napi-kviz/${i+1}`} className={day===i?'active':''}><b>{i+1}. nap</b></a>)}</nav>
    <div className="card compact"><span className="metricIcon violet"><ClipboardList size={20}/></span><h2>{day+1}. nap · {days[day].title}</h2><p>{day===0?'Az első napi és a korábban érintett algoritmusos anyagból válogat.':'15 kérdés a napi témákból, 10 az előző napokból. A korábbi hibák, bizonytalan válaszok és régebben ismételt témák prioritást kapnak.'}</p><button className="primary" onClick={()=>start('quiz',`${day+1}. napi zárókvíz`,dailyQuiz(day,all,state.attempts),day)}><Play size={17}/> Napi kvíz indítása</button></div>
    <History results={state.results.filter(r=>r.session.mode==='quiz')} mode="quiz"/>
  </>
}
export function Exams({state,change,all,day}:{state:State;change:Change;all:Question[];day:number}){
  const start=useStart(state,change)
  return <>
    <PageTitle title="Próbavizsgák" description="120 perces, 45 pontos gyakorlóvizsgák a négy vizsgablokkból."/>
    <Resume session={state.active.exam}/>
    <div className="card planHead"><div><span className="metricIcon violet"><Shuffle size={20}/></span><h2>Véletlenszerű próbavizsga</h2><p>Elsőbbséget kapnak a még meg nem oldott feladatok. Az ismétlést a kérdésnél jelöljük.</p></div><button className="primary" onClick={()=>start('exam','Véletlenszerű próbavizsga',examQuestions(all,new Set(state.attempts.map(a=>a.id)),Date.now()),day)}><Shuffle size={17}/> Sor generálása</button></div>
    <div className="grid2">{presets.map((p,i)=><div className="card compact preset" key={p.name}><span className="metricIcon violet"><FlaskConical size={19}/></span><div><small>{i+1}. próbavizsga</small><h2>{p.name}</h2><p>45 pont · 120 perc · {p.questions.length} kérdés</p></div><button aria-label={`${p.name} indítása`} onClick={()=>start('exam',`${i+1}. próbavizsga · ${p.name}`,p.questions,day)}><Play size={16}/> Indítás</button></div>)}</div>
    <History results={state.results.filter(r=>r.session.mode==='exam')} mode="exam"/>
  </>
}
function History({results,mode}:{results:Result[];mode:Mode}){
  return <section className="card"><div className="cardHead"><h2>Korábbi eredmények</h2></div>{results.length?<div className="linkStack">{[...results].reverse().map(r=><a href={`#${modePath[mode]}/eredmeny/${r.session.id}`} key={r.session.id}><span>{r.session.title} · {displayDate(dateKey(r.at))}</span><strong>{r.score}/{r.max} pont</strong><ArrowRight size={16}/></a>)}</div>:<Empty>Itt jelennek majd meg a beadott feladatsorok.</Empty>}</section>
}
function Answer({q,value,onChange,disabled}:{q:Question;value:string[];onChange:(v:string[])=>void;disabled:boolean}){
  if(q.kind==='numeric')return <label className="numberAnswer">Számszerű válasz<input autoComplete="off" disabled={disabled} inputMode="decimal" value={value[0]||''} onChange={e=>onChange(e.target.value?[e.target.value]:[])} placeholder="Írd be az értéket"/></label>
  if(q.kind==='match'){
    const left=q.options.slice(0,q.answer.length), right=q.options.slice(q.answer.length)
    return <div className="answerList">{left.map(item=><label className="pair" key={item}><span>{item}</span><select disabled={disabled} value={value.find(p=>p.startsWith(item+' → '))?.split(' → ')[1]||''} onChange={e=>onChange([...value.filter(v=>!v.startsWith(item+' → ')),...(e.target.value?[item+' → '+e.target.value]:[])])}><option value="">Pár kiválasztása</option>{right.map(r=><option key={r} disabled={value.some(pair=>pair.endsWith(' → '+r)&&pair!==item+' → '+r)}>{r}</option>)}</select></label>)}</div>
  }
  if(q.kind==='order')return <div className="answerList"><p>Kattints az elemekre a helyes sorrendben.</p><div className="orderResult">{value.length?value.map((v,i)=><button disabled={disabled} key={v} onClick={()=>onChange(value.filter(x=>x!==v))}>{i+1}. {v} ×</button>):<small>A kiválasztott sorrend itt jelenik meg.</small>}</div>{q.options.filter(x=>!value.includes(x)).map(x=><button disabled={disabled} key={x} className="option" onClick={()=>onChange([...value,x])}>{x}</button>)}</div>
  const multiple=q.kind==='multi'
  return <div className="answerList">{q.options.map((x,i)=><label className={`option ${value.includes(x)?'selected':''}`} key={x}><input type={multiple?'checkbox':'radio'} name={q.id} checked={value.includes(x)} disabled={disabled} onChange={()=>onChange(multiple?(value.includes(x)?value.filter(v=>v!==x):[...value,x]):[x])}/><span className="letter">{String.fromCharCode(65+i)}</span><span>{x}</span></label>)}</div>
}
export function SessionView({state,change,lookup,mode,now}:{state:State;change:Change;lookup:Map<string,Question>;mode:Mode;now:number}){
  const s=state.active[mode]
  if(!s)return <div className="card"><Empty>Jelenleg nincs folyamatban lévő feladatsor.</Empty><a href={`#${modePath[mode]}`} className="button">Vissza</a></div>
  const q=lookup.get(s.ids[s.index])
  if(!q)return <div className="card"><Empty>A kérdéshez töltsd vissza az importált kérdésbankot.</Empty><a href="#beallitasok" className="button">Beállítások</a></div>
  const exam=mode==='exam', checked=s.checked.includes(q.id), value=s.answers[q.id]||[]
  const answered=Object.values(s.answers).filter(a=>a.length).length
  const canCheck=value.length>0&&(!['order','match'].includes(q.kind)||value.length===q.answer.length)
  const update=(fn:(session:Session)=>Session)=>change(old=>{
    const current=old.active[mode]
    if(!current||current.id!==s.id||current.deadline&&Date.now()>=current.deadline)return old
    return {...old,active:{...old.active,[mode]:fn(current)}}
  })
  const toggle=(key:'flags'|'uncertain'|'hints')=>update(v=>({...v,[key]:v[key].includes(q.id)?v[key].filter(id=>id!==q.id):[...v[key],q.id]}))
  const jump=(index:number)=>update(v=>({...v,index}))
  const check=()=>change(old=>{
    const current=old.active[mode]
    if(!current||current.id!==s.id||current.checked.includes(q.id)||exam||!canCheck)return old
    return {...old,attempts:[...old.attempts,attemptFor(q,current,Date.now())],active:{...old.active,[mode]:{...current,checked:[...current.checked,q.id]}}}
  })
  const submit=()=>{
    if((answered<s.ids.length||exam)&&!window.confirm(answered<s.ids.length?`Beadod a feladatsort? ${s.ids.length-answered} kérdés megválaszolatlan.`:'Beadod a próbavizsgát és megnyitod a kiértékelést?'))return
    change(old=>finish(old,mode,lookup,Date.now()))
    location.hash=`${modePath[mode]}/eredmeny/${s.id}`
  }
  return <>
    <PageTitle title={s.title} description={exam?'A válaszok automatikusan mentésre kerülnek.':'Gyakorolj saját tempóban, és nézd meg a megoldás indoklását.'} action={exam?<span className="examClock"><Timer size={19}/>{clock(Math.ceil((s.deadline!-now)/1000))}</span>:undefined}/>
    <div className="card sessionProgress"><div><strong>{exam?answered:s.checked.length} / {s.ids.length} {exam?'megválaszolva':'ellenőrizve'}</strong><span>{s.index+1}. kérdés</span></div><Meter value={pct(exam?answered:s.checked.length,s.ids.length)}/></div>
    <div className="sessionGrid"><section className="card questionCard" key={q.id}><div className="actions questionMeta"><SubjectTag subject={q.subject}/><span className="pill">{kindLabels[q.kind]}</span><span className="pill">{q.points} pont</span>{s.repeated.includes(q.id)&&<span className="pill amber"><RotateCcw size={12}/> Ismételt</span>}</div><h2>{q.text}</h2>
      {q.code&&<Code source={q.code}/ >}{q.figure&&<Diagram kind={q.figure}/>}
      <Answer q={q} value={value} onChange={v=>update(x=>({...x,answers:{...x.answers,[q.id]:v}}))} disabled={checked}/>
      <div className="actions quizActions">
        {exam?<button aria-pressed={s.flags.includes(q.id)} className={s.flags.includes(q.id)?'violet':''} onClick={()=>toggle('flags')}><Flag size={16}/> Megjelölés későbbre</button>:<>
          <button aria-pressed={s.hints.includes(q.id)} disabled={checked} onClick={()=>toggle('hints')}><Lightbulb size={17}/> Segítség</button>
          <button aria-pressed={s.uncertain.includes(q.id)} disabled={checked} className={s.uncertain.includes(q.id)?'violet':''} onClick={()=>toggle('uncertain')}><HelpCircle size={17}/> Bizonytalan vagyok</button>
          {!checked&&<button className="primary" disabled={!canCheck} onClick={check}><Check size={17}/> Válasz beküldése</button>}
        </>}
      </div>
      {!exam&&!checked&&s.hints.includes(q.id)&&<p className="notice">{q.hint}</p>}
      {!exam&&checked&&<Feedback q={q} value={value}/>}
      <div className="actions quizNav"><button disabled={s.index===0} onClick={()=>jump(s.index-1)}><ChevronLeft size={17}/> Előző</button><button disabled={s.index===s.ids.length-1} onClick={()=>jump(s.index+1)}>Következő <ChevronRight size={17}/></button></div>
    </section>
    <aside className="card questionAside"><h2>Kérdések</h2><div className="questionNav">{s.ids.map((id,i)=><button key={id} title={s.flags.includes(id)?'Megjelölt':undefined} aria-current={i===s.index?'step':undefined} aria-label={`${i+1}. kérdés${s.flags.includes(id)?', megjelölt':''}`} className={`${i===s.index?'active':''} ${s.answers[id]?.length?'answered':''} ${s.flags.includes(id)?'flagged':''}`} onClick={()=>jump(i)}>{i+1}</button>)}</div><button className="primary wide" onClick={submit}>{exam?'Próbavizsga beadása':'Kiértékelés'}</button><a className="textLink" href={`#${modePath[mode]}`}><ArrowLeft size={15}/> Vissza a listához</a></aside></div>
  </>
}
export function Feedback({q,value}:{q:Question;value:string[]}){
  const good=earned(q,value)===q.points
  return <div className={`feedback ${good?'good':'wrong'}`}><strong>{good?<Check size={18}/>:<CircleAlert size={18}/>} {good?'Helyes válasz':'Helytelen vagy hiányzó válasz'} · {earned(q,value)}/{q.points} pont</strong><p><b>Megoldás</b> {q.answer.join(q.kind==='order'?' → ':' · ')}</p><p>{q.explanation}</p><External url={q.source}>{origins[q.origin]} · {q.origin==='original'?'kapcsolódó forrás':'eredeti forrás'}</External></div>
}
export function ResultView({result,lookup}:{result?:Result;lookup:Map<string,Question>}){
  if(!result)return <div className="card"><Empty>Ez az eredmény nem található a mentésben.</Empty></div>
  const {session:s,score,max}=result, exam=s.mode==='exam'
  const groups=new Map<string,{name:string;score:number;max:number}>()
  const items=s.ids.flatMap(id=>{const q=lookup.get(id);return q?[q]:[]})
  for(const q of items){
    const key=exam&&['alg','bsz'].includes(q.subject)?'alg-bsz':exam?q.subject:q.topic
    const name=key==='alg-bsz'?'Algoritmuselmélet és BSz 2':exam?subjects[key as Subject].name:lessons[key].title
    const old=groups.get(key)||{name,score:0,max:0}
    groups.set(key,{name,score:old.score+earned(q,s.answers[q.id]||[]),max:old.max+q.points})
  }
  return <>
    <PageTitle title="Kiértékelés" description={s.title} action={<a className="button" href={`#${modePath[s.mode]}`}><ArrowLeft size={16}/> Vissza</a>}/>
    <div className="card planHead"><div><span className="metricIcon violet"><Trophy size={20}/></span><h2>{score} / {max} pont · {pct(score,max)}%</h2><p>{exam?`Osztályzat: ${grade(score,max)} · Átmenési határ: 18/45 · Személyes cél: 24/45`:'A kérdésenkénti magyarázatok és az ismétlési ütem frissültek.'}</p></div></div>
    <section className="card"><div className="cardHead"><h2>{exam?'Tárgyankénti eredmény':'Témakörönkénti eredmény'}</h2></div><div className="linkStack">{[...groups.values()].map(g=><div key={g.name}><span>{g.name}</span><strong>{g.score}/{g.max}</strong></div>)}</div></section>
    <section className="card"><div className="cardHead"><h2>Válaszok és magyarázatok</h2></div>{items.map((q,i)=><details className="resultDetail" key={q.id} open={earned(q,s.answers[q.id]||[])!==q.points}><summary>{i+1}. {q.text}</summary><p>Saját válasz: {s.answers[q.id]?.join(q.kind==='order'?' → ':' · ')||'—'}</p><Feedback q={q} value={s.answers[q.id]||[]}/></details>)}</section>
  </>
}
export function Errors({state,change,lookup,day,now}:{state:State;change:Change;lookup:Map<string,Question>;day:number;now:number}){
  const review=[...reviewSchedule(state.attempts)].flatMap(([id,r])=>{const q=lookup.get(id);return q?[{q,...r}]:[]})
  const due=review.filter(r=>r.due<=dateKey(now)).sort((a,b)=>a.due.localeCompare(b.due)||b.misses-a.misses)
  const missed=review.filter(r=>r.misses>0).sort((a,b)=>b.last.at-a.last.at)
  const start=useStart(state,change)
  return <>
    <PageTitle title="Hibanapló" description="Korábbi hibák, saját jegyzetek és időzített ismétlések."/>
    <Resume session={state.active.practice}/>
    <div className="card planHead"><div><h2>{due.length} esedékes ismétlés</h2><p>{missed.length} különböző korábban elrontott feladat.</p></div><div className="actions"><button disabled={!missed.length} onClick={()=>start('practice','Elrontott feladatok',missed.slice(0,25).map(r=>r.q),day)}><BookOpen size={16}/> Csak a hibák</button><button disabled={!due.length} className="primary" onClick={()=>start('practice','Esedékes ismétlés',due.slice(0,25).map(r=>r.q),day)}><RotateCcw size={16}/> Ismétlés indítása</button></div></div>
    {!missed.length&&<div className="card"><Empty>A hibás válaszok automatikusan megjelennek itt.</Empty></div>}
    {missed.map(r=><section className="card errorCard" key={r.q.id}><div className="actions"><SubjectTag subject={r.q.subject}/><span className="pill">{lessons[r.q.topic].title}</span><span className="pill amber">{r.misses} hiba</span></div><h2>{r.q.text}</h2><p>Legutóbbi hibás válasz: {r.lastMiss?.value.join(' · ')||'—'}</p><Feedback q={r.q} value={r.lastMiss?.value||[]}/><p>Utolsó próbálkozás: {new Intl.DateTimeFormat('hu-HU',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Budapest'}).format(r.last.at)} · Ismétlés: {displayDate(r.due,true)}</p><label>Saját jegyzet<textarea value={state.notes[r.q.id]||''} onChange={e=>change(old=>({...old,notes:{...old.notes,[r.q.id]:e.target.value}}))}/></label></section>)}
  </>
}
