import { Button } from '../components/Button'
import { PageHead } from '../components/PageHead'
import { Prose } from '../components/Prose'

export const NotFound = () => <><PageHead title="Page not found">There’s nothing at this address. Check it for typos.</PageHead><Prose><Button to="/">Go to the home page</Button></Prose></>
