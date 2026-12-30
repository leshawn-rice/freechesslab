import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { NOT_FOUND, PAGES } from './routes'

export function App() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  // A new page starts at its top, and a screen reader starts reading there.
  useEffect(() => {
    if (first.current) { first.current = false; return }
    document.title = (PAGES.find((p) => p.path === pathname) ?? NOT_FOUND).title
    scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])
  return (
    <>
      <Header />
      <main ref={main} tabIndex={-1}>
        <Routes>{[...PAGES, NOT_FOUND].map(({ path, element }) => <Route key={path} path={path} element={element} />)}</Routes>
      </main>
      <Footer />
    </>
  )
}
