import React,{useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Camera,Check,ChevronRight,MapPin} from 'lucide-react'
import SignatureScene from './signature-scene'
import {StatusDesk} from './home-more'
import {FEATURED_ID} from './v5'
import './home.css'

const chapters=[
  {short:'Signaler',role:'Habitant',title:'Une photo. Un endroit précis.',copy:'Tu prends une photo du dépôt, décris ce que tu vois et situes le lieu. Après l’envoi, garde la référence pour retrouver ton signalement sans compte.',icon:Camera,meta:'FORMULAIRE · APERÇU'},
  {short:'Vérifier',role:'Agent',title:'Quelqu’un vérifie le dossier.',copy:'L’agent vérifie la photo et le repère, place ou corrige le point, puis décide de valider ou de rejeter. Seuls les dépôts validés apparaissent sur la carte publique.',icon:MapPin,meta:'CARTE · PLAN ILLUSTRATIF'},
  {short:'Suivre',role:'Habitant',title:'Reviens voir ce qui a changé.',copy:'Ta référence suit le dossier : reçu, validé, pris en charge, puis résolu. Après l’intervention, l’agent ajoute la photo du résultat pour que tu puisses la comparer à celle du départ.',icon:Check,meta:'SUIVI · RÉSULTAT ILLUSTRÉ'}
]
const two=n=>String(n).padStart(2,'0')
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(n,max))
const readLine=()=>innerHeight*(matchMedia('(max-width: 750px)').matches ? .73 : .55)

