import { Button } from '../components/Button'
import { PageHead } from '../components/PageHead'
import { Prose } from '../components/Prose'

export const NotFound = () => <><PageHead title="This page does not exist">The address may have a typo, or the page has moved.</PageHead><Prose><Button to="/">Go to the start page</Button></Prose></>
