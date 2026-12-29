import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, Mail, Menu, Pause, Play, UserRound, X } from 'lucide-react'
import gsap from 'gsap'
import { profile, projects, skills, type Project } from './content'
import ProjectPreview from './ProjectPreview'

const sections = ['Home', 'Projects', 'About', 'Skills']

function Header() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const content = document.querySelectorAll<HTMLElement>('main section[id]')
    const update = () => {
      setScrolled(window.scrollY > 30)
      for (const section of [...content].reverse()) {
        if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) {
          setActive(section.id)
          break
        }
      }
    }
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('keydown', key)
    }
  }, [open])

  return <header className={scrolled || open ? 'solid' : ''} onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }}>
    <div className="wrap bar">
      <a className="brand" href="#home" onClick={() => setOpen(false)}>
        <img width="39" height="34" src="/mark.svg" alt="" />
        {profile.name}
      </a>
      <nav id="links" className={open ? 'open' : ''} aria-label="Main">
        {sections.map(label => <a key={label} href={'#' + label.toLowerCase()}
          aria-current={active === label.toLowerCase() ? 'location' : undefined}
          onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
      <a className="talk" href="#contact" onClick={() => setOpen(false)}>Let’s talk <ArrowUpRight size={17}/></a>
      <button className="menu" ref={menuButton} aria-label={open ? 'Close menu' : 'Open menu'}
        aria-controls="links" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    </div>
  </header>
}

function Hero() {
  const hero = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [inView, setInView] = useState(true)
  const moving = !paused && inView
  const running = useRef(moving)
  const loops = useRef<gsap.core.Tween[]>([])
  const scene = useRef<ReturnType<typeof import('./space').createSpace> | null>(null)

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from('.intro > *', { y: 18, opacity: 0, duration: 0.65, stagger: 0.065, ease: 'power3.out' })
      gsap.from('.art', { scale: 0.94, opacity: 0, duration: 0.9, ease: 'power2.out' })
    }, hero)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(hero.current!)
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setPaused(media.matches)
    media.addEventListener('change', change)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', change)
    }
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      loops.current = [
        gsap.to('.astronaut', { yPercent: -3.2, rotation: -1.8, repeat: -1, yoyo: true, ease: 'sine.inOut', duration: 3.6 }),
        gsap.to('.wheel', { y: 5, opacity: 0.2, repeat: -1, duration: 1.4, ease: 'power1.inOut' }),
      ]
    }, hero)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    running.current = moving
    loops.current.forEach(tween => tween.paused(!moving))
    scene.current?.setMoving(moving)
  }, [moving])

  useEffect(() => {
    let disposed = false
    const surface = canvas.current!
    const frame = stage.current!
    if (surface.getContext('webgl2', { alpha: true, antialias: true })) {
      import('./space').then(({ createSpace }) => {
        if (disposed) return
        scene.current = createSpace(surface, frame)
        scene.current.setMoving(running.current)
      }).catch(() => { /* The static sky also works without WebGL. */ })
    }
    return () => {
      disposed = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  return <section id="home" ref={hero}>
    <canvas ref={canvas} aria-hidden="true"/>
    <div className="wrap hero-layout">
      <div className="intro">
        {profile.available && <div className="availability"><span/>Available for work</div>}
        <h1>Full-Stack<br/><span>Developer.</span></h1>
        <p>I’m <strong>{profile.name}</strong>. {profile.introduction}</p>
        <div className="actions">
          <a href="#projects" className="button primary">View projects <ArrowDown size={19}/></a>
          <a href="#contact" className="button secondary"><Mail size={18}/> Get in touch</a>
        </div>
      </div>
      <div ref={stage} className="stage" aria-hidden="true">
        <div className="art">
          <img className="astronaut" fetchPriority="high" src="/astronaut.webp" alt=""/>
        </div>
      </div>
    </div>
    <div className="wrap hero-base">
      <a href="#projects" className="explore"><span><i className="wheel"/></span>Scroll to explore</a>
      <button className="round motion" onClick={() => setPaused(!paused)} title={paused ? 'Play motion' : 'Pause motion'}
        aria-label={paused ? 'Play motion' : 'Pause motion'}>{paused ? <Play size={15} fill="currentColor"/> : <Pause size={15} fill="currentColor"/>}</button>
    </div>
  </section>
}

function Work() {
  const [selected, setSelected] = useState<Project>()
  const dialog = useRef<HTMLDialogElement>(null)
  return <section id="projects" className="wrap section">
    <div className="kicker">01 / Portfolio</div>
    <h2>Selected projects<span>.</span></h2>
    <div className="projects">
      {projects.map(project => <button className="project" key={project.name}
        onClick={() => { setSelected(project); dialog.current?.showModal() }}>
        <ProjectPreview project={project}/>
        <div className="project-title">
          <div><h3>{project.name}</h3><p>{project.category}</p></div>
          <span className="round"><ArrowUpRight/></span>
        </div>
      </button>)}
    </div>
    <dialog ref={dialog} aria-labelledby="project-heading" onClick={e => {
      if (e.target === dialog.current) dialog.current.close()
    }}>
      {selected && <article>
        <button className="round close" aria-label="Close project" onClick={() => dialog.current?.close()}><X/></button>
        <ProjectPreview project={selected}/>
        <div className="details">
          <h3 id="project-heading">{selected.name}</h3>
          <p>{selected.description}</p>
          <div className="tags">{selected.technologies.map(item => <span key={item}>{item}</span>)}</div>
          {selected.url && <a className="button primary" href={selected.url}>Live project <ArrowUpRight/></a>}
          {selected.repository && <a className="button secondary" href={selected.repository}>Source code <ArrowUpRight/></a>}
        </div>
      </article>}
    </dialog>
  </section>
}

function Contact() {
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 2400)
    return () => clearTimeout(timer)
  }, [feedback])
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setFeedback('Email copied')
    } catch {
      setFeedback('Select the address to copy it manually')
    }
  }
  return <section id="contact">
    <div className="wrap section">
      <div className="kicker">04 / Contact</div>
      <h2>Let’s talk<span>.</span></h2>
      <div className="email">
        <a href={'mailto:' + profile.email}>{profile.email}<ArrowUpRight/></a>
        <button className="round" aria-label="Copy email address" onClick={copy}>{feedback === 'Email copied' ? <Check/> : <Copy/>}</button>
      </div>
      <div className="feedback" role="status">{feedback}</div>
    </div>
  </section>
}

export default function App() {
  useEffect(() => {
    document.title = profile.name + ' — Full-Stack Developer'
  }, [])
  return <>
    <Header/>
    <main>
      <Hero/>
      <Work/>
      <section className="wrap section about" id="about">
        <div className="portrait">{profile.portrait ? <img src={profile.portrait} alt={profile.name}/> : <><UserRound strokeWidth={1.1}/><span>Photo placeholder</span></>}</div>
        <div>
          <div className="kicker">02 / About</div>
          <h2>Hi, I’m {profile.name.split(' ')[0]}<span>.</span></h2>
          {profile.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>
      <section className="wrap section" id="skills">
        <div className="kicker">03 / Skills</div>
        <h2>My toolkit<span>.</span></h2>
        <ul className="skills">{skills.map((name, i) => <li key={name}><span>0{i + 1}</span>{name}</li>)}</ul>
      </section>
      <Contact/>
    </main>
    <footer className="wrap"><span>© {new Date().getFullYear()} {profile.name}</span><a href="#home">Back to top <ArrowUp size={16}/></a></footer>
  </>
}
