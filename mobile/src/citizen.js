import React,{useEffect,useState} from 'react'
import {Pressable,ScrollView,View} from 'react-native'
import MapView,{Marker} from 'react-native-maps'
import * as ImagePicker from 'expo-image-picker'
import * as Location from 'expo-location'
import {Button,Chip,Field,Eyebrow,MiniReport,Panel,Photo,Status,Title,Typography} from './ui'
import {center,publicStatus,validPoint} from './data'
import {apiBase,follow as fetchFollow,publicReports as fetchReports} from './api'
import {color as c} from './theme'

export async function choosePhoto(camera=false){
  if(camera){const permission=await ImagePicker.requestCameraPermissionsAsync();if(!permission.granted)throw Error('Autorise l’appareil photo pour prendre une image.')}
  const result=await (camera?ImagePicker.launchCameraAsync:ImagePicker.launchImageLibraryAsync)({mediaTypes:['images'],allowsEditing:true,aspect:[4,3],quality:.62,base64:true})
  if(result.canceled)return null
  const asset=result.assets[0]
  const type=asset.mimeType?.startsWith('image/')?asset.mimeType:'image/jpeg'
  return {uri:asset.uri,type,name:asset.fileName||`depot.${type==='image/png'?'png':'jpg'}`,display:asset.base64?`data:${type};base64,${asset.base64}`:asset.uri}
}

export function HomeScreen({go,mode,setMode,reports}){
  const active=reports.filter(r=>r.status==='En cours').length
  return <ScrollView contentContainerStyle={{paddingBottom:40}}>
    <View style={{paddingHorizontal:22,paddingTop:28}}><Eyebrow>SAFICITY · LUBUMBASHI</Eyebrow><Title>Des déchets dans ta rue ?</Title><Typography style={{fontSize:16,lineHeight:24,color:c.muted,marginBottom:22}}>Prends une photo du dépôt, indique le lieu et suis ton signalement sans compte.</Typography></View>
    <View style={{marginHorizontal:22}}><Photo illustrative height={270}/><View style={{backgroundColor:c.dark,padding:17}}><Typography style={{color:c.lime,fontWeight:'900',fontSize:11,letterSpacing:1}}>UNE RUE, UN RÉSULTAT VISIBLE</Typography><Typography style={{color:c.white,fontSize:20,fontWeight:'800',marginTop:7}}>Du signalement à la collecte.</Typography></View></View>
    <View style={{paddingHorizontal:22,paddingTop:12}}><Button onPress={()=>go('report')}>Signaler un dépôt</Button><Button variant="secondary" onPress={()=>go('map')}>Voir les dépôts sur la carte</Button>
      <View style={{flexDirection:'row',gap:10,marginTop:24}}>{[['01','Une photo'],['02','Un lieu'],['03','Un suivi']].map(([n,label])=><View key={n} style={{flex:1,borderTopWidth:2,borderTopColor:c.ink,paddingTop:10}}><Typography style={{fontSize:25,fontWeight:'900'}}>{n}</Typography><Typography style={{fontSize:11,fontWeight:'700',color:c.muted}}>{label}</Typography></View>)}</View>
      <Panel style={{marginTop:27}}><Eyebrow>{mode==='demo'?'ÉTAT DES DOSSIERS FICTIFS':'SUIVI DES DOSSIERS'}</Eyebrow><Typography style={{fontSize:27,fontWeight:'900',marginTop:8}}>{mode==='demo'?`${String(active).padStart(2,'0')} en cours`:'Une référence, un suivi.'}</Typography><Typography style={{color:c.muted,marginTop:5}}>{mode==='demo'?'Dans cette démonstration, les dossiers et photos sont fictifs.':'Retrouve le statut confirmé par le serveur avec la référence du signalement.'}</Typography><Button variant="secondary" onPress={()=>go('follow')}>Suivre une référence</Button></Panel>
      {!!apiBase&&<View style={{marginTop:24}}><Eyebrow>SOURCE DES DONNÉES</Eyebrow><View style={{flexDirection:'row',marginTop:8}}><Chip selected={mode==='demo'} onPress={()=>setMode('demo')}>Démonstration</Chip><Chip selected={mode==='live'} onPress={()=>setMode('live')}>Serveur</Chip></View></View>}
    </View>
  </ScrollView>
}

