import React,{useEffect,useState} from 'react'
import {ScrollView,View} from 'react-native'
import {Lucide} from '@react-native-vector-icons/lucide'
import {CameraView,useCameraPermissions} from 'expo-camera'
import {Button,Chip,Eyebrow,Field,MiniReport,Panel,Photo,Status,Title,Typography} from './ui'
import {agencies,agencyName,categories,transition} from './data'
import {agentReports,apiBase,login,moderate} from './api'
import {choosePhoto} from './citizen'
import {color as c} from './theme'

function AgentDesk({reports,update,mode}){
  const [filter,setFilter]=useState('En attente'),[selectedId,setSelectedId]=useState('SC-DEMO2'),[category,setCategory]=useState('Plastiques'),[agencyId,setAgencyId]=useState('ruashi'),[note,setNote]=useState(''),[message,setMessage]=useState('')
  const visible=reports.filter(r=>filter==='Tous'||(filter==='Actifs'?['Validé','En cours'].includes(r.status):filter==='Clôturés'?['Résolu','Rejeté'].includes(r.status):r.status===filter))
  const report=visible.find(r=>r.id===selectedId)??visible[0]
  useEffect(()=>{if(report?.category&&categories.includes(report.category))setCategory(report.category)},[report?.id])
  function action(name){if(!report)return;const result=transition(report,name,{category,note,agencyId});if(result.error){setMessage(result.error);return}update(report.id,result.patch);if(name==='validate')setFilter('Actifs');if(name==='reject'||name==='resolve')setFilter('Clôturés');setSelectedId(report.id);setNote('');setMessage('Dossier mis à jour dans la démo.')}
  const counts=[reports.filter(r=>r.status==='En attente').length,reports.filter(r=>['Validé','En cours'].includes(r.status)).length,reports.filter(r=>['Résolu','Rejeté'].includes(r.status)).length]
  return <><Panel style={{backgroundColor:c.dark,borderTopWidth:4,borderTopColor:c.lime}}><Eyebrow>IDENTITÉ DE L’AGENT</Eyebrow><Typography style={{color:c.white,fontSize:22,fontWeight:'900',marginTop:9}}>Halisi à connecter</Typography><Typography style={{color:'#c5d8d1',lineHeight:20,marginTop:7}}>Le passage de vérification faciale précédent est une simulation. Le contrôle réel attend l’API Halisi et le serveur.</Typography></Panel>
    <View style={{flexDirection:'row',marginTop:24,borderTopWidth:2,borderColor:c.ink}}>{[['En attente','À vérifier',counts[0]],['Actifs','À intervenir',counts[1]],['Clôturés','Clôturés',counts[2]]].map(([key,label,count])=><View key={key} style={{flex:1,borderRightWidth:1,borderColor:c.line,paddingVertical:13}}><Typography style={{fontSize:26,fontWeight:'900'}}>{String(count).padStart(2,'0')}</Typography><Chip selected={filter===key} onPress={()=>{setFilter(key);setSelectedId('')}}>{label}</Chip></View>)}</View>
    <Panel style={{padding:0}}><View style={{padding:17}}><Eyebrow>FILE DE TRAVAIL</Eyebrow><Typography style={{fontSize:25,fontWeight:'900',marginTop:5}}>Signalements</Typography><Typography style={{color:c.muted,marginTop:4}}>{visible.length} dossier(s) dans cette file</Typography><Button variant="secondary" onPress={()=>setFilter('Tous')}>Voir tous les dossiers</Button></View>{visible.length?visible.map(r=><MiniReport key={r.id} report={r} onPress={()=>setSelectedId(r.id)}/>):<Typography style={{padding:17,color:c.muted}}>Aucun dossier dans cette file.</Typography>}</Panel>
    {report&&<Panel><Eyebrow>DOSSIER {report.id}{report.sample?' · FICTIF':''}</Eyebrow><Typography style={{fontSize:25,fontWeight:'900',marginTop:6}}>{report.landmark||'Dépôt géolocalisé'}</Typography><View style={{marginVertical:10}}><Status value={report.status}/></View><Photo uri={report.photo} illustrative={report.sample} height={205}/><Typography style={{color:c.muted,marginTop:11,lineHeight:20}}>{report.description}</Typography><Typography style={{fontSize:12,color:c.muted,marginTop:7}}>{report.latitude?.toFixed(5)}, {report.longitude?.toFixed(5)}</Typography>
      {report.status==='En attente'&&<><Eyebrow>QUALIFIER LE DÉPÔT</Eyebrow><View style={{flexDirection:'row',flexWrap:'wrap',marginTop:11}}>{categories.map(x=><Chip key={x} selected={category===x} onPress={()=>setCategory(x)}>{x}</Chip>)}</View><Button onPress={()=>action('validate')}>Valider le signalement</Button><Field label="Motif du rejet" value={note} onChangeText={setNote} placeholder="Pourquoi le dépôt n’est-il pas retenu ?" multiline/><Button variant="secondary" onPress={()=>action('reject')}>Rejeter</Button></>}
      {report.status==='Validé'&&<><Eyebrow>RELAIS DE COLLECTE</Eyebrow><Typography style={{color:c.muted,marginTop:9}}>{report.agencyId?`Mission attribuée à ${agencyName(report.agencyId)}.`:'Choisis une agence fictive pour cette mission.'}</Typography>{!report.agencyId&&<><View style={{flexDirection:'row',marginTop:12}}>{agencies.map(a=><Chip key={a.id} selected={agencyId===a.id} onPress={()=>setAgencyId(a.id)}>{a.name}</Chip>)}</View><Button onPress={()=>action('assign')}>Attribuer la mission</Button></>}{!!report.agencyId&&<Button onPress={()=>action('intervene')}>Démarrer l’intervention</Button>}</>}
      {report.status==='En cours'&&<><Eyebrow>PREUVE DE COLLECTE</Eyebrow><Typography style={{color:c.muted,marginTop:9,lineHeight:20}}>{agencyName(report.agencyId)} · {report.agencyStatus??'En attente de mission'}</Typography>{report.agencyStatus==='À contrôler'&&<><View style={{marginTop:15}}><Photo uri={report.agencyAfterPhoto} illustrative={report.sample} after height={200}/></View><Typography style={{marginTop:10}}>{report.agencyNote}</Typography><Button onPress={()=>action('resolve')}>Valider et clôturer</Button><Field label="Correction demandée" value={note} onChangeText={setNote} multiline placeholder="Précise ce qui doit être repris."/><Button variant="secondary" onPress={()=>action('correction')}>Demander une correction</Button></>}</>}
      {!!message&&<Typography accessibilityRole="alert" style={{color:message.includes('démo')?'#356b51':c.red,marginTop:14,fontWeight:'800'}}>{message}</Typography>}</Panel>}
  </>
}

