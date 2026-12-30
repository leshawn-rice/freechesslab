import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App } from './App'

export { GAMES_API } from './data/sharing'
export { NOT_FOUND, PAGES } from './routes'
export { SITE } from './site'
export { structuredData } from './structured-data'
export const render = (path: string) => renderToString(<StaticRouter location={path}><App /></StaticRouter>)
