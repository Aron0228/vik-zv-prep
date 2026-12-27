import { days, presetNames, previous, subjects, type Task, type Subject } from './catalog'
import { lessons } from './lessons'
import { bank, kindLabels, origins, type Question } from './questions'
export const SAVE_KEY = 'vik-zv-prep.v1'
export const MINUTE = 60_000
export const DAY = 86_400_000
const zone = 'Europe/Budapest'
const dateOrder = new Intl.DateTimeFormat('sv-SE', {timeZone:zone, year:'numeric', month:'2-digit', day:'2-digit'})
export const dateKey = (time = Date.now()) => dateOrder.format(time)
export const addDays = (date:string, count:number) => new Date(Date.parse(date)+count*DAY).toISOString().slice(0,10)
export const displayDate = (date:string, full=false) => new Intl.DateTimeFormat('hu-HU',{timeZone:zone,year:full?'numeric':undefined,month:'long',day:'numeric'}).format(new Date(date.length===10 ? date+'T12:00:00Z' : date))
export function localEpoch(date:string, time:string) {
  const local = Date.parse(date+'T'+time+':00Z')
  const parts = new Intl.DateTimeFormat('en-GB',{timeZone:zone,timeZoneName:'shortOffset'}).formatToParts(local)
  const offset = parts.find(p=>p.type==='timeZoneName')?.value.match(/([+-])(\d+)(?::(\d+))?/)
  return offset ? local - (offset[1]==='+'?1:-1)*(Number(offset[2])*60+Number(offset[3]||0))*MINUTE : local
}
export type Attempt = {id:string; at:number; day:number; value:string[]; earned:number; max:number; uncertain:boolean; mode:Mode}
export type Mode = 'practice'|'quiz'|'exam'
export type Session = {id:string; title:string; mode:Mode; day:number; ids:string[]; repeated:string[]; index:number; answers:Record<string,string[]>; uncertain:string[]; flags:string[]; hints:string[]; checked:string[]; started:number; deadline:number|null}
export type Result = {session:Session; at:number; score:number; max:number}
export type Study = {date:string; day:number; task:string; seconds:number}
export type State = {version:1; settings:{start:string; examDate:string; examTime:string; theme:'light'|'dark'}; plans:Task[][]; attempts:Attempt[]; results:Result[]; active:Partial<Record<Mode,Session>>; notes:Record<string,string>; study:Study[]; lastLesson?:string}
function initialPlan(day:number):Task[] {
  const topicTasks = days[day].topics.map((id,i)=>({id:id+'-'+day,title:lessons[id].title,minutes:day===6?25:i===0?45:50,kind:'lesson' as const,topic:id,done:false}))
  const task = (kind:Task['kind'],title:string,minutes:number) => ({id:`${kind}-${day}`,title,minutes,kind,done:false})
  if(day>=5) return [
    task('exam',day===5?'Teljes próbavizsga · 1. sor':'Teljes próbavizsga · 2. sor',120),
    task('errors','Hibajavítás és célzott ismétlés',50),...topicTasks.map(t=>({...t,minutes:27})),
    task('practice','Vegyes gyakorlás',35),task('quiz','Napi zárókvíz',35),task('break','Tervezett szünetek',55),
  ]
  return [...topicTasks,task('practice',day===0?'Speciális rendezések és hash · gyakorlás':'Célzott gyakorlás és ismétlés',40),task('quiz','Napi zárókvíz',35),task('break','Tervezett szünetek',50)]
}
export function fresh():State {
  return {version:1,settings:{start:'2026-12-28',examDate:'2027-01-04',examTime:'11:00',theme:'light'},plans:days.map((_,i)=>initialPlan(i)),attempts:[],results:[],active:{},notes:{},study:[]}
}
export const grade = (score:number,max=45) => max<=0?1:score*100>=70*max?5:score*100>=60*max?4:score*100>=50*max?3:score*100>=40*max?2:1
export const pct = (n:number,d:number) => d ? Math.round(n*100/d) : 0
export const duration = (seconds:number) => {
  const h=Math.floor(seconds/3600), m=Math.floor(seconds/60)%60
  return h ? `${h} óra ${m} perc` : `${m} perc`
}
export const clock = (s:number) => {
  const count = Math.max(0,Math.floor(s))
  return [Math.floor(count/3600),Math.floor(count/60)%60,count%60].map(x=>String(x).padStart(2,'0')).join(':')
}
export const planProgress = (tasks:Task[]) => pct(tasks.filter(t=>t.done).length,tasks.length)
export const dayIndex = (start:string, now=Date.now()) => Math.round((Date.parse(dateKey(now))-Date.parse(start))/DAY)
export const dayTotals = (state:State, day:number) => state.study.filter(x=>x.day===day).reduce((a,x)=>a+x.seconds,0)
const normalize = (s:string) => s.trim().normalize('NFC')
export function earned(q:Question, value:string[]) {
  if(q.kind==='numeric') {
    const n = (v:string) => /^[-+]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(v.trim()) ? Number(v.trim().replace(',','.')) : NaN
    return value.length===1 && q.answer.some(a=>n(a)===n(value[0])) ? q.points : 0
  }
  const supplied = value.map(normalize), expected = q.answer.map(normalize)
  if(q.kind!=='order'){ supplied.sort(); expected.sort() }
  return supplied.length===expected.length && expected.every((x,i)=>x===supplied[i]) ? q.points : 0
}
export function attemptFor(q:Question,s:Session,at:number):Attempt {
  const value = s.answers[q.id] || []
  return {id:q.id,at,day:s.day,value,earned:earned(q,value),max:q.points,uncertain:s.uncertain.includes(q.id),mode:s.mode}
}
export function sessionStats(s:Session, lookup:Map<string,Question>) {
  return s.ids.reduce((acc,id)=>{
    const q=lookup.get(id)
    return q ? {score:acc.score+earned(q,s.answers[id]||[]),max:acc.max+q.points} : acc
  },{score:0,max:0})
}
export function finish(state:State, mode:Mode, lookup:Map<string,Question>, now:number):State {
  const s=state.active[mode]
  if(!s)return state
  const at=s.deadline?Math.min(s.deadline,now):now
  const items=s.ids.filter(id=>!s.checked.includes(id)).flatMap(id=>{const q=lookup.get(id); return q?[attemptFor(q,s,at)]:[]})
  const active={...state.active}
  delete active[mode]
  return {...state,active,attempts:[...state.attempts,...items],results:[...state.results,{session:s,at,...sessionStats(s,lookup)}]}
}
export function expire(state:State, lookup:Map<string,Question>, now=Date.now()) {
  const exam=state.active.exam
  return exam?.deadline && now>=exam.deadline ? finish(state,'exam',lookup,now) : state
}
export function reviewSchedule(attempts:Attempt[]) {
  const map=new Map<string,{due:string;streak:number;misses:number;last:Attempt;lastMiss?:Attempt}>()
  for (const a of [...attempts].sort((a,b)=>a.at-b.at)) {
    const old=map.get(a.id)
    const good=a.earned===a.max
    const streak=good?(old?.streak||0)+1:0
    const gap=!good || a.uncertain ? 0 : streak>1?3:1
    map.set(a.id,{due:addDays(dateKey(a.at),gap),streak,misses:(old?.misses||0)+Number(!good),last:a,lastMiss:good?old?.lastMiss:a})
  }
  return map
}
export function aggregate(attempts:Attempt[]) {
  return {correct:attempts.filter(x=>x.earned===x.max).length,total:attempts.length}
}
export function overall(state:State) {
  const data=aggregate(state.attempts)
  return {correct:data.correct+previous.reduce((a,x)=>a+x.correct,0),total:data.total+previous.reduce((a,x)=>a+x.total,0)}
}
function random(seed:number) {
  return () => {seed=(Math.imul(seed,1664525)+1013904223)|0; return (seed>>>0)/2**32}
}
function shuffled<T>(items:T[],rand:()=>number) {
  const out=[...items]
  for(let i=out.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
  return out
}
export function dailyQuiz(day:number, all:Question[], attempts:Attempt[], now=Date.now()) {
  const review=reviewSchedule(attempts)
  const prior=new Set(days.slice(0,day).flatMap(d=>d.topics))
  const current=new Set(days[day].topics)
  const map=new Map(all.map(q=>[q.id,q]))
  const grouped=new Map<string,Attempt[]>()
  attempts.forEach(a=>{const topic=map.get(a.id)?.topic;if(topic)grouped.set(topic,[...(grouped.get(topic)||[]),a])})
  const today=dateKey(now)
  const last=[...attempts].sort((a,b)=>b.at-a.at)[0]?.id
  const score=(q:Question)=>{
    const r=review.get(q.id), history=grouped.get(q.topic)||[]
    const hit=aggregate(history)
    const age=history.length?Math.max(0,dayIndex(dateKey(Math.max(...history.map(a=>a.at))),now)):3
    return (r?.streak===0?10:0)+(r?.last.uncertain?9:0)+(r&&r.due<=today?7:0)+(hit.total?(1-hit.correct/hit.total)*8:4)+Math.min(age,10)+(day===6?(5-subjects[q.subject].initial):0)
  }
  const ranked=shuffled(all,random(now)).sort((a,b)=>score(b)-score(a))
  const todayPool=ranked.filter(q=>current.has(q.topic))
  const oldPool=ranked.filter(q=>prior.has(q.topic)&&!current.has(q.topic))
  const first=day===0 ? todayPool.slice(0,25) : [...todayPool.slice(0,15),...oldPool.slice(0,10)]
  const ids=new Set(first.map(q=>q.id))
  const selected=[...first,...ranked.filter(q=>!ids.has(q.id)&&(current.has(q.topic)||prior.has(q.topic)))].slice(0,25)
  const result=shuffled(selected,random(now+1))
  if(result[0]?.id===last&&result.length>1)[result[0],result[1]]=[result[1],result[0]]
  return result
}
const blocks:{subjects:Subject[];target:number}[] = [{subjects:['alg','bsz'],target:15},{subjects:['soft'],target:10},{subjects:['tech'],target:10},{subjects:['db'],target:10}]
export function examQuestions(all:Question[], seen:Set<string>, seed:number) {
  const rng=random(seed)
  return blocks.flatMap(block=>{
    const candidates=shuffled(all.filter(q=>block.subjects.includes(q.subject)),rng).sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id)))
    const best=new Map<number,{items:Question[]; repeats:number}>([[0,{items:[],repeats:0}]])
    for(const q of candidates) for(let score=block.target-q.points;score>=0;score--){
      const before=best.get(score)
      if(!before)continue
      const next=score+q.points, repeats=before.repeats+Number(seen.has(q.id))
      if(!best.has(next)||repeats<best.get(next)!.repeats)best.set(next,{items:[...before.items,q],repeats})
    }
    return best.get(block.target)?.items||[]
  })
}
export const presets = presetNames.map((name,i)=>({name,questions:examQuestions(bank,new Set(),173+i*7103)}))
export function startSession(mode:Mode, title:string, questions:Question[], day:number, state:State, now=Date.now()):Session {
  const seen=new Set(state.attempts.map(a=>a.id))
  return {id:crypto.randomUUID(),mode,title,day,ids:questions.map(q=>q.id),repeated:questions.filter(q=>seen.has(q.id)).map(q=>q.id),index:0,answers:{},uncertain:[],flags:[],hints:[],checked:[],started:now,deadline:mode==='exam'?now+120*MINUTE:null}
}
const object = (x:unknown): x is Record<string,unknown> => !!x&&typeof x==='object'&&!Array.isArray(x)
const str = (x:unknown): x is string => typeof x==='string'
const nonEmpty = (x:unknown): x is string => str(x)&&x.trim().length>0
const strings = (x:unknown): x is string[] => Array.isArray(x)&&x.every(str)
const integer = (x:unknown,min:number,max:number): x is number => typeof x==='number'&&Number.isInteger(x)&&x>=min&&x<=max
const stamp=(x:unknown)=>integer(x,0,8.64e15)
const validDate=(x:unknown)=>str(x)&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x
const record=(x:unknown,test:(x:unknown)=>boolean)=>object(x)&&Object.values(x).every(test)
const validMode=(x:unknown)=>x==='practice'||x==='quiz'||x==='exam'
const validTask=(x:unknown)=>object(x)&&nonEmpty(x.id)&&nonEmpty(x.title)&&integer(x.minutes,1,480)&&str(x.kind)&&['lesson','practice','quiz','exam','errors','break'].includes(x.kind)&&typeof x.done==='boolean'&&(x.topic===undefined||(str(x.topic)&&Object.hasOwn(lessons,x.topic)))
const validAttempt=(x:unknown)=>object(x)&&nonEmpty(x.id)&&stamp(x.at)&&integer(x.day,0,6)&&strings(x.value)&&integer(x.max,1,45)&&integer(x.earned,0,x.max)&&typeof x.uncertain==='boolean'&&validMode(x.mode)
const validSession=(x:unknown)=>object(x)&&nonEmpty(x.id)&&nonEmpty(x.title)&&validMode(x.mode)&&integer(x.day,0,6)&&strings(x.ids)&&x.ids.length>0&&new Set(x.ids).size===x.ids.length&&integer(x.index,0,x.ids.length-1)&&record(x.answers,strings)&&[x.repeated,x.uncertain,x.flags,x.hints,x.checked].every(v=>strings(v)&&v.every(id=>(x.ids as string[]).includes(id)))&&stamp(x.started)&&(x.mode==='exam' ? stamp(x.deadline)&&Number(x.deadline)>Number(x.started) : x.deadline===null)
const validResult=(x:unknown)=>object(x)&&validSession(x.session)&&stamp(x.at)&&integer(x.max,1,100000)&&integer(x.score,0,x.max)
const validStudy=(x:unknown)=>object(x)&&validDate(x.date)&&integer(x.day,0,6)&&str(x.task)&&integer(x.seconds,0,100000000)
export function parseState(data:unknown):State {
  if(!object(data)||data.version!==1)throw Error('Ismeretlen mentési verzió.')
  const s=data.settings
  if(!object(s)||!validDate(s.start)||!validDate(s.examDate)||!str(s.examTime)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.examTime)||(s.theme!=='light'&&s.theme!=='dark'))throw Error('Érvénytelen beállítások.')
  const {plans,attempts,results,active,notes,study,lastLesson}=data
  if(!Array.isArray(plans)||plans.length!==7||!plans.every(p=>Array.isArray(p)&&p.every(validTask)&&new Set(p.map(x=>x.id)).size===p.length)||
    !Array.isArray(attempts)||!attempts.every(validAttempt)||!Array.isArray(results)||!results.every(validResult)||
    !object(active)||!Object.entries(active).every(([mode,value])=>validMode(mode)&&validSession(value)&&object(value)&&value.mode===mode)||
    !record(notes,str)||!Array.isArray(study)||!study.every(validStudy)||(lastLesson!==undefined&&(!str(lastLesson)||!Object.hasOwn(lessons,lastLesson))))throw Error('A mentés sérült vagy hiányos.')
  return data as unknown as State
}
export function parseQuestions(data:unknown, existing:Question[]):Question[] {
  if(!Array.isArray(data)||!data.length)throw Error('A kérdésbank egy nem üres JSON tömb.')
  const ids=new Set(existing.map(q=>q.id)), prompts=new Set(existing.map(q=>q.text.trim().toLocaleLowerCase('hu')))
  return data.map((q,i)=>{
    const fail=()=>{throw Error(`Érvénytelen vagy duplikált kérdés a(z) ${i+1}. sorban.`)}
    if(!object(q)||!str(q.id)||!/^[-a-zA-Z0-9_]+$/.test(q.id)||ids.has(q.id)||!str(q.topic)||!Object.hasOwn(lessons,q.topic)||q.subject!==lessons[q.topic].subject||
      !nonEmpty(q.text)||prompts.has(q.text.trim().toLocaleLowerCase('hu'))||!str(q.kind)||!Object.hasOwn(kindLabels,q.kind)||!strings(q.options)||!strings(q.answer)||!q.answer.length||
      !q.answer.every(nonEmpty)||!q.options.every(nonEmpty)||new Set(q.options).size!==q.options.length||new Set(q.answer).size!==q.answer.length||
      !nonEmpty(q.explanation)||!nonEmpty(q.hint)||!integer(q.points,1,15)||!integer(q.difficulty,1,3)||!str(q.source)||!/^https?:\/\/[^\s]+$/.test(q.source)||!str(q.origin)||!Object.hasOwn(origins,q.origin)||
      (q.code!==undefined&&!str(q.code))||(q.figure!==undefined&&(!str(q.figure)||!['uml','tree','graph'].includes(q.figure))))return fail()
    if(q.kind==='code'&&!nonEmpty(q.code)||q.kind==='diagram'&&!nonEmpty(q.figure))return fail()
    const options=q.options
    if(q.kind==='numeric' ? options.length!==0||q.answer.some(a=>!/^[-+]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(a.trim())) :
      q.kind==='match' ? q.options.length!==q.answer.length*2||q.answer.some(a=>{const pair=a.split(' → ');return pair.length!==2||!options.includes(pair[0])||!options.includes(pair[1])}) :
      q.options.length<2||q.answer.some(a=>!options.includes(a))||(['single','boolean','relation','code','diagram'].includes(q.kind)&&q.answer.length!==1)||(q.kind==='order'&&q.answer.length!==q.options.length))return fail()
    ids.add(q.id);prompts.add(q.text.trim().toLocaleLowerCase('hu'))
    return q as unknown as Question
  })
}