export function ReportScreen({mode,onSubmit,busy}){
  const [photo,setPhoto]=useState(null),[description,setDescription]=useState(''),[landmark,setLandmark]=useState(''),[point,setPoint]=useState(null),[error,setError]=useState('')
  async function picture(camera){try{const value=await choosePhoto(camera);if(value){setPhoto(value);setError('')}}catch(e){setError(e.message)}}
  async function locate(){try{const permission=await Location.requestForegroundPermissionsAsync();if(!permission.granted)throw Error('GPS refusé. Touche la carte pour placer le dépôt.');const value=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});setPoint({latitude:value.coords.latitude,longitude:value.coords.longitude});setError('')}catch(e){setError(e.message)}}
  async function send(){if(!photo){setError('Ajoute une photo du dépôt.');return}if(description.trim().length<10){setError('Décris le dépôt en au moins 10 caractères.');return}if(!validPoint(point)){setError('Place le dépôt sur la carte ou utilise le GPS.');return}try{setError('');await onSubmit({photo,description,landmark,latitude:point.latitude,longitude:point.longitude});setPhoto(null);setDescription('');setLandmark('');setPoint(null)}catch(e){setError(e.message)}}
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:22,paddingBottom:50}}><Eyebrow>SIGNALEMENT · 01 / 03</Eyebrow><Title>Signaler un dépôt.</Title><Typography style={{color:c.muted,lineHeight:21}}>Une photo, quelques mots et le lieu précis. Évite les visages et les plaques.</Typography>
    <Panel><Eyebrow>01 · PHOTO</Eyebrow><Typography style={{fontSize:20,fontWeight:'800',marginVertical:8}}>Montre le dépôt.</Typography>{photo?<Photo uri={photo.display} height={180}/>:<Photo illustrative height={180}/>}<Button variant="secondary" onPress={()=>picture(true)}>Prendre une photo</Button><Button variant="secondary" onPress={()=>picture(false)}>Choisir dans la galerie</Button></Panel>
    <Panel><Eyebrow>02 · DESCRIPTION</Eyebrow><Field label="Que vois-tu ?" value={description} onChangeText={setDescription} placeholder="Ex. : sacs et bouteilles au bord de la route" multiline/><Field label="Repère ou quartier (facultatif)" value={landmark} onChangeText={setLandmark} placeholder="Ex. : devant le portail vert, Ruashi"/></Panel>
    <Panel><Eyebrow>03 · LIEU</Eyebrow><Typography style={{color:c.muted,marginTop:9,marginBottom:13}}>Touche la carte au bon endroit. Le GPS sert de point de départ.</Typography><MapView style={{height:260}} initialRegion={center} region={point?{...point,latitudeDelta:.018,longitudeDelta:.018}:undefined} onPress={e=>setPoint(e.nativeEvent.coordinate)}>{point&&<Marker coordinate={point}/>}</MapView><Button variant="secondary" onPress={locate}>Utiliser ma position GPS</Button><Typography style={{fontSize:12,color:c.muted,marginTop:8}}>{point?`${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`:'Aucun point choisi'}</Typography></Panel>
    {!!error&&<Typography accessibilityRole="alert" style={{color:c.red,marginTop:16,fontWeight:'800'}}>{error}</Typography>}<Button disabled={busy} onPress={send}>{busy?'Enregistrement…':mode==='demo'?'Enregistrer dans la démo':'Envoyer le signalement'}</Button><Typography style={{color:c.muted,fontSize:12,marginTop:9}}>{mode==='demo'?'Démo locale : rien n’est envoyé à la ville.':'Le serveur doit confirmer la réception avant l’affichage d’une référence.'}</Typography>
  </ScrollView>
}

