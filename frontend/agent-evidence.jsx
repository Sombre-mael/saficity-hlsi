import React,{useRef,useState} from 'react'
import {Camera,MapPin,Upload} from 'lucide-react'
import {coordinates} from './model'
import {hasPoint,photoFrom} from './report-evidence'
import LocationPicker from './location-picker'

export function AgentLocation({report,enabled,busy,onSave}){
  const [edit,setEdit]=useState(!hasPoint(report)),[map,setMap]=useState(false),[tiles,setTiles]=useState('loading')
  const [lat,setLat]=useState(report.lat?.toString()??''),[lng,setLng]=useState(report.lng?.toString()??'')
  const point=coordinates(lat,lng)
  const final=['Résolu','Rejeté'].includes(report.status)
  return <section className="agent-evidence" aria-label="Point du dépôt">
    <div><p className="eyebrow">LOCALISATION</p><h3>{hasPoint(report)?'Point enregistré':'Point manquant'}</h3>
    <p>{hasPoint(report)?'Vérifie que le point correspond au repère du citoyen.':'Le repère écrit aide à retrouver le lieu, mais ne place aucun point sur la carte.'}</p></div>
    {!final&&(!enabled?<p className="micro">La correction du point n’est pas activée sur le serveur.</p>:<>
      <button type="button" className="text-button" aria-expanded={edit} onClick={()=>{setEdit(!edit);setMap(false)}}>{edit?'Masquer la correction':'Corriger le point'}</button>
      {edit&&<div className="agent-evidence-edit">
        <div className="agent-field-grid"><label>Latitude du dépôt<input inputMode="decimal" placeholder="-11,664" value={lat} onChange={e=>setLat(e.target.value)} /></label><label>Longitude du dépôt<input inputMode="decimal" placeholder="27,482" value={lng} onChange={e=>setLng(e.target.value)} /></label></div>
        <div className="agent-buttons"><button type="button" className="btn secondary compact" onClick={()=>{setTiles('loading');setMap(!map)}}><MapPin size={16} aria-hidden="true"/> {map?'Masquer la carte':'Choisir sur la carte'}</button><button type="button" className="btn primary compact" disabled={!point||busy} onClick={()=>onSave(point)}>Enregistrer le point</button></div>
        {map&&<><p className="micro">{tiles==='unavailable'?'Fond indisponible. Utilise les champs latitude et longitude.':'Touche la carte à l’endroit du dépôt, puis enregistre le point.'}</p><LocationPicker position={point} onPick={(a,b)=>{setLat(String(a));setLng(String(b))}} onAvailability={setTiles}/></>}
      </div>}
    </>)}
  </section>
}
export function AfterPhoto({value,onChange,onBusy,disabled,before}){
  const gallery=useRef(null),camera=useRef(null),seq=useRef(0)
  const [error,setError]=useState(''),[loading,setLoading]=useState(false)
  async function handle(e){
    const f=e.target.files?.[0];e.target.value=''
    if(!f)return
    const n=++seq.current;setError('');setLoading(true);onBusy(true)
    try{
      const image=await photoFrom(f)
      if(n!==seq.current)return
      if(image===before)throw Error('Cette image est la même que la photo de départ.')
      onChange(image)
    }catch(ex){if(n===seq.current)setError(ex.message)}
    finally{if(n===seq.current){setLoading(false);onBusy(false)}}
  }
  return <section className="agent-evidence" aria-label="Photo après intervention">
    <p className="eyebrow">PREUVE D’INTERVENTION</p><h3>Photo après intervention</h3><p>Prends le même lieu, sous le même angle si possible. Évite les visages et les plaques.</p>
    {value&&<figure><img src={value} alt="Aperçu de la photo après intervention" loading="lazy" /><figcaption>Photo ajoutée. Elle ne devient publique qu’à la clôture.</figcaption></figure>}
    {error&&<p className="error" role="alert">{error}</p>}{loading&&<p className="micro" role="status">Préparation de l’image…</p>}
    <input hidden ref={gallery} type="file" accept="image/jpeg,image/png,image/webp" onChange={handle}/><input hidden ref={camera} type="file" accept="image/*" capture="environment" onChange={handle}/>
    <div className="agent-buttons"><button type="button" className="btn secondary compact" disabled={disabled||loading} onClick={()=>camera.current?.click()}><Camera size={17} aria-hidden="true"/> Prendre la photo après</button><button type="button" className="btn secondary compact" disabled={disabled||loading} onClick={()=>gallery.current?.click()}><Upload size={17} aria-hidden="true"/> Choisir la photo après</button>{value&&<button type="button" className="text-button" disabled={disabled||loading} onClick={()=>{setError('');onChange('')}}>Retirer</button>}</div>
  </section>
}
