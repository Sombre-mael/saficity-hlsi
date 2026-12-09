import React,{useState} from 'react'
import {ArrowRight,MoveHorizontal} from 'lucide-react'
import {cleanImage,streetImage} from './v5'
import ScrollCase from './scroll-case'
import {HomeEnd} from './home-end'

export default function Home({onScene}){
  const [split,setSplit]=useState(58)
  return <div className="safi-home-cinema">
    <section className="safi-cover shell" aria-labelledby="hero-title">
      <div className="safi-cover-copy">
        <p className="safi-kicker">SafiCity <span aria-hidden="true">/</span> Lubumbashi</p>
        <h1 id="hero-title"><span>Des déchets</span><span>dans ta rue&nbsp;?</span></h1>
        <p className="safi-cover-lead">Prends une photo du dépôt, indique le lieu et suis ton signalement sans compte.</p>
        <div className="safi-cover-actions">
          <a href="#signaler" className="safi-cover-primary">Signaler un dépôt <ArrowRight size={22} aria-hidden="true"/></a>
          <a href="#decouvrir" className="safi-cover-tour">Voir comment ça marche <ArrowRight size={17} aria-hidden="true"/></a>
        </div>
      </div>
      <figure className="safi-cover-figure" style={{'--safi-split':split+'%'}}>
        <div className="safi-compare-image">
          <img className="safi-compare-after" src={cleanImage} alt="Le passage dégagé devant un portail vert, dans une scène illustrative de la Ruashi." width="1050" height="700" fetchPriority="high"/>
          <img className="safi-compare-before" src={streetImage} alt="" width="1050" height="700" aria-hidden="true"/>
          <div className="safi-compare-line" aria-hidden="true"><span><MoveHorizontal size={22}/></span></div>
          <span className="safi-scene-tag">Ruashi · scène illustrative</span>
        </div>
        <figcaption><span>Avant</span><input type="range" min="0" max="100" value={split} onChange={event=>setSplit(Number(event.target.value))} aria-label="Comparer la rue avant et après le nettoyage" aria-valuetext={`${split} % avant, ${100-split} % après`}/><span>Après</span></figcaption>
        <p className="safi-figure-note">Ruashi, Lubumbashi <span aria-hidden="true">·</span> Scène illustrative</p>
      </figure>
    </section>
    <div className="safi-home-principle shell" aria-label="Comment fonctionne SafiCity"><p>Une photo.</p><p>Un lieu précis.</p><p>Un suivi visible.</p></div>
    <ScrollCase onActive={onScene}/>
    <HomeEnd/>
  </div>
}
