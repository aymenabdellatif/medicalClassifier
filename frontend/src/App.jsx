import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Classifier from './pages/Classifier'
import Historique from './pages/Historique'
import Dashboard from './pages/Dashboard'
import Dataset from './pages/Dataset'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/classifier" replace />} />
          <Route path="classifier" element={<Classifier />} />
          <Route path="historique" element={<Historique />} />
          <Route path="dashboard"  element={<Dashboard />} />
          <Route path="dataset"    element={<Dataset />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
