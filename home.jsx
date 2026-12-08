import React from 'react'
import {ArrowRight,Camera,MapPin,Play} from 'lucide-react'
import {streetImage} from './v5'
import './home.css'
import './cinema.css'
import ScrollCase from './scroll-case'
import {HomeEnd} from './home-end'

export default function Home({onScene}){
  return <div className="safi-home-cinema">
    <section className="shell safi-cover" aria-labelledby="hero-title">
      <div className="safi-cover-copy">
        <p className="safi-kicker"><span aria-hidden="true"/> Lubumbashi</p>
        <h1 id="hero-title"><span><span>Des déchets</span></span><span><span>dans ta rue<em> ?</em></span></span></h1>
        <p className="safi-cover-lead">Prends une photo du dépôt, indique le lieu et suis ton signalement sans compte.</p>
        <div className="safi-cover-actions">
          <a href="#signaler" className="safi-cover-primary"><Camera size={19} aria-hidden="true"/> Signaler un dépôt <ArrowRight className="safi-cover-arrow" size={20} aria-hidden="true"/></a>
          <a href="#decouvrir" className="safi-cover-tour"><Play size={14} aria-hidden="true"/> Voir comment ça marche</a>
        </div>
      </div>
      <figure className="safi-cover-figure">
        <div className="safi-cover-matte">
          <div className="safi-cover-stage">
            <img src={streetImage} alt="Des sacs de déchets près d’un portail vert, dans une rue illustrée." width="1050" height="700" fetchPriority="high" decoding="async"/>
            <svg className="safi-cover-trace" viewBox="0 0 1050 700" aria-hidden="true">
              <path className="safi-rise-line" pathLength="1" d="M80 605h218l108-103h116" fill="none" />
              <path className="safi-target-frame" d="M492 477v-28h31m173 0h28v28m0 69v27h-28m-173 0h-31v-27" fill="none"/>
              <circle className="safi-target-pulse" cx="608" cy="509" r="50" fill="none"/>
              <circle className="safi-target-dot" cx="608" cy="509" r="7"/>
            </svg>
          </div>
          <figcaption><MapPin size={17} aria-hidden="true"/><span><strong>Ruashi, Lubumbashi</strong><small>Scène illustrative</small></span></figcaption>
        </div>
      </figure>
    </section>
    <ScrollCase onActive={onScene}/>
    <HomeEnd/>
  </div>
}
