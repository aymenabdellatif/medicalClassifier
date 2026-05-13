import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './Historique.css'

const FILTRES = [
  { value: '',           label: 'Tous' },
  { value: 'normal',     label: '🟢 Normal' },
  { value: 'a_verifier', label: '🟠 À vérifier' },
]

export default function Historique() {
  const [images,  setImages]  = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const [filtre,  setFiltre]  = useState('')
  const [page,    setPage]    = useState(1)
  const [total,   setTotal]   = useState(0)
  const [pages,   setPages]   = useState(1)

  useEffect(() => {
    setLoading(true)
    const params = { page, limit: 8 }
    if (filtre) params.resultat = filtre
    axios.get('/api/images', { params })
      .then(r => {
        setImages(r.data.data || [])
        setTotal(r.data.total || 0)
        setPages(r.data.pages || 1)
      })
      .catch(e => setError(e.response?.data?.message || 'Erreur'))
      .finally(() => setLoading(false))
  }, [page, filtre])

  async function handleDelete(id) {
    if (!confirm('Supprimer cette image ?')) return
    try {
      await axios.delete(`/api/images/${id}`)
      setImages(imgs => imgs.filter(i => i.id !== id))
    } catch { alert('Erreur suppression') }
  }

  return (
    <div className="historique-page fade-up">
      <div className="page-header">
        <div>
          <p className="page-subtitle mono">HISTORIQUE</p>
          <h1 className="page-title">Images analysées</h1>
        </div>
        <div className="total-count mono">{total} image{total !== 1 ? 's' : ''}</div>
      </div>

      {/* Filtres */}
      <div className="filter-bar">
        {FILTRES.map(f => (
          <button key={f.value}
            className={`filter-btn ${filtre === f.value ? 'active' : ''}`}
            onClick={() => { setFiltre(f.value); setPage(1) }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="error-box">⚠ {error}</div>}

      {loading ? (
        <div className="loading-grid">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card"></div>)}
        </div>
      ) : images.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⬡</div>
          <p>Aucune image trouvée.</p>
          <p className="text-muted" style={{ fontSize: '0.85rem' }}>
            Analysez une image depuis la page "Classifier".
          </p>
        </div>
      ) : (
        <div className="images-grid">
          {images.map(img => (
            <div key={img.id} className="image-card">
              <div className="img-thumb">
                <img src={img.url} alt={img.nom_fichier}
                  onError={e => { e.target.style.display = 'none' }}
                />
                <div className="img-overlay">
                  <div className="scan-grid"></div>
                </div>
              </div>
              <div className="img-info">
                <div className="img-top">
                  <span className="img-name mono">{img.nom_fichier?.slice(0, 22)}…</span>
                  {img.resultat && (
                    <span className={`badge ${img.resultat === 'normal' ? 'badge-normal' : 'badge-verifier'}`}>
                      {img.resultat === 'normal' ? '🟢' : '🟠'}
                    </span>
                  )}
                </div>
                <div className="img-meta">
                  <span>{img.region_anatomique}</span>
                  <span>{img.patient_ref || '—'}</span>
                </div>
                {img.confiance && (
                  <div className="img-conf">
                    <div className="conf-track">
                      <div className="conf-fill"
                        style={{
                          width: `${img.confiance}%`,
                          background: img.resultat === 'normal' ? 'var(--green)' : 'var(--orange)'
                        }}
                      ></div>
                    </div>
                    <span className="mono">{img.confiance}%</span>
                  </div>
                )}
                <div className="img-actions">
                  <span className="img-date mono">
                    {new Date(img.created_at).toLocaleDateString('fr-FR')}
                  </span>
                  <button className="del-btn" onClick={() => handleDelete(img.id)}>✕</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="pagination">
          <button className="btn btn-ghost" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Précédent</button>
          <span className="mono" style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>
            Page {page} / {pages}
          </span>
          <button className="btn btn-ghost" disabled={page === pages} onClick={() => setPage(p => p + 1)}>Suivant →</button>
        </div>
      )}
    </div>
  )
}
