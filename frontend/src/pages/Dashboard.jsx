import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './Dashboard.css'

export default function Dashboard() {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    axios.get('/api/stats')
      .then(r => setStats(r.data.data))
      .catch(e => setError(e.response?.data?.message || 'Erreur chargement stats'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="dashboard-page fade-up">
      <p className="mono text-muted" style={{ marginTop: '2rem' }}>Chargement des statistiques...</p>
    </div>
  )

  if (error) return (
    <div className="dashboard-page fade-up">
      <div className="error-box">⚠ {error}</div>
    </div>
  )

  const total    = stats.total_images || 0
  const normales = stats.total_normales || 0
  const aVerif   = stats.total_a_verifier || 0
  const taux     = stats.taux_anomalie || 0

  return (
    <div className="dashboard-page fade-up">
      <div className="page-header">
        <div>
          <p className="page-subtitle mono">TABLEAU DE BORD</p>
          <h1 className="page-title">Dashboard</h1>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label mono">Total images</span>
          <span className="kpi-value">{total}</span>
          <span className="kpi-sub">analysées</span>
        </div>
        <div className="kpi-card kpi-green">
          <span className="kpi-label mono">Normales</span>
          <span className="kpi-value text-green">{normales}</span>
          <span className="kpi-sub">{total ? Math.round((normales/total)*100) : 0}% du total</span>
        </div>
        <div className="kpi-card kpi-orange">
          <span className="kpi-label mono">À vérifier</span>
          <span className="kpi-value text-orange">{aVerif}</span>
          <span className="kpi-sub">{taux}% du total</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label mono">Temps moyen</span>
          <span className="kpi-value text-cyan">{stats.temps_moyen_ms || '—'}</span>
          <span className="kpi-sub">millisecondes</span>
        </div>
      </div>

      <div className="dash-grid">
        {/* Donut chart simulé */}
        <div className="card">
          <h3 className="section-title">Répartition des résultats</h3>
          <div className="donut-wrap">
            <svg viewBox="0 0 120 120" className="donut-svg">
              <circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg3)" strokeWidth="16" />
              {total > 0 && (
                <>
                  <circle cx="60" cy="60" r="50" fill="none"
                    stroke="var(--green)"
                    strokeWidth="16"
                    strokeDasharray={`${(normales/total)*314} 314`}
                    strokeDashoffset="78.5"
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 1s ease' }}
                  />
                  <circle cx="60" cy="60" r="50" fill="none"
                    stroke="var(--orange)"
                    strokeWidth="16"
                    strokeDasharray={`${(aVerif/total)*314} 314`}
                    strokeDashoffset={`${78.5 - (normales/total)*314}`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 1s ease' }}
                  />
                </>
              )}
              <text x="60" y="56" textAnchor="middle" fill="var(--text)" fontSize="18" fontFamily="var(--font-display)" fontWeight="800">{total}</text>
              <text x="60" y="70" textAnchor="middle" fill="var(--text3)" fontSize="9" fontFamily="var(--font-mono)">IMAGES</text>
            </svg>
            <div className="donut-legend">
              <div className="legend-item">
                <span className="legend-dot" style={{ background: 'var(--green)' }}></span>
                <span>Normal</span>
                <strong className="mono">{normales}</strong>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: 'var(--orange)' }}></span>
                <span>À vérifier</span>
                <strong className="mono">{aVerif}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Validations */}
        <div className="card">
          <h3 className="section-title">Validations médicales</h3>
          <div className="val-list">
            {[
              { label: 'En attente',   val: stats.en_attente || 0,             color: 'var(--cyan)' },
              { label: 'Confirmées',   val: stats.validations_confirmees || 0, color: 'var(--green)' },
              { label: 'Infirmées',    val: stats.validations_infirmees || 0,  color: 'var(--red)' },
            ].map(v => (
              <div key={v.label} className="val-row">
                <span className="val-label">{v.label}</span>
                <div className="val-track">
                  <div className="val-fill"
                    style={{ width: total ? `${(v.val / total) * 100}%` : '0%', background: v.color }}
                  ></div>
                </div>
                <span className="mono val-num">{v.val}</span>
              </div>
            ))}
          </div>
          <div className="conf-badge">
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text3)' }}>CONFIANCE MOYENNE</span>
            <span className="mono text-cyan" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
              {stats.confiance_moyenne || '—'}%
            </span>
          </div>
        </div>

        {/* Recent */}
        <div className="card recent-card">
          <h3 className="section-title">Analyses récentes</h3>
          {stats.recents && stats.recents.length > 0 ? (
            <div className="recent-list">
              {stats.recents.map((r, i) => (
                <div key={i} className="recent-row">
                  <div className="recent-icon">⬡</div>
                  <div className="recent-info">
                    <span className="recent-file mono">{r.nom_fichier || 'image.jpg'}</span>
                    <span className="recent-region">{r.region_anatomique} · {r.patient_ref || 'anon.'}</span>
                  </div>
                  <span className={`badge ${r.resultat === 'normal' ? 'badge-normal' : 'badge-verifier'}`}>
                    {r.resultat === 'normal' ? '🟢' : '🟠'} {r.resultat === 'normal' ? 'Normal' : 'À vérifier'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>Aucune analyse récente.</p>
          )}
        </div>

        {/* Par région */}
        <div className="card">
          <h3 className="section-title">Analyses par région</h3>
          {stats.par_region && stats.par_region.length > 0 ? (
            <div className="region-list">
              {stats.par_region.map(r => (
                <div key={r.region_anatomique} className="region-row">
                  <span className="region-name">{r.region_anatomique}</span>
                  <div className="region-track">
                    <div className="region-fill" style={{ width: `${(r.total/Math.max(...stats.par_region.map(x=>x.total)))*100}%` }}></div>
                  </div>
                  <span className="mono region-num">{r.total}</span>
                  {r.anomalies > 0 && <span className="mono text-orange" style={{ fontSize: '0.7rem' }}>⚠{r.anomalies}</span>}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>Aucune donnée par région.</p>
          )}
        </div>
      </div>
    </div>
  )
}
