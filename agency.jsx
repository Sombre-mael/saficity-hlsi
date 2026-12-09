import React,{useEffect,useRef,useState} from 'react'
import {ArrowRight,Camera,CheckCircle2,Clock3,MapPin,Search,Truck} from 'lucide-react'
import OperationsNav from './operations-nav'
import {AfterPhoto} from './agent-evidence'
import {agencyName,demoAgencies,startAgencyMission,submitAgencyProof} from './operations-model'
import {streetImage} from './v5'

const labels={'À traiter':'À traiter','En intervention':'En intervention','À contrôler':'Preuve transmise','À corriger':'À corriger','Terminée':'Terminée'}
const filters=[['active','À traiter',s=>['À traiter','En intervention','À corriger'].includes(s)],['review','En contrôle',s=>s==='À contrôler'],['done','Terminées',s=>s==='Terminée']]

function Mission({report,patch,onBack}){
  const [after,setAfter]=useState(''),[note,setNote]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[photoBusy,setPhotoBusy]=useState(false)
  useEffect(()=>{if(report.agencyStatus==='À corriger'){setAfter(report.agencyAfterPhoto??'');setNote(report.agencyNote??'')}},[report.agencyStatus,report.agencyAfterPhoto,report.agencyNote])
  const waiting=report.agencyStatus==='À traiter',editing=['En intervention','À corriger'].includes(report.agencyStatus)
  function update(result,success){
    setError('');setNotice('')
    if(result.error){setError(result.error);return}
    setBusy(true)
    if(!patch(report.id,result.patch))setError('Stockage local indisponible. La mission n’a pas été modifiée.')
    else{setNotice(success);if(result.patch.agencyStatus==='À contrôler'){setAfter('');setNote('')}}
    setBusy(false)
  }
  return <article className="ops-detail" aria-labelledby="mission-title">
    <button className="text-button ops-back" type="button" onClick={onBack}>← Retour aux missions</button>
    <header className="ops-detail-head"><div><p className="eyebrow">{report.id} · mission {report.sample?'fictive':'locale'}</p><h2 id="mission-title">{waiting?'Collecte à préparer':report.agencyStatus==='Terminée'?'Collecte terminée':'Collecte à documenter'}</h2><p>{report.landmark||'Lieu géolocalisé'} · {report.category}</p></div><span className="ops-status">{labels[report.agencyStatus]??report.agencyStatus}</span></header>
    <div className="ops-detail-body"><div><figure className="ops-photo"><img src={report.photo||(report.sample?streetImage:'')} alt="Photo du dépôt avant collecte"/><figcaption>{report.sample&&!report.photo?'Scène illustrative · photo de départ':'Photo de départ'}</figcaption></figure><div className="ops-facts"><div><small>Point de collecte</small><strong>{Number.isFinite(report.lat)&&Number.isFinite(report.lng)?`${report.lat.toFixed(5)}, ${report.lng.toFixed(5)}`:'À préciser'}</strong></div><div><small>Référence</small><strong>{report.id}</strong></div></div><p className="ops-instruction"><strong>Consigne de mission</strong><span>Traiter le dépôt indiqué et photographier le même emplacement après le passage.</span></p></div>
      <div className="ops-steps"><p className="eyebrow">Suivi terrain</p><h3>Rendre le résultat vérifiable.</h3><ol><li><CheckCircle2 size={18} aria-hidden="true"/><span><strong>Mission reçue</strong><small>Le lieu et la photo de départ sont consultables.</small></span></li><li data-current={waiting||report.agencyStatus==='En intervention'}><Truck size={18} aria-hidden="true"/><span><strong>Collecte sur le terrain</strong><small>Signale un empêchement dans la note de mission.</small></span></li><li data-current={report.agencyStatus==='À corriger'}><Camera size={18} aria-hidden="true"/><span><strong>Déposer la preuve</strong><small>Une photo après collecte et une courte note.</small></span></li><li data-current={report.agencyStatus==='À contrôler'}><Clock3 size={18} aria-hidden="true"/><span><strong>Attendre le contrôle</strong><small>L’agent vérifie avant de clôturer le dossier.</small></span></li></ol></div></div>
    {report.agencyReviewNote&&report.agencyStatus==='À corriger'&&<p className="ops-feedback"><strong>Retour de l’agent</strong>{report.agencyReviewNote}</p>}
    {report.agencyStatus==='À contrôler'&&<p className="ops-feedback"><strong>Preuve transmise à l’agent</strong>{report.agencyNote}</p>}
    {report.agencyStatus==='Terminée'&&<p className="ops-feedback"><strong>Mission clôturée après contrôle</strong>Le résultat est visible dans le suivi citoyen.</p>}
    {editing&&<div className="ops-proof"><AfterPhoto value={after} onChange={setAfter} onBusy={setPhotoBusy} before={report.photo} disabled={busy}/><label>Note de terrain<textarea rows={3} maxLength={500} value={note} placeholder="Décris ce qui a été retiré, ou l’empêchement rencontré." onChange={e=>setNote(e.target.value)}/></label></div>}
    {error&&<p className="error ops-message" role="alert">{error}</p>}{notice&&<p className="ops-message" role="status">{notice}</p>}
    {(waiting||editing)&&<footer className="ops-handoff"><div><strong>{waiting?'Prochaine action : démarrer la collecte':'Prochaine action : transmettre la preuve'}</strong><p>L’agence documente le travail ; seul l’agent clôture le signalement.</p></div><button type="button" className="btn primary compact" disabled={busy||photoBusy} onClick={()=>update(waiting?startAgencyMission(report):submitAgencyProof(report,{afterPhoto:after,note}),waiting?'Mission démarrée.':'Preuve transmise pour contrôle.')}><ArrowRight size={17} aria-hidden="true"/>{waiting?'Démarrer la mission':'Transmettre la preuve'}</button></footer>}
  </article>
}

