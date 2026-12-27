import type { ReactNode } from 'react'
import { ArrowUpRight, CircleCheck, BookOpen, Braces, Code2, Database, Network, Workflow } from 'lucide-react'
import { subjects, type Subject } from './catalog'
import Prism from 'prismjs'
import 'prismjs/components/prism-csharp'
import 'prismjs/components/prism-sql'
import katex from 'katex'
import 'katex/dist/katex.min.css'
export const subjectIcons = {alg:Braces,bsz:Network,tech:Code2,soft:Workflow,db:Database}
export function SubjectTag({subject}:{subject:Subject}) {
  const item=subjects[subject]
  return <span className="subjectTag" style={{color:item.color}}><span/>{item.name}</span>
}
export function BadgeIcon({subject}:{subject:Subject}) {
  const Icon=subjectIcons[subject]
  return <span className="badgeIcon" style={{color:subjects[subject].color}}><Icon size={20}/></span>
}
export function PageTitle({title,description,action}:{title:string;description:string;action?:ReactNode}){
  return <div className="pageTitle"><div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}
export function Meter({value,color}:{value:number;color?:string}){
  return <div className="meter" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label="Haladás"><div style={{width:`${value}%`,background:color}}/></div>
}
export function Empty({children}:{children:ReactNode}){
  return <div className="empty"><CircleCheck size={23}/><div>{children}</div></div>
}
export function External({url,children}:{url:string;children:ReactNode}){
  return <a className="external" href={url} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={15}/></a>
}
export function Code({source,language='csharp'}:{source:string;language?:string}){
  const marks=Prism.languages[language]||Prism.languages.clike
  return <pre className="code"><code dangerouslySetInnerHTML={{__html:Prism.highlight(source,marks,language)}}/></pre>
}
export function Formula({math}:{math:string}){
  return <div className="formula" dangerouslySetInnerHTML={{__html:katex.renderToString(math,{throwOnError:false,displayMode:true})}}/>
}
export function LessonLink({id,title}:{id:string;title:string}){
  return <a className="lessonLink" href={`#tananyag/${id}`}><BookOpen size={18}/><span>{title}</span><ArrowUpRight size={16}/></a>
}