function AgencyDesk({reports,update}){
  const [agencyId,setAgencyId]=useState('ruashi'),[selectedId,setSelectedId]=useState('SC-DEMO1'),[photo,setPhoto]=useState(null),[note,setNote]=useState(''),[message,setMessage]=useState('')
  const missions=reports.filter(r=>r.agencyId===agencyId)
  const report=missions.find(r=>r.id===selectedId)??missions[0]
  function action(name){if(!report)return;const result=transition(report,name,{photo:photo?.display,note});if(result.error){setMessage(result.error);return}update(report.id,result.patch);setPhoto(null);setNote('');setMessage('Mission mise à jour dans la démo.')}
  async function pick(camera){try{const image=await choosePhoto(camera);if(image){setPhoto(image);setMessage('')}}catch(e){setMessage(e.message)}}
  return <><Panel style={{backgroundColor:c.sage,borderTopWidth:4,borderTopColor:c.dark}}><Eyebrow>ACCÈS DE L’AGENCE</Eyebrow><Typography style={{fontSize:22,fontWeight:'900',marginTop:9}}>Un rôle distinct.</Typography><Typography style={{color:c.muted,lineHeight:20,marginTop:7}}>Cette file n’affiche que les missions de l’agence fictive choisie. Les comptes réels restent à connecter.</Typography></Panel>
    <View style={{marginTop:24}}><Eyebrow>AGENCE AFFICHÉE</Eyebrow><View style={{flexDirection:'row',marginTop:10}}>{agencies.map(a=><Chip key={a.id} selected={agencyId===a.id} onPress={()=>{setAgencyId(a.id);setSelectedId('')}}>{a.name}</Chip>)}</View></View>
    <Panel style={{padding:0}}><View style={{padding:18}}><Eyebrow>FILE DE COLLECTE</Eyebrow><Typography style={{fontSize:25,fontWeight:'900',marginTop:6}}>Mes missions</Typography><Typography style={{color:c.muted,marginTop:4}}>{missions.length} mission(s) fictive(s)</Typography></View>{missions.length?missions.map(r=><MiniReport key={r.id} report={r} onPress={()=>setSelectedId(r.id)}/>):<Typography style={{padding:18,color:c.muted}}>Aucune mission attribuée à cette agence.</Typography>}</Panel>
    {report&&<Panel><Eyebrow>{report.id} · MISSION FICTIVE</Eyebrow><Typography style={{fontSize:25,fontWeight:'900',marginTop:7}}>{report.landmark||'Collecte à documenter'}</Typography><View style={{marginVertical:11}}><Status value={report.agencyStatus}/></View><Photo uri={report.photo} illustrative={report.sample} height={210}/><Typography style={{color:c.muted,marginTop:12,lineHeight:20}}>{report.description}</Typography><Typography style={{fontSize:12,marginTop:8}}>{report.latitude?.toFixed(5)}, {report.longitude?.toFixed(5)}</Typography>
      {report.agencyStatus==='À traiter'&&<Button onPress={()=>action('agency-start')}>Démarrer la collecte</Button>}
      {['En intervention','À corriger'].includes(report.agencyStatus)&&<><Eyebrow>RENDRE LE RÉSULTAT VÉRIFIABLE</Eyebrow>{report.agencyReviewNote&&<Typography style={{color:c.red,marginTop:8}}>Retour de l’agent : {report.agencyReviewNote}</Typography>}{photo&&<View style={{marginTop:13}}><Photo uri={photo.display} after height={170}/></View>}<Button variant="secondary" onPress={()=>pick(true)}>Prendre la photo après</Button><Button variant="secondary" onPress={()=>pick(false)}>Choisir une photo</Button><Field label="Note de terrain" value={note} onChangeText={setNote} placeholder="Décris la collecte ou un empêchement." multiline/><Button onPress={()=>action('agency-proof')}>Transmettre la preuve</Button></>}
      {report.agencyStatus==='À contrôler'&&<Typography style={{color:c.muted,marginTop:13}}>Preuve transmise. L’agent doit la contrôler avant la clôture.</Typography>}
      {report.agencyStatus==='Terminée'&&<Typography style={{color:c.muted,marginTop:13}}>Mission terminée après contrôle par l’agent.</Typography>}
      {!!message&&<Typography accessibilityRole="alert" style={{color:message.includes('démo')?'#356b51':c.red,marginTop:14,fontWeight:'800'}}>{message}</Typography>}
    </Panel>}
  </>
}