export default function Agency({reports=[],patch,live=false}){
  const [agencyId,setAgencyId]=useState(demoAgencies[0].id),[filter,setFilter]=useState('active'),[query,setQuery]=useState(''),[chosen,setChosen]=useState('SC-DEMO1')
  const listRef=useRef(null)
  const missions=live?[]:reports.filter(report=>report.agencyId===agencyId)
  const rule=filters.find(([id])=>id===filter)?.[2]??filters[0][2]
  const visible=missions.filter(report=>rule(report.agencyStatus)&&[report.id,report.landmark,report.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const selected=visible.find(report=>report.id===chosen)??visible[0]
  const counts=filters.map(([, ,predicate])=>missions.filter(report=>predicate(report.agencyStatus)).length)
  function back(){setChosen('');requestAnimationFrame(()=>listRef.current?.focus())}
  return <><OperationsNav role="agency" demo={!live}/><section className="shell inner-page operations-page agency-page" aria-labelledby="agency-title">
    <header className="ops-top"><div><p className="eyebrow">Espace Agence · collecte</p><h1 id="agency-title">Les missions de collecte.</h1><p>Une file propre à l’agence : missions reçues, lieu exact, avancement sur le terrain et preuve à déposer pour contrôle par l’agent.</p></div><aside className="ops-integration ops-integration-light"><p className="eyebrow">Accès de l’agence</p><h2>Un rôle distinct</h2><p>{live?'L’authentification des agences et les affectations restent à connecter au serveur.':'Choisis une agence fictive pour parcourir uniquement ses missions dans cette démo locale.'}</p><span>{live?'Accès en attente':'Vue de démonstration'}</span></aside></header>
    {live?<div className="ops-unavailable"><Truck size={34} aria-hidden="true"/><h2>Missions non connectées</h2><p>Le serveur SafiCity ne fournit pas encore de compte Agence ni de missions attribuées. Aucun dossier réel n’est affiché ici.</p><a className="btn primary" href="?mode=demo#agence">Explorer la démo <ArrowRight size={18} aria-hidden="true"/></a></div>:<>
      <div className="ops-stats" aria-label="Missions de démonstration">{filters.map(([id,label],i)=><button type="button" key={id} aria-pressed={filter===id} onClick={()=>{setFilter(id);setChosen('')}}><strong>{String(counts[i]).padStart(2,'0')}</strong><span>{label}</span><ArrowRight size={17} aria-hidden="true"/></button>)}</div>
      <div className="ops-grid"><section className="ops-queue" aria-labelledby="missions-title"><div className="ops-queue-head"><p className="eyebrow">File de collecte</p><h2 id="missions-title" tabIndex={-1} ref={listRef}>Mes missions</h2><p>Exemples fictifs · aucune affectation réelle</p><label className="ops-agency-select">Agence affichée<select value={agencyId} onChange={e=>{setAgencyId(e.target.value);setChosen('')}}>{demoAgencies.map(agency=><option value={agency.id} key={agency.id}>{agency.name}</option>)}</select></label><label className="ops-search"><Search size={17} aria-hidden="true"/><span className="sr-only">Rechercher une mission</span><input type="search" value={query} placeholder="Rechercher une mission" onChange={e=>setQuery(e.target.value)}/></label></div><div className="ops-queue-items">{visible.length?visible.map(report=><button type="button" key={report.id} aria-pressed={selected?.id===report.id} onClick={()=>setChosen(report.id)}><small>{report.id} · {agencyName(report.agencyId)}</small><strong>{report.landmark||report.description}</strong><span>{report.category} · {labels[report.agencyStatus]}</span></button>):<div className="ops-empty"><strong>Aucune mission dans cette file</strong><p>Change de filtre ou d’agence pour voir les autres missions.</p></div>}</div></section>
      {selected?<Mission key={selected.id} report={selected} patch={patch} onBack={back}/>:<aside className="ops-select-hint"><MapPin size={30} aria-hidden="true"/><h2>Choisis une mission</h2><p>Les lieux et les preuves de collecte apparaîtront ici.</p></aside>}</div></>}
  </section></>
}
