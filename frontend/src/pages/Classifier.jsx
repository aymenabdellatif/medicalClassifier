import React, { useState, useRef } from 'react'
import axios from 'axios'
import './Classifier.css'

const REGIONS = ['thorax', 'abdomen', 'crane', 'colonne', 'membre', 'autre']

export default function Classifier() {
  const [file,       setFile]       = useState(null)
  const [preview,    setPreview]    = useState(null)
  const [form,       setForm]       = useState({ patient_ref: '', region_anatomique: 'thorax', notes_cliniques: '' })
  const [loading,    setLoading]    = useState(false)
  const [result,     setResult]     = useState(null)
  const [error,      setError]      = useState(null)
  const [dragging,   setDragging]   = useState(false)
  const [progress,   setProgress]   = useState(0)
  const inputRef = useRef()

  function handleFile(f) {
    if (!f) return
    setFile(f)
    setResult(null)
    setError(null)
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target.result)
    reader.readAsDataURL(f)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  async function handleClassify() {
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)
    setProgress(0)

    // Simulation de progression
    const interval = setInterval(() => {
      setProgress(p => p < 85 ? p + Math.random() * 15 : p)
    }, 200)

    try {
      const data = new FormData()
      data.append('image', file)
      data.append('patient_ref', form.patient_ref)
      data.append('region_anatomique', form.region_anatomique)
      data.append('notes_cliniques', form.notes_cliniques)

      const res = await axios.post('/api/classify', data)
      setProgress(100)
      setTimeout(() => setResult(res.data), 300)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion au serveur')
    } finally {
      clearInterval(interval)
      setLoading(false)
    }
  }

  function reset() {
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
    setProgress(0)
  }

  const isNormal = result?.classification?.resultat === 'normal'

  return (
    <div className="classifier-page fade-up">
      {/* Header */}
      <div className="page-header">
        <div>
          <p className="page-subtitle mono">SYSTÈME DE CLASSIFICATION IA</p>
          <h1 className="page-title">Analyser une Image</h1>
        </div>
        <div className="header-badge">
          <span className="dot pulse"></span>
          <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--cyan)' }}>CNN ACTIF</span>
        </div>
      </div>

      <div className="classifier-grid">
        {/* LEFT — Upload + form */}
        <div className="left-panel">
          {/* Drop zone */}
          <div
            className={`dropzone ${dragging ? 'dragging' : ''} ${preview ? 'has-image' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !preview && inputRef.current.click()}
          >
            {preview ? (
              <>
                <img src={preview} alt="Aperçu radiographie" className="preview-img" />
                <div className="preview-overlay">
                  <div className="scan-grid"></div>
                  <div className="scan-bar"></div>
                </div>
                <button className="remove-img" onClick={e => { e.stopPropagation(); reset() }}>✕</button>
              </>
            ) : (
              <div className="dropzone-inner">
                <div className="drop-icon">⬡</div>
                <p className="drop-title">Déposer une radiographie</p>
                <p className="drop-sub">JPG, PNG, WebP · max 10 MB</p>
                <button className="btn btn-ghost" style={{ marginTop: '1rem' }}
                  onClick={e => { e.stopPropagation(); inputRef.current.click() }}>
                  Parcourir
                </button>
              </div>
            )}
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={e => handleFile(e.target.files[0])} />
          </div>

          {/* Form */}
          <div className="card" style={{ marginTop: '1rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text2)' }}>
              INFORMATIONS PATIENT (optionnel)
            </h3>
            <div className="form-group">
              <label>Référence patient</label>
              <input type="text" placeholder="PAT-001" value={form.patient_ref}
                onChange={e => setForm(f => ({ ...f, patient_ref: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Région anatomique</label>
              <select value={form.region_anatomique}
                onChange={e => setForm(f => ({ ...f, region_anatomique: e.target.value }))}>
                {REGIONS.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Notes cliniques</label>
              <textarea placeholder="Observations préalables..." rows={3} value={form.notes_cliniques}
                onChange={e => setForm(f => ({ ...f, notes_cliniques: e.target.value }))} />
            </div>
          </div>

          {/* Classify button */}
          <button
            className="btn btn-primary classify-btn"
            disabled={!file || loading}
            onClick={handleClassify}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Analyse en cours...
              </>
            ) : '⬡ Lancer la classification'}
          </button>

          {error && (
            <div className="error-box">⚠ {error}</div>
          )}
        </div>

        {/* RIGHT — Result */}
        <div className="right-panel">
          {/* Progress / Loading */}
          {loading && (
            <div className="card loading-card fade-up">
              <p className="mono" style={{ color: 'var(--cyan)', marginBottom: '1rem', fontSize: '0.8rem' }}>
                ANALYSE CNN EN COURS...
              </p>
              <div className="progress-bar-wrap">
                <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
              </div>
              <div className="loading-steps">
                <span className={progress > 15 ? 'done' : 'pending'}>→ Extraction des features</span>
                <span className={progress > 40 ? 'done' : 'pending'}>→ Analyse des textures</span>
                <span className={progress > 65 ? 'done' : 'pending'}>→ Détection d'opacités</span>
                <span className={progress > 85 ? 'done' : 'pending'}>→ Classification finale</span>
              </div>
            </div>
          )}

          {/* Result card */}
          {result && !loading && (
            <div className={`result-card fade-up ${isNormal ? 'result-normal' : 'result-verifier'}`}>
              {/* Big result indicator */}
              <div className="result-indicator">
                <div className="result-circle">
                  <span className="result-icon">{isNormal ? '✓' : '!'}</span>
                </div>
                <div>
                  <span className={`badge ${isNormal ? 'badge-normal' : 'badge-verifier'}`}>
                    {isNormal ? '🟢 Normal' : '🟠 À vérifier'}
                  </span>
                  <p className="result-label">{result.classification.label}</p>
                  <p className="result-conf">
                    Confiance : <strong className="mono">{result.classification.confiance}%</strong>
                  </p>
                </div>
              </div>

              {/* Scores bar */}
              <div className="scores-section">
                <div className="score-row">
                  <span>Normal</span>
                  <div className="score-track">
                    <div className="score-fill green" style={{ width: `${result.classification.score_normal}%` }}></div>
                  </div>
                  <span className="mono">{result.classification.score_normal}%</span>
                </div>
                <div className="score-row">
                  <span>Anomalie</span>
                  <div className="score-track">
                    <div className="score-fill orange" style={{ width: `${result.classification.score_anomalie}%` }}></div>
                  </div>
                  <span className="mono">{result.classification.score_anomalie}%</span>
                </div>
              </div>

              {/* Features */}
              <div className="features-grid">
                <h4 className="features-title">Features extraites (simulation CNN)</h4>
                {Object.entries(result.classification.features)
                  .filter(([k]) => k !== 'taille_fichier_kb' && k !== 'zone_opaque_detectee')
                  .map(([k, v]) => (
                    <div key={k} className="feature-item">
                      <span className="feature-key mono">{k.replace(/_/g, ' ')}</span>
                      <div className="feature-bar-wrap">
                        <div className="feature-bar" style={{ width: `${Math.min(100, v)}%` }}></div>
                      </div>
                      <span className="feature-val mono">{typeof v === 'number' ? v.toFixed(1) : v}</span>
                    </div>
                  ))
                }
                <div className="feature-item">
                  <span className="feature-key mono">zone opaque détectée</span>
                  <span style={{ flex: 1 }}></span>
                  <span className={`mono ${result.classification.features.zone_opaque_detectee ? 'text-orange' : 'text-green'}`}>
                    {result.classification.features.zone_opaque_detectee ? 'OUI' : 'NON'}
                  </span>
                </div>
              </div>

              <div className="result-meta mono">
                ⏱ Traitement : {result.classification.temps_ms} ms
                &nbsp;·&nbsp;
                ID image : #{result.image.id}
              </div>
            </div>
          )}

          {/* Placeholder */}
          {!result && !loading && (
            <div className="card placeholder-card">
              <div className="placeholder-icon">⬡</div>
              <p>Le résultat de classification apparaîtra ici après analyse.</p>
              <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                Déposez une image et cliquez sur "Lancer la classification"
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
