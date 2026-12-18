import React,{useRef,useState} from 'react'
import {Archive,ArrowLeft,ArrowUpRight,ChevronRight,ClipboardList,Clock3,Flag,Inbox,MapPin,Search,Truck} from 'lucide-react'
import {categories} from './model'
import {DossierVisual,streetImage} from './v5'
import {agentLocation,agentUpdate,decisions,priorities,queueResults,queueTabs} from './agent-model'
import {hasPoint,photoData} from './report-evidence'
import {AfterPhoto,AgentLocation} from './agent-evidence'
import OperationsNav from './operations-nav'
import {agencyName,assignAgency,demoAgencies,requestAgencyCorrection} from './operations-model'
import './agent.css'

const icons={inbox:Inbox,truck:Truck,archive:Archive,list:ClipboardList}
const nextText={
  'En attente':['Qualifier le dépôt','Vérifie la photo et le lieu, classe le dépôt, puis valide-le ou indique pourquoi il ne doit pas être retenu.'],
  'Validé':['Confier la collecte','Choisis une agence dans le relais ci-dessus, puis lance l’intervention.'],
  'En cours':['Contrôler le résultat','Attends la preuve de l’agence, vérifie la photo après collecte puis clôture le dossier ou demande une correction.'],
  'Résolu':['Intervention terminée','Le dossier reste consultable dans l’historique et dans le suivi citoyen.'],
  'Rejeté':['Signalement non retenu','Consulte le motif dans l’historique du dossier.']
}
const dateOnly=new Intl.DateTimeFormat('fr-CD',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Lubumbashi'})
const dateTime=new Intl.DateTimeFormat('fr-CD',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Africa/Lubumbashi'})
function shortDate(value,withTime=false){const d=new Date(value);return Number.isFinite(+d)?(withTime?dateTime:dateOnly).format(d):'Date non renseignée'}
function Priority({value='Normale'}){return <span className="agent-priority" data-priority={value}><Flag size={14} aria-hidden="true"/>{value}</span>}
function AgencyRelay({report,patch,live}){
  const [agencyId,setAgencyId]=useState(demoAgencies[0].id),[reviewNote,setReviewNote]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('')
  const assigned=Boolean(report.agencyId),needsProof=report.agencyStatus==='À contrôler'
  if(report.status==='En attente'||report.status==='Rejeté')return null
  function update(result,success){setError('');setNotice('');if(result.error){setError(result.error);return}if(!patch(report.id,result.patch)){setError('Stockage local indisponible. Rien n’a été enregistré.');return}setNotice(success);setReviewNote('')}
  return <section className="ops-relay" aria-labelledby="relay-title"><div className="ops-relay-head"><div><p className="eyebrow">RELAIS DE COLLECTE</p><h3 id="relay-title">{assigned?agencyName(report.agencyId):'Choisir une agence'}</h3><p>{live?'L’affectation et l’accès Agence nécessitent encore un service serveur.':assigned?`Mission ${report.agencyStatus?.toLowerCase()??'attribuée'} · simulation locale.`:'Le dossier validé peut être confié à une agence fictive dans la démo.'}</p></div><Truck size={24} aria-hidden="true"/></div>
    {live?<p className="ops-pending">Affectation réelle à connecter · la vérification Halisi ne peut pas être déclenchée ici.</p>:<>
      {!assigned&&report.status==='Validé'&&<div className="ops-assign"><label>Agence de collecte<select value={agencyId} onChange={e=>setAgencyId(e.target.value)}>{demoAgencies.map(agency=><option key={agency.id} value={agency.id}>{agency.name}</option>)}</select></label><button className="btn primary compact" type="button" onClick={()=>update(assignAgency(report,agencyId),'Mission attribuée en mode démo.')}>Attribuer la mission</button></div>}
      {assigned&&<div className="ops-relay-meta"><span>Statut : <strong>{report.agencyStatus}</strong></span><a href="#agence">Ouvrir l’espace Agence →</a></div>}
      {needsProof&&<><p className="ops-proof-note"><strong>Compte rendu de l’agence</strong>{report.agencyNote}</p>{report.agencyAfterPhoto&&<figure className="ops-review-photo"><img src={report.agencyAfterPhoto} alt="Photo après collecte transmise par l’agence"/><figcaption>Preuve à contrôler avant clôture</figcaption></figure>}<label>Demander une correction à l’agence<textarea rows={2} maxLength={500} value={reviewNote} onChange={e=>setReviewNote(e.target.value)} placeholder="Précise le problème observé dans la preuve."/></label><button className="btn secondary compact" type="button" onClick={()=>update(requestAgencyCorrection(report,reviewNote),'Correction demandée à l’agence.')}>Demander la correction</button></>}
      {report.agencyStatus==='À corriger'&&<p className="ops-proof-note"><strong>Correction demandée</strong>{report.agencyReviewNote}</p>}
    </>}
    {error&&<p className="error" role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
  </section>
}
function Inspector({report,patch,Badge,onBack,live,working,canResolve,canLocate}){
  const [category,setCategory]=useState(report.category||'À qualifier'),[priority,setPriority]=useState(report.priority||'Normale'),[note,setNote]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('')
  const [sending,setSending]=useState(false),[after,setAfter]=useState(''),[photoBusy,setPhotoBusy]=useState(false),[consent,setConsent]=useState(false)
  const noteRef=useRef(null),categoryRef=useRef(null)
  const focusTarget=useRef(null)
  const options=decisions[report.status]??[], guidance=nextText[report.status]??['Consulter le dossier','']
  const located=hasPoint(report)
  const demoPhoto=Boolean(report.sample)
  const cover=report.photo||(demoPhoto?streetImage:'')
  async function saveLocation(point){
    if(working||sending)return
    setError('');setNotice('')
    const result=agentLocation(report,point)
    if(result.error){setError(result.error);return}
    setSending(true)
    try{
      if(live)await patch(report.id,{kind:'location',point})
      else if(!patch(report.id,result.patch))throw Error('Le point n’a pas été enregistré. Vérifie le stockage local.')
      setNotice('Le point du dépôt a été enregistré.')
    }catch(e){setError(e.message)}finally{setSending(false)}
  }
  async function apply(kind,to){
    if(sending||working||photoBusy)return
    setNotice('');setError('')
    if(to==='Validé'&&!located){setError('Enregistre le point du dépôt avant de le publier sur la carte.');return}
    if(to==='Résolu'&&live&&(!cover||!photoData(after)||after===report.photo)){setError('Ajoute une photo après intervention différente de la photo de départ.');return}
    if(live){
      if(kind!=='move'||!options.some(d=>d.to===to))return
      if(to==='Validé'&&category==='À qualifier'){setError('Choisis une catégorie avant de publier ce dépôt sur la carte.');categoryRef.current?.focus();return}
      if(to==='Résolu'&&(!canResolve||!consent))return
      setSending(true)
      try{await patch(report.id,{to,category,afterPhoto:after});if(to==='Résolu'){setAfter('');setConsent(false)}setNotice('Le serveur a accepté la demande. Le dossier affiche le statut relu dans l’API.')}
      catch(e){setError(e.message)}
      finally{setSending(false)}
      return
    }
    const result=agentUpdate(report,{priority,category,note,afterPhoto:after},kind,to)
    if(result.error){setError(result.error);if(result.error.includes('catégorie'))categoryRef.current?.focus();else if(result.error.includes('note')||result.error.includes('motif'))noteRef.current?.focus();return}
    if(!patch(report.id,result.patch)){setError('Stockage local indisponible. Rien n’a été enregistré.');return}
    setNote('');if(to==='Résolu')setAfter('');setNotice(kind==='move'?'Nouveau statut : '+to+'.':'Dossier mis à jour.')
    if(kind==='move')requestAnimationFrame(()=>focusTarget.current?.focus({preventScroll:true}))
  }
  return <article className="agent-inspector" aria-labelledby="agent-detail-title">
    <button type="button" className="text-button agent-back" onClick={onBack}><ArrowLeft size={17} aria-hidden="true"/> Retour à la file</button>
    <div className="agent-dossier-head"><div><p className="eyebrow">DOSSIER {report.id}{report.sample?' · FICTIF':''}</p><h2 id="agent-detail-title">{report.landmark||(located?'Dépôt géolocalisé':'Lieu à préciser')}</h2></div><Badge key={report.status} value={report.status}/></div>
    <DossierVisual photo={cover} landmark={report.landmark} position={located} description={report.description} caption="PHOTO ET REPÈRE" fixture={demoPhoto&&!report.photo}/>
    <div className="agent-context"><span><Clock3 size={15} aria-hidden="true"/> Reçu le {shortDate(report.createdAt??report.date)}</span><span><MapPin size={15} aria-hidden="true"/>{located?`${report.lat.toFixed(5)}, ${report.lng.toFixed(5)}`:'Repère écrit, sans point GPS'}</span><a href={'#suivi/'+report.id} target="_blank" rel="noopener noreferrer">Suivi citoyen <ArrowUpRight size={15} aria-hidden="true"/></a></div>
    <AgentLocation key={report.id+':'+String(report.lat)+':'+String(report.lng)} report={report} enabled={!live||canLocate} busy={sending||working} onSave={saveLocation}/>
    <AgencyRelay report={report} patch={patch} live={live}/>
    {report.status==='En cours'&&!cover&&<p className="evidence-missing">Photo de départ absente. Ne clôture pas ce dossier sans dossier photo complet.</p>}
    {report.status==='En cours'&&cover&&live&&canResolve&&<AfterPhoto value={after} onChange={setAfter} onBusy={setPhotoBusy} before={report.photo} disabled={sending||working}/>}
    {report.status==='Résolu'&&report.afterPhoto&&<figure className="agent-evidence agent-evidence-done"><img src={report.afterPhoto} alt="Photo après intervention publiée" referrerPolicy="no-referrer"/><figcaption>Photo après intervention publiée</figcaption></figure>}
    <section className="agent-action" aria-labelledby="agent-action-title"><div className="agent-action-intro"><p className="eyebrow">PROCHAINE ACTION</p><h3 ref={focusTarget} tabIndex={-1} id="agent-action-title">{live&&report.status==='En cours'?'Vérifier l’agent avant de clôturer':guidance[0]}</h3><p>{live?({'En attente':'Vérifie la photo et le lieu. Une validation publie le dépôt sur la carte ; un rejet le laisse invisible.','Validé':'Indique à l’habitant quand la prise en charge commence.','En cours':'Ajoute la photo après intervention. Le dépôt ne passe à Résolu qu’après confirmation du serveur.','Résolu':'Cette intervention est terminée. Le statut est visible dans le suivi citoyen.','Rejeté':'Ce dossier n’est pas visible sur la carte publique.'})[report.status]:guidance[1]}</p></div>
      <div className="agent-field-grid">{(!live||options.length>0)&&<label>Catégorie<select ref={categoryRef} value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label>}{!live&&<label>Priorité<select value={priority} onChange={e=>setPriority(e.target.value)}>{priorities.map(x=><option key={x}>{x}</option>)}</select></label>}</div>
      {!live&&<label className="agent-notes">Note interne <textarea ref={noteRef} value={note} maxLength={500} rows={3} placeholder="Ex. : le dépôt bloque l’entrée ; prévenir l’équipe terrain." onChange={e=>setNote(e.target.value)} /></label>}
      {report.status==='En cours'&&live&&canResolve&&<label className="agent-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> J’accepte la vérification Halisi de mon identité pour cette clôture.</label>}
      {report.status==='En cours'&&(!live||!canResolve)&&<p className="agent-demo-lock">{live?'Clôture verrouillée : le mode de vérification Halisi n’a pas été confirmé sur le serveur.':'En démo, la clôture attend la preuve de l’agence. Halisi réel reste à connecter.'}</p>}
      {error&&<p className="error" role="alert">{error}</p>}{notice&&<p className="agent-save-notice" role="status">{notice}</p>}
      <div className="agent-buttons">{!live&&<button type="button" className="btn secondary compact" onClick={()=>apply('save')}>Enregistrer sans changer le statut</button>}{options.map((d,i)=><button key={d.to} type="button" disabled={sending||working||photoBusy||(d.to==='Validé'&&!located)||(!live&&d.to==='En cours'&&!report.agencyId)||(d.to==='Résolu'&&(!cover||(live?(!after||!canResolve||!consent):report.agencyStatus!=='À contrôler'||!report.agencyAfterPhoto)))} className={'btn compact '+(i===0?'primary':'secondary')} onClick={()=>apply('move',d.to)}>{live?({Validé:'Valider et publier',Rejeté:'Rejeter',Résolu:'Vérifier et clôturer'})[d.to]??d.label:d.label}</button>)}</div>
    </section>
    {!live&&<section className="agent-history" aria-labelledby="agent-history-title"><h3 id="agent-history-title">Historique du dossier</h3><ol>{(report.agentEvents??[]).map((e,i)=><li key={e.at+':'+i}><strong>{e.title}</strong><time dateTime={e.at}>{shortDate(e.at,true)}</time>{e.qualification&&<p>{e.qualification}</p>}{e.note&&<p>{e.note}</p>}</li>)}<li><strong>Signalement reçu</strong><time dateTime={report.createdAt??report.date}>{shortDate(report.createdAt??report.date)}</time>{report.sample&&<p>Exemple fictif préchargé dans la démo.</p>}</li></ol></section>}
  </article>
}
export default function Agent({reports,patch,Badge,live=false,stats,working,canResolve,canLocate,onRefresh,onLogout}){
  const [tab,setTab]=useState(()=>reports.some(r=>r.status==='En attente')?'waiting':'active'),[query,setQuery]=useState(''),[priority,setPriority]=useState('Toutes'),[order,setOrder]=useState('priorite'),[chosen,setChosen]=useState(()=>reports.find(r=>r.status==='En attente')?.id??reports[0]?.id??'')
  const listRef=useRef(null)
  const queue=queueResults(reports,tab,{query,priority,order})
  const selected=reports.find(r=>r.id===chosen)
  function switchTab(id){setTab(id);setChosen(queueResults(reports,id)[0]?.id??'')}
  function open(id){setChosen(id);if(matchMedia('(max-width: 800px)').matches)requestAnimationFrame(()=>{const d=document.getElementById('agent-detail-title');d?.setAttribute('tabindex','-1');d?.focus({preventScroll:true});d?.scrollIntoView({block:'start'})})}
  function back(){setChosen('');requestAnimationFrame(()=>listRef.current?.focus())}
  return <><OperationsNav role="agent" demo={!live}/><section className="shell inner-page agent-page operations-page" aria-labelledby="agent-title">
    <header className="agent-top"><div><p className="eyebrow">ESPACE AGENT · COORDINATION</p><h1 id="agent-title">Faire avancer chaque dossier.</h1><p>Vérifier le signalement, choisir l’agence de collecte, suivre l’intervention puis contrôler la preuve avant la clôture.</p>{live&&<div className="agent-session"><button type="button" className="btn secondary compact" disabled={working} onClick={onRefresh}>{working?'Actualisation…':'Actualiser la file'}</button><button type="button" className="text-button" onClick={onLogout}>Se déconnecter</button></div>}</div><aside className="ops-integration"><p className="eyebrow">IDENTITÉ DE L’AGENT</p><h2>{canResolve?'Contrôle côté serveur':'Halisi à connecter'}</h2><p>{canResolve?'La clôture dépend d’une confirmation du serveur.':'Vérification prévue avant le relais à une agence. Aucun contrôle biométrique actif ici.'}</p><span>{canResolve?'Configuration serveur':'Intégration en attente'}</span></aside></header>
    <div className="agent-queues" aria-label="Files de traitement">{queueTabs.slice(0,3).map(t=>{const Icon=icons[t.icon];return <button type="button" key={t.id} aria-pressed={tab===t.id} onClick={()=>switchTab(t.id)}><strong>{live&&t.statuses.every(s=>Object.hasOwn(stats?.byStatus??{},s))?t.statuses.reduce((n,s)=>n+stats.byStatus[s],0):queueResults(reports,t.id).length}</strong><span><Icon size={17} aria-hidden="true"/>{t.label}</span><ChevronRight size={17} aria-hidden="true"/></button>})}</div>
    <div className={'agent-layout'+(selected?' has-selection':'')}>
      <section className="agent-queue" aria-labelledby="agent-queue-title">
        <div className="agent-queue-top"><p className="eyebrow">FILE DE TRAVAIL</p><h2 ref={listRef} tabIndex={-1} id="agent-queue-title">Signalements</h2><p aria-live="polite">{queue.length} dossier{queue.length!==1?'s':''} dans cette file</p><label className="agent-search"><Search size={18} aria-hidden="true"/><span className="sr-only">Rechercher un dossier</span><input type="search" placeholder="Référence, quartier, description…" value={query} onChange={e=>setQuery(e.target.value)} /></label><button type="button" className="ops-all-button" aria-pressed={tab==='all'} onClick={()=>switchTab('all')}>Voir tous les dossiers →</button>
        <div className="agent-filters">{!live&&<label>Priorité<select value={priority} onChange={e=>setPriority(e.target.value)}><option>Toutes</option>{priorities.map(x=><option key={x}>{x}</option>)}</select></label>}<label>Trier par<select value={order} onChange={e=>setOrder(e.target.value)}><option value="priorite">Priorité</option><option value="recent">Le plus récent</option><option value="ancien">Le plus ancien</option></select></label></div></div>
        {queue.length?<ul className="agent-list">{queue.map(r=><li key={r.id}><button type="button" aria-pressed={chosen===r.id} onClick={()=>open(r.id)}><span><code>{r.id}</code><strong>{r.landmark||r.description}</strong><span className="agent-list-meta"><Badge value={r.status}/>{!live&&<Priority value={r.priority}/>}</span></span><ChevronRight size={18} aria-hidden="true"/></button></li>)}</ul>:<div className="agent-empty"><Inbox size={24} aria-hidden="true"/><strong>Aucun dossier dans cette vue</strong><p>Change de file ou ajuste la recherche.</p>{(query||priority!=='Toutes')&&<button type="button" className="text-button" onClick={()=>{setQuery('');setPriority('Toutes')}}>Effacer les filtres</button>}</div>}
      </section>
      {selected?<Inspector key={selected.id} report={selected} patch={patch} Badge={Badge} onBack={back} live={live} working={working} canResolve={canResolve} canLocate={canLocate}/>:<aside className="agent-select-hint"><ClipboardList size={29} aria-hidden="true"/><h2>Ouvre un dossier</h2><p>Tu y trouveras la photo, le lieu et les décisions possibles selon le statut.</p></aside>}
    </div>
  </section></>
}
