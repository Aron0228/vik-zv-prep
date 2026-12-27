import { useState, type ChangeEvent } from 'react'
import { BarChart3, CalendarDays, Database, Download, FileUp, FileText, Moon, Sun, Trash2 } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { previous, subjects, type Subject } from './catalog'
import { lessons } from './lessons'
import { addDays, aggregate, dateKey, displayDate, fresh, overall, parseQuestions, parseState, pct, planProgress, reviewSchedule, type Attempt, type State } from './model'
import { bank, type Question } from './questions'
import { Empty, Meter, PageTitle, SubjectTag } from './ui'
import { writeBank, writePdfs, type LocalPdf } from './library'
import type { Change } from './Tasks'
export function Stats({state,lookup}:{state:State;lookup:Map<string,Question>}){
  const reported=overall(state)
  const attempts=[...state.attempts].sort((a,b)=>a.at-b.at)
  const first=new Map<string,Attempt>()
  for(const a of attempts)if(!first.has(a.id))first.set(a.id,a)
  const firstHits=aggregate([...first.values()])
  const exam=state.results.filter(r=>r.session.mode==='exam').sort((a,b)=>a.at-b.at)
  const allDates=[...new Set([...state.plans.map((_,i)=>addDays(state.settings.start,i)),...attempts.map(a=>dateKey(a.at)),...state.study.map(s=>s.date)])].sort()
  const series=allDates.map(key=>({date:displayDate(key),minutes:Math.round(state.study.filter(s=>s.date===key).reduce((a,s)=>a+s.seconds,0)/60), count:attempts.filter(a=>dateKey(a.at)===key&&a.value.length>0).length}))
  const examSeries=exam.map((r,i)=>({name:`${i+1}. · ${displayDate(dateKey(r.at))}`,points:r.score}))
  const topicRows=Object.entries(lessons).map(([id,l])=>({id,title:l.title,...aggregate(attempts.filter(a=>lookup.get(a.id)?.topic===id))})).filter(x=>x.total)
  const weakest=[...reviewSchedule(attempts)].filter(([,r])=>r.misses>0).sort((a,b)=>b[1].misses-a[1].misses).slice(0,8)
  const subjectKeys=Object.keys(subjects) as Subject[]
  const trends=allDates.filter(key=>attempts.some(a=>dateKey(a.at)===key)).map(key=>({
    date:displayDate(key),
    ...Object.fromEntries(subjectKeys.map(id=>{
      const score=aggregate(attempts.filter(a=>dateKey(a.at)<=key&&lookup.get(a.id)?.subject===id))
      return [id,score.total?pct(score.correct,score.total):null]
    })),
  }))
  return <>
    <PageTitle title="Statisztikák" description="Tanulási idő, feladateredmények és a próbavizsgák alakulása."/>
    <div className="statGrid">{[['Összesített találati arány',`${pct(reported.correct,reported.total)}%`,`${reported.correct} / ${reported.total} · előzményekkel együtt`],['Első próbálkozás',firstHits.total?`${pct(firstHits.correct,firstHits.total)}%`:'—',`${firstHits.total} feladat az alkalmazásban`],['Beadott próbavizsgák',String(exam.length),'45 pontos vizsgaüzemmód'],['Korábbi gyakorlótesztek','10 / 11','Big O és keresési/rendezési teszt']].map(([label,value,detail])=><div className="card metric" key={label}><div><span className="metricIcon violet"><BarChart3 size={18}/></span>{label}</div><strong>{value}</strong><small>{detail}</small></div>)}</div>
    <div className="grid2"><section className="card"><div className="cardHead"><h2>Napi tanulási idő</h2></div><div className="chart" role="img" aria-label="Napi tanulási idő percben"><ResponsiveContainer width="100%" height={243}><BarChart data={series}><CartesianGrid vertical={false} stroke="var(--line)"/><XAxis dataKey="date" tick={{fontSize:10}}/><YAxis allowDecimals={false}/><Tooltip formatter={v=>[v,'Perc']}/><Bar name="Perc" dataKey="minutes" fill="#7955d6" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></section>
    <section className="card"><div className="cardHead"><h2>Napi megoldott feladatok</h2></div><div className="chart" role="img" aria-label="Napi megoldott feladatok száma"><ResponsiveContainer width="100%" height={243}><BarChart data={series}><CartesianGrid vertical={false} stroke="var(--line)"/><XAxis dataKey="date" tick={{fontSize:10}}/><YAxis allowDecimals={false}/><Tooltip formatter={v=>[v,'Feladat']}/><Bar name="Feladat" dataKey="count" fill="#438bcb" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></section></div>
    <section className="card"><div className="cardHead"><div><h2>Próbavizsgák eredménye</h2><p>18/45 pontos átmenési határ · 24/45 pontos személyes cél</p></div></div>{examSeries.length?<div className="chart" role="img" aria-label="Vizsgapontszámok és ponthatárok"><ResponsiveContainer width="100%" height={270}><LineChart data={examSeries} margin={{right:30,top:15}}><CartesianGrid vertical={false} stroke="var(--line)"/><XAxis dataKey="name"/><YAxis domain={[0,45]}/><Tooltip formatter={v=>[v,'Pont']}/><ReferenceLine y={18} stroke="#b85142" strokeDasharray="5 4" label={{value:'Átmenés · 18',position:'insideTopRight',fill:'#b85142'}}/><ReferenceLine y={24} stroke="#16846f" strokeDasharray="5 4" label={{value:'Cél · 24',position:'insideTopRight',fill:'#16846f'}}/><Line type="monotone" dataKey="points" name="Pont" stroke="#7955d6" strokeWidth={3} dot={{r:5}}/></LineChart></ResponsiveContainer></div>:<Empty>Az első beadott próbavizsga után látható a grafikon.</Empty>}</section>
    <div className="grid2"><section className="card"><div className="cardHead"><h2>Tárgyankénti teljesítmény</h2></div><div className="linkStack">{subjectKeys.map(id=>{
      const m=aggregate(attempts.filter(a=>lookup.get(a.id)?.subject===id))
      return <div key={id}><SubjectTag subject={id}/><strong>{m.total?`${pct(m.correct,m.total)}% · ${m.correct}/${m.total}`:'—'}</strong></div>
    })}</div></section><section className="card"><div className="cardHead"><h2>Napi tervek teljesítése</h2></div><div className="linkStack">{state.plans.map((tasks,i)=><div className="statProgress" key={i}><span>{i+1}. nap</span><Meter value={planProgress(tasks)}/><strong>{planProgress(tasks)}%</strong></div>)}</div></section></div>
    <section className="card"><div className="cardHead"><div><h2>Tudásszint változása</h2><p>Kezdeti önértékelés és a kumulatív találati arány alakulása.</p></div></div><div className="actions">{subjectKeys.map(id=><span className="pill" key={id}>{subjects[id].name} · {subjects[id].initial}/5</span>)}</div>{trends.length?<div className="chart mt-4"><ResponsiveContainer width="100%" height={265}><LineChart data={trends}><CartesianGrid vertical={false} stroke="var(--line)"/><XAxis dataKey="date"/><YAxis domain={[0,100]} unit="%"/><Tooltip/><Legend/>{subjectKeys.map(id=><Line key={id} type="monotone" dataKey={id} name={subjects[id].name} stroke={subjects[id].color} strokeWidth={2}/>)}</LineChart></ResponsiveContainer></div>:<p>Még nincs mért témateljesítmény.</p>}</section>
    <div className="grid2"><section className="card"><div className="cardHead"><h2>Témakörönkénti teljesítmény</h2></div>{topicRows.length?<div className="linkStack">{topicRows.map(t=><a href={`#tananyag/${t.id}`} key={t.id}>{t.title}<strong>{t.correct}/{t.total} · {pct(t.correct,t.total)}%</strong></a>)}</div>:<Empty>A megoldott feladatok témái itt összesülnek.</Empty>}</section>
    <section className="card"><div className="cardHead"><h2>Leggyakoribb hibák</h2></div>{weakest.length?<div className="linkStack">{weakest.map(([id,r])=><a href="#hibanaplo" key={id}>{lookup.get(id)?.text||id}<strong>{r.misses}×</strong></a>)}</div>:<Empty>Még nincs rögzített hiba.</Empty>}</section></div>
    <section className="card"><div className="cardHead"><h2>Korábbi otthoni gyakorlótesztek</h2></div><div className="linkStack">{previous.map(p=><div key={p.title}>{p.title}<strong>{p.correct}/{p.total}</strong></div>)}</div></section>
  </>
}
function download(data:unknown,name:string){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download=name;a.click()
  window.setTimeout(()=>URL.revokeObjectURL(url),2000)
}
export function Settings({state,change,imported,setImported,pdfs,setPdfs,stopTimer}:{state:State;change:Change;imported:Question[];setImported:(q:Question[])=>void;pdfs:LocalPdf[];setPdfs:(p:LocalPdf[])=>void;stopTimer:()=>void}){
  const [notice,setNotice]=useState('')
  const [busy,setBusy]=useState(false)
  const edit=(key:keyof State['settings'],value:string)=>{
    if(!value)return
    change(s=>({...s,settings:{...s.settings,[key]:value}}))
  }
  const upload=(which:'backup'|'bank'|'pdf')=>async (e:ChangeEvent<HTMLInputElement>)=>{
    const f=e.target.files?.[0]
    e.target.value=''
    if(!f)return
    setBusy(true)
    try{
      if(which==='pdf'){
        if(!new TextDecoder().decode(await f.slice(0,5).arrayBuffer()).startsWith('%PDF-'))throw Error('A kiválasztott fájl nem PDF.')
        const next=[...pdfs,{id:crypto.randomUUID(),name:f.name,blob:f.slice(0,f.size,'application/pdf')}]
        await writePdfs(next);setPdfs(next);setNotice('A PDF mentve a helyi könyvtárba.')
      } else {
        const data=JSON.parse(await f.text())
        if(which==='bank'){
          const additional=parseQuestions(data,[...bank,...imported])
          const next=[...imported,...additional]
          await writeBank(next);setImported(next);setNotice(`${additional.length} kérdés importálva.`)
        } else {
          const next=parseState(data?.state??data)
          const nextBank=data?.state?(data.questions?.length?parseQuestions(data.questions,bank):[]):imported
          const ids=new Set([...bank,...nextBank].map(q=>q.id))
          if([...Object.values(next.active),...next.results.map(r=>r.session)].some(s=>s?.ids.some(id=>!ids.has(id)))||next.attempts.some(a=>!ids.has(a.id)))throw Error('A mentéshez szükséges importált kérdések hiányoznak.')
          if(!window.confirm('A jelenlegi tanulási adatokat lecseréled az importált mentésre?'))return
          if(data?.state){await writeBank(nextBank);setImported(nextBank)}
          stopTimer();change(()=>next);setNotice('A mentés visszaállítva.')
        }
      }
    } catch(err){setNotice(err instanceof Error?err.message:'A fájl nem tölthető be.')}
    finally{setBusy(false)}
  }
  const removePdf=async(id:string)=>{
    try{const p=pdfs.filter(x=>x.id!==id);await writePdfs(p);setPdfs(p);setNotice('PDF eltávolítva.')}catch{setNotice('A PDF törlése nem sikerült.')}
  }
  return <>
    <PageTitle title="Beállítások" description="Felkészülési dátumok, megjelenés és helyi adatok."/>
    {notice&&<p className="notice" role="status">{notice}</p>}
    <div className="grid2"><section className="card compact"><span className="metricIcon violet"><CalendarDays size={20}/></span><h2>Dátumok és időzóna</h2><p>Europe/Budapest · a felkészülés hét egymást követő napot fed le.</p><div className="settingFields"><label>Felkészülés kezdete<input type="date" value={state.settings.start} onChange={e=>edit('start',e.target.value)}/></label><label>Vizsganap<input type="date" value={state.settings.examDate} onChange={e=>edit('examDate',e.target.value)}/></label><label>Vizsga kezdete<input type="time" value={state.settings.examTime} onChange={e=>edit('examTime',e.target.value)}/></label></div></section>
      <section className="card compact"><span className="metricIcon amber"><Sun size={20}/></span><h2>Megjelenés</h2><p>A témát az alkalmazás megjegyzi ezen a böngészőn.</p><div className="seg"><button className={state.settings.theme==='light'?'active':''} onClick={()=>edit('theme','light')}><Sun size={17}/> Világos</button><button className={state.settings.theme==='dark'?'active':''} onClick={()=>edit('theme','dark')}><Moon size={17}/> Sötét</button></div></section></div>
    <section className="card compact"><span className="metricIcon blue"><Database size={20}/></span><h2>Biztonsági mentés</h2><p>A mentés tartalmazza a beállításokat, eredményeket, feladatsorokat és importált kérdéseket. A helyi PDF-ek külön könyvtárban maradnak.</p><div className="actions"><button className="primary" onClick={()=>download({state,questions:imported},`vik-zv-mentes-${dateKey()}.json`)}><Download size={17}/> JSON letöltése</button><label className="button fileButton"><FileUp size={17}/> Mentés importálása<input disabled={busy} type="file" accept=".json,application/json" onChange={upload('backup')}/></label><button className="danger" onClick={()=>{if(window.confirm('Visszaállítod a kiinduló állapotot? A helyi tanulási eredmények, jegyzetek és tervek törlődnek.')){stopTimer();change(()=>fresh());setNotice('A kiinduló állapot visszaállítva.')}}}><Trash2 size={16}/> Tanulási adatok törlése</button></div></section>
    <section className="card compact"><span className="metricIcon green"><FileUp size={20}/></span><h2>Helyi tartalom importálása</h2><p>{imported.length} importált kérdés · {pdfs.length} feltöltött PDF. A feltöltött vizsgalap a böngészőből megnyitható.</p><div className="actions"><label className="button fileButton"><FileUp size={17}/> Kérdésbank JSON<input disabled={busy} type="file" accept=".json,application/json" onChange={upload('bank')}/></label><label className="button fileButton"><FileText size={17}/> PDF importálása<input disabled={busy} type="file" accept=".pdf,application/pdf" onChange={upload('pdf')}/></label><button onClick={()=>download([{...bank[0],id:'pelda-sajat-001',text:'Melyik függvény nő gyorsabban hosszú távon?',options:['n²','n log n'],answer:['n²'],explanation:'n² / (n log n) korlátlanul nő.'}],'vik-zv-kerdes-minta.json')}><Download size={17}/> JSON-minta</button></div>
    {pdfs.length>0&&<div className="linkStack mt-4">{pdfs.map(p=><div key={p.id}><span>{p.name}</span><button onClick={()=>{const url=URL.createObjectURL(p.blob);window.open(url,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(url),60000)}}>Megnyitás</button><button aria-label={`${p.name} törlése`} onClick={()=>{if(window.confirm('Törlöd ezt a helyi PDF-et?'))void removePdf(p.id)}}><Trash2 size={16}/></button></div>)}</div>}
    </section>
  </>
}
