import ReactDOM from 'react-dom/client'
import App from './App'
import { AppStateProvider } from './state/AppState'
import './index.css'

// NOTE: StrictMode intentionally omitted — its dev-only double-invoke makes the
// requestAnimationFrame ocean loop and one-shot reveal animations stutter while
// developing. The production build is identical either way.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <AppStateProvider>
    <App />
  </AppStateProvider>,
)
