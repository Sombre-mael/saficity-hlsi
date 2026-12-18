import React,{useEffect,useRef,useState} from 'react'
import {ArrowRight,Check,ChevronRight,MapPin,MapPinned,ScanLine,ShieldCheck,UserRound} from 'lucide-react'
import {demo} from './model'
import {FEATURED_ID,FEATURED_PLACE} from './v5'
import './home-more.css'

const cards=[
  {id:'SC-DEMO1',label:'En cours',title:'Des déchets le long de la voie',explanation:'Le dossier est pris en charge. Ce statut ne veut pas dire que le passage est déjà dégagé.',screen:'À traiter'},
  {id:FEATURED_ID,label:'Résolu',title:FEATURED_PLACE,explanation:'La clôture est enregistrée. Si les deux photos ont été publiées, tu peux comparer le lieu avant et après.',screen:'Clôturé'}
]
const faq=[
  ['Je n’ai pas de GPS. Que faire ?', 'Place le point sur la carte ou saisis ses coordonnées. Un repère écrit aide à décrire le lieu, mais ne crée pas de point à lui seul.'],
  ['Qu’est-ce qui devient public ?', 'Dans le parcours connecté, la photo et l’emplacement ne paraissent sur la carte qu’après validation. Avant cela, la référence permet de suivre le statut.'],
  ['Est-ce une demande d’intervention urgente ?', 'Non. SafiCity sert à signaler et suivre des dépôts. Il ne garantit pas un délai de collecte. Si le lieu présente un danger, ne t’en approche pas pour prendre une photo.'],
  ['Quelle photo dois-je prendre ?', 'Montre le dépôt et un élément qui aide à le situer. Évite de photographier des visages, des plaques ou l’intérieur d’une propriété.']
]
function useArrival(){
  const root=useRef(null)
  useEffect(()=>{
    if(!root.current||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const io=new IntersectionObserver(([item])=>{if(item.isIntersecting){item.target.dataset.arrival='seen';io.disconnect()}},{threshold:.18})
    io.observe(root.current)
    return()=>io.disconnect()
  },[])
  return root
}
export function StatusDesk(){
  const [selected,setSelected]=useState(1),root=useArrival()
  const data=cards[selected],example=demo.find(x=>x.id===data.id)
  return <section className="atlas-public" id="sur-la-carte" aria-labelledby="public-title">
    <div ref={root} className="shell atlas-public-inner">
      <div className="atlas-public-intro">
        <p className="eyebrow">LIRE LES SIGNALEMENTS</p>
        <h2 id="public-title">La carte ne dit pas seulement <em>où.</em></h2>
        <p>Retrouve le dépôt de la démonstration ou compare-le à un autre dossier encore en cours. Les deux points du plan sont fictifs.</p>
        <a href="#carte" className="atlas-secondary-action">Ouvrir la carte des dépôts <ArrowRight size={17} aria-hidden="true"/></a>
      </div>
      <div className="status-board" data-pick={selected}>
        <div className="status-board-map">
          <div className="board-figure">
            <div className="board-world">
            <svg aria-hidden="true" viewBox="0 0 520 310" preserveAspectRatio="none">
              <defs><pattern id="street-pattern" width="29" height="29" patternUnits="userSpaceOnUse"><path d="M0 0H29V29" fill="none" stroke="#688571" strokeWidth="1" opacity=".28"/></pattern></defs>
              <rect width="520" height="310" fill="url(#street-pattern)"/>
              <g className="board-blocks" fill="#415c4a"><path d="m3 104 117-47 79 47-57 40-139 15zM234 8l117 28 12 57-123 46-37-38zM393 131l123-25v140l-116-16-46-57zM146 202l103-46 105 62-56 82H173z"/></g>
              <path className="board-road" d="M-8 209 130 164 239 149 317 113 529 76M-12 46l133 16 108 80 60 78 101 91M120-3v67l-23 51L83 221l-46 102M372-10l-16 102 38 72 6 81-33 76M6 289l90-43 149-38 154 26 136 47"/>
              <path className="board-route" pathLength="1" d="M159 166l80-17 78-36 32 28 20 53"/>
            </svg>
            {cards.map((item,i)=><button type="button" key={item.id} className={'board-dot board-dot-'+i} aria-label={item.title+' : '+item.label} aria-pressed={selected===i} onClick={()=>setSelected(i)}><MapPin size={19} aria-hidden="true"/></button>)}
            </div>
            <div className="board-map-callout" aria-hidden="true"><code>{data.id}</code><strong>{data.label}</strong></div>
          </div>
          <p className="board-map-note"><MapPinned size={14} aria-hidden="true"/> PLAN SCHÉMATIQUE · CAS FICTIFS</p>
          <div className="board-buttons" aria-label="Explorer les deux statuts">{cards.map((x,i)=><button type="button" key={x.id} aria-pressed={i===selected} onClick={()=>setSelected(i)}><span aria-hidden="true">{i===0?'01':'02'}</span>{x.label}</button>)}</div>
        </div>
        <div className="board-case" key={data.id} aria-live="polite" aria-atomic="true">
          <div className="board-case-meta"><code>{data.id}</code><span>{data.screen}</span></div>
          <h3>{data.title}</h3>
          <p>{data.explanation}</p>
          {example&&<a href={(example.id===FEATURED_ID?'':'?mode=demo')+'#suivi/'+example.id} className="atlas-secondary-action">Ouvrir le suivi de cet exemple <ChevronRight size={17} aria-hidden="true"/></a>}
        </div>
      </div>
    </div>
  </section>
}
export function HandoffAndFaq(){
  const root=useArrival(),[role,setRole]=useState('agent')
  const details=role==='agent'?{
    title:'L’agent décide ce qui est publiable.',
    icon:ShieldCheck,
    list:[['Vérifier le dossier','Il compare la photo au repère et corrige le point si nécessaire.'],['Prendre en charge','Il choisit de valider ou de rejeter, puis indique quand l’intervention commence.'],['Montrer le résultat','Il ajoute la photo après intervention. Elle rejoint la photo de départ dans le suivi une fois le dossier clôturé.']]
  }:{
    title:'L’habitant garde la main sur son suivi.',
    icon:UserRound,
    list:[['Décrire ce qu’il voit','Une photo du dépôt, un lieu et quelques mots suffisent pour créer un dossier.'],['Conserver la référence','Elle permet de retrouver le dossier sans ouvrir de compte.'],['Voir où ça en est','Le suivi distingue la réception, la validation, la prise en charge et la clôture.']]
  }
  const Icon=details.icon
  return <>
    <section ref={root} className="shell atelier-hand" id="qui-fait-quoi" aria-labelledby="role-title">
      <div className="atelier-hand-intro"><p className="eyebrow"><ScanLine size={17} aria-hidden="true"/> DEUX RÔLES, UN DOSSIER</p><h2 id="role-title">Et après <em>l’envoi ?</em></h2><p>Signaler ne déclenche pas automatiquement un nettoyage. Voici qui intervient et à quel moment.</p>
      <div className="hand-controls" aria-label="Choisir le rôle"><button type="button" onClick={()=>setRole('habitant')} aria-pressed={role==='habitant'}><UserRound size={17} aria-hidden="true"/> Côté habitant</button><button type="button" onClick={()=>setRole('agent')} aria-pressed={role==='agent'}><ShieldCheck size={17} aria-hidden="true"/> Côté agent</button></div></div>
      <div className="hand-ledger" key={role} aria-live="polite"><header><Icon size={25} aria-hidden="true"/><h3>{details.title}</h3></header><ol>{details.list.map(([title,copy],i)=><li key={title} style={{'--order':i}}><span aria-hidden="true">{i+1}</span><div><h4>{title}</h4><p>{copy}</p></div><Check size={17} aria-hidden="true"/></li>)}</ol></div>
    </section>
    <section className="atlas-faq shell" aria-labelledby="faq-title">
      <header><p className="eyebrow">AVANT DE SIGNALER</p><h2 id="faq-title">Les questions <em>du terrain.</em></h2></header>
      <div>{faq.map(([q,a])=><details key={q}><summary>{q}<ChevronRight className="faq-angle" size={18} aria-hidden="true"/></summary><p>{a}</p></details>)}</div>
    </section>
  </>
}
