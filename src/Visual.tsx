import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, Play, Pause } from 'lucide-react'
type Edge = [string,string,number?]
type Node = [string,number,number]
const graphNodes:Node[]=[['A',72,99],['B',212,50],['C',212,148],['D',355,99]]
const graphEdges:Edge[]=[['A','B',4],['A','C',2],['B','D',3],['C','D',6],['B','C',1]]
type Frame={title:string; values?:number[]; focus?:number[]; nodes?:Node[]; edges?:Edge[]; visited?:string[]; selected?:Edge[]; text?:string}
function sorting(type:string, start:number[]):Frame[] {
  const arr=[...start], frames:Frame[]=[{title:'Kiinduló tömb',values:[...arr]}]
  const snap=(title:string,focus:number[])=>frames.push({title,values:[...arr],focus})
  if(type==='Beszúrásos') {
    for(let i=1;i<arr.length;i++){
      const v=arr[i];let j=i
      while(j>0&&arr[j-1]>v){arr[j]=arr[j-1];j--}
      arr[j]=v;snap(`${v} beszúrása a rendezett előtagba`,[j,i])
    }
  } else if(type==='Gyorsrendezés'){
    function recurse(lo:number,hi:number){
      if(lo>=hi)return
      let i=lo;const p=arr[hi]
      for(let j=lo;j<hi;j++)if(arr[j]<=p){[arr[i],arr[j]]=[arr[j],arr[i]];i++}
      ;[arr[i],arr[hi]]=[arr[hi],arr[i]]
      snap(`Partíció a(z) ${p} pivot körül`,[i])
      recurse(lo,i-1);recurse(i+1,hi)
    }
    recurse(0,arr.length-1)
  } else if(type==='Összefésüléses'){
    function merge(lo:number,hi:number){
      if(lo>=hi)return
      const mid=Math.floor((lo+hi)/2)
      merge(lo,mid);merge(mid+1,hi)
      const l=arr.slice(lo,mid+1),r=arr.slice(mid+1,hi+1)
      for(let i=lo;i<=hi;i++)arr[i]=!r.length||(l.length&&l[0]<=r[0])?l.shift()!:r.shift()!
      snap(`Összefésült tartomány: ${lo}–${hi}`,[lo,hi])
    }
    merge(0,arr.length-1)
  } else if(type==='Radix'){
    const max=Math.max(...arr)
    for(let exp=1;exp<=max;exp*=10){
      const buckets=Array.from({length:10},()=>[] as number[])
      arr.forEach(n=>buckets[Math.floor(n/exp)%10].push(n))
      arr.splice(0,arr.length,...buckets.flat())
      snap(`Stabil elosztás, helyiérték: ${exp}`,[])
    }
  } else if(type==='Ládarendezés'){
    const buckets=new Map<number,number[]>()
    arr.forEach(n=>{const key=Math.floor(n/10);buckets.set(key,[...(buckets.get(key)||[]),n])})
    const entries=[...buckets.entries()].sort((a,b)=>a[0]-b[0])
    arr.splice(0,arr.length,...entries.flatMap(([,items])=>items))
    snap('A kulcsok tízes intervallumok szerinti ládákba kerülnek',[])
    let offset=0
    for(const [key,items] of entries){
      arr.splice(offset,items.length,...items.sort((a,b)=>a-b))
      snap(`A(z) ${key*10}–${key*10+9} láda rendezése`,[offset,offset+items.length-1])
      offset+=items.length
    }
  } else {
    for(let end=arr.length-1;end>0;end--)for(let i=0;i<end;i++)
      if(arr[i]>arr[i+1]){[arr[i],arr[i+1]]=[arr[i+1],arr[i]];snap('Szomszédos inverzió cseréje',[i,i+1])}
  }
  frames.push({title:'Rendezett tömb',values:[...arr]})
  return frames
}
function graph(mode:string):Frame[] {
  const frames:Frame[]=[{title:'Kiinduló gráf',nodes:graphNodes,edges:graphEdges}]
  const visited:string[]=[],selected:Edge[]=[]
  const snap=(title:string,text?:string)=>frames.push({title,nodes:graphNodes,edges:graphEdges,visited:[...visited],selected:[...selected],text})
  if(mode==='Kruskal'){
    const components:Record<string,string>={A:'A',B:'B',C:'C',D:'D'}
    for(const e of [...graphEdges].sort((a,b)=>a[2]!-b[2]!)){
      const [u,v]=e,a=components[u],b=components[v]
      if(a===b)snap(`${u}–${v} kimarad, mert kört zárna`)
      else {Object.keys(components).forEach(n=>{if(components[n]===b)components[n]=a});selected.push(e);snap(`${u}–${v} bekerül`)}
    }
  } else if(mode==='Dijkstra'){
    const d:Record<string,number>={A:0,B:Infinity,C:Infinity,D:Infinity}, parent:Record<string,Edge>={}
    while(visited.length<graphNodes.length){
      const u=Object.keys(d).filter(n=>!visited.includes(n)).sort((a,b)=>d[a]-d[b])[0]
      visited.push(u);if(parent[u])selected.push(parent[u])
      for(const e of graphEdges){const v=e[0]===u?e[1]:e[1]===u?e[0]:'';if(v&&d[u]+e[2]!<d[v]){d[v]=d[u]+e[2]!;parent[v]=e}}
      snap(`${u} véglegesítése és relaxálás`,Object.entries(d).map(([v,n])=>v+' '+(Number.isFinite(n)?n:'∞')).join('  ·  '))
    }
  } else {
    const seen=new Set<string>()
    const pending=['A']; seen.add('A')
    while(pending.length){
      const u=pending.shift()!;visited.push(u)
      const neighbors=graphEdges.flatMap(e=>e[0]===u?[e[1]]:e[1]===u?[e[0]]:[]).sort().filter(n=>!(mode==='DFS'?visited.includes(n):seen.has(n)))
      if(mode==='DFS'){
        pending.unshift(...neighbors)
        for(let i=pending.length-1;i>=0;i--)if(pending.indexOf(pending[i])!==i)pending.splice(i,1)
      } else { neighbors.forEach(n=>seen.add(n));pending.push(...neighbors) }
      snap(`${u} feldolgozása`,`Következik: ${pending.join(', ')||'kész'}`)
    }
  }
  return frames
}
function tree(inputs:number[]):Frame[] {
  const nodes:Node[]=[], edges:Edge[]=[]
  const children:Record<string,Record<string,Node>>={}
  return inputs.map((n,i)=>{
    const label=String(n)
    if(i===0)nodes.push([label,215,32])
    else {
      let cur=nodes[0], dx=107
      for(;;){
        const branch=n<Number(cur[0])?'L':'R'
        const kids=(children[cur[0]]??={})
        if(kids[branch]){cur=kids[branch];dx/=2;continue}
        const node:Node=[label,cur[1]+(branch==='L'?-dx:dx),cur[2]+38]
        kids[branch]=node;nodes.push(node);edges.push([cur[0],label]);break
      }
    }
    return {title:`${label} beszúrása`,nodes:[...nodes],edges:[...edges],visited:[label]}
  })
}
export function Diagram({kind,frame}:{kind:string;frame?:Frame}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current
    const c=canvas?.getContext('2d')
    if(!canvas||!c)return
    c.scale(1,1);c.clearRect(0,0,430,210)
    const purple='#6848c5', text='#24203c'
    c.lineWidth=2;c.strokeStyle=purple;c.fillStyle=text;c.textAlign='center';c.font='600 15px system-ui'
    if(kind==='uml'){
      const box=(x:number,label:string,field:string)=>{
        c.fillStyle='#fff';c.fillRect(x,58,128,85);c.strokeStyle=purple;c.strokeRect(x,58,128,85)
        c.beginPath();c.moveTo(x,91);c.lineTo(x+128,91);c.stroke()
        c.fillStyle=text;c.fillText(label,x+64,80);c.font='13px system-ui';c.fillText(field,x+64,116);c.font='600 15px system-ui'
      }
      box(36,'Rendelés','+ azonosító: int');box(266,'Tétel','+ mennyiség: int')
      c.beginPath();c.moveTo(164,103);c.lineTo(266,103);c.stroke()
      c.fillStyle=purple;c.beginPath();c.moveTo(164,103);c.lineTo(174,96);c.lineTo(184,103);c.lineTo(174,110);c.closePath();c.fill()
      c.fillText('1',190,86);c.fillText('1..*',245,86);return
    }
    if(frame?.values){
      const max=Math.max(1,...frame.values), step=360/frame.values.length
      frame.values.forEach((v,i)=>{
        const h=12+v/max*125,x=35+i*step
        c.fillStyle=frame.focus?.includes(i)?purple:'#b6a2f1'
        c.beginPath();c.roundRect(x,160-h,step-8,h,6);c.fill()
        c.fillStyle=text;c.fillText(String(v),x+(step-8)/2,184)
      })
      return
    }
    const example=kind==='tree'?tree([8,4,12,10]).at(-1):undefined
    const nodes=frame?.nodes||example?.nodes||graphNodes,edges=frame?.edges||example?.edges||graphEdges
    for(const e of edges){
      const a=nodes.find(n=>n[0]===e[0])!,b=nodes.find(n=>n[0]===e[1])!
      c.strokeStyle=frame?.selected?.includes(e)?purple:'#a99ec6';c.lineWidth=frame?.selected?.includes(e)?4:2
      c.beginPath();c.moveTo(a[1],a[2]);c.lineTo(b[1],b[2]);c.stroke()
      if(e[2]!==undefined&&frame){c.fillStyle=text;c.fillText(String(e[2]),(a[1]+b[1])/2+10,(a[2]+b[2])/2-7)}
    }
    for(const n of nodes){
      const on=frame?.visited?.includes(n[0])
      c.fillStyle=on?purple:'#fff';c.strokeStyle=purple;c.lineWidth=2
      c.beginPath();c.arc(n[1],n[2],16,0,2*Math.PI);c.fill();c.stroke()
      c.fillStyle=on?'#fff':text;c.fillText(n[0],n[1],n[2]+5)
    }
  },[kind,frame])
  const label=kind==='uml'?'Rendelés 1 — kompozíció — 1..* Tétel':frame?.values?frame.values.join(', '):kind==='tree'?(frame?.edges?.map(e=>e.join('–')).join(', ')||'A 8 gyerekei 4 és 12. A 12 bal gyereke 10.'):'Gráf: A–B, A–C, B–D, C–D, B–C'
  return <canvas aria-label={label} role="img" className="diagram" ref={ref} width={430} height={210}>{label}</canvas>
}
export function Visual({kind}:{kind:string}) {
  const modes=kind==='sort'?['Buborék','Beszúrásos','Gyorsrendezés','Összefésüléses','Radix','Ládarendezés']:kind==='paths'?['Dijkstra','Kruskal']:kind==='traversal'?['BFS','DFS']:kind==='hash'?['Lineáris','Kvadratikus']:[]
  const [mode,setMode]=useState(modes[0]||'')
  const [step,setStep]=useState(0)
  const [play,setPlay]=useState(false)
  const [input,setInput]=useState('')
  const [values,setValues]=useState(kind==='tree'?[8,4,12,10]:[34,12,46,15,23,11])
  const [table,setTable]=useState<(number|string|null)[]>(Array(7).fill(null))
  const [message,setMessage]=useState('')
  const frames=kind==='sort'?sorting(mode,values):kind==='tree'?tree(values):kind==='traversal'||kind==='paths'?graph(mode):[]
  const last=frames.length-1
  useEffect(()=>{
    if(!play||step>=last)return
    const id=window.setTimeout(()=>setStep(step+1),900)
    return ()=>window.clearTimeout(id)
  },[play,step,last])
  if(kind==='uml')return <Diagram kind="uml"/>
  if(kind==='threads'||kind==='transactions'){
    const data=kind==='threads'?
      [['T1: x olvasása (0)','T2: x olvasása (0)','T1: x írása (1)','T2: x írása (1)'],['T1: zár, növelés (1), feloldás','T2: zár, növelés (2), feloldás']]:
      [['T1: W(X)','T2: R(X) → T1 → T2','T2: W(Y)','T1: R(Y) → T2 → T1, ciklus'],['T1: W(X)','T1: COMMIT','T2: R(X), majd W(Y)','T2: COMMIT, T1 → T2']]
    const safe=mode==='Védett'
    const list=data[Number(safe)]
    return <div className="simulation"><div className="seg"><button className={!safe?'active':''} onClick={()=>{setMode('');setStep(0)}}>Átlapolás</button><button className={safe?'active':''} onClick={()=>{setMode('Védett');setStep(0)}}>Soros végrehajtás</button></div><ol className="timeline">{list.map((line,i)=><li className={i<=step?'shown':''} key={line}>{i<=step?line:'Várakozik'}</li>)}</ol><StepControls step={step} last={list.length-1} setStep={setStep}/></div>
  }
  if(kind==='hash'){
    const operate=(remove:boolean)=>{
      if(!/^\d+$/.test(input)||!Number.isSafeInteger(Number(input))){setMessage('Adj meg egy nemnegatív egész kulcsot.');return}
      const n=Number(input), seen=new Set<number>()
      let tomb=-1
      for(let i=0;i<7;i++){
        const j=(n%7+(mode==='Kvadratikus'?i*i:i))%7
        if(seen.has(j))break
        seen.add(j)
        if(table[j]===n){
          if(remove){setTable(t=>t.map((v,k)=>k===j?'†':v));setMessage(`Törlés a(z) ${j}. rekeszből. Próbák: ${[...seen].join(' → ')}.`)}
          else setMessage('Ez a kulcs már szerepel.')
          return
        }
        if(table[j]==='†'&&tomb<0)tomb=j
        if(table[j]===null){if(tomb<0)tomb=j;break}
      }
      if(remove||tomb<0){setMessage(`Nincs ${remove?'ilyen kulcs':'elérhető rekesz'}. Próbák: ${[...seen].join(' → ')}.`);return}
      setTable(t=>t.map((v,k)=>k===tomb?n:v))
      setMessage(`Beszúrás a(z) ${tomb}. rekeszbe. Próbák: ${[...seen].join(' → ')}.`)
    }
    return <div className="simulation"><label>Próbasorozat <select value={mode} onChange={e=>{setMode(e.target.value);setTable(Array(7).fill(null));setMessage('Új tábla.')}}>{modes.map(m=><option key={m}>{m}</option>)}</select></label><div className="hashCells">{table.map((v,i)=><div key={i}><small>{i}</small><strong>{v??'–'}</strong></div>)}</div><div className="actions"><input aria-label="Kulcs" inputMode="numeric" placeholder="Kulcs" value={input} onChange={e=>setInput(e.target.value)}/><button className="primary" onClick={()=>operate(false)}>Beszúrás</button><button onClick={()=>operate(true)}>Törlés</button><button onClick={()=>{setTable(Array(7).fill(null));setMessage('A tábla üres.')}}><RotateCcw size={16}/> Ürítés</button></div><p aria-live="polite">{message}</p></div>
  }
  const updateValues=()=>{
    const parsed=input.trim().split(/[ ,]+/).filter(Boolean).map(Number)
    if(!parsed.length||parsed.length>(kind==='tree'?5:10)||parsed.some(v=>!Number.isInteger(v)||v<0||v>99)||(kind==='tree'&&new Set(parsed).size!==parsed.length)){setMessage(kind==='tree'?'Adj meg legfeljebb 5 különböző egész számot 0 és 99 között.':'Adj meg legfeljebb 10 egész számot 0 és 99 között.');return}
    setValues(parsed);setStep(0);setPlay(false);setMessage('')
  }
  const current=frames[Math.min(step,last)]
  return <div className="simulation"><div className="actions">{modes.length>0&&<select aria-label="Algoritmus" value={mode} onChange={e=>{setMode(e.target.value);setStep(0);setPlay(false)}}>{modes.map(m=><option key={m}>{m}</option>)}</select>}{['sort','tree'].includes(kind)&&<><input aria-label="Számsor" placeholder={values.join(', ')} value={input} onChange={e=>setInput(e.target.value)}/><button onClick={updateValues}>Alkalmazás</button></>}</div>{message&&<p role="status">{message}</p>}<Diagram kind={kind} frame={current}/><p aria-live="polite"><strong>{current?.title}</strong>{current?.text&&<> · {current.text}</>}</p><StepControls step={step} last={last} setStep={n=>{setPlay(false);setStep(n)}}/><button onClick={()=>{if(step>=last)setStep(0);setPlay(!play||step>=last)}}>{play&&step<last?<Pause size={15}/>:<Play size={15}/>} {play&&step<last?'Szünet':'Lejátszás'}</button></div>
}
function StepControls({step,last,setStep}:{step:number;last:number;setStep:(n:number)=>void}){
  return <div className="actions"><button aria-label="Előző lépés" disabled={step===0} onClick={()=>setStep(step-1)}><ChevronLeft size={17}/></button><span>{step+1} / {last+1}</span><button aria-label="Következő lépés" disabled={step>=last} onClick={()=>setStep(step+1)}><ChevronRight size={17}/></button></div>
}
