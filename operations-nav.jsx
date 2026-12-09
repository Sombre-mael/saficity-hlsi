import React from 'react'

export default function OperationsNav({role,demo}){
  return <nav className="operations-nav" aria-label="Espaces opérationnels">
    <div className="shell operations-nav-inner"><span className="operations-nav-name">SAFICITY / OPÉRATIONS</span><span className="operations-nav-rule" aria-hidden="true"/>
      <a href="#gestion" aria-current={role==='agent'?'page':undefined}>Coordination</a>
      <a href="#agence" aria-current={role==='agency'?'page':undefined}>Collecte</a>
      <span className="operations-nav-note">{demo?'Démo · données fictives':'Accès réservé aux équipes'}</span>
    </div>
  </nav>
}
