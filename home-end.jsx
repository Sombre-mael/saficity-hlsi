import React from 'react'
import {ArrowRight,ArrowUp,Camera,ChevronDown,MapPinned,Search} from 'lucide-react'
import citizenImage from './saficity-citoyenne.webp'
import './home-end.css'

const questions=[
  ['Que faut-il préparer avant de signaler ?', 'Une photo du dépôt, une courte description et un point sur la carte. Un repère écrit, comme un portail ou un carrefour, aide l’agent à retrouver le lieu. Évite les visages et les plaques.'],
  ['Pourquoi mon dépôt n’apparaît-il pas sur la carte ?', 'Seuls les signalements validés sont visibles publiquement. Garde la référence affichée à l’envoi pour retrouver ton dossier et son statut.'],
  ['Est-ce que signaler garantit un nettoyage ?', 'Non. Un agent doit d’abord vérifier le signalement. La prise en charge et le nettoyage sont deux étapes différentes. Si le lieu présente un danger, ne t’en approche pas pour le photographier.']
]
export function HomeEnd(){
  return <>
    <section className="safi-next shell" aria-labelledby="next-title">
      <div className="safi-next-intro"><img className="safi-next-image" src={citizenImage} alt="Une habitante observe une rue de Lubumbashi, téléphone à la main, dans une scène illustrative." width="1050" height="700" loading="lazy"/><p className="field-kicker">Choisis la suite</p><h2 id="next-title">Tu veux faire quoi&nbsp;?</h2>
        <p>Pas besoin de refaire le parcours. Va directement à l’action qui t’intéresse.</p><a href="?mode=demo#parcours" className="safi-next-demo">Essayer la démo complète <ArrowRight size={17} aria-hidden="true"/></a></div>
      <div className="safi-next-links">
        <a href="#signaler"><Camera aria-hidden="true"/><span><strong>Signaler un dépôt</strong><small>Tu as vu des déchets dans ta rue.</small></span><ArrowRight size={18} aria-hidden="true"/></a>
        <a href="#suivi"><Search aria-hidden="true"/><span><strong>Suivre mon signalement</strong><small>Tu as déjà une référence.</small></span><ArrowRight size={18} aria-hidden="true"/></a>
        <a href="#carte"><MapPinned aria-hidden="true"/><span><strong>Ouvrir la carte</strong><small>Tu veux voir les dépôts validés.</small></span><ArrowRight size={18} aria-hidden="true"/></a>
      </div>
    </section>
    <section className="safi-help shell" id="aide" aria-labelledby="help-title">
      <header><p className="field-kicker"><span>REPÈRES</span> Aide rapide</p><h2 id="help-title">Avant d’envoyer.</h2></header>
      <div>{questions.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={18} aria-hidden="true"/></summary><p>{a}</p></details>)}</div>
    </section>
  </>
}
export function SiteFooter({Logo,page,demoMode}){
  return <footer className="safi-footer">
    <div className="shell">
      <div className="safi-footer-main">
        <div className="safi-footer-id"><Logo/><p>Signaler un dépôt de déchets, suivre son traitement et voir le résultat à Lubumbashi.</p></div>
        <nav aria-label="Actions dans le pied de page"><h2>Agir</h2><a href="#signaler">Signaler un dépôt</a><a href="#suivi">Suivre un signalement</a><a href="#carte">Voir la carte</a></nav>
        <nav aria-label="Informations dans le pied de page"><h2>Comprendre</h2><a href="#decouvrir">Découvrir le parcours</a><a href="#aide">Aide et questions</a><a href="#gestion" aria-current={page==='gestion'?'page':undefined}>{demoMode?'Espace agent (démo)':'Espace agent'}</a><a href="#agence" aria-current={page==='agence'?'page':undefined}>{demoMode?'Espace agence (démo)':'Espace agence'}</a></nav>
      </div>
      <div className="safi-footer-base"><p>Lubumbashi, RDC <span aria-hidden="true">·</span> {demoMode?'Démonstration, aucun envoi à la ville':'Projet SafiCity'}</p><a href="#accueil" onClick={event=>{if(location.hash==='#accueil'){event.preventDefault();document.querySelector('#content')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}}}>Retour à l’accueil <ArrowUp size={16} aria-hidden="true"/></a></div>
    </div>
  </footer>
}