function MapHandoff({origin, root}){
  const ghost=useRef(null)
  useEffect(()=>{
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0
    function conceal(){
      if(ghost.current)ghost.current.style.visibility='hidden'
      root.current?.removeAttribute('data-pin-flight')
    }
    function draw(){
      frame=0
      const base=origin.current, end=root.current?.querySelector('.board-dot-1[aria-pressed="true"]')
      if(motion.matches||!base||!end||!ghost.current)return conceal()
      const a=base.getBoundingClientRect(), b=end.getBoundingClientRect()
      const ay=a.top+a.height/2, by=b.top+b.height/2, h=window.innerHeight
      const t=(h*.73-ay)/Math.max(1,by-ay+h*.21)
      if(t<=0||t>=1||b.width===0)return conceal()
      const ease=t*t*(3-2*t)
      const x=a.left+a.width/2+(b.left+b.width/2-a.left-a.width/2)*ease
      const y=ay+(by-ay)*ease-Math.sin(Math.PI*t)*Math.min(36,h*.055)
      if(y<0||y>h)return conceal()
      ghost.current.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
      ghost.current.style.visibility='visible'
      root.current.dataset.pinFlight='true'
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    motion.addEventListener('change',schedule)
    const observer=new MutationObserver(schedule)
    if(root.current)observer.observe(root.current,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
    schedule()
    return ()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);motion.removeEventListener('change',schedule);observer.disconnect();cancelAnimationFrame(frame);conceal()}
  },[origin,root])
  return createPortal(<span className="atlas-flying-pin" ref={ghost} aria-hidden="true"><MapPin size={20}/></span>,document.body)
}
export default function Tour({hash}){
  const home=useRef(null),bridgePin=useRef(null),story=useRef(null),nodes=useRef([]),force=useRef(null),[scene,setScene]=useState(0)
  useEffect(()=>{
    if(!['#sur-la-carte','#qui-fait-quoi'].includes(hash))return
    const frame=requestAnimationFrame(()=>document.getElementById(hash.slice(1))?.scrollIntoView({block:'start'}))
    return()=>cancelAnimationFrame(frame)
  },[hash])
  useEffect(()=>{
    const root=story.current
    if(!root)return
    const reduce=matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0,prior=-1
    function schedule(){
      if(frame)return
      frame=requestAnimationFrame(now=>{
        frame=0
        const line=readLine(), start=nodes.current.map(el=>el.getBoundingClientRect().top)
        let active=0
        for(let i=1;i<start.length;i++)if(start[i]<=line)active=i
        if(force.current)active=force.current.active
        const height=Math.max(1,(start[active+1]??(start[active]+nodes.current[active].offsetHeight))-start[active])
        const phase=clamp((line-start[active])/height)
        const manual=force.current?.active===active?force.current:null
        const elapsed=manual?clamp((now-manual.since)/760):1
        const glide=elapsed*elapsed*(3-2*elapsed)
        const reveal=reduce.matches?1:manual&&active===2?glide:clamp((phase-.025)/.7)
        const shuttle=reduce.matches?(active===1?1:0):manual&&active===1?glide:active===0?.36*clamp((phase-.58)/.42):active===1?.36+.64*clamp(phase/.39):0
        root.style.setProperty('--atlas-shuttle',shuttle.toFixed(3))
        root.style.setProperty('--atlas-progress',String((active+(manual&&active===2?reveal:phase))/chapters.length))
        root.style.setProperty('--atlas-phase',String(reduce.matches?1:phase))
        root.style.setProperty('--atlas-link',String(reduce.matches||force.current?.active===1?1:clamp(phase*3)))
        root.style.setProperty('--atlas-wipe',(reveal*100).toFixed(2)+'%')
        if(active!==prior){prior=active;setScene(active)}
        if(manual&&active>0&&elapsed<1&&!reduce.matches)schedule()
      })
    }
    function release(){if(force.current){force.current=null;schedule()}}
    function keyScroll(e){if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(e.key)||e.key===' '&&e.target===document.body)release()}
    addEventListener('scroll',schedule,{passive:true});addEventListener('wheel',release,{passive:true});addEventListener('touchmove',release,{passive:true});addEventListener('keydown',keyScroll);addEventListener('resize',schedule);reduce.addEventListener('change',schedule);schedule()
    return()=>{removeEventListener('scroll',schedule);removeEventListener('wheel',release);removeEventListener('touchmove',release);removeEventListener('keydown',keyScroll);removeEventListener('resize',schedule);reduce.removeEventListener('change',schedule);cancelAnimationFrame(frame)}
  },[])
  function select(i){
    const node=nodes.current[i]
    if(!node)return
    const amount=i===2 ? .7 : .13
    if(innerHeight<=650)story.current?.querySelector('.sc-signature')?.scrollIntoView({block:'start',behavior:'instant'})
    else window.scrollTo({top:Math.max(0,window.scrollY+node.getBoundingClientRect().top-readLine()+node.offsetHeight*amount),behavior:'instant'})
    force.current={active:i,since:performance.now()};setScene(i)
    if(i===1)story.current?.style.setProperty('--atlas-shuttle','0');if(i===2)story.current?.style.setProperty('--atlas-wipe','0%')
    window.dispatchEvent(new Event('scroll'))
  }
  return <div className="atlas-home atlas-director" ref={home}>
    <section id="parcours" ref={story} className="atlas-journey" aria-labelledby="story-title"><div className="shell atlas-journey-inner">
      <header className="atlas-journey-head">
        <p className="eyebrow atlas-eyebrow"><span className="atlas-chip" aria-hidden="true">03</span> DÉMONSTRATION · CAS FICTIF</p>
        <h1 id="story-title">Du dépôt <br/><em>au suivi.</em></h1>
        <p>Essaie le parcours de l’habitant à l’agent. Aucun signalement réel n’est envoyé.</p>
      </header>
      <div className="atlas-sequence"><SignatureScene scene={scene} select={select}/>
        <div className="atlas-notes">{chapters.map(({title,copy,short,icon:Icon},i)=><article className="atlas-chapter" data-active={i===scene} id={'chapter-'+i} key={short} ref={el=>{nodes.current[i]=el}}>
          <div className="atlas-chapter-index"><span>{two(i+1)} · {short}</span><Icon size={21} aria-hidden="true"/></div>
          <h3>{title}</h3><p>{copy}</p>
          {i===0&&<a className="atlas-result-link" href="#signaler">Ouvrir le formulaire <ChevronRight size={16} aria-hidden="true"/></a>}
          {i===1&&<a className="atlas-result-link" href="#sur-la-carte">Retrouver le dossier sur la carte d’exemple <ChevronRight size={16} aria-hidden="true"/></a>}
          {i===2&&<a className="atlas-result-link" href={'#suivi/'+FEATURED_ID}>Comparer l’avant et l’après <ChevronRight size={16} aria-hidden="true"/></a>}
        </article>)}</div>
      </div>
      </div>
    </section>
    <a href="#sur-la-carte" id="qui-fait-quoi" className="shell atlas-bridge">
      <span ref={bridgePin} className="atlas-bridge-mark" aria-hidden="true"><MapPin size={20}/></span>
      <span><code>{FEATURED_ID} · CAS FICTIF</code><strong>Retrouve ce même dépôt sur la carte</strong></span>
      <ChevronRight size={23} aria-hidden="true"/>
    </a>
    <StatusDesk/>
    <MapHandoff origin={bridgePin} root={home}/>
  </div>
}
