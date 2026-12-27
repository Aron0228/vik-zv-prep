import { describe, expect, it } from 'vitest'
import { dayIndex, dateKey, dailyQuiz, earned, examQuestions, expire, finish, fresh, grade, localEpoch, parseQuestions, parseState, presets, reviewSchedule, startSession, type Attempt } from './model'
import { days } from './catalog'
import { bank } from './questions'
const lookup=new Map(bank.map(q=>[q.id,q]))
const time=Date.parse('2026-12-28T15:00:00+01:00')
describe('feladatbank és pontozás',()=>{
  it('ellenőrzi az összes feladat szerkezetét, egyediségét és pontozási kulcsát',()=>{
    expect(bank).toHaveLength(206)
    expect(parseQuestions(bank,[])).toEqual(bank)
    const totals=['alg','bsz','tech','soft','db'].map(s=>bank.filter(q=>q.subject===s).length)
    expect(totals[0]+totals[1]).toBe(66)
    expect(totals.slice(2)).toEqual([50,40,50])
    for(const q of bank){
      expect(earned(q,q.answer),q.id).toBe(q.points)
      expect(earned(q,[]),q.id).toBe(0)
    }
    expect(new Set(bank.map(q=>q.kind)).size).toBe(9)
  })
  it('a többválaszos feladat a halmazt, a sorrendi a sorrendet ellenőrzi',()=>{
    const multi=lookup.get('asym-2')!, order=lookup.get('traversal-3')!, numeric=lookup.get('asym-4')!
    expect(earned(multi,[...multi.answer].reverse())).toBe(multi.points)
    expect(earned(multi,[...multi.answer,'O(n)'])).toBe(0)
    expect(earned(order,[...order.answer].reverse())).toBe(0)
    expect(earned(numeric,['78,0'])).toBe(numeric.points)
    expect(earned(numeric,['78.5'])).toBe(0)
  })
  it('az összes számszerű megoldást újraszámolja',()=>{
    const sum=(xs:number[])=>xs.reduce((a,b)=>a+b,0)
    const range=(n:number)=>Array.from({length:n},(_,i)=>i+1)
    const inv=(xs:number[])=>xs.flatMap((x,i)=>xs.slice(i+1).filter(y=>x>y)).length
    const insertion=(keys:number[],m:number,quadratic=false,used:number[]=[]):number[]=>{
      const occupied=new Set(used)
      return keys.map(k=>{
        let i=0, j=k%m
        while(occupied.has(j)){i++;j=(k+(quadratic?i*i:i))%m}
        occupied.add(j);return j
      })
    }
    const recurrence=(n:number):number=>n===1?1:2*recurrence(n/2)+n
    const bubble=(values:number[])=>{
      const x=[...values];let changes=0
      for(let i=0;i<x.length-1;i++)if(x[i]>x[i+1]){[x[i],x[i+1]]=[x[i+1],x[i]];changes++}
      return changes
    }
    const computed:Record<string,number>={
      'asym-4':sum(range(12)),'asym-7':range(5).filter(i=>3**(i-1)<81).length,
      'search-2':Math.floor(Math.log2(31))+1,'sort-4':inv([4,1,3,2]),'sort-5':bubble([5,1,4,2,3]),
      'hash-1':insertion([7,18,29],11).at(-1)!,'hash-2':insertion([17],13,true,[4,5])[0],
      'trees-2':range(9).length-1,'traversal-4':new Set(['ABC','ABC','ABC','D','E']).size,
      'paths-2':Math.min(6+4,2+1+4,2+8,6+1+8),'paths-4':sum([1,2,3]),
      'matching-2':new Set([1,2]).size,
      'count-1':8*7*6/6,'count-2':5**3,'count-3':2**6-1,'count-4':range(60).filter(i=>i%4===0||i%6===0).length,
      'design-2':recurrence(8),'structure-5':sum([3,8,5,13]),'threads-3':5+1,
      'management-3':Math.max(3+7,4+2+5),
      'sql-3':[4,null,4,9].filter(n=>n!==null).length,'sql-6':sum([3,0].map(n=>Math.max(1,n))),
      'storage-1':Math.floor(4096/180),'storage-2':Math.ceil(1100/23),'storage-3':Math.ceil(299/Math.floor(1000/24)),
      'optimization-2':3*4,'optimization-3':18+Math.ceil(18/(8-2))*50,'optimization-8':Math.round(400*.25*.4),
    }
    const numeric=bank.filter(q=>q.kind==='numeric')
    expect(Object.keys(computed).sort()).toEqual(numeric.map(q=>q.id).sort())
    for(const q of numeric)expect(earned(q,[String(computed[q.id])]),q.id).toBe(q.points)
  })
  it('a záróvizsga százalékos határain a jobb érdemjegyet adja',()=>{
    expect([0,17,18,22,23,26,27,31,32,45].map(n=>grade(n))).toEqual([1,1,2,2,3,3,4,4,5,5])
    expect([39,40,49,50,59,60,69,70].map(n=>grade(n,100))).toEqual([1,2,2,3,3,4,4,5])
  })
  it('nyolc egyedi, megfelelő súlyú feladatsort ad és kerüli a látott kérdéseket',()=>{
    expect(presets.length).toBe(8)
    expect(new Set(presets.map(p=>p.questions.map(q=>q.id).sort().join(','))).size).toBe(8)
    for(const list of [...presets.map(p=>p.questions),examQuestions(bank,new Set(),1)]){
      const scores=['algorithm','soft','tech','db'].map(id=>list.filter(q=>id==='algorithm'?['alg','bsz'].includes(q.subject):q.subject===id).reduce((a,q)=>a+q.points,0))
      expect(scores).toEqual([15,10,10,10])
      expect(new Set(list.map(q=>q.id)).size).toBe(list.length)
    }
    const seen=new Set(presets[0].questions.map(q=>q.id))
    expect(examQuestions(bank,seen,1).filter(q=>seen.has(q.id))).toHaveLength(0)
  })
})
describe('ismétlés és tartós mentés',()=>{
  const attempt=(earned:number,at=time,uncertain=false):Attempt=>({id:'asym-1',at,mode:'practice',day:0,value:['x'],earned,max:1,uncertain})
  it('budapesti napokra számol',()=>{
    expect(dateKey(Date.parse('2026-12-27T23:15:00Z'))).toBe('2026-12-28')
    expect(dayIndex('2026-12-28',time)).toBe(0)
    expect(new Date(localEpoch('2027-01-04','11:00')).toISOString()).toBe('2027-01-04T10:00:00.000Z')
    expect(new Date(localEpoch('2027-07-04','11:00')).toISOString()).toBe('2027-07-04T09:00:00.000Z')
  })
  it('hibát aznapra, helyes próbát egy vagy három napra ütemez',()=>{
    const due=(...a:Attempt[])=>reviewSchedule(a).get('asym-1')?.due
    expect(due(attempt(0))).toBe('2026-12-28')
    expect(due(attempt(1))).toBe('2026-12-29')
    expect(due(attempt(1),attempt(1,time+24*60*60*1000))).toBe('2027-01-01')
    expect(due(attempt(1,time,true))).toBe('2026-12-28')
    expect(reviewSchedule([attempt(0),attempt(1)]).get('asym-1')?.lastMiss?.earned).toBe(0)
  })
  it('minden napra 25 egyedi kérdést ad a meghatározott arányban',()=>{
    for(let d=0;d<7;d++){
      const list=dailyQuiz(d,bank,[attempt(0)],time+d*60)
      expect(list).toHaveLength(25)
      expect(new Set(list.map(q=>q.id)).size).toBe(25)
      expect(list.filter(q=>days[d].topics.includes(q.topic))).toHaveLength(d===0?25:15)
      expect(list[0].id).not.toBe('asym-1')
      expect(fresh().plans[d].reduce((a,t)=>a+t.minutes,0)).toBeLessThanOrEqual(480)
    }
  })
  it('félbehagyott vizsga állapotát és határidejét megőrzi, lejáratkor egyszer értékel',()=>{
    const state=fresh()
    const exam=startSession('exam','Próba',presets[0].questions,0,state,time)
    exam.index=2;exam.flags=[exam.ids[0]]
    exam.answers[exam.ids[0]]=lookup.get(exam.ids[0])!.answer
    state.active.exam=exam
    const restored=parseState(JSON.parse(JSON.stringify(state)))
    expect(restored).toEqual(state)
    expect(expire(restored,lookup,exam.deadline!-1)).toEqual(restored)
    const ended=expire(restored,lookup,exam.deadline!+999)
    expect(ended.active.exam).toBeUndefined()
    expect(ended.results[0]).toMatchObject({at:exam.deadline,max:45,score:lookup.get(exam.ids[0])!.points})
    expect(expire(ended,lookup,exam.deadline!+1000)).toEqual(ended)
  })
  it('beadáskor nem kettőzi az ellenőrzött gyakorlókérdéseket',()=>{
    const state=fresh(), q=lookup.get('asym-1')!
    const session=startSession('practice','Teszt',[q],0,state,time)
    session.checked=[q.id];state.active.practice=session;state.attempts=[attempt(0)]
    expect(finish(state,'practice',lookup,time).attempts).toHaveLength(1)
    expect(()=>parseState({...state,version:2})).toThrow()
    expect(()=>parseState({...state,plans:[[]]})).toThrow()
    expect(()=>parseQuestions([q],[q])).toThrow()
  })
})