function LiveAgentDesk(){
  const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[token,setToken]=useState(''),[reports,setReports]=useState([]),[selectedId,setSelectedId]=useState(''),[category,setCategory]=useState(categories[0]),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  const report=reports.find(r=>r.id===selectedId)??reports[0]
  async function refresh(key=token){if(!key)return;setBusy(true);try{setReports(await agentReports(key));setError('')}catch(e){setError(e.message)}finally{setBusy(false)}}
  async function signIn(){setBusy(true);try{const key=await login(username.trim(),password);setToken(key);setPassword('');await refresh(key)}catch(e){setError(e.message)}finally{setBusy(false)}}
  async function decide(to){setBusy(true);try{await moderate(token,report,to,category);await refresh(token)}catch(e){setError(e.message)}finally{setBusy(false)}}
  if(!token)return <Panel><Eyebrow>COMPTE AGENT</Eyebrow><Typography style={{fontSize:21,fontWeight:'900',marginTop:8}}>Se connecter.</Typography><Field label="Identifiant" value={username} onChangeText={setUsername}/><Field label="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry/><Button disabled={busy} onPress={signIn}>{busy?'Connexion…':'Se connecter'}</Button>{!!error&&<Typography style={{color:c.red,marginTop:10}}>{error}</Typography>}</Panel>
  return <><Button variant="secondary" onPress={()=>refresh()}>{busy?'Actualisation…':'Actualiser les dossiers'}</Button>{reports.map(r=><MiniReport key={r.id} report={r} onPress={()=>setSelectedId(r.id)}/>)}{report&&<Panel><Eyebrow>{report.id}</Eyebrow><Typography style={{fontSize:23,fontWeight:'900',marginTop:8}}>{report.landmark||report.description}</Typography><Status value={report.status}/><View style={{marginTop:13}}><Photo uri={report.photo} height={200}/></View>{report.status==='En attente'&&<><View style={{flexDirection:'row',flexWrap:'wrap',marginTop:13}}>{categories.map(x=><Chip key={x} selected={category===x} onPress={()=>setCategory(x)}>{x}</Chip>)}</View><Button disabled={busy} onPress={()=>decide('validated')}>Valider et publier</Button><Button variant="secondary" disabled={busy} onPress={()=>decide('rejected')}>Rejeter</Button></>}{report.status==='Validé'&&<Button disabled={busy} onPress={()=>decide('in_progress')}>Passer en cours</Button>}<Typography style={{color:c.muted,marginTop:15}}>Affectation Agence et vérification faciale Halisi réelles à connecter au serveur.</Typography></Panel>}{!!error&&<Typography style={{color:c.red,marginTop:10}}>{error}</Typography>}<Button variant="secondary" onPress={()=>{setToken('');setReports([])}}>Se déconnecter</Button></>
}

