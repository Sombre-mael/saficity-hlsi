import React,{useEffect,useRef,useState} from 'react'
import Agent from './agent'
export default function LiveAgent({api,Badge}){
  const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[pending,setPending]=useState(false)
  const [token,setToken]=useState(''),[reports,setReports]=useState([]),[stats,setStats]=useState(null),[loaded,setLoaded]=useState(false),[problem,setProblem]=useState('')
  const generation=useRef(0),activeToken=useRef('')
  function signOut(message=''){
    generation.current++;activeToken.current='';setToken('');setReports([]);setStats(null);setLoaded(false);setPending(false);setProblem(message)
  }
  async function refresh(key,signal){
    const g=++generation.current;setPending(true);setProblem('')
    try{
      const [list,counts]=await Promise.allSettled([api.agentReports(key,signal),api.agentStats(key,signal)])
      if(g!==generation.current||signal?.aborted)return
      if(list.status==='rejected')throw list.reason
      if(counts.status==='rejected'&&[401,403].includes(counts.reason.status))throw counts.reason
      setReports(list.value);setStats(counts.status==='fulfilled'?counts.value:null);setLoaded(true)
    }catch(e){if(g!==generation.current||signal?.aborted)return;if([401,403].includes(e.status))signOut(e.message);else{setReports([]);setStats(null);setLoaded(false);setProblem(e.message)}}
    finally{if(g===generation.current&&!signal?.aborted)setPending(false)}
  }
  useEffect(()=>{
    if(!token)return
    const abort=new AbortController();refresh(token,abort.signal)
    return()=>abort.abort()
  },[token])
  async function login(e){
    e.preventDefault();if(pending||!api.configured)return
    setPending(true);setProblem('')
    try{const key=await api.login(username.trim(),password);setPassword('');activeToken.current=key;setToken(key)}
    catch(e){setPassword('');setProblem(e.message);setPending(false)}
  }
  async function patch(id,{kind,to,category,afterPhoto,point}){
    const key=activeToken.current
    if(!key)throw Error('Connecte-toi avant de modifier un dossier.')
    try{
      if(kind==='location')await api.updateLocation(key,id,point)
      else if(to==='Résolu')await api.resolve(key,id,afterPhoto)
      else await api.moderate(key,id,to,category)
    }catch(e){if(e.status===401)signOut(e.message);throw e}
    if(key!==activeToken.current)return
    await refresh(key)
  }
  if(!token||!loaded)return <section className="shell inner-page"><div className="panel live-auth">
    <a href="#accueil" className="inline-link">Retour à l’accueil</a><h1>Espace agent</h1>
    {!api.configured?<p role="status">Le serveur SafiCity n’est pas encore configuré. Aucune action agent n’est possible ici.</p>:token?<div><p>{pending?'Chargement de la file…':'La file des signalements n’est pas disponible.'}</p><button type="button" className="btn secondary" disabled={pending} onClick={()=>refresh(token)}>Réessayer</button><button type="button" className="text-button" onClick={()=>signOut()}>Se déconnecter</button></div>:<form onSubmit={login}><p>Connecte-toi avec le compte agent fourni par l’équipe.</p><label>Identifiant<input required autoComplete="username" maxLength={120} value={username} onChange={e=>setUsername(e.target.value)} /></label><label>Mot de passe<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button type="submit" className="btn primary" disabled={pending}>{pending?'Connexion…':'Se connecter'}</button></form>}
    {problem&&<p className="error" role="alert">{problem}</p>}
  </div></section>
  return <Agent reports={reports} patch={patch} Badge={Badge} live stats={stats} working={pending} canResolve={api.serverManagedResolve} canLocate={api.evidenceV3} onRefresh={()=>refresh(token)} onLogout={()=>signOut()}/>
}
