import React,{lazy,Suspense,useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowLeft,ArrowRight,Camera,Check,ChevronRight,Compass,Crosshair,House,Map,MapPin,Menu,Search,Shield,Upload,X} from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './styles.css'
import './motion.css'
import Home from './home'
import {SiteFooter} from './home-end'
import './navigation.css'
import streetImage from './saficity-depot-illustration.webp'
import {coordinates,changeReport,center,demo,locationDraft,locationKey,nearbyReport} from './model'
import Agent from './agent'
import LiveAgent from './live-agent'
import Agency from './agency'
import {createApi,isUuid} from './api'
import LocationPicker from './location-picker'
import {formats,hasPoint,maxPhotoBytes,photoFrom} from './report-evidence'
import {DossierVisual,DuplicateCard,FEATURED_ID,LocationReview,OutcomeComparison} from './v5'
import '@fontsource-variable/space-grotesk/wght.css'
import '@fontsource-variable/dm-sans/wght.css'
import './redesign.css'
import './approved-preview.css'
import './operations.css'

const Tour=lazy(()=>import('./tour'))
const KEY='saficity-prototype-v1'
const demoMode=new URLSearchParams(location.search).get('mode')==='demo'
const api=createApi(import.meta.env.VITE_SAFICITY_API_URL||'https://saficity-backend.vercel.app',{serverManagedResolve:import.meta.env.VITE_SAFICITY_RESOLVE_SERVER_MANAGED==='true',evidenceV3:import.meta.env.VITE_SAFICITY_EVIDENCE_V3==='true'})
const pages=['accueil','signaler','carte','suivi','gestion','agence','parcours']
const homeAnchors=['#decouvrir','#aide']
const demoAnchors=['#sur-la-carte','#qui-fait-quoi']
const primaryNavigation=[['accueil','Accueil',House],['decouvrir','Découvrir',Compass],['carte','Carte',Map],['suivi','Suivre',Search],['signaler','Signaler',Camera]]
const routeOrder=['accueil','carte','suivi','signaler','gestion','agence','parcours']
const focusRoute=(hash,samePage)=>{
  document.getElementById('content')?.focus({preventScroll:true})
  const anchor=(demoAnchors.includes(hash)||homeAnchors.includes(hash))?document.getElementById(hash.slice(1)):null
  const behavior=samePage&&['#accueil',...homeAnchors].includes(hash)&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'
  if(anchor)anchor.scrollIntoView({block:'start',behavior})
  else window.scrollTo({top:0,behavior})
}
function Navigation({page,activePage}){
  const [expanded,setExpanded]=useState(false)
  const toggle=useRef(null),header=useRef(null)
  const rail=primaryNavigation.findIndex(([key])=>key===activePage)
  useEffect(()=>{
    if(!expanded)return
    function onKey(event){
      if(event.key==='Escape'){setExpanded(false);toggle.current?.focus()}
    }
    function onOutside(event){
      if(!header.current?.contains(event.target))setExpanded(false)
    }
    function onRoute(){setExpanded(false)}
    document.addEventListener('keydown',onKey)
    document.addEventListener('pointerdown',onOutside)
    addEventListener('hashchange',onRoute)
    return()=>{
      document.removeEventListener('keydown',onKey)
      document.removeEventListener('pointerdown',onOutside)
      removeEventListener('hashchange',onRoute)
    }
  },[expanded])
  return <header className="header safi-header" ref={header}>
    <div className="shell head-inner">
      <div onClick={()=>setExpanded(false)}><Logo/></div>
      <button type="button" ref={toggle} className="safi-menu-toggle" aria-expanded={expanded} aria-controls="safi-navigation" onClick={()=>setExpanded(!expanded)}>{expanded?<X size={20} aria-hidden="true"/>:<Menu size={20} aria-hidden="true"/>} Menu</button>
      <div className="safi-head-actions">
        <nav id="safi-navigation" className="safi-navigation" data-open={expanded} data-rail={rail>=0&&rail<4} style={{'--safi-current':Math.max(0,rail)}} aria-label="Navigation principale">
          {primaryNavigation.map(([key,label,Icon],index)=><a key={key} style={{'--menu-index':index}} href={'#'+key} className={key==='signaler'?'safi-nav-action':undefined} aria-current={activePage===key?(key==='decouvrir'?'location':'page'):undefined} onClick={event=>{setExpanded(false);if(location.hash==='#'+key){event.preventDefault();focusRoute(location.hash,true);if(expanded)toggle.current?.focus()}}}><Icon size={17} aria-hidden="true"/>{label}</a>)}
          <a style={{'--menu-index':5}} className="safi-mobile-agent" href="#gestion" aria-current={page==='gestion'?'page':undefined} onClick={()=>setExpanded(false)}><Shield size={17} aria-hidden="true"/>Espace agent</a>
          <a style={{'--menu-index':6}} className="safi-mobile-agent" href="#agence" aria-current={page==='agence'?'page':undefined} onClick={()=>setExpanded(false)}><MapPin size={17} aria-hidden="true"/>Espace agence</a>
        </nav>
        <a className="safi-desktop-action" href="#signaler" aria-current={page==='signaler'?'page':undefined} onClick={event=>{if(location.hash==='#signaler'){event.preventDefault();focusRoute('#signaler',true)}}}>Signaler un dépôt <ArrowRight size={18} aria-hidden="true"/></a>
      </div>
    </div>
  </header>
}
const number=n=>String(n).padStart(2,'0')
const cssStatus=s=>({ 'En attente':'pending','Validé':'valid','En cours':'ongoing','Résolu':'done','Rejeté':'rejected'})[s]
const publicStatuses=['Validé','En cours','Résolu']
function Badge({value}){return <span className={'badge '+cssStatus(value)}><i aria-hidden="true"/>{value}</span>}
function Logo(){return <a className="logo" href="#accueil" aria-label="SafiCity, accueil"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 3C9.9 3 5 7.6 5 13.4c0 7.2 11 15.6 11 15.6s11-8.4 11-15.6C27 7.6 22.1 3 16 3Z" fill="none" stroke="currentColor" strokeWidth="2.2"/><path d="m11 15 3.1 3L21 11" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square"/></svg></span>SafiCity</a>}
function LinkButton({href,children,secondary=false}){return <a className={'btn '+(secondary?'secondary':'primary')} href={href}>{children}<ArrowRight size={19} aria-hidden="true"/></a>}
function Top({index,title,copy}){return <div className="page-top"><a className="inline-link back" href="#accueil"><ArrowLeft size={16} aria-hidden="true"/> Accueil</a><p className="eyebrow">{index}</p><h1>{title}</h1><p className="intro">{copy}</p></div>}
const fieldNames=['Photo','Description','Lieu']
const reportFields=['photo','description','location']
const statusInfo={
  'En attente':'Le dépôt a été enregistré. Il attend une validation.',
  'Validé':'Le dépôt a été confirmé. Il n’est pas encore en cours de traitement.',
  'En cours':'Le signalement a été pris en charge. Il n’est pas encore clôturé.',
  'Résolu':'Le signalement a été marqué comme résolu.',
  'Rejeté':'Le signalement n’a pas été retenu et n’apparaît pas sur la carte.'
}
function ReportProgress({done,onJump}){
  const count=done.filter(Boolean).length
  const next=done.indexOf(false)
  return <div className="report-progress" style={{'--report-progress':count/3}} aria-label="Avancement du signalement">
    <div className="progress-copy"><strong>{count===3?'Prêt à enregistrer':count===0?'Ton signalement en trois étapes':'Continue ton signalement'}</strong><span>{count}/3 complétées</span></div>
    <ol>{fieldNames.map((label,i)=><li key={label}><button type="button" className={done[i]?'step-ready':''} aria-current={i===next?'step':undefined} onClick={()=>onJump(reportFields[i])}><span>{done[i]?<Check size={15} aria-label="complétée"/>:number(i+1)}</span>{label}</button></li>)}</ol><div className="report-progress-line" aria-hidden="true"><i/></div>
  </div>
}
function ReportForm({save,reports,live=false,available=true}){
  const [description,setDescription]=useState(''),[landmark,setLandmark]=useState(''),[lat,setLat]=useState(''),[lng,setLng]=useState('')
  const [photo,setPhoto]=useState(''),[fileName,setFileName]=useState(''),[fault,setFault]=useState(null),[photoError,setPhotoError]=useState(''),[locationInfo,setLocationInfo]=useState(''),[busy,setBusy]=useState(false),[locating,setLocating]=useState(false),[sent,setSent]=useState(null),[picker,setPicker]=useState(false),[tileState,setTileState]=useState('loading'),[manual,setManual]=useState(false),[copyInfo,setCopyInfo]=useState('')
  const [confirmedKey,setConfirmedKey]=useState(''),[skippedKey,setSkippedKey]=useState('')
  const reviewRef=useRef(null),repereRef=useRef(null)
  const photoTime=useRef(0),placeTime=useRef(0),notice=useRef(null),form=useRef(null)
  const pos=coordinates(lat,lng)
  const place=locationDraft(lat,lng,landmark),key=locationKey(place),confirmed=Boolean(key)&&key===confirmedKey
  const similar=nearbyReport(reports,place),similarKey=similar?key+':'+similar.id:''
  const showSimilar=Boolean(similar)&&similarKey!==skippedKey
  const [sending,setSending]=useState(false), sendingRef=useRef(false)
  const done=[Boolean(photo),description.trim().length>=10,confirmed&&!showSimilar&&(!live||!!pos)]
  function review(){requestAnimationFrame(()=>reviewRef.current?.scrollIntoView({block:'nearest'}))}
  function writeLandmark(){repereRef.current?.focus()}
  function movePoint(){setConfirmedKey('');if(picker){form.current?.querySelector('.picker-map')?.scrollIntoView({block:'center'})}else openPicker()}

  useEffect(()=>{if(sent){notice.current?.focus({preventScroll:true});notice.current?.scrollIntoView({block:'nearest'})}},[sent])
  function jump(key){const el=form.current?.querySelector('[data-field="'+key+'"]');el?.focus({preventScroll:true});el?.scrollIntoView({block:'nearest'})}
  function clearFault(key){setFault(prev=>prev?.field===key?null:prev)}
  async function file(e){
    const f=e.target.files?.[0]
    if(!f)return
    const n=++photoTime.current
    e.target.value=''
    setPhotoError('');clearFault('photo');setBusy(false)
    if(!formats.includes(f.type)||f.size>maxPhotoBytes){setPhotoError('Choisis une photo JPG, PNG ou WebP de 5 Mo maximum.');return}
    setBusy(true)
    try{const p=await photoFrom(f);if(n===photoTime.current){setPhoto(p);setFileName(f.name)}}
    catch(ex){if(n===photoTime.current)setPhotoError(ex.message)}
    finally{if(n===photoTime.current)setBusy(false)}
  }
  function setPoint(a,b,source='Carte'){
    placeTime.current++;setLocating(false);setLat(a);setLng(b);clearFault('location');setLocationInfo(source==='GPS'?'Position GPS trouvée. Vérifie le lieu ci-dessous.':'Point sélectionné. Vérifie le lieu ci-dessous.');review()
  }
  function openPicker(){setTileState('loading');setPicker(true)}
  function gps(){
    const n=++placeTime.current
    clearFault('location');setLocationInfo('')
    if(!navigator.geolocation){setLocationInfo(live?'GPS indisponible. Utilise la carte ou saisis les coordonnées.':'GPS indisponible. Écris un quartier et un repère, ou utilise la carte.');if(live)setManual(true);else writeLandmark();return}
    setLocating(true)
    navigator.geolocation.getCurrentPosition(p=>{
      if(n===placeTime.current)setPoint(p.coords.latitude.toFixed(5),p.coords.longitude.toFixed(5),'GPS')
    },()=>{
      if(n!==placeTime.current)return
      setLocationInfo(live?'GPS indisponible ou refusé. Utilise la carte ou saisis les coordonnées. Ta photo est conservée.':'GPS indisponible ou refusé. Écris un quartier et un repère. Ta photo est conservée.')
      setLocating(false);if(live)setManual(true);else writeLandmark()
    },{timeout:8000,maximumAge:30000})
  }
  function manualChange(setter,e){
    placeTime.current++;setLocating(false);setLocationInfo('');clearFault('location');setter(e.target.value)
  }
  async function submit(e){
    e.preventDefault()
    if(busy||sendingRef.current||!available)return
    const first=done.indexOf(false)
    if(first!==-1){
      setFault({field:reportFields[first],message:['Ajoute une photo du dépôt.','Décris le dépôt en au moins 10 caractères.',showSimilar?'Vérifie le signalement similaire ou indique que c’est un autre dépôt.':live&&!pos?'Ajoute un point GPS, sur la carte ou par saisie manuelle. Le repère écrit seul ne suffit pas.':place?'Confirme le lieu avant d’enregistrer.':'Indique le lieu sur la carte ou écris un quartier et un repère.'][first]})
      jump(reportFields[first]);return
    }
    const id='SC-'+(globalThis.crypto?.randomUUID?.().split('-')[0]??Date.now().toString(36)).toUpperCase()
    const r={id,description:description.trim(),landmark:landmark.trim(),...(pos??{lat:null,lng:null}),photo,createdAt:new Date().toISOString(),date:new Date().toISOString().slice(0,10),status:'En attente',category:'À qualifier'}
    sendingRef.current=true;setSending(true);setFault(null)
    try{const saved=await save(r);if(!saved)throw Error('Le stockage de cet appareil est plein ou indisponible. Rien n’a été enregistré.');setSent(live?{...r,...saved,photo:r.photo,lat:r.lat,lng:r.lng,landmark:r.landmark}:r)}
    catch(e){setFault({field:'form',message:e.message});notice.current?.focus()}
    finally{sendingRef.current=false;setSending(false)}
  }
  async function copy(){try{await navigator.clipboard.writeText(sent.id);setCopyInfo('Référence copiée.')}catch{setCopyInfo('Impossible de copier automatiquement. Tu peux sélectionner la référence.')}}
  function errorFor(key){return fault?.field===key&&<p className="error" role="alert">{fault.message}</p>}
  const count=done.filter(Boolean).length
  return <section className="shell inner-page use-page"><Top index="Signalement" title="Signaler un dépôt" copy="Une photo, quelques mots et le lieu. Pas besoin de compte."/>
    {sent?<div className="panel confirmation report-receipt" tabIndex={-1} ref={notice}>
      <div className="receipt-flag"><Check size={20} strokeWidth={2.5} aria-hidden="true"/> {live?'REÇU PAR LE SERVEUR':'SIGNALÉ SUR CET APPAREIL'}</div>
      <div className="receipt-main"><div><h2>Signalement enregistré</h2><Badge value={sent.status}/><p>{live?'Garde la référence pour suivre le dépôt sur un autre appareil. Il doit être validé avant d’apparaître sur la carte.':'Garde la référence pour suivre le dépôt. Rien n’a été envoyé à la ville.'}</p></div></div>
      <DossierVisual photo={sent.photo} landmark={sent.landmark} position={Number.isFinite(sent.lat)} caption="LE DÉPÔT SIGNALÉ"/>
      <div className="receipt-reference" data-copied={copyInfo==='Référence copiée.'}><p>Référence du signalement</p><div className="reference"><code>{sent.id}</code><button type="button" className="btn secondary compact" onClick={copy}>{copyInfo==='Référence copiée.'?'Copiée':'Copier la référence'}</button></div><p className="micro" role="status">{copyInfo}</p></div><LinkButton href={'#suivi/'+sent.id}>Voir le suivi</LinkButton></div>:
    <div className="form-grid safi-single-form"><form className="panel report-form report-form-v4" ref={form} onSubmit={submit} noValidate>
      <ReportProgress done={done} onJump={jump}/>{!available&&<p role="status" className="api-unavailable">Service indisponible. Le formulaire n’enverra rien pour l’instant.</p>}
      <div className="form-step" data-field="photo" tabIndex={-1} aria-labelledby="photo-title"><h2 className="form-label" id="photo-title"><span>01</span> Photo du dépôt{photo&&<Check size={18} className="field-check" aria-label="Photo ajoutée"/>}</h2>
      {photo?<div className="photo-review"><img src={photo} alt="Aperçu de la photo du dépôt"/><span><Check size={16} aria-hidden="true"/> {fileName}</span></div>:<p className="form-helper">Cadre les déchets sans montrer de visages ni de plaques.</p>}
      <div className="photo-actions"><button type="button" className="btn secondary" onClick={()=>form.current?.querySelector('#photo-camera')?.click()}><Camera size={18} aria-hidden="true"/> Prendre une photo</button><button type="button" className="btn secondary" onClick={()=>form.current?.querySelector('#photo')?.click()}><Upload size={18} aria-hidden="true"/> Galerie</button></div>
      <input hidden id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={file}/><input hidden id="photo-camera" type="file" accept="image/*" capture="environment" onChange={file}/>
      <p className="micro">{busy?'Préparation de la photo…':'JPG, PNG ou WebP · 5 Mo max'}</p>{photoError&&<p className="error" role="alert">{photoError}</p>}{errorFor('photo')}</div>
      <div className="form-step" data-field="description" tabIndex={-1}><label className="form-label" htmlFor="desc"><span>02</span> Que vois-tu ?{done[1]&&<Check size={18} className="field-check" aria-label="Description ajoutée"/>}</label>
      <textarea id="desc" placeholder="Ex. : des sacs de déchets bloquent le passage." aria-invalid={fault?.field==='description'||undefined} maxLength={500} value={description} onChange={e=>{setDescription(e.target.value);clearFault('description')}} rows={3}/><div className="description-hint"><span>Quelques mots suffisent.</span><span>{description.length}/500</span></div>{errorFor('description')}</div>
      <div className="form-step" data-field="location" tabIndex={-1} aria-labelledby="location-title"><h2 className="form-label" id="location-title"><span>03</span> Où se trouve le dépôt ?{done[2]&&<Check size={18} className="field-check" aria-label="Lieu vérifié"/>}</h2>
      <div className="location-line"><button type="button" className="btn compact secondary" onClick={gps} disabled={locating}><Crosshair size={16} aria-hidden="true"/>{locating?'Recherche…':'Utiliser ma position'}</button><button type="button" className="btn compact secondary" onClick={()=>picker?setPicker(false):openPicker()} aria-expanded={picker}><MapPin size={16} aria-hidden="true"/>{picker?'Masquer la carte':'Choisir sur la carte'}</button></div>
      {locationInfo&&<p className={pos?'loc-confirm micro':'micro'} role="status">{pos&&<Check size={15} aria-hidden="true"/>}{locationInfo}</p>}
      {picker&&<><p className="micro">{tileState==='unavailable'?(live?'Le fond de carte ne charge pas. Saisis les coordonnées à la main.':'Le fond de carte ne charge pas. Tu peux écrire un quartier et un repère.'):tileState==='loading'?'Chargement de la carte…':'Touche la carte à l’endroit du dépôt.'}</p><LocationPicker position={pos} onPick={setPoint} onAvailability={setTileState}/></>}
      <button type="button" className="text-button coord-toggle" onClick={()=>setManual(!manual)} aria-expanded={manual}>{manual?'Masquer les coordonnées':'Saisir les coordonnées à la main'}</button>
      {manual&&<div className="coords"><label>Latitude<input inputMode="decimal" placeholder="-11.66" value={lat} onChange={e=>manualChange(setLat,e)}/></label><label>Longitude<input inputMode="decimal" placeholder="27.48" value={lng} onChange={e=>manualChange(setLng,e)}/></label></div>}
      {pos&&!locationInfo&&<p className="micro loc-confirm" role="status"><Check size={15} aria-hidden="true"/> Coordonnées ajoutées.</p>}
      <label className="field-label landmark-label" htmlFor="repere">Quartier et repère {pos&&<span>facultatif</span>}</label><input ref={repereRef} id="repere" placeholder="Ex. : Ruashi, près du marché" maxLength={120} value={landmark} onChange={e=>{setLandmark(e.target.value);clearFault('location')}}/>
      <div ref={reviewRef}>{place&&<LocationReview place={place} photo={photo} confirmed={confirmed} onConfirm={()=>{setConfirmedKey(key);clearFault('location')}} onMove={movePoint} onLandmark={writeLandmark}/>}</div>
      {showSimilar&&<DuplicateCard report={similar} badge={<Badge value={similar.status}/>} onContinue={()=>{setSkippedKey(similarKey);clearFault('location')}}/>}
      {errorFor('location')}</div>
      {errorFor('form')}<div className="report-submit"><p className="micro">{count===3?'Les trois éléments sont prêts.':'Vérifie la photo, la description et le lieu.'}</p><button type="submit" disabled={busy||sending||!available} className="btn primary">{sending?'Envoi au serveur…':busy?'Préparation de la photo…':live?'Envoyer le signalement':'Enregistrer le signalement'}<ArrowRight size={18} aria-hidden="true"/></button></div>
    </form></div>}
  </section>
}
function Follow({reports,initialId,live=false}){
  const [value,setValue]=useState(initialId),[id,setId]=useState(initialId),[retrieval,setRetrieval]=useState(null),[retry,setRetry]=useState(0)
  useEffect(()=>{setValue(initialId);setId(initialId)},[initialId])
  useEffect(()=>{
    if(!live||!id||id===FEATURED_ID)return
    const abort=new AbortController()
    setRetrieval({id,retry,pending:true})
    api.follow(id,abort.signal).then(result=>{if(!abort.signal.aborted)setRetrieval({id,retry,result})}).catch(e=>{if(!abort.signal.aborted)setRetrieval({id,retry,error:e.message,missing:e.status===404})})
    return()=>abort.abort()
  },[id,retry,live])
  const example=live&&id===FEATURED_ID
  const state=retrieval?.id===id&&retrieval?.retry===retry?retrieval:null
  const result=example?demo.find(r=>r.id===FEATURED_ID):live?state?.result:reports.find(r=>r.id===id)
  const beforePhoto=result?.photo||(result?.sample?streetImage:'')
  const states=['En attente','Validé','En cours','Résolu']
  const index=states.indexOf(result?.status)
  return <section className="shell inner-page use-page"><Top index="Suivi" title="Suivre un dépôt" copy="Entre la référence reçue après le signalement."/>
    <form className="panel follow-form follow-form-v4" onSubmit={e=>{e.preventDefault();setId(live&&isUuid(value.trim())?value.trim().toLowerCase():value.trim().toUpperCase());setRetry(n=>n+1)}}><label htmlFor="follow-ref" className="field-label">Référence du signalement</label><div className="follow-input"><input id="follow-ref" placeholder={live?'La référence reçue après envoi':'Ex. : SC-DEMO1'} value={value} onChange={e=>setValue(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={36} required/><button className="btn primary" type="submit"><Search size={18} aria-hidden="true"/> Rechercher</button></div>
    <div className="follow-hint"><p className="micro">{live?'Les dossiers non validés n’affichent que leur statut et la date.':'Démo : le suivi est propre à cet appareil.'}</p><div className="follow-hint-actions">{!live&&<button type="button" className="text-button" onClick={()=>{setValue('SC-DEMO1');setId('SC-DEMO1')}}>Essayer avec un exemple</button>}<button type="button" className="text-button" onClick={()=>{setValue('SC-DEMO3');setId('SC-DEMO3')}}>Voir un cas résolu</button></div></div></form>
    <div className="follow-outlet" aria-live="polite" aria-atomic="true">
    {id&&<div key={id} className="panel follow-result">{live&&!example&&!result&&!state?.error?<p role="status">Recherche du dossier…</p>:live&&state?.error&&!state.missing?<div><p role="alert">{state.error}</p><button type="button" className="text-button" onClick={()=>setRetry(n=>n+1)}>Réessayer</button></div>:result?<><div className="follow-ticket"><code>{result.id}</code>{result.sample&&<span>EXEMPLE FICTIF</span>}</div><h2>{result.status}</h2><p className="status-explainer">{statusInfo[result.status]}</p>{beforePhoto&&<DossierVisual photo={beforePhoto} landmark={result.landmark} position={Number.isFinite(result.lat)} description={result.description} caption="LE DÉPÔT SIGNALÉ" fixture={result.sample&&!result.photo}/>}
    {index>=0&&<ol className="status-track">{states.map((name,i)=><li key={name} className={i<index?'completed':i===index?'current':''} aria-current={i===index?'step':undefined}><span aria-hidden="true">{i<index?<Check size={13}/>:number(i+1)}</span><strong>{i===0?'Reçu':name}</strong></li>)}</ol>}<p className="micro">Enregistré le {result.date}</p>{result.status==='Résolu'&&(result.id===FEATURED_ID&&result.sample?<OutcomeComparison illustrative/>:beforePhoto&&result.afterPhoto?<OutcomeComparison before={beforePhoto} after={result.afterPhoto} place={result.landmark} sample={result.sample}/>:<p className="evidence-missing">Aucune paire de photos avant/après n’est publiée pour ce dossier.</p>)}</>:<div className="follow-empty"><Search size={22} aria-hidden="true"/><div><h2>Référence introuvable</h2><p>{live?'Vérifie la référence reçue après l’envoi.':'Vérifie le code et utilise le même appareil que lors de l’enregistrement.'}</p></div></div>}</div>}
    </div>
  </section>
}
function MapView({reports,live=false,fetchState,onRefresh}){
  const [filter,setFilter]=useState('Tous'),[chosen,setChosen]=useState(null),[view,setView]=useState('carte'),[tiles,setTiles]=useState('loading'),node=useRef(null),map=useRef(null),layer=useRef(null),markers=useRef(new globalThis.Map())
  const shown=reports.filter(r=>publicStatuses.includes(r.status)&&hasPoint(r)&&(filter==='Tous'||r.status===filter))
  useEffect(()=>{
    if(!node.current)return
    const inst=L.map(node.current,{scrollWheelZoom:false}).setView(center,13);inst.zoomControl.setPosition('topright');map.current=inst
    const base=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'})
    base.on('tileload',()=>setTiles('ready'));base.on('tileerror',()=>setTiles(v=>v==='ready'?v:'unavailable'));base.addTo(inst)
    layer.current=L.layerGroup().addTo(inst);const timer=setTimeout(()=>setTiles(v=>v==='loading'?'unavailable':v),5500)
    return()=>{clearTimeout(timer);inst.remove();map.current=null;layer.current=null}
  },[])
  useEffect(()=>{
    if(!layer.current)return
    layer.current.clearLayers();markers.current.clear()
    for(const r of shown){
      if(!Number.isFinite(r.lat)||!Number.isFinite(r.lng))continue
      const icon=L.divIcon({className:'safi-marker '+cssStatus(r.status),iconSize:[26,26],iconAnchor:[13,13],html:'<span></span>'})
      const marker=L.marker([r.lat,r.lng],{icon,title:'Signalement '+r.id,alt:'Signalement '+r.id,bubblingMouseEvents:false}).addTo(layer.current)
      markers.current.set(r.id,marker);marker.on('click',()=>setChosen(r.id))
    }
  },[filter,reports])
  useEffect(()=>{
    for(const [id,marker] of markers.current){marker.getElement()?.classList.toggle('is-selected',id===chosen);marker.setZIndexOffset(id===chosen?400:0)}
  },[chosen,filter,reports])
  useEffect(()=>{if(view==='carte')requestAnimationFrame(()=>map.current?.invalidateSize())},[view])
  const selected=shown.find(r=>r.id===chosen)
  const spotlight=selected||shown[0]
  const count=shown.length+' signalement'+(shown.length>1?'s':'')+' visible'+(shown.length>1?'s':'')
  return <section className="shell inner-page safi-map-page">
    <div className="safi-map-heading">
      <Top index="Carte citoyenne" title="Les dépôts sur la carte" copy={live?'Les dépôts apparaissent après validation par un agent.':'Seuls les dépôts validés apparaissent ici. Les points de départ sont des exemples fictifs.'}/>
      <p className="safi-map-meta">Lubumbashi, RDC<br/>{live?count:'Points affichés · exemples fictifs'}</p>
    </div>
    {live&&<div className="map-source"><p role="status">{fetchState.pending?'Chargement des signalements…':fetchState.error||'Signalements publiés par les agents.'}</p><button type="button" className="text-button" disabled={fetchState.pending} onClick={onRefresh}>Actualiser la carte</button></div>}
    <div className="safi-map-toolbar">
      <div className="filters" aria-label="Filtrer par statut">{['Tous',...publicStatuses].map(f=><button type="button" key={f} className={filter===f?'active':''} onClick={()=>{setFilter(f);setChosen(null)}} aria-pressed={f===filter}>{f}</button>)}</div>
      <div className="safi-map-switch" role="group" aria-label="Affichage des signalements">
        <button type="button" aria-pressed={view==='carte'} onClick={()=>setView('carte')}>Carte</button>
        <button type="button" aria-pressed={view==='liste'} onClick={()=>setView('liste')}>Liste</button>
      </div>
    </div>
    <div className="map-layout" data-view={view}>
      <div className="map-wrap">
        <div ref={node} className="map" aria-label="Carte interactive des signalements"/>
        <p className="safi-map-count" aria-live="polite"><i aria-hidden="true"/>{count}</p>
        {spotlight&&<button type="button" className="safi-map-preview" onClick={()=>setChosen(spotlight.id)} aria-label={'Ouvrir le dossier '+spotlight.id}>
          {(spotlight.photo||spotlight.sample&&spotlight.status!=='Résolu')&&<img src={spotlight.photo||streetImage} alt={spotlight.photo?'Photo du dépôt signalé':'Scène illustrative de la Ruashi'}/>}
          <span className="safi-map-preview-copy"><small>{spotlight.sample?'EXEMPLE · ':''}{spotlight.status}</small><strong>{spotlight.landmark||spotlight.description}</strong><span>{spotlight.id} · Ouvrir le dossier</span></span>
        </button>}
        {tiles==='unavailable'&&<p className="map-note">Fond de carte indisponible. Les points et la liste restent utilisables.</p>}
      </div>
      <aside className="panel map-list" data-detail={Boolean(selected)}>
        <div className="safi-map-list-head"><p className="safi-map-list-kicker">Sur la carte</p><h2>{selected?'Détail du dépôt':'Signalements visibles'}</h2><p>{count}{!live&&shown.length?' · exemples fictifs':''}</p></div>
        {selected?<div className="map-detail-content" key={selected.id}>
          <button type="button" className="text-button" onClick={()=>setChosen(null)}>← Retour à la liste</button>
          <p><Badge value={selected.status}/></p>
          {selected.photo&&<img className="report-photo" src={selected.photo} alt="Photo du dépôt signalé"/>}
          <p>{selected.description}</p>{selected.landmark&&<p className="micro">{selected.landmark}</p>}
          <small>{selected.id} · {selected.date}{selected.sample?' · Exemple fictif':''}</small>
        </div>:shown.length?shown.map(r=><button type="button" className="map-row" key={r.id} onClick={()=>{setChosen(r.id);if(Number.isFinite(r.lat)&&Number.isFinite(r.lng))map.current?.setView([r.lat,r.lng],15,{animate:!matchMedia('(prefers-reduced-motion: reduce)').matches})}}>
          <div><strong>{r.landmark||r.description}</strong><small>{r.landmark&&<>{r.description} · </>}{r.id} {r.sample?'· Exemple fictif':''}</small><Badge value={r.status}/></div><ChevronRight size={17} aria-hidden="true"/>
        </button>):<p className="safi-map-empty">{live&&fetchState.error?'Liste indisponible.':live&&fetchState.pending?'Chargement…':'Aucun signalement pour ce filtre.'}</p>}
      </aside>
    </div>
  </section>
}
function readReports(){try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a.map(r=>r.sample?{...demo.find(d=>d.id===r.id),...r}:r):demo}catch{return demo}}
function getRoute(){const h=location.hash.slice(1).split('/')[0];return demoAnchors.includes(location.hash)?'parcours':pages.includes(h)?h:'accueil'}
function App(){
  const [page,setPage]=useState(getRoute),[hash,setHash]=useState(location.hash),[reports,setReports]=useState(readReports)
  const [serviceError,setServiceError]=useState('')
  const current=useRef(page),lastRendered=useRef(null)
  const [inScene,setInScene]=useState(false)
  useEffect(()=>{
    function onHash(){
      const next=getRoute()
      document.documentElement.dataset.safiDirection=routeOrder.indexOf(next)>=routeOrder.indexOf(current.current)?'forward':'back'
      current.current=next
      setPage(next);setHash(location.hash)
    }
    addEventListener('hashchange',onHash)
    return()=>removeEventListener('hashchange',onHash)
  },[])
  useEffect(()=>{
    const samePage=lastRendered.current===page
    lastRendered.current=page
    const frame=requestAnimationFrame(()=>focusRoute(hash,samePage))
    return()=>cancelAnimationFrame(frame)
  },[page,hash])
  function persist(v){try{localStorage.setItem(KEY,JSON.stringify(v));setReports(v);return true}catch{return false}}
  const [mapRequest,setMapRequest]=useState(0),[remoteMap,setRemoteMap]=useState({items:[],pending:false,error:''})
  useEffect(()=>{
    if(demoMode||!api.configured)return
    const abort=new AbortController()
    api.publicReports(abort.signal).then(()=>{if(!abort.signal.aborted)setServiceError('')}).catch(e=>{if(!abort.signal.aborted)setServiceError(e.message)})
    return()=>abort.abort()
  },[])
  useEffect(()=>{
    if(demoMode||page!=='carte')return
    const abort=new AbortController()
    setRemoteMap({items:[],pending:true,error:''})
    api.publicReports(abort.signal).then(items=>{if(!abort.signal.aborted){setRemoteMap({items,pending:false,error:''});setServiceError('')}}).catch(e=>{if(!abort.signal.aborted){setRemoteMap({items:[],pending:false,error:e.message});setServiceError(e.message)}})
    return()=>abort.abort()
  },[page,mapRequest])
  return <><a className="skip" href="#content" onClick={e=>{e.preventDefault();document.getElementById('content')?.focus()}}>Aller au contenu</a>
  <Navigation page={page} activePage={page==='accueil'&&inScene?'decouvrir':page==='parcours'?'decouvrir':page}/>
  {(demoMode||!api.configured||serviceError)&&<div className="app-note"><div className="shell"><i aria-hidden="true"/>{demoMode?'Mode démo : rien n’est envoyé à la ville.':<>Service indisponible. <a href="?mode=demo">Essayer en mode démo</a></>}</div></div>}
  <main id="content" tabIndex={-1}><div key={page} className="motion-route" data-route={page}>{page==='accueil'?<Home onScene={setInScene}/>:page==='parcours'?<Suspense fallback={<p className="shell tour-loading" role="status">Chargement de la démonstration…</p>}><Tour hash={hash}/></Suspense>:page==='signaler'?<ReportForm reports={demoMode?reports:[]} live={!demoMode} available={demoMode||(api.configured&&!serviceError)} save={demoMode?r=>persist([r,...reports]):r=>api.publish(r)}/>:page==='carte'?<MapView reports={demoMode?reports:remoteMap.items} live={!demoMode} fetchState={remoteMap} onRefresh={()=>setMapRequest(n=>n+1)}/>:page==='suivi'?<Follow reports={reports} live={!demoMode} initialId={hash.split('/')[1]??''}/>:page==='agence'?<Agency reports={demoMode?reports:[]} patch={(id,data)=>persist(changeReport(reports,id,data))} live={!demoMode}/>:demoMode?<Agent Badge={Badge} reports={reports} patch={(id,data)=>persist(changeReport(reports,id,data))}/>:<LiveAgent api={api} Badge={Badge}/>}</div></main>
  <SiteFooter Logo={Logo} page={page} demoMode={demoMode}/></>
}
createRoot(document.getElementById('root')).render(<App/>)