export function OperationsScreen({mode,reports,update}){
  const [role,setRole]=useState('agent')
  const [verification,setVerification]=useState('idle')
  const [cameraError,setCameraError]=useState('')
  const [cameraPermission,requestCameraPermission]=useCameraPermissions()
  useEffect(()=>{
    if(verification!=='scanning')return
    const timer=setTimeout(()=>setVerification('complete'),2800)
    return ()=>clearTimeout(timer)
  },[verification])
  async function startFaceSimulation(){
    setCameraError('')
    setVerification('requesting')
    try{
      const permission=cameraPermission?.granted?cameraPermission:await requestCameraPermission()
      if(!permission?.granted){setCameraError('Autorise l’accès à la caméra pour afficher l’aperçu facial.');setVerification('idle');return}
      setVerification('opening')
    }catch{setCameraError('Impossible d’ouvrir la caméra. Réessaie sur ton téléphone.');setVerification('idle')}
  }
  if(verification!=='unlocked')return <ScrollView contentContainerStyle={{padding:22,paddingBottom:50}}>
    <Eyebrow>SAFICITY / ACCÈS ÉQUIPES</Eyebrow>
    <Title>Votre visage, avant la mission.</Title>
    <Typography style={{color:c.muted,lineHeight:22}}>Ouvre la caméra frontale pour simuler la vérification faciale avant les espaces Coordination et Collecte.</Typography>
    <Panel style={{backgroundColor:c.dark,borderTopWidth:4,borderTopColor:c.lime,padding:22,marginTop:27}}>
      <View style={{height:verification==='opening'||verification==='scanning'?320:170,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#4d6660',marginBottom:22,overflow:'hidden'}}>
        {verification==='opening'||verification==='scanning'?<>
          <CameraView style={{width:'100%',height:'100%'}} facing="front" onCameraReady={()=>setVerification(current=>current==='opening'?'scanning':current)} onMountError={()=>{setCameraError('La caméra ne s’est pas ouverte. Réessaie sur ton téléphone.');setVerification('idle')}}/>
          <View pointerEvents="none" style={{position:'absolute',top:0,bottom:0,left:0,right:0,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(10,22,24,0.13)'}}>
            <View style={{width:190,height:238,borderWidth:3,borderColor:c.lime,borderRadius:110}}/>
            <Typography style={{position:'absolute',bottom:10,color:c.white,fontSize:12,fontWeight:'700',backgroundColor:'rgba(10,22,24,0.75)',paddingHorizontal:10,paddingVertical:5}}>APERÇU · SIMULATION</Typography>
          </View>
        </>:<Lucide name={verification==='complete'?'check':'scan-face'} size={62} color={c.lime}/>}
      </View>
      <Eyebrow style={{color:c.lime}}>FUTUR PARCOURS HALISI · SIMULATION</Eyebrow>
      <Typography accessibilityRole="header" style={{color:c.white,fontSize:26,fontWeight:'900',lineHeight:30,marginTop:9}}>{verification==='requesting'?'Autorisation de la caméra…':verification==='opening'?'Ouverture de la caméra…':verification==='scanning'?'Contrôle simulé en cours…':verification==='complete'?'Simulation réussie.':'Vérification faciale.'}</Typography>
      <Typography style={{color:'#c5d8d1',lineHeight:21,marginTop:10}}>{verification==='complete'?'Résultat fictif : aucun visage n’a été analysé et aucune identité n’a été vérifiée.':verification==='opening'||verification==='scanning'?'Place ton visage dans le cadre. L’aperçu est réel ; le contrôle affiché est simulé. Aucune image n’est enregistrée.':'La caméra frontale s’ouvrira avec ton autorisation. Aucune photo ne sera prise, enregistrée ou envoyée.'}</Typography>
    </Panel>
    {verification==='idle'&&<Button icon="scan-face" onPress={startFaceSimulation}>Ouvrir la caméra et simuler</Button>}
    {(verification==='requesting'||verification==='opening'||verification==='scanning')&&<Button disabled icon="scan-face">{verification==='requesting'?'Autorisation de la caméra…':verification==='opening'?'Ouverture de la caméra…':'Contrôle simulé en cours…'}</Button>}
    {verification==='complete'&&<Button onPress={()=>setVerification('unlocked')}>Accéder aux espaces</Button>}
    {!!cameraError&&<Typography accessibilityRole="alert" style={{color:c.red,marginTop:12}}>{cameraError}</Typography>}
    <Typography style={{color:c.muted,fontSize:12,lineHeight:18,marginTop:18}}>L’API Halisi n’est pas encore connectée. En mode connecté, le compte Agent exige toujours une connexion distincte.</Typography>
  </ScrollView>
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:22,paddingBottom:50}}><Eyebrow>SAFICITY / OPÉRATIONS</Eyebrow><Panel style={{backgroundColor:c.sage,marginTop:12,marginBottom:8}}><Eyebrow>PARCOURS FACIAL SIMULÉ TERMINÉ</Eyebrow><Typography style={{color:c.muted,fontSize:12,marginTop:5}}>Aucun visage analysé · aucune identité vérifiée.</Typography></Panel><View style={{flexDirection:'row',marginTop:11,marginBottom:15}}><Chip selected={role==='agent'} onPress={()=>setRole('agent')}>Coordination</Chip><Chip selected={role==='agency'} onPress={()=>setRole('agency')}>Collecte</Chip></View><Eyebrow>{role==='agent'?'ESPACE AGENT':'ESPACE AGENCE'}</Eyebrow><Title>{role==='agent'?'Faire avancer chaque dossier.':'Les missions de collecte.'}</Title><Typography style={{color:c.muted,lineHeight:21}}>{role==='agent'?'Vérifie, attribue et contrôle le résultat.':'Reçois la mission, collecte et transmets la preuve.'}</Typography>
    {mode==='demo'?(role==='agent'?<AgentDesk reports={reports} update={update}/>:<AgencyDesk reports={reports} update={update}/>):role==='agent'?<LiveAgentDesk/>:<Panel><Eyebrow>ACCÈS EN ATTENTE</Eyebrow><Typography style={{fontSize:22,fontWeight:'900',marginTop:9}}>Missions non connectées.</Typography><Typography style={{color:c.muted,lineHeight:20,marginTop:8}}>L’API SafiCity ne fournit pas encore de comptes Agence ni de missions attribuées. Aucune donnée réelle n’est affichée ici.</Typography></Panel>}
  </ScrollView>
}
