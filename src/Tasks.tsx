import { ArrowRight, BookOpen, Check, Clock3, Coffee, ListTodo, Timer, Pencil, Plus, Play, Pause, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { days, type Task } from './catalog'
import { addDays, dayTotals, displayDate, duration, planProgress, type State } from './model'
import { Meter, PageTitle } from './ui'
export type Change = (fn:(s:State)=>State)=>void
export type RunTimer = {day:number;task:string}|null
export const taskPath = (day:number,t:Task) => ({lesson:`#tananyag/${t.topic||''}`,practice:`#gyakorlas/${day===0?'day1':''}`,quiz:`#napi-kviz/${day+1}`,exam:'#probavizsgak',errors:'#hibanaplo',break:''})[t.kind]
export function toggleTask(change:Change,day:number,id:string) {
  change(s=>({...s,plans:s.plans.map((list,i)=>i===day?list.map(t=>t.id===id?{...t,done:!t.done}:t):list)}))
}
export function TaskList({state,change,day,limit}:{state:State;change:Change;day:number;limit?:number}){
  const list=state.plans[day].slice(0,limit)
  return <div className="taskList">{list.map(task=><div className="taskRow" key={task.id}>
    <button className={`check ${task.done?'checked':''}`} aria-pressed={task.done} aria-label={`${task.title} kész`} onClick={()=>toggleTask(change,day,task.id)}>{task.done&&<Check size={15}/>}</button>
    <div>{taskPath(day,task)?<a className={task.done?'completed':''} href={taskPath(day,task)}>{task.title}</a>:<strong>{task.title}</strong>}<small><Clock3 size={12}/>{task.minutes} perc</small></div>
    {taskPath(day,task)&&<a aria-label={`${task.title} megnyitása`} href={taskPath(day,task)} className="rowArrow"><ArrowRight size={17}/></a>}
  </div>)}</div>
}
export function Plan({state,change,day,timer,setTimer}:{state:State;change:Change;day:number;timer:RunTimer;setTimer:(t:RunTimer)=>void}){
  const [edit,setEdit]=useState(false)
  const list=state.plans[day], info=days[day], prog=planProgress(list)
  const update=(fn:(list:Task[])=>Task[])=>change(s=>({...s,plans:s.plans.map((l,i)=>i===day?fn(l):l)}))
  return <>
    <PageTitle title="Napi terv" description="Hét nap tananyaggal, gyakorlással és ismétléssel."/>
    <nav className="dayTabs" aria-label="Felkészülési napok">{days.map((d,i)=><a key={d.title} className={i===day?'active':''} href={`#napi-terv/${i+1}`}><b>{i+1}. nap</b><small>{displayDate(addDays(state.settings.start,i))}</small></a>)}</nav>
    <div className="card planHead"><div><span className="pill violet"><ListTodo size={15}/> {day+1}. nap</span><h2>{info.title}</h2><p>{info.description}</p></div><div><strong>{prog}% kész</strong><Meter value={prog}/><small>{duration(dayTotals(state,day))} tanulás</small></div></div>
    <section className="card"><div className="cardHead"><div><h2>Feladatlista</h2><p>{duration(list.reduce((acc,t)=>acc+t.minutes*60,0))} tervezve, szünetekkel együtt</p></div><button onClick={()=>setEdit(!edit)}><Pencil size={15}/>{edit?'Szerkesztés bezárása':'Szerkesztés'}</button></div>
      <div className="taskList">{list.map(task=>{
        const running=timer?.task===task.id&&timer.day===day
        const elapsed=state.study.filter(x=>x.day===day&&x.task===task.id).reduce((a,x)=>a+x.seconds,0)
        return <div className="taskRow editableTask" key={task.id}><button className={`check ${task.done?'checked':''}`} aria-pressed={task.done} aria-label={`${task.title} kész`} onClick={()=>toggleTask(change,day,task.id)}>{task.done&&<Check size={15}/>}</button>
          <div className="taskBody">{edit?<input aria-label="Feladat neve" defaultValue={task.title} onBlur={e=>{const title=e.target.value.trim();if(title)update(l=>l.map(t=>t.id===task.id?{...t,title}:t));else e.target.value=task.title}}/>:taskPath(day,task)?<a href={taskPath(day,task)} className={task.done?'completed':''}>{task.title}</a>:<strong>{task.title}</strong>}
          <small>{task.kind==='break'?<Coffee size={14}/>:<Clock3 size={14}/>} {task.minutes} perc becslés{task.kind!=='break'&&<> · {duration(elapsed)} ténylegesen</>}</small></div>
          {edit?<><input className="minutes" type="number" aria-label="Becsült perc" min={1} max={480} defaultValue={task.minutes} onBlur={e=>{const n=Math.round(Number(e.target.value));if(n>=1&&n<=480)update(l=>l.map(t=>t.id===task.id?{...t,minutes:n}:t));else e.target.value=String(task.minutes)}}/><button aria-label="Feladat törlése" onClick={()=>{if(running)setTimer(null);update(l=>l.filter(t=>t.id!==task.id))}}><Trash2 size={16}/></button></>:task.kind!=='break'&&<button aria-label={running?'Időmérés szüneteltetése':'Időmérés indítása'} className={running?'primary iconButton':'iconButton'} onClick={()=>setTimer(running?null:{day,task:task.id})}>{running?<Pause size={17}/>:<Play size={16}/>}</button>}</div>
      })}</div>
      {edit&&<button className="mt-4" onClick={()=>update(l=>[...l,{id:crypto.randomUUID(),title:'Egyéni feladat',kind:'practice',minutes:30,done:false}])}><Plus size={16}/>Feladat hozzáadása</button>}
      {list.reduce((a,t)=>a+t.minutes,0)>480&&<p role="status" className="notice">A szerkesztett terv meghaladja a napi 8 órás időkeretet.</p>}
    </section>
    <div className="grid2"><section className="card compact"><BookOpen size={22} className="purple"/><h2>Napi tananyag</h2><div className="linkStack">{info.topics.map(t=><a key={t} href={`#tananyag/${t}`}>{state.plans[day].find(x=>x.topic===t)?.title||t}<ArrowRight size={15}/></a>)}</div></section><section className="card compact"><Timer size={22} className="purple"/><h2>Napi zárókvíz</h2><p>25 kérdés a tananyagból. A korábbi hibák és az esedékes ismétlések előnyt kapnak.</p><a className="button primary" href={`#napi-kviz/${day+1}`}>Kvíz megnyitása <ArrowRight size={16}/></a></section></div>
  </>
}
