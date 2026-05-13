import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './Dataset.css'

export default function Dataset() {
  const [data,    setData]    = useState([])
  const [stats,   setStats]   = useState([])
  const [loading, setLoading] = useState(true)
  const [form,    setForm]    = useState({ nom_image: '', label: 'normal', description: '', utilise_pour: 'train' })
  const [adding,  setAdding]  = useState(false)
  const [msg,     setMsg]     = useState(null)

  useEffect(() => {
    axios.get('/api/dataset')
      .then(r => { setData(r.data.data || []); setStats(r.data.stats || []) })
      .finally(() => setLoading(false))
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    setAdding(true)
    try {
      await axios.post('/api/dataset', form)
      const r = await axios.get('/api/dataset')
      setData(r.data.data || [])
      setStats(r.data.stats || [])
      setMsg({ type: 'ok', text: 'Entrée ajoutée au dataset !' })
      setForm({ nom_image: '', label: 'normal', description: '', utilise_pour: 'train' })
    } catch (e) {
      setMsg({ type: 'err', text: e.response?.data?.message || 'Erreur' })
    } finally {
      setAdding(false)
      setTimeout(() => setMsg(null), 3000)
    }
  }

  const USES = ['train', 'validation', 'test']
  const COLORS = { train: 'var(--cyan)', validation: 'var(--green)', test: 'var(--orange)' }

  return (
    <div className="dataset-page fade-up">
      <div className="page-header">
        <div>
          <p className="page-subtitle mono">DONNÉES D'ENTRAÎNEMENT</p>
          <h1 className="page-title">Dataset fictif</h1>
        </div>
      </div>

      {/* Stats par partition */}
      <div className="partition-grid">
        {USES.map(u => {
          const s = stats.find(x => x.utilise_pour === u) || { total: 0, normales: 0, anomalies: 0 }
          return (
            <div key={u} className="partition-card" style={{ borderColor: COLORS[u] }}>
              <div className="partition-header">
                <span className="partition-dot" style={{ background: COLORS[u] }}></span>
                <span className="mono" style={{ color: COLORS[u], fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700 }}>{u}</span>
              </div>
              <div className="partition-num">{s.total}</div>
              <div className="partition-sub">
                <span className="text-green">✓{s.normales || 0} normal</span>
                <span className="text-orange">⚠{s.anomalies || 0} anomalie</span>
              </div>
            </div>
          )
        })}
        <div className="partition-card partition-total">
          <div className="partition-header">
            <span className="mono" style={{ color: 'var(--text2)', fontSize: '0.8rem', textTransform: 'uppercase' }}>TOTAL</span>
          </div>
          <div className="partition-num text-cyan">{data.length}</div>
          <div className="partition-sub">
            <span>exemples d'entraînement</span>
          </div>
        </div>
      </div>

      <div className="ds-grid">
        {/* Table */}
        <div className="card table-card">
          <h3 className="section-title">Entrées du dataset</h3>
          {loading ? <p className="text-muted mono" style={{ fontSize: '0.85rem' }}>Chargement...</p> : (
            <div className="table-wrap">
              <table className="ds-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Fichier image</th>
                    <th>Label</th>
                    <th>Partition</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(row => (
                    <tr key={row.id}>
                      <td className="mono" style={{ color: 'var(--text3)' }}>{row.id}</td>
                      <td className="mono" style={{ fontSize: '0.8rem' }}>{row.nom_image}</td>
                      <td>
                        <span className={`badge ${row.label === 'normal' ? 'badge-normal' : 'badge-verifier'}`}>
                          {row.label === 'normal' ? '🟢' : '🟠'} {row.label}
                        </span>
                      </td>
                      <td>
                        <span className="partition-tag mono" style={{ color: COLORS[row.utilise_pour] }}>
                          {row.utilise_pour}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>
                        {row.description?.slice(0, 45) || '—'}…
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add form */}
        <div className="card add-card">
          <h3 className="section-title">Ajouter une entrée</h3>
          <form onSubmit={handleAdd}>
            <div className="form-group">
              <label>Nom du fichier image</label>
              <input type="text" placeholder="radio_thorax_016.png" required
                value={form.nom_image} onChange={e => setForm(f => ({ ...f, nom_image: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Label</label>
              <select value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))}>
                <option value="normal">🟢 Normal</option>
                <option value="a_verifier">🟠 À vérifier</option>
              </select>
            </div>
            <div className="form-group">
              <label>Partition</label>
              <select value={form.utilise_pour} onChange={e => setForm(f => ({ ...f, utilise_pour: e.target.value }))}>
                <option value="train">Train (entraînement)</option>
                <option value="validation">Validation</option>
                <option value="test">Test</option>
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea rows={3} placeholder="Description de l'image..."
                value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            {msg && (
              <div className={`msg-box ${msg.type === 'ok' ? 'msg-ok' : 'msg-err'}`}>{msg.text}</div>
            )}
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
              disabled={adding}>
              {adding ? '...' : '+ Ajouter au dataset'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
