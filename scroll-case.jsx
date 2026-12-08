import React,{useEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowDownRight,ArrowRight,Camera,Check,MapPin,ScanLine} from 'lucide-react'
import {cleanImage,streetImage,FEATURED_ID} from './v5'
import {fieldFrame,scrollChapter} from './field-story'
import './scroll-case.css'

const scenes=[
  {short:'La photo',stage:'Dépôt photographié',title:'Sur le chemin du marché',copy:'À la Ruashi, Grâce voit des sacs de déchets empiéter sur le passage, devant un portail vert. Elle s’arrête à distance et prend une photo où l’on voit le dépôt et le portail.',detail:'La photo montre le problème. Le portail donne un repère.',Icon:Camera},
  {short:'Le lieu',stage:'Point placé',title:'Pas juste « près du marché »',copy:'Grâce place le point devant le portail et écrit : « Sacs au bord du passage, devant le portail vert. » Elle envoie le signalement et garde la référence SC-DEMO3.',detail:'L’équipe peut retrouver le lieu. Grâce peut retrouver le dossier sans compte.',Icon:MapPin},
  {short:'Le dossier',stage:'Dossier en cours',title:'De l’autre côté de l’écran',copy:'Un agent vérifie que la photo et le point désignent le même endroit. Il valide le dossier, puis le passe « En cours » quand l’intervention est prise en charge.',detail:'Grâce voit que quelqu’un s’en occupe, sans confondre prise en charge et nettoyage.',Icon:ScanLine},
  {short:'Le résultat',stage:'Résultat vérifiable',title:'Le passage est de nouveau libre',copy:'Après le nettoyage, l’agent ajoute une photo du même portail et clôture le dossier. Grâce rouvre sa référence et compare les deux images.',detail:'Le statut indique « Résolu ». Les photos montrent ce qui a changé.',Icon:Check}
]
const num=i=>String(i+1).padStart(2,'0')
function readingLine(frame){
  const sticky=parseFloat(getComputedStyle(frame).top)||0
  return sticky+(matchMedia('(max-width: 760px)').matches?frame.offsetHeight+46:Math.min(160,frame.offsetHeight*.35))
}
const motionQuery='(prefers-reduced-motion: reduce), (max-height: 485px)'
export default function ScrollCase({onActive}){
  const section=useRef(null),visual=useRef(null),chapters=useRef(null),current=useRef(0)
  const [index,setIndex]=useState(0)
  useEffect(()=>{
    const element=section.current,frame=visual.current,list=chapters.current
    const media=matchMedia(motionQuery)
    const children=Array.from(list.children)
    let raf=0,isActive=false
    function render(){
      raf=0
      const rect=element.getBoundingClientRect()
      const line=media.matches?innerHeight*.45:readingLine(frame)
      const showing=rect.top<=Math.max(line,innerHeight*.5)&&rect.bottom>line
      if(showing!==isActive){isActive=showing;onActive(showing)}
      if(media.matches)return
      const progress=scrollChapter(line,children.map(el=>el.getBoundingClientRect().top))
      const {chapter,...values}=fieldFrame(progress)
      for(const [name,value] of Object.entries(values))frame.style.setProperty('--story-'+name,value.toFixed(4))
      frame.style.setProperty('--story-progress',(progress/3).toFixed(4))
      if(chapter!==current.current){current.current=chapter;setIndex(chapter)}
    }
    function schedule(){if(!raf)raf=requestAnimationFrame(render)}
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule);media.addEventListener('change',schedule)
    render()
    return()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);media.removeEventListener('change',schedule);cancelAnimationFrame(raf);onActive(false)}
  },[onActive])
  function go(i){
    const target=chapters.current.children[i],frame=visual.current
    const line=matchMedia(motionQuery).matches?85:readingLine(frame)
    target.focus({preventScroll:true})
    window.scrollTo({top:window.scrollY+target.getBoundingClientRect().top-line+4,behavior:matchMedia(motionQuery).matches?'instant':'smooth'})
  }
  return <section className="field-story shell" ref={section} id="decouvrir" aria-labelledby="field-title">
    <header className="field-intro"><p className="field-kicker">Un cas illustratif à la Ruashi</p>
      <h2 id="field-title">Du dépôt signalé<br/>au <em>passage dégagé.</em></h2>
      <p>Suis Grâce, une habitante de Lubumbashi, et l’agent qui traite son dossier. Les photos et le signalement de ce récit sont fictifs.</p>
      <button type="button" className="field-start" onClick={()=>go(0)}>Suivre le dossier <ArrowDown size={17} aria-hidden="true"/></button>
    </header>
    <div className="field-grid">
      <figure className="field-visual" ref={visual} data-chapter={index}>
        <div className="field-slate"><span><i/> RUASHI · LUBUMBASHI</span><span>{num(index)} / 04</span></div>
        <div className="field-frame" aria-hidden="true">
          <img className="field-before" src={streetImage} alt="" width="1050" height="700" decoding="async"/>
          <div className="field-capture"><span/><Camera size={18}/></div>
          <svg className="field-map" viewBox="0 0 720 460" preserveAspectRatio="xMidYMid slice">
            <defs><pattern id="field-grid-lines" width="27" height="27" patternUnits="userSpaceOnUse"><path d="M27 0H0V27" fill="none" stroke="#829a83" stroke-opacity=".32"/></pattern></defs>
            <rect width="720" height="460" fill="#274236"/><rect width="720" height="460" fill="url(#field-grid-lines)"/>
            <path d="M-20 290L200 235 402 184 512 218 750 130M120 -30 180 115 200 235 227 480M-20 74 180 115 313 91 459 54 632 105 750 74M329 -20 313 91 402 184 377 312 429 480M555 -20 543 81 512 218 588 336 700 480M-20 414 227 349 377 312 588 336 750 369" stroke="#8eab8e" stroke-width="3" fill="none"/>
            <path className="field-map-line" pathLength="1" d="M100 266 200 235 402 184 512 218" fill="none"/>
            <circle className="field-map-ring" cx="512" cy="218" r="17" fill="#f5bf80" stroke="#f9e0b3" stroke-width="4"/>
          </svg>
          <div className="field-map-caption"><img src={streetImage} alt="" width="1050" height="700"/><span><MapPin size={14}/> Portail vert</span></div>
          <div className="field-ticket">
            <small>DOSSIER · {FEATURED_ID}</small>
            <strong>Ruashi, près du marché</strong>
            <span><Check size={16}/> Photo et lieu vérifiés</span>
            <span><i/> Intervention en cours</span>
          </div>
          <img className="field-after" src={cleanImage} alt="" width="1050" height="700" decoding="async"/>
          <span className="field-wipe"/><span className="field-flash"/>
        </div>
        <figcaption><span>{scenes[index].stage}</span><code>{FEATURED_ID} · EXEMPLE</code></figcaption>
        <div className="field-progress" aria-hidden="true"><i/></div>
      </figure>
      <ol className="field-chapters" ref={chapters}>
        {scenes.map(({short,title,copy,detail,Icon},i)=><li tabIndex={-1} key={short} className="field-chapter" data-current={index===i}>
          <p className="field-chapter-id"><Icon size={16} aria-hidden="true"/><span>{num(i)} / {short}</span></p>
          <img className="field-static" src={i===3?cleanImage:streetImage} alt={i===3?'Le passage dégagé devant le portail vert':'Des sacs de déchets près du portail vert'} width="1050" height="700" loading="lazy"/>
          <h3>{title}</h3><p>{copy}</p><p className="field-detail"><ArrowDownRight size={16} aria-hidden="true"/>{detail}</p>
        </li>)}
      </ol>
    </div>
    <div className="field-conclusion"><p>Ce qui était « des sacs près du marché » devient <strong>un lieu précis, un dossier suivi et un résultat qu’on peut voir.</strong></p><a href={'?mode=demo#suivi/'+FEATURED_ID}>Ouvrir le dossier d’exemple <ArrowRight size={19} aria-hidden="true"/></a></div>
  </section>
}
