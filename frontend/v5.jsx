import React,{useEffect,useRef,useState} from 'react'
import {Check,ChevronRight,MapPin,MoveHorizontal} from 'lucide-react'
import streetImage from './saficity-depot-illustration.webp'
import cleanImage from './saficity-rue-nettoyee.webp'
export {cleanImage,streetImage}
export const FEATURED_ID='SC-DEMO3'
export const FEATURED_PLACE='Ruashi, près du marché'

export function OutcomeComparison({before=streetImage,after=cleanImage,place,illustrative=false,sample=false}){
  const [split,setSplit]=useState(56),[source,setSource]=useState('direct'),[hint,setHint]=useState(false)
  const figure=useRef(null)
  useEffect(()=>{
    const target=figure.current
    if(!target||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setHint(true);observer.disconnect()}},{threshold:.35})
    observer.observe(target)
    return()=>observer.disconnect()
  },[])
  function setFromButton(value){setHint(false);setSource('control');setSplit(value)}

  return <figure className="outcome-proof" ref={figure}>
    <figcaption><span className="eyebrow">{illustrative?'RÉSULTAT · EXEMPLE ILLUSTRÉ':sample?'PHOTOS DU DOSSIER FICTIF':'PHOTOS DU DOSSIER'}</span><h3>{illustrative?'Le même coin de rue, après le passage de l’équipe.':'Avant et après l’intervention'}</h3>{(illustrative||place)&&<p>{illustrative?FEATURED_PLACE+' · scénario fictif':place}</p>}</figcaption>
    <div className="outcome-images" data-source={source} data-hint={hint} style={{'--split':split+'%'}}>
      <div className="outcome-bg"><img src={after} alt="Après : photo ajoutée pour l’intervention" referrerPolicy="no-referrer" width="1050" height="700" /></div><div className="outcome-front"><img src={before} alt="Avant : photo du dépôt signalé" referrerPolicy="no-referrer" width="1050" height="700" /></div>
      <div className="outcome-divider" aria-hidden="true"><span><MoveHorizontal size={19}/></span></div>
      <span className="outcome-tag before" aria-hidden="true">Avant</span><span className="outcome-tag after" aria-hidden="true">Après</span>
      <input type="range" aria-label="Comparer le dépôt avant et après le nettoyage" aria-valuetext={split+' % avant, '+(100-split)+' % après'} min={0} max={100} value={split} onPointerDown={()=>{setHint(false);setSource('direct')}} onKeyDown={()=>{setHint(false);setSource('direct')}} onChange={e=>{setSource('direct');setSplit(Number(e.target.value))}}/>
    </div>
    <div className="outcome-controls"><button type="button" className="text-button" onClick={()=>setFromButton(100)}>Voir l’avant</button><span>Fais glisser pour comparer</span><button type="button" className="text-button" onClick={()=>setFromButton(0)}>Voir l’après</button></div>
  </figure>
}
export function DossierVisual({photo,landmark,reference,description,caption,position,fixture=false}){
  const title=landmark|| (position?'Point placé sur la carte':'Lieu à préciser')
  return <div className="dossier-visual">
    <div className="dossier-visual-image">
      {photo?<img src={photo} alt={fixture?'Scène illustrative du dépôt avant nettoyage':'Photo du dépôt signalé'} />:<div className="dossier-photo-empty"><MapPin size={33} aria-hidden="true"/></div>}
      {photo&&<span className="dossier-photo-tag">{fixture?'Photo illustrative':'Photo du dépôt'}</span>}
    </div>
    <div className="dossier-visual-data"><span className="dossier-pin"><MapPin size={17} aria-hidden="true"/></span><div><p className="eyebrow">{caption}</p><h3>{title}</h3>{description&&<p className="dossier-desc">{description}</p>}{reference&&<code>{reference}</code>}</div></div>
  </div>
}
export function LocationReview({place,photo,confirmed,onConfirm,onMove,onLandmark}){
  return <div className="place-review" aria-label="Confirmation du lieu">
    <DossierVisual photo={photo} landmark={place.landmark} position={place.position} caption={confirmed?'LIEU CONFIRMÉ':'C’EST BIEN ICI ?'}/>{!place.position&&<p className="micro review-note">Repère écrit, sans point GPS</p>}
    <div className="place-actions">{!confirmed&&<button type="button" className="btn primary compact" onClick={onConfirm}><Check size={17} aria-hidden="true"/> Confirmer le lieu</button>}{place.position&&<button type="button" className="btn secondary compact" onClick={onMove}>Déplacer le repère</button>}<button type="button" className="text-button" onClick={onLandmark}>Modifier le lieu écrit</button></div>
  </div>
}
export function DuplicateCard({report,onContinue,badge}){
  return <aside className="similar-report" aria-label="Signalement similaire">
    <p className="eyebrow">AVANT DE CRÉER UN SIGNALEMENT</p><h3>Ce dépôt est déjà signalé ?</h3><p>{report.sample?'Vérifie cet exemple à proximité.':'Un dossier proche est déjà ouvert.'} Si c’est un autre dépôt, tu peux continuer.</p>
    <div className="similar-row">{(report.photo||report.sample)&&<img src={report.photo||streetImage} alt={report.photo?'Photo du signalement':'Illustration, pas une photo du signalement'}/>}<div><strong>{report.landmark||report.description}</strong>{badge}{report.sample&&<small>Exemple fictif · image illustrative</small>}</div></div>
    <div className="place-actions"><a className="btn secondary compact" href={'#suivi/'+report.id} target="_blank" rel="noopener noreferrer">Ouvrir le suivi <ChevronRight size={17} aria-hidden="true"/></a><button type="button" className="text-button" onClick={onContinue}>C’est un autre dépôt</button></div>
  </aside>
}
