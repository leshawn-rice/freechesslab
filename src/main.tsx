import '@chesslab/shared/tokens.css'
import './styles/global.scss'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'

const root = document.getElementById('root')!
const app = <BrowserRouter><App /></BrowserRouter>
// The built pages come with their content. The development server sends an empty one.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
