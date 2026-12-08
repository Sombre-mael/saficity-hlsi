import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowRight,Camera,Check,FileCheck2,MapPin} from 'lucide-react'
import plan from './lubumbashi-plan.svg'
import {cleanImage,FEATURED_ID,FEATURED_PLACE,streetImage} from './v5'
import {framedCrop} from './signature-capture'
import './signature-scene.css'

const stages=[{name:'Signaler',role:'Habitant',Icon:Camera},{name:'Vérifier',role:'Agent',Icon:MapPin},{name:'Suivre',role:'Habitant',Icon:Check}]
const description='Des sacs et des bouteilles s’accumulent le long du mur.'
const photo={width:1050,height:700}
const defaultCrop=[448,373,307,175]
function PhotoCrop({crop,decorative=false}){
  return <svg className="sc-photo-crop" viewBox={crop.join(' ')} preserveAspectRatio="xMidYMid slice" {...(decorative?{'aria-hidden':true}:{role:'img','aria-label':'Aperçu de la photo d’exemple'})}><image href={streetImage} width={photo.width} height={photo.height}/></svg>
}
const levels=['street','photo','sent','point','verified','working','proof','resolved']
const milestones=['Reçu','Validé','Pris en charge','Résolu']
function CaseProgress({state}){
  const active=state>=7?3:state>=5?2:state>=4?1:state>=2?0:-1
  return <ol className="sc-case-progress" aria-label={active<0?'Aucun signalement envoyé dans cet essai':'État du dossier : '+milestones[active]}>{milestones.map((label,i)=><li key={label} data-passed={active>=i} aria-current={i===active?'step':undefined}>{label}</li>)}</ol>
}

