import { Faq } from '../components/Faq'
import { PageHead } from '../components/PageHead'
import { Prose } from '../components/Prose'
import { FAQ } from '../data/faq'

export const FaqPage = () => <><PageHead title="Frequently asked questions" /><Prose><Faq questions={FAQ} /></Prose></>
