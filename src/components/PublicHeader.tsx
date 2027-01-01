import { useState } from "react"
import { ArrowRight, Menu, X } from "lucide-react"
import type { PublicPage } from "../data"
import { Logo } from "./Brand"

const links: { id: PublicPage; label: string }[] = [
  { id: "home", label: "Our chapter" },
  { id: "recruitment", label: "Recruitment" },
  { id: "brothers", label: "Executive board" },
  { id: "events", label: "Events" },
  { id: "contact", label: "Contact" },
]

export function PublicHeader({
  page,
  setPage,
  onLogin,
}: {
  page: PublicPage
  setPage: (p: PublicPage) => void
  onLogin: () => void
}) {
  const [open, setOpen] = useState(false)

  const navigate = (next: PublicPage) => {
    setPage(next)
    setOpen(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo onClick={() => navigate("home")} />
        <nav
          id="primary-navigation"
          className={`site-nav${open ? " is-open" : ""}`}
          aria-label="Primary"
        >
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              className={page === link.id ? "is-active" : ""}
              aria-current={page === link.id ? "page" : undefined}
              onClick={() => navigate(link.id)}
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            className="button button-small header-login"
            onClick={() => {
              setOpen(false)
              onLogin()
            }}
          >
            Member login <ArrowRight size={14} aria-hidden="true" />
          </button>
        </nav>
        <button
          type="button"
          className="nav-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  )
}
