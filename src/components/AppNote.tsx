import { Link } from 'react-router-dom'
import { Note } from './Note'

/** Next to the bots, so that nobody takes this site for the whole app. */
export const AppNote = () => (
  <Note lead="This site only has the bots.">The full app also has lessons, puzzles, a coach and game reviews. <Link to="/download">Get the app</Link></Note>
)
