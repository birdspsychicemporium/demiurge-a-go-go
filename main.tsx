import React from 'react'
import ReactDOM from 'react-dom/client'
import { DemiurgeGame } from './components/DemiurgeGame'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <DemiurgeGame />
  </React.StrictMode>,
)