export default function SignatureScene({scene,select}){
  const [step,setStep]=useState('street'),[capture,setCapture]=useState(null)
  const stage=useRef(null),finder=useRef(null),street=useRef(null),thumb=useRef(null),agentThumb=useRef(null),flight=useRef(null),pending=useRef(null)
  const focus=useRef(false), action=useRef(null)
  const state=levels.indexOf(step), hasPhoto=state>=1, sent=state>=2, placed=state>=3, verified=state>=4, working=state>=5, proof=state>=6, resolved=state>=7
  const status=resolved?'Dossier résolu. Les deux photos sont disponibles.':proof?'Photo après intervention ajoutée.':working?'Dossier pris en charge.':verified?'Dépôt validé dans la démo.':placed?'Point placé sur la carte.':sent?'Signalement reçu. Référence '+FEATURED_ID+'.':hasPhoto?'Photo d’exemple ajoutée.':''
  useEffect(()=>{
    if(focus.current){action.current?.focus({preventScroll:true});focus.current=false}
  },[scene,step])
  useLayoutEffect(()=>{
    const route=pending.current
    if(!route||scene!==route.scene)return
    pending.current=null
    const source=route.rect
    const layer=flight.current,stageNode=stage.current,target=scene===0?thumb.current:agentThumb.current
    if(!layer||!stageNode||!target||matchMedia('(prefers-reduced-motion: reduce)').matches||!layer.animate)return
    const dst=target.getBoundingClientRect(),stageRect=stageNode.getBoundingClientRect()
    if(!dst.width||!dst.height)return
    const x=source.left-dst.left,y=source.top-dst.top
    const sx=source.width/dst.width,sy=source.height/dst.height
    Object.assign(layer.style,{left:dst.left-stageRect.left+'px',top:dst.top-stageRect.top+'px',width:dst.width+'px',height:dst.height+'px',visibility:'visible'})
    stageNode.dataset.photoMoving='true'
    const animation=layer.animate([
      {transform:'translate('+x+'px,'+y+'px) scale('+sx+','+sy+')',offset:0},
      {transform:'translate('+x*.32+'px,'+y*.27+'px) scale('+(1+(sx-1)*.27)+','+(1+(sy-1)*.27)+')',offset:.64},
      {transform:'translate(0,0) scale(1)',offset:1}
    ],{duration:650,easing:'cubic-bezier(.22,.7,.25,1)',fill:'both'})
    function settle(){
      layer.style.visibility='hidden'
      stageNode.removeAttribute('data-photo-moving')
    }
    function resize(){settle();animation.cancel()}
    animation.onfinish=settle
    window.addEventListener('resize',resize,{once:true})
    return ()=>{window.removeEventListener('resize',resize);animation.onfinish=null;animation.cancel();settle()}
  },[capture,scene,step])
  function takePhoto(){
    const rect=finder.current?.getBoundingClientRect(),image=street.current
    if(rect&&image){
      const rendered=image.getBoundingClientRect()
      const crop=framedCrop(rect,{left:rendered.left,top:rendered.top,width:rendered.width,height:rendered.height,layoutWidth:image.clientWidth,layoutHeight:image.clientHeight},photo)
      setCapture(crop)
      pending.current={rect,scene:0}
    }
    advance('photo')
  }
  function sendExample(){
    const rect=thumb.current?.getBoundingClientRect()
    if(rect)pending.current={rect,scene:1}
    advance('sent',1)
  }
  function goTo(chapter){focus.current=true;select(chapter)}
  function advance(next,chapter){
    focus.current=true
    if(next==='street'){setCapture(null);pending.current=null}
    setStep(next)
    if(chapter!==undefined)select(chapter)
  }
  return <div className="atlas-viewer sc-signature" data-scene={scene} data-shot={step} data-resolved={resolved}>
    <div className="sc-film-meta"><span><strong>{stages[scene].role}</strong> <span aria-hidden="true">/</span> {FEATURED_ID}</span><span>Démo · 0{scene+1}/03</span></div>
    <div className="sc-frame" ref={stage}>
      <div className="sc-world" aria-hidden="true">
        <img className="sc-street-back" src={streetImage} alt="" width="1050" height="700" decoding="async"/>
        <img className="sc-street-near" ref={street} src={streetImage} alt="" width="1050" height="700" decoding="async"/>
        <div className="sc-map-frame"><img src={plan} alt="" width="720" height="570" loading="lazy" decoding="async"/>
          <svg viewBox="0 0 1000 530" preserveAspectRatio="none"><path pathLength="1" d="M93 421 166 356 290 352 372 262 456 274 525 206 628 212"/></svg>
          <div className="sc-demo-pin"><MapPin size={22}/></div>
        </div>
        <img className="sc-clean" src={cleanImage} alt="" width="1050" height="700" loading="lazy" decoding="async"/>
        <div className="sc-viewfinder" ref={finder}/><span className="sc-landmark"><MapPin size={13}/> Portail vert</span>
      </div>
      <div className="sc-overlay">
        {scene===0&&(!hasPhoto?<div className="sc-camera-control">
          <div><strong>{FEATURED_PLACE}</strong><span>Scène illustrative</span></div>
          <button ref={action} type="button" onClick={takePhoto} className="sc-shot-button"><Camera size={20} aria-hidden="true"/> Cadrer le dépôt</button>
        </div>:<section className="sc-demo-ui" aria-label="Aperçu du formulaire">
          <header><span className="sc-ui-label"><Camera size={16} aria-hidden="true"/> Aperçu du formulaire</span>
          <strong>{sent?'Signalement reçu':'Signaler un dépôt'}</strong></header>
          <div className="sc-taken-photo" ref={thumb}><PhotoCrop crop={capture||defaultCrop}/><span><Check size={14} aria-hidden="true"/> Exemple</span></div>
          <dl><div><dt>Que vois-tu ?</dt><dd>{description}</dd></div><div><dt>Quartier et repère</dt><dd>{FEATURED_PLACE}</dd></div></dl>
          {working&&<CaseProgress state={state}/>}
          {proof&&<div className="sc-proof"><img src={cleanImage} alt="La rue après le nettoyage illustratif" width="1050" height="700"/><span><Check size={15} aria-hidden="true"/> Après l’intervention · photo d’exemple</span></div>}
          {!sent?<button ref={action} type="button" className="sc-shot-button" onClick={sendExample}>Envoyer l’exemple <ArrowRight size={16} aria-hidden="true"/></button>:<button ref={action} type="button" className="sc-shot-button" onClick={()=>{focus.current=true;select(1)}}>Revoir la vérification <ArrowRight size={16} aria-hidden="true"/></button>}
        </section>)}
        {scene===1&&<section className="sc-demo-ui sc-agent-ui" aria-label="Aperçu de l’espace agent">
          <header><span className="sc-ui-label"><FileCheck2 size={16} aria-hidden="true"/> Espace agent · Démo</span><strong>{resolved?'Dossier résolu':working?'Pris en charge':verified?'Dépôt validé':sent?'Signalement reçu':'Vérifier un signalement'}</strong></header>
          <div className="sc-agent-record"><div className="sc-agent-photo" ref={agentThumb}><PhotoCrop crop={capture||defaultCrop} decorative/></div><div><code>{FEATURED_ID}</code><b>{FEATURED_PLACE}</b></div></div>
          <p className="sc-agent-status"><MapPin size={16} aria-hidden="true"/>{proof?'Photo d’après ajoutée':placed?'Point placé sur le plan':'Point à vérifier avant validation'}</p>
          {working&&<CaseProgress state={state}/>}
          {proof&&<div className="sc-proof"><img src={cleanImage} alt="La rue après le nettoyage illustratif" width="1050" height="700"/><span><Check size={15} aria-hidden="true"/> Après l’intervention · photo d’exemple</span></div>}
          {!sent?<button ref={action} type="button" className="sc-shot-button" onClick={()=>advance('street',0)}>Commencer par la photo</button>
          :!placed?<button ref={action} type="button" className="sc-shot-button" onClick={()=>advance('point')}>Placer le point</button>
          :!verified?<button ref={action} type="button" className="sc-shot-button" onClick={()=>advance('verified')}>Valider l’exemple</button>
          :!working?<button ref={action} type="button" className="sc-shot-button" onClick={()=>advance('working')}>Prendre en charge</button>
          :!proof?<button ref={action} type="button" className="sc-shot-button" onClick={()=>advance('proof')}>Ajouter la photo d’après</button>
          :!resolved?<button ref={action} type="button" className="sc-shot-button" onClick={()=>advance('resolved')}>Clôturer l’exemple</button>
          :<button ref={action} type="button" className="sc-shot-button" onClick={()=>goTo(2)}>Voir le suivi illustré <ArrowRight size={16} aria-hidden="true"/></button>}
        </section>}
        {scene===2&&<section className="sc-demo-ui sc-follow-ui" aria-label="Suivi de l’habitant">
          <header><span className="sc-ui-label"><FileCheck2 size={16} aria-hidden="true"/> Suivi de l’habitant · {FEATURED_ID}</span><strong>{resolved?'Dossier résolu':working?'Dossier pris en charge':verified?'Dossier validé':sent?'Dossier reçu':'Suivre un signalement'}</strong></header>
          <CaseProgress state={state}/>
          <p>{resolved?'L’agent a joint une photo après l’intervention. Compare-la à l’image du départ.':working?'L’équipe traite le dossier. Le nettoyage n’est pas encore confirmé.':verified?'Le dépôt figure sur le plan, mais il n’est pas encore traité.':sent?'Le dossier attend encore la validation de l’agent.':'Une référence te permet de revenir sans compte.'}</p>
          {resolved?<a ref={action} className="sc-shot-button" href={'#suivi/'+FEATURED_ID}>Comparer les photos <ArrowRight size={16} aria-hidden="true"/></a>
            :<div className="sc-follow-actions"><button ref={action} type="button" className="sc-shot-button" onClick={()=>goTo(sent?1:0)}>{sent?'Revenir côté agent':'Commencer la démo'}</button><a href={'#suivi/'+FEATURED_ID}>Ouvrir un exemple terminé</a></div>}
        </section>}
      </div>
      <div className="sc-photo-flight" ref={flight} aria-hidden="true"><PhotoCrop crop={capture||defaultCrop} decorative/></div>
    </div>
    <p className="sr-only" role="status">{status}</p>
    <div className="atlas-progress" aria-hidden="true"><i/></div>
    <div className="atlas-chapters" aria-label="Choisir une étape de la démonstration">{stages.map(({name,Icon},i)=><button key={name} type="button" aria-controls={'chapter-'+i} aria-current={scene===i?'step':undefined} onClick={()=>select(i)}><Icon size={17} aria-hidden="true"/>{name}</button>)}</div>
    {verified&&scene===2&&<button type="button" className="sc-replay" onClick={()=>advance('street',0)}>Recommencer la démo</button>}
  </div>
}