export function MapScreen({mode,reports,go,setFollowId}){
  const [remote,setRemote]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(false),[selected,setSelected]=useState(null)
  async function refresh(){if(mode!=='live')return;setLoading(true);setError('');try{setRemote(await fetchReports())}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{refresh()},[mode])
  const list=(mode==='live'?remote:reports).filter(r=>publicStatus(r.status)&&validPoint(r))
  return <ScrollView contentContainerStyle={{padding:22,paddingBottom:50}}><Eyebrow>CARTE CITOYENNE</Eyebrow><Title>Les dépôts sur la carte.</Title><Typography style={{color:c.muted,lineHeight:21,marginBottom:17}}>Seuls les dépôts validés ou pris en charge apparaissent ici.</Typography><MapView style={{height:310,borderWidth:1,borderColor:c.line}} initialRegion={center}>{list.map(r=><Marker key={r.id} coordinate={{latitude:r.latitude,longitude:r.longitude}} title={r.landmark||r.description} description={r.status} onPress={()=>setSelected(r)}/>)}</MapView>
    {selected&&<Panel><Eyebrow>{selected.id}</Eyebrow><Typography style={{fontSize:18,fontWeight:'800',marginTop:6}}>{selected.landmark||selected.description}</Typography><Status value={selected.status}/><Button variant="secondary" onPress={()=>{setFollowId(selected.id);go('follow')}}>Voir le suivi</Button></Panel>}
    {mode==='live'&&<Button variant="secondary" onPress={refresh}>{loading?'Chargement…':'Actualiser la carte'}</Button>}{!!error&&<Typography style={{color:c.red,marginTop:12}}>{error}</Typography>}
    <View style={{marginTop:25}}><Eyebrow>{list.length} DOSSIER{list.length!==1?'S':''} VISIBLE{list.length!==1?'S':''}</Eyebrow>{list.length?list.map(r=><MiniReport key={r.id} report={r} onPress={()=>{setFollowId(r.id);go('follow')}}/>):<Panel><Typography>Aucun dépôt validé à afficher pour le moment.</Typography></Panel>}</View>
  </ScrollView>
}

export function FollowScreen({mode,reports,reference,setReference,receipt}){
  const [remote,setRemote]=useState(null),[loading,setLoading]=useState(false),[error,setError]=useState(''),[searched,setSearched]=useState(false)
  const ref=reference.trim().toUpperCase(),local=reports.find(r=>r.id.toUpperCase()===ref),report=mode==='live'?(remote??(receipt?.id===ref?receipt:null)):local
  async function search(){setSearched(true);setError('');setRemote(null);if(mode==='live'){setLoading(true);try{setRemote(await fetchFollow(ref))}catch(e){setError(e.message)}finally{setLoading(false)}}}
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:22,paddingBottom:50}}><Eyebrow>SUIVI CITOYEN</Eyebrow><Title>Suivre un dépôt.</Title><Typography style={{color:c.muted,lineHeight:21}}>Retrouve ton dossier avec la référence reçue après le signalement.</Typography><Field label="Référence du dossier" value={reference} onChangeText={v=>{setReference(v);setSearched(false);setRemote(null)}} placeholder="SC-DEMO1" autoCapitalize="characters"/><Button onPress={search}>{loading?'Recherche…':'Voir le dossier'}</Button>
    {!!error&&<Typography style={{color:c.red,marginTop:15}}>{error}</Typography>}{searched&&!report&&!error&&!loading&&<Panel><Typography>Aucun dossier trouvé avec cette référence.</Typography></Panel>}
    {report&&<Panel><Eyebrow>{report.id}{report.sample?' · EXEMPLE FICTIF':''}</Eyebrow><Typography style={{fontSize:25,fontWeight:'900',marginTop:8}}>{report.landmark||'Dépôt signalé'}</Typography><Status value={report.status}/><Typography style={{color:c.muted,marginVertical:15,lineHeight:21}}>{report.description||'Le dossier attend la vérification de l’agent.'}</Typography><Photo uri={report.photo} illustrative={report.sample} height={200}/>{report.status==='Résolu'&&<View style={{marginTop:15}}><Eyebrow>APRÈS LA COLLECTE</Eyebrow><Photo uri={report.afterPhoto} illustrative={report.sample} after height={200}/></View>}<View style={{marginTop:18,borderTopWidth:1,borderTopColor:c.line,paddingTop:14}}><Typography style={{fontWeight:'800'}}>Ce que signifie ce statut</Typography><Typography style={{color:c.muted,marginTop:6,lineHeight:20}}>{({'En attente':'Un agent doit encore vérifier la photo et le lieu.','Validé':'Le dépôt est confirmé et visible sur la carte.','En cours':'La collecte est prise en charge ; le dossier attend le résultat.','Résolu':'L’agent a contrôlé le résultat et clôturé le dossier.','Rejeté':'Le signalement n’a pas été retenu.'})[report.status]}</Typography></View></Panel>}
    {!searched&&mode==='demo'&&<View style={{marginTop:22}}><Eyebrow>EXEMPLES À ESSAYER</Eyebrow>{reports.slice(0,3).map(r=><Pressable key={r.id} onPress={()=>{setReference(r.id);setSearched(true)}} style={{paddingVertical:12,borderBottomWidth:1,borderColor:c.line}}><Typography style={{fontWeight:'800'}}>{r.id}  ↗</Typography></Pressable>)}</View>}
  </ScrollView>
}
