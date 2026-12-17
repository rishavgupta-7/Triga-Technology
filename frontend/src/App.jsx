import { lazy, Suspense, useEffect, useState } from 'react'
import MegaMenuNavbar from './Ui/Nevbar'
import FirstSection from './Ui/First-secton'
import ServicesShowcase from './Ui/Second-section'
import ScrollStackDeck from './Ui/Third-section'
import TrigaFooter from './Ui/Footer'
import TrigaParticles from './Ui/Post-footer'
import { PastelWaveSectionBackground } from './Components/Background'
import { Marquee } from './Ui/Pre-footer'
import TrigaTestimonials from './Ui/Fourth-section'
import ServicesPage from './Ui/ServicesPage'
import ProjectCaseStudyPage from './Ui/ProjectCaseStudyPage'
import OrderServicePage from './Ui/OrderServicePage'

const AdminPortal = lazy(() => import('./admin/AdminPortal'))

function isHiddenAdminPath(pathname) {
  return pathname === '/sah' || pathname === '/sah/'
}

function isServicesPath(pathname) {
  return pathname === '/services' || pathname === '/services/'
}

function isOrderServicePath(pathname) {
  return pathname === '/order-service' || pathname === '/order-service/'
}

function extractCaseStudySlug(pathname) {
  const match = pathname.match(/^\/(?:projects|case-study)\/([^/]+)\/?$/)
  if (match) return decodeURIComponent(match[1])
  if (pathname === '/projects' || pathname === '/projects/') return ''
  return null
}

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  if (isHiddenAdminPath(pathname)) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen w-full bg-[#F0EEFD] flex items-center justify-center text-sm font-semibold text-[#15172A]">
            Loading...
          </div>
        }
      >
        <AdminPortal />
      </Suspense>
    )
  }

  const caseStudySlug = extractCaseStudySlug(pathname)

  if (caseStudySlug !== null) {
    return (
      <>
        <MegaMenuNavbar />
        <ProjectCaseStudyPage
          slug={caseStudySlug || undefined}
          className="pt-16"
          onBackToProjects={() => window.location.assign('/#projects')}
        />
        <div id="contact" className="relative w-full overflow-hidden bg-[#eef3ff]">
          <PastelWaveSectionBackground className="z-0" />
          <div className="relative z-10">
            <TrigaFooter showBackground={false} />
            <TrigaParticles showBackground={false} />
          </div>
        </div>
      </>
    )
  }

  if (isOrderServicePath(pathname)) {
    return (
      <>
        <MegaMenuNavbar />
        <OrderServicePage className="pt-16" />
        <div id="contact" className="relative w-full overflow-hidden bg-[#eef3ff]">
          <PastelWaveSectionBackground className="z-0" />
          <div className="relative z-10">
            <TrigaFooter showBackground={false} />
            <TrigaParticles showBackground={false} />
          </div>
        </div>
      </>
    )
  }

  if (isServicesPath(pathname)) {
    return (
      <>
        <MegaMenuNavbar />
        <ServicesPage
          className="pt-16"
          onGetQuote={() => window.location.assign('/#contact')}
        />
        <TrigaFooter />
      </>
    )
  }

  return (
    <>
      <MegaMenuNavbar />
      <FirstSection />
      <section
        id="services"
        className="w-full md:min-h-screen lg:min-h-[900px] grid grid-rows-1"
      >
        <ServicesShowcase />
      </section>
      <section id="projects" className="w-full">
        <div id="work">
          <ScrollStackDeck />
        </div>
      </section>
      <TrigaTestimonials/>
      <div id="contact" className="relative w-full overflow-hidden bg-[#eef3ff]">
        <PastelWaveSectionBackground className="z-0" />
        <div className="relative z-10">
          <Marquee showBackground={false} />
          <TrigaFooter showBackground={false} />
          <TrigaParticles showBackground={false} />
        </div>
      </div>
    </>
  )
}

export default App
