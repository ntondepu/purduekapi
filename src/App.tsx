import { useEffect, useMemo, useState } from "react"
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutDashboard,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
  UsersRound,
  X,
} from "lucide-react"
import {
  initialValues,
  type Brother,
  type EventItem,
} from "./data.ts"
import { hasRequiredRole, type Role } from "./security"
import { supabase } from "./supabaseClient"

// Supabase is the source of truth for accounts, roster data, and events.

type PublicPage = "home" | "events" | "brothers" | "contact"
type MemberPage =
  | "dashboard"
  | "events"
  | "families"
  | "profile"
  | "admin"
  | "settings"

type LineageEdge = { bigMemberId: string; littleMemberId: string }
type LineageAction = "add" | "remove"
type MemberAdminDraft = {
  name: string
  family: string
  major: string
  year: string
  schoolEmail: string
  status: string
  points: number
  boardPosition: string
  committeeTeam: string
}

const normalizeName = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLowerCase()

const isActiveStatus = (value: unknown) =>
  ["active", "current", "active member", "undergraduate"].includes(String(value ?? "").trim().toLowerCase())

const isAlumniStatus = (value: unknown) =>
  ["alumni", "alumnus", "alumna", "graduate"].includes(String(value ?? "").trim().toLowerCase())

function Logo({ light = false }: { light?: boolean }) {
  return (
    <button
      className={`logo ${light ? "logo-light" : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <span className="logo-mark">ΚΑΠ</span>
      <span>
        <strong>Kappa Alpha Pi</strong>
        <small>Purdue University</small>
      </span>
    </button>
  )
}

function Tag({
  children,
  tone = "blue",
}: {
  children: React.ReactNode
  tone?: "blue" | "navy" | "gray" | "green"
}) {
  return <span className={`tag tag-${tone}`}>{children}</span>
}

function Avatar({
  name,
  pos,
  large = false,
  imageUrl,
  imageCrop,
}: {
  name: string
  pos: string
  large?: boolean
  imageUrl?: string
  imageCrop?: { zoom: number; x: number; y: number }
}) {
  const cropStyle = imageCrop
    ? {
        objectPosition: `${imageCrop.x}% ${imageCrop.y}%`,
        transform: `scale(${imageCrop.zoom})`,
      }
    : { objectPosition: `${pos} 35%` }
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase()

  return (
    <div className={`avatar ${large ? "avatar-large" : ""}`}>
      {imageUrl ? (
        <img src={imageUrl} alt={`${name}, Kappa Alpha Pi brother`} style={cropStyle} />
      ) : (
        <span className="avatar-initials" role="img" aria-label={`${name} profile image not set`}>{initials}</span>
      )}
    </div>
  )
}

function PublicHeader({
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
    <header className="public-header">
      <div className="header-inner">
        <Logo />
        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "nav-open" : ""}>
          <button
            className={page === "home" ? "active" : ""}
            onClick={() => navigate("home")}
          >
            Our values
          </button>
          <button
            className={page === "events" ? "active" : ""}
            onClick={() => navigate("events")}
          >
            Events
          </button>
          <button
            className={page === "brothers" ? "active" : ""}
            onClick={() => navigate("brothers")}
          >
            Brothers
          </button>
          <button
            className={page === "contact" ? "active" : ""}
            onClick={() => navigate("contact")}
          >
            Contact
          </button>
          <button className="button button-small" onClick={onLogin}>
            Member login <ArrowRight size={14} />
          </button>
        </nav>
      </div>
    </header>
  )
}

function Footer({ setPage }: { setPage: (p: PublicPage) => void }) {
  return (
    <footer>
      <div className="footer-top">
        <div>
          <Logo light />
          <p>
            A pre-law fraternity built on service, scholarship, and enduring
            brotherhood.
          </p>
        </div>
        <div className="footer-links">
          <button onClick={() => setPage("home")}>Our values</button>
          <button onClick={() => setPage("events")}>Events</button>
          <button onClick={() => setPage("brothers")}>Brothers</button>
          <button onClick={() => setPage("contact")}>Contact</button>
        </div>
        <div>
          <span className="eyebrow light">Get in touch</span>
          <a className="footer-email" href="mailto:kapipurdue@gmail.com">
            kapipurdue@gmail.com <ArrowRight size={16} />
          </a>
          <div className="footer-socials">
            <a href="https://www.instagram.com/purduekapi/" target="_blank" rel="noopener noreferrer" aria-label="KAPi Purdue on Instagram">
              <span className="social-glyph" aria-hidden="true">◎</span> <span>Instagram</span>
            </a>
            <a href="https://www.linkedin.com/company/purduekapi/home/?viewAsMember=true" target="_blank" rel="noopener noreferrer" aria-label="KAPi Purdue on LinkedIn">
              <span className="social-glyph social-glyph-linkedin" aria-hidden="true">in</span> <span>LinkedIn</span>
            </a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Kappa Alpha Pi — Purdue University</span>
        <span>West Lafayette, Indiana</span>
      </div>
    </footer>
  )
}

function EventRow({
  event,
  publicOnly = false,
}: {
  event: EventItem
  publicOnly?: boolean
}) {
  return (
    <article className="event-row">
      <div className="event-date">
        <span>{event.month}</span>
        <strong>{event.day}</strong>
      </div>
      <div className="event-main">
        <div>
          <Tag tone={event.type === "Public" ? "blue" : "gray"}>
            {event.type === "Public" ? "Open to all" : "Internal only"}
          </Tag>
        </div>
        <h3>{event.name}</h3>
        <p>{event.detail}</p>
      </div>
      <div className="event-meta">
        <span>
          <Clock3 size={16} />
          {event.time}
        </span>
        <span>
          <MapPin size={16} />
          {event.place}
        </span>
        {!publicOnly && (
          <button className="text-button">
            View details <ArrowRight size={14} />
          </button>
        )}
      </div>
    </article>
  )
}

function Home({
  setPage,
  events,
  values,
}: {
  setPage: (p: PublicPage) => void
  events: EventItem[]
  values: { n: string; title: string; text: string }[]
}) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow light">
            Founding chapter · Purdue University
          </span>
          <h1>
            Purpose in our work.
            <br />
            <em>Brotherhood</em> for life.
          </h1>
          <p>
            Kappa Alpha Pi develops thoughtful leaders for law and public
            service—grounded in character, strengthened by community, and ready
            to make a difference.
          </p>
          <div className="hero-actions">
            <button
              className="button button-white"
              onClick={() => setPage("brothers")}
            >
              Meet the brothers <ArrowRight size={17} />
            </button>
            <button
              className="button button-ghost"
              onClick={() => setPage("events")}
            >
              Upcoming events
            </button>
          </div>
          <div className="hero-stat">
            <strong>Building Purdue's next generation</strong>
            <span>of advocates, leaders, and public servants.</span>
          </div>
        </div>
        <div className="hero-image">
          <img
            src="/assets/kapi-brothers.png"
            alt="Kappa Alpha Pi brothers together on Purdue's campus"
          />
          <div className="image-note">
            <Sparkles size={18} />
            <span>
              <strong>Founded on purpose</strong>Brotherhood that moves us
              forward.
            </span>
          </div>
        </div>
      </section>

      <section className="section values-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">What we stand for</span>
            <h2>
              Values that guide us,
              <br />
              on campus and beyond.
            </h2>
          </div>
          <p>
            Our chapter is a place to grow—intellectually, professionally, and
            personally—alongside people who expect the best from one another.
          </p>
        </div>
        <div className="value-grid">
          {values.map((value) => (
            <article className="value-card" key={value.title}>
              <span>{value.n}</span>
              <Star size={22} />
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section events-preview">
        <div className="section-title-row">
          <div>
            <span className="eyebrow">Chapter calendar</span>
            <h2>Upcoming events</h2>
          </div>
          <button className="text-button" onClick={() => setPage("events")}>
            View all events <ArrowRight size={15} />
          </button>
        </div>
        {events.filter((e) => e.type === "Public").length === 0 ? (
          <div className="member-card">
            <p>No public events are listed right now.</p>
          </div>
        ) : (
          <div className="event-list">
            {events
              .filter((e) => e.type === "Public")
              .map((e) => (
                <EventRow event={e} publicOnly key={e.name} />
              ))}
          </div>
        )}
      </section>

      <section className="cta">
        <span className="eyebrow light">Find your people</span>
        <h2>
          A foundation for wherever
          <br />
          your path leads.
        </h2>
        <p>Meet the brothers building Kappa Alpha Pi at Purdue.</p>
        <button
          className="button button-white"
          onClick={() => setPage("brothers")}
        >
          Explore our brotherhood <ArrowRight size={17} />
        </button>
      </section>
    </>
  )
}

function EventsPublic({ events }: { events: EventItem[] }) {
  const publicEvents = events.filter((e) => e.type === "Public")

  return (
    <main className="page-main">
      <section className="page-intro">
        <span className="eyebrow">On the calendar</span>
        <h1>Chapter events.</h1>
        <p>
          Public programs and events shared by the chapter.
        </p>
      </section>
      <section className="section compact-section">
        {publicEvents.length === 0 ? (
          <div className="events-empty-card">
            <CalendarDays size={30} />
            <h2>No public events right now.</h2>
            <p>There are no public events to display at this time. For chapter event questions, contact the Purdue chapter.</p>
            <a className="button" href="mailto:kapipurdue@gmail.com?subject=KAPi%20Purdue%20event%20inquiry">
              Ask about events <ArrowRight size={16} />
            </a>
          </div>
        ) : (
          <div className="event-list">
            {publicEvents.map((e) => (
              <EventRow event={e} publicOnly key={e.name} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

function BrothersPublic({
  brothers,
}: {
  brothers: Brother[]
}) {
  const [query, setQuery] = useState("")
  const matchesQuery = (brother: Brother) =>
    normalizeName(`${brother.name} ${brother.major} ${brother.boardPosition || ""} ${brother.committeeTeam || ""}`)
      .includes(normalizeName(query))

  const boardMembers = brothers.filter((brother) => brother.boardPosition && matchesQuery(brother))
  const boardIds = new Set(boardMembers.map((brother) => brother.memberId))
  const activeMembers = brothers.filter(
    (brother) => brother.active && !boardIds.has(brother.memberId) && matchesQuery(brother),
  )

  const alumniMembers = brothers
    .filter((brother) => isAlumniStatus(brother.status) && matchesQuery(brother))
    .sort((a, b) => {
      if (a.name === "Jake Hirshbeck") return 1
      if (b.name === "Jake Hirshbeck") return -1
      return a.name.localeCompare(b.name)
    })

  const renderBrotherCard = (brother: Brother & { role?: string; displayName?: string }) => {
    const displayName = brother.displayName || brother.name
    return (
      <article className="brother-card" key={brother.name}>
        <Avatar
          name={displayName}
          pos={brother.pos}
          large
          imageUrl={brother.photoUrl}
          imageCrop={brother.photoCrop}
        />
        <div>
          <h3>
            {displayName}
            {brother.isFounder && <Tag tone="gray">FOUNDER</Tag>}
          </h3>
          <p>
            {brother.role || brother.major || "Brother"}
            {brother.committeeTeam && <span className="member-team"> · {brother.committeeTeam}</span>}
          </p>
        </div>
      </article>
    )
  }

  return (
    <main className="page-main">
      <section className="page-intro">
        <span className="eyebrow">Our brotherhood</span>
        <h1>Meet the brothers.</h1>
        <p>Get to know the people shaping Kappa Alpha Pi at Purdue.</p>
      </section>

      {brothers.length === 0 ? (
        <section className="section compact-section">
          <div className="directory-empty-card">
            <UsersRound size={28} />
            <h2>Member profiles are being updated</h2>
            <p>Profiles appear here when members choose to share them publicly. The private chapter directory is available after member sign-in.</p>
            <a className="button" href="mailto:kapipurdue@gmail.com?subject=KAPi%20Purdue%20membership%20inquiry">
              Contact the chapter <ArrowRight size={16} />
            </a>
          </div>
        </section>
      ) : (
        <>
      <section className="section compact-section directory-section">
        <label className="search-box directory-search">
          <Search size={16} aria-hidden="true" />
          <input
            aria-label="Search public members"
            placeholder="Search people, roles, or teams"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </section>

      <section className="section compact-section">
        <div className="card-heading">
          <div>
            <h2>Board</h2>
            <p>Leadership and chapter operations.</p>
          </div>
        </div>
        <div className="brother-grid public-grid">
          {boardMembers.map((brother) => renderBrotherCard({ ...brother, role: brother.boardPosition }))}
          {boardMembers.length === 0 && <p className="empty-state">No consented board profiles match your search.</p>}
        </div>
      </section>

      <section className="section compact-section">
        <div className="card-heading">
          <div>
            <h2>Active members</h2>
            <p>Current members of the chapter.</p>
          </div>
        </div>
        <div className="brother-grid public-grid">
          {activeMembers.map((brother) => renderBrotherCard(brother))}
          {activeMembers.length === 0 && <p className="empty-state">No consented active profiles match your search.</p>}
        </div>
      </section>

      <section className="section compact-section">
        <div className="card-heading">
          <div>
            <h2>Alumni</h2>
            <p>Former brothers and chapter founders.</p>
          </div>
        </div>
        <div className="brother-grid public-grid">
          {alumniMembers.map((brother) => renderBrotherCard({ ...brother, role: brother.major || "Alumni brother" }))}
          {alumniMembers.length === 0 && <p className="empty-state">No consented alumni profiles match your search.</p>}
        </div>
      </section>
        </>
      )}
    </main>
  )
}

function Contact() {
  return (
    <main className="page-main contact-page">
      <section className="page-intro">
        <span className="eyebrow">Start a conversation</span>
        <h1>We’d love to hear from you.</h1>
        <p>
          Interested in an event, partnership, or learning more about Kappa
          Alpha Pi? Reach out to our chapter.
        </p>
      </section>
      <section className="contact-card social-contact">
        <div>
          <Mail size={25} />
          <span className="eyebrow">General inquiries</span>
          <a href="mailto:kapipurdue@gmail.com">kapipurdue@gmail.com</a>
          <p>Recruitment, event, and partnership questions are welcome.</p>
          <a className="button contact-link" href="mailto:kapipurdue@gmail.com?subject=KAPi%20Purdue%20inquiry">
            Email the chapter <ArrowRight size={16} />
          </a>
        </div>
        <div>
          <MapPin size={25} />
          <span className="eyebrow">Our campus</span>
          <strong>Purdue University</strong>
          <p>West Lafayette, Indiana</p>
        </div>
        <div>
          <span className="social-glyph social-glyph-large" aria-hidden="true">◎</span>
          <span className="eyebrow">Follow the chapter</span>
          <a href="https://www.instagram.com/purduekapi/" target="_blank" rel="noopener noreferrer">@purduekapi</a>
          <a className="social-link" href="https://www.linkedin.com/company/purduekapi/home/?viewAsMember=true" target="_blank" rel="noopener noreferrer">
            <span className="social-glyph social-glyph-linkedin" aria-hidden="true">in</span> KAPi Purdue on LinkedIn <ExternalLink size={14} />
          </a>
        </div>
      </section>
    </main>
  )
}

function LoginModal({
  close,
  login,
}: {
  close: () => void
  login: (role: Exclude<Role, "public">, memberName?: string, memberId?: string) => void
}) {
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [verificationPending, setVerificationPending] = useState(false)

  const loadSessionIdentity = async (userId: string) => {
    const [roleResult, accountResult] = await Promise.all([
      supabase.from("roles").select("role,approved").eq("user_id", userId).maybeSingle(),
      supabase.from("member_accounts").select("member_id").eq("user_id", userId).maybeSingle(),
    ])
    if (roleResult.error) throw roleResult.error
    if (accountResult.error) throw accountResult.error
    const roleRow = roleResult.data
    const accountRow = accountResult.data
    if (roleRow?.approved !== true || !accountRow?.member_id) {
      throw new Error("This account is not approved or linked to a chapter roster record. Contact the chapter administrator.")
    }

    const memberId = accountRow?.member_id as string | undefined
    const { data: memberRow, error: memberError } = await supabase
      .from("member_directory")
      .select("display_name,full_name")
      .eq("member_id", memberId)
      .maybeSingle()
    if (memberError) throw memberError
    if (!memberRow) throw new Error("The linked roster record could not be found.")

    const nextRole = roleRow?.role === "admin"
      ? "admin"
      : roleRow?.role === "board"
        ? "board"
        : roleRow?.role === "member"
          ? "brother"
          : null
    if (!nextRole) throw new Error("This account has no recognized chapter role.")

    login(nextRole, memberRow.display_name || memberRow.full_name || "Brother", memberId)
  }

  const handleSubmit = async () => {
    const safeEmail = email.trim().toLowerCase()
    const safePassword = password

    if (!safeEmail || !safePassword) {
      setError("Enter your email and password.")
      return
    }

    setLoading(true)
    setError("")

    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: safeEmail,
          password: safePassword,
          options: {
            emailRedirectTo: window.location.origin,
          },
        })

        if (signUpError) throw signUpError

        if (!data.session) {
          setVerificationPending(true)
          setError("Account created. Email verification is required before signing in. If the message does not arrive, Supabase SMTP delivery may need configuration.")
          return
        }

        const { error: claimError } = await supabase.rpc("claim_member_account")
        if (claimError) throw claimError
        await loadSessionIdentity(data.session.user.id)
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: safeEmail,
          password: safePassword,
        })

        if (signInError) throw signInError

        const { error: claimError } = await supabase.rpc("claim_member_account")
        if (claimError) {
          const { data: accountRow } = await supabase
            .from("member_accounts")
            .select("member_id")
            .eq("user_id", data.user.id)
            .maybeSingle()

          if (!accountRow) throw claimError
        }

        await loadSessionIdentity(data.user.id)
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Authentication failed.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <div className="login-modal" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={close}>
          <X size={19} />
        </button>
        <div className="modal-brand">
          <span>ΚΑΠ</span>
        </div>
        <span className="eyebrow">Member access</span>
        <h2>{mode === "login" ? "Welcome back, brother." : "Create your chapter account."}</h2>
        <p>
          {mode === "login"
            ? "Sign in with your chapter email and password."
            : "Create an account with the same email listed in the chapter roster."}
        </p>

        <label className="field">
          <span>Chapter email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@purdue.edu"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <span className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
            <button
              type="button"
              className="password-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </label>

        {error && <div className="form-error">{error}</div>}

        {mode === "login" && (
          <button
            className="text-button"
            type="button"
            disabled={loading || !email.trim()}
            onClick={async () => {
              setLoading(true)
              setError("")
              const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
                redirectTo: window.location.origin,
              })
              setLoading(false)
              setError(resetError ? resetError.message : "Password reset email sent. Check your inbox.")
            }}
          >
            Forgot password?
          </button>
        )}

        {verificationPending && mode === "signup" && (
          <button
            className="text-button"
            type="button"
            disabled={loading || !email.trim()}
            onClick={async () => {
              setLoading(true)
              const { error: resendError } = await supabase.auth.resend({
                type: "signup",
                email: email.trim().toLowerCase(),
                options: { emailRedirectTo: window.location.origin },
              })
              setLoading(false)
              setError(resendError ? resendError.message : "Verification resend requested. Check your inbox and spam folder.")
            }}
          >
            Resend verification email
          </button>
        )}

        <button className="button" onClick={handleSubmit} disabled={loading}>
          {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
        </button>

        <button
          className="text-button"
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login")
            setError("")
            setVerificationPending(false)
          }}
        >
          {mode === "login" ? "Need an account? Create one" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  )
}

const memberNav: {
  id: MemberPage
  label: string
  icon: React.ReactNode
  minRole?: Exclude<Role, "public">
}[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard /> },
  { id: "events", label: "Events", icon: <CalendarDays /> },
  { id: "families", label: "Alumni families", icon: <UsersRound /> },
  { id: "profile", label: "My profile", icon: <UserRound /> },
  { id: "admin", label: "Board admin", icon: <ShieldCheck />, minRole: "board" },
  {
    id: "settings",
    label: "Roles and settings",
    icon: <LockKeyhole />,
    minRole: "admin",
  },
]

function MemberShell({
  role,
  page,
  setPage,
  logout,
  brothers,
  families,
  lineage,
  events,
  dataError,
  dataLoading,
  memberId,
  memberName,
  onSaveBrother,
  onAddBrother,
  onUpdateBrother,
  onArchiveBrother,
  onAddFamily,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onSetLineage,
}: {
  role: Exclude<Role, "public">
  page: MemberPage
  setPage: (p: MemberPage) => void
  logout: () => void
  brothers: Brother[]
  families: { name: string; symbol: string }[]
  lineage: LineageEdge[]
  events: EventItem[]
  dataError: string
  dataLoading: boolean
  memberId: string | null
  memberName: string
  onSaveBrother: (updates: Partial<Brother>, memberId?: string | null, memberName?: string, photoFile?: File | null) => Promise<void>
  onAddBrother: (brother: Brother) => Promise<void>
  onUpdateBrother: (memberId: string, draft: MemberAdminDraft) => Promise<void>
  onArchiveBrother: (memberId: string) => Promise<void>
  onAddFamily: (family: { name: string; symbol: string }) => Promise<void>
  onAddEvent: (event: EventItem) => Promise<void>
  onUpdateEvent: (event: EventItem) => Promise<void>
  onDeleteEvent: (eventId: string) => Promise<void>
  onSetLineage: (bigMemberId: string, littleMemberId: string, action: LineageAction) => Promise<void>
}) {
  const allowedNav = memberNav.filter((item) =>
    item.minRole ? hasRequiredRole(role, item.minRole) : true,
  )

  const activeMemberIndex = memberId
    ? brothers.findIndex((brother) => brother.memberId === memberId)
    : brothers.findIndex((brother) => brother.name === memberName)
  const currentBrother =
    activeMemberIndex >= 0 ? brothers[activeMemberIndex] : brothers[0] ?? null

  return (
    <div className="member-shell">
      <aside>
        <Logo light />
        <div className="chapter-label">
          Purdue chapter <Tag tone="blue">{role}</Tag>
        </div>
        <nav>
          {allowedNav.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "active" : ""}
              onClick={() => setPage(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.minRole && <LockKeyhole className="lock" />}
            </button>
          ))}
        </nav>
        <div className="member-user">
          <Avatar
            name={memberName || currentBrother?.name || "Brother"}
            pos={currentBrother?.pos || "16%"}
            imageUrl={currentBrother?.photoUrl}
            imageCrop={currentBrother?.photoCrop}
          />
          <div>
            <strong>{memberName || currentBrother?.name || "Brother"}</strong>
            <span>{currentBrother?.year || "Member"}</span>
          </div>
          <button onClick={logout} title="Log out">
            <ExternalLink size={16} />
          </button>
        </div>
      </aside>
      <div className="member-content">
        <div className="mobile-member-nav">
          <Logo />
          <select
            value={page}
            onChange={(e) => setPage(e.target.value as MemberPage)}
          >
            {allowedNav.map((n) => (
              <option value={n.id} key={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </div>
        {dataError && <p className="data-error" role="alert">Chapter data could not be loaded: {dataError}</p>}
        {dataLoading ? (
          <div className="app-loading"><span>Loading chapter data…</span></div>
        ) : page === "dashboard" && (
          <Dashboard
            setPage={setPage}
            role={role}
            brothers={brothers}
            events={events}
            memberName={memberName}
          />
        )}
        {!dataLoading && page === "events" && <InternalEvents events={events} />}
        {!dataLoading && page === "families" && <FamilyPage brothers={brothers} families={families} lineage={lineage} />}
        {!dataLoading && page === "profile" && currentBrother && (
          <Profile
            role={role}
            brother={currentBrother}
            families={families}
            onSave={(updates, photoFile) => onSaveBrother(updates, memberId, currentBrother.name, photoFile)}
          />
        )}
        {!dataLoading && page === "admin" && (
          <BoardAdmin
            role={role}
            brothers={brothers}
            families={families}
            events={events}
            onAddBrother={onAddBrother}
            onUpdateBrother={onUpdateBrother}
            onArchiveBrother={onArchiveBrother}
            onAddFamily={onAddFamily}
            onAddEvent={onAddEvent}
            onUpdateEvent={onUpdateEvent}
            onDeleteEvent={onDeleteEvent}
            lineage={lineage}
            onSetLineage={onSetLineage}
          />
        )}
        {!dataLoading && page === "settings" && <AdminSettings role={role} />}
      </div>
    </div>
  )
}

function MemberHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="member-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  )
}

function Dashboard({
  setPage,
  role,
  brothers,
  events,
  memberName,
}: {
  setPage: (p: MemberPage) => void
  role: Exclude<Role, "public">
  brothers: Brother[]
  events: EventItem[]
  memberName: string
}) {
  const [query, setQuery] = useState("")
  const canSeePersonalContact = hasRequiredRole(role, "board")
  const displayName = memberName || "Brother"
  const todayLabel = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date())
  const filteredBrothers = brothers.filter((brother) =>
    normalizeName(`${brother.name} ${brother.major} ${brother.family} ${brother.year}`)
      .includes(normalizeName(query)),
  )

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow={todayLabel}
        title={`Welcome back, ${displayName.split(" ")[0] || "brother"}.`}
        description="Here’s what’s happening around the chapter."
        action={
          <button className="button" onClick={() => setPage("profile")}>
            Update my profile <ArrowRight size={15} />
          </button>
        }
      />
      <section className="member-card">
        <div className="card-heading">
          <div>
            <h2>Chapter agenda</h2>
            <p>Your next four events.</p>
          </div>
          <button className="text-button" onClick={() => setPage("events")}>
            Full calendar <ArrowRight size={14} />
          </button>
        </div>
        <div className="agenda">
          {events.slice(0, 4).map((event) => (
            <div className="agenda-row" key={event.name}>
              <div className="mini-date">
                <span>{event.month}</span>
                <strong>{event.day}</strong>
              </div>
              <div>
                <h3>{event.name}</h3>
                <p>
                  <Clock3 size={13} /> {event.time} <i>·</i>{" "}
                  <MapPin size={13} /> {event.place}
                </p>
              </div>
              <Tag tone={event.type === "Public" ? "blue" : "gray"}>
                {event.type}
              </Tag>
            </div>
          ))}
        </div>
      </section>
      <section className="member-card">
        <div className="card-heading">
          <div>
            <h2>Brother directory</h2>
            <p>Current chapter members and standing.</p>
          </div>
          <div className="search-box">
            <Search size={15} />
            <input
              aria-label="Search brothers"
              placeholder="Search brothers"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>
        <div className="directory-grid">
          {filteredBrothers.map((b) => (
            <article className="directory-card" key={b.name}>
              <Avatar name={b.name} pos={b.pos} imageUrl={b.photoUrl} imageCrop={b.photoCrop} />
              <h3>{b.name}</h3>
              <p>{[b.major, b.year].filter(Boolean).join(" · ") || "Member details not provided"}</p>
              {b.schoolEmail && <p>{b.schoolEmail}</p>}
              {canSeePersonalContact && <p>{b.personalEmail}</p>}
              {canSeePersonalContact && <p>{b.phone}</p>}
              <div>
                {b.active ? (
                  <>
                    <Tag tone="green">Active</Tag>
                    <strong>{b.points} pts</strong>
                  </>
                ) : (
                  <Tag tone="gray">{b.status || "Status unknown"}</Tag>
                )}
              </div>
            </article>
          ))}
          {filteredBrothers.length === 0 && <p className="empty-state">No members match “{query}”.</p>}
        </div>
      </section>
    </main>
  )
}

function InternalEvents({
  events,
}: {
  events: EventItem[]
}) {
  const [filter, setFilter] = useState("All")
  const internalCalendarUrl =
    "https://calendar.google.com/calendar/u/3?cid=a2FwaXB1cmR1ZUBnbWFpbC5jb20"
  const shown =
    filter === "All" ? events : events.filter((e) => e.type === filter)

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Chapter calendar"
        title="Events"
        description="Plan ahead for public programs and chapter-only gatherings."
        action={
          <button
            className="outline-button"
            type="button"
            onClick={() => window.open(internalCalendarUrl, "_blank", "noopener,noreferrer")}
          >
            <ExternalLink size={15} /> Open chapter calendar
          </button>
        }
      />
      <div className="internal-layout">
        <section className="member-card">
          <div className="filter-row">
            {["All", "Public", "Internal"].map((f) => (
              <button
                className={filter === f ? "active" : ""}
                onClick={() => setFilter(f)}
                key={f}
              >
                {f === "Internal" ? "Internal only" : f}
              </button>
            ))}
          </div>
          <div className="event-list internal-events">
            {shown.length ? shown.map((e) => (
              <EventRow event={e} key={e.name} />
            )) : <p className="empty-state">No events are stored for this filter.</p>}
          </div>
        </section>
      </div>
    </main>
  )
}

function Profile({
  role,
  brother,
  families,
  onSave,
}: {
  role: Exclude<Role, "public">
  brother: Brother
  families: { name: string; symbol: string }[]
  onSave: (updates: Partial<Brother>, photoFile?: File | null) => Promise<void>
}) {
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState(brother?.photoUrl || "")
  const [photoCrop, setPhotoCrop] = useState<{
    zoom: number
    x: number
    y: number
  }>(brother?.photoCrop || { zoom: 1.2, x: 50, y: 50 })
  const contactScope = hasRequiredRole(role, "board") ? "Board" : "Private"

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setSaveError("Choose an image file to update your profile photo.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setSaveError("Choose an image smaller than 5 MB.")
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || "")
      setPhotoPreview(result)
      setPhotoCrop({ zoom: 1.2, x: 50, y: 50 })
      setPhotoFile(file)
      setSaveError("")
    }
    reader.readAsDataURL(file)
  }

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Member record"
        title="My profile"
        description="Update your preferred name, contact details, bio, and photo. Roster-managed fields are read-only here."
      />
      <form
        className="member-card profile-form"
        onSubmit={async (e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          const updates: Partial<Brother> = {
            name: String(form.get("full_name") ?? brother.name),
            personalEmail: String(form.get("personal_email") ?? brother.personalEmail),
            phone: String(form.get("phone") ?? brother.phone),
            photoCrop,
            bio: String(form.get("notes") ?? brother.bio ?? ""),
          }
          setSaving(true)
          setSaveError("")
          setSaved(false)
          try {
            await onSave(updates, photoFile)
            setPhotoFile(null)
            setSaved(true)
            window.setTimeout(() => setSaved(false), 2500)
          } catch (error) {
            setSaveError(error instanceof Error ? error.message : "Unable to save profile changes.")
          } finally {
            setSaving(false)
          }
        }}
      >
        <div className="profile-side">
          <Avatar
            name={brother.name}
            pos={brother.pos}
            large
            imageUrl={photoPreview || brother.photoUrl}
            imageCrop={photoCrop}
          />
          <label className="outline-button upload-label">
            <input type="file" accept="image/*" onChange={handlePhotoUpload} />
            Upload new photo
          </label>
          <div className="crop-controls">
            <label>
              Zoom
              <input
                type="range"
                min="1"
                max="2.4"
                step="0.05"
                value={photoCrop.zoom}
                onChange={(e) => setPhotoCrop((current) => ({ ...current, zoom: Number(e.target.value) }))}
              />
            </label>
            <label>
              Horizontal
              <input
                type="range"
                min="0"
                max="100"
                value={photoCrop.x}
                onChange={(e) => setPhotoCrop((current) => ({ ...current, x: Number(e.target.value) }))}
              />
            </label>
            <label>
              Vertical
              <input
                type="range"
                min="0"
                max="100"
                value={photoCrop.y}
                onChange={(e) => setPhotoCrop((current) => ({ ...current, y: Number(e.target.value) }))}
              />
            </label>
          </div>
          <div className="standing">
            <span>Your standing</span>
            <div>
              <Tag tone={brother.active ? "green" : "gray"}>{brother.status || "Status unknown"}</Tag>
              <strong>{brother.points} points</strong>
            </div>
          </div>
        </div>
        <div className="form-fields">
          <div className="field-grid">
            <Field
              label="Preferred name"
              scope="Private"
              name="full_name"
              defaultValue={brother.name}
            />
            <label className="field">
              <span>
                Family <Tag tone="gray">Roster</Tag>
              </span>
              <select name="family" defaultValue={brother.family} disabled>
                {families.map((family) => (
                  <option key={family.name} value={family.name}>
                    {family.name}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Major" scope="Private" name="major" defaultValue={brother.major} disabled />
            <Field
              label="School email"
              name="school_email"
              defaultValue={brother.schoolEmail}
              type="email"
              disabled
            />
            <Field
              label="Personal email"
              name="personal_email"
              defaultValue={brother.personalEmail}
              type="email"
              scope={contactScope}
            />
            <Field
              label="Phone number"
              name="phone"
              defaultValue={brother.phone}
              scope={contactScope}
            />
            <Field label="Graduation date" scope="Private" name="grad_date" defaultValue={brother.year} disabled />
          </div>
          <label className="field">
            <span>
              Bio <Tag tone="navy">Private</Tag>
            </span>
            <textarea name="notes" defaultValue={brother.bio || ""} />
          </label>
          {saveError && <p className="form-error" role="alert">{saveError}</p>}
          <div className="save-row">
            <button className="button" type="submit" disabled={saving}>
              {saved ? (
                <>
                  <Check size={16} /> Saved
                </>
              ) : (
                saving ? "Saving…" : "Save profile"
              )}
            </button>
            <p>
              <LockKeyhole size={14} /> Private details are only visible to
              board and admin users.
            </p>
          </div>
        </div>
      </form>
    </main>
  )
}

function Field({
  label,
  scope = "Private",
  ...props
}: {
  label: string
  scope?: "Public" | "Private" | "Board"
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const tone = scope === "Public" ? "blue" : scope === "Board" ? "gray" : "navy"

  return (
    <label className="field">
      <span>
        {label} <Tag tone={tone}>{scope}</Tag>
      </span>
      <input {...props} />
    </label>
  )
}

function FamilyPage({
  brothers,
  families,
  lineage,
}: {
  brothers: Brother[]
  families: { name: string; symbol: string }[]
  lineage: LineageEdge[]
}) {
  const [selectedMember, setSelectedMember] = useState<Brother | null>(null)
  const memberById = new Map(brothers.map((brother) => [brother.memberId, brother]))
  const treeMap = new Map<string, { family: { name: string; symbol: string }; big: Brother; littles: Brother[] }>()
  for (const edge of lineage) {
    const big = memberById.get(edge.bigMemberId)
    const little = memberById.get(edge.littleMemberId)
    if (!big || !little) continue
    const family = families.find((item) => item.name === big.family) || { name: big.family, symbol: big.symbol }
    const key = `${family.name}:${big.memberId}`
    const tree: { family: { name: string; symbol: string }; big: Brother; littles: Brother[] } =
      treeMap.get(key) || { family, big, littles: [] }
    tree.littles.push(little)
    treeMap.set(key, tree)
  }
  const trees = [...treeMap.values()]
  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Chapter lineage"
        title="Alumni families"
        description="Every family is a living story—one generation mentoring the next."
      />
      <div className="family-grid">
        {trees.map((tree) => (
          <article className="member-card family-tree" key={`${tree.family.name}:${tree.big.memberId}`}>
            <div className="family-title">
              <span>{tree.family.symbol}</span>
              <div>
                <h2>{tree.family.name}</h2>
                <p>{tree.littles.length + 1} family members</p>
              </div>
            </div>
            <button
              className="member-tree-node big-node"
              type="button"
              onClick={() => setSelectedMember(tree.big)}
              aria-label={`View ${tree.big.name}'s profile`}
            >
              <Avatar name={tree.big.name} pos={tree.big.pos} imageUrl={tree.big.photoUrl} imageCrop={tree.big.photoCrop} />
              <h3>{tree.big.name}</h3>
              <span>Big{tree.big.year ? ` · ${tree.big.year}` : ""}</span>
              <small>View profile</small>
            </button>
            <div className="branch">
              <span />
            </div>
            <div className="little-row">
              {tree.littles.map((l) => (
                <button
                  className="member-tree-node little-node"
                  type="button"
                  key={l.memberId}
                  onClick={() => setSelectedMember(l)}
                  aria-label={`View ${l.name}'s profile`}
                >
                  <Avatar name={l.name} pos={l.pos} imageUrl={l.photoUrl} imageCrop={l.photoCrop} />
                  <h3>{l.name}</h3>
                  <span>Little{l.year ? ` · ${l.year}` : ""}</span>
                  <small>View profile</small>
                </button>
              ))}
            </div>
          </article>
        ))}
        {trees.length === 0 && (
          <section className="member-card empty-state-card">
            <h2>No lineage relationships available</h2>
            <p>Family connections will appear here when they are present in the chapter database.</p>
          </section>
        )}
      </div>
      {selectedMember && (
        <MemberDetailDialog member={selectedMember} onClose={() => setSelectedMember(null)} />
      )}
    </main>
  )
}

function MemberDetailDialog({ member, onClose }: { member: Brother; onClose: () => void }) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  const details = [
    ["Family", member.family],
    ["Major", member.major],
    ["Class year", member.year],
    ["Standing", member.status],
    ["Board position", member.boardPosition],
    ["Team", member.committeeTeam],
    ["Bio", member.bio],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()))

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section
        className="member-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-detail-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close profile details">
          <X size={19} />
        </button>
        <div className="member-detail-heading">
          <Avatar name={member.name} pos={member.pos} large imageUrl={member.photoUrl} imageCrop={member.photoCrop} />
          <div>
            <span className="eyebrow">Member profile</span>
            <h2 id="member-detail-title">{member.name}</h2>
          </div>
        </div>
        {details.length ? (
          <dl className="member-detail-list">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="empty-state">No additional profile details have been shared.</p>
        )}
      </section>
    </div>
  )
}

function PointsAdminRow({
  brother,
  onSave,
}: {
  brother: Brother
  onSave: (memberId: string, points: number) => Promise<void>
}) {
  const [points, setPoints] = useState(String(brother.points))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  useEffect(() => setPoints(String(brother.points)), [brother.points])

  const save = async () => {
    const parsed = Number(points)
    if (!Number.isInteger(parsed) || parsed < 0) {
      setMessage("Enter a whole number 0 or greater.")
      return
    }
    setSaving(true)
    setMessage("")
    try {
      await onSave(brother.memberId, parsed)
      setMessage("Saved")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save points.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <tr>
      <td><Avatar name={brother.name} pos={brother.pos} imageUrl={brother.photoUrl} imageCrop={brother.photoCrop} /><strong>{brother.name}</strong></td>
      <td>{brother.status || "Unknown"}</td>
      <td><input aria-label={`${brother.name} points`} min="0" step="1" type="number" value={points} onChange={(event) => setPoints(event.target.value)} /></td>
      <td><button className="text-button" type="button" disabled={saving} onClick={() => void save()}>{saving ? "Saving…" : "Save points"}</button>{message && <small className="row-message" role="status">{message}</small>}</td>
    </tr>
  )
}

function MemberAdminRow({
  brother,
  families,
  onSave,
  onArchive,
}: {
  brother: Brother
  families: { name: string; symbol: string }[]
  onSave: (memberId: string, draft: MemberAdminDraft) => Promise<void>
  onArchive: (memberId: string) => Promise<void>
}) {
  const initialDraft: MemberAdminDraft = {
    name: brother.name,
    family: brother.family,
    major: brother.major,
    year: brother.year,
    schoolEmail: brother.schoolEmail,
    status: brother.status || "",
    points: brother.points,
    boardPosition: brother.boardPosition || "",
    committeeTeam: brother.committeeTeam || "",
  }
  const [draft, setDraft] = useState(initialDraft)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  useEffect(() => setDraft({
    name: brother.name,
    family: brother.family,
    major: brother.major,
    year: brother.year,
    schoolEmail: brother.schoolEmail,
    status: brother.status || "",
    points: brother.points,
    boardPosition: brother.boardPosition || "",
    committeeTeam: brother.committeeTeam || "",
  }), [brother])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!draft.name.trim() || !draft.family.trim()) {
      setError("Name and family are required.")
      return
    }
    if (!Number.isInteger(draft.points) || draft.points < 0) {
      setError("Points must be a whole number 0 or greater.")
      return
    }
    setSaving(true)
    setError("")
    try {
      await onSave(brother.memberId, { ...draft, name: draft.name.trim(), family: draft.family.trim() })
      setEditing(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Member changes could not be saved.")
    } finally {
      setSaving(false)
    }
  }

  const archive = async () => {
    if (!window.confirm(`Archive ${brother.name}? This keeps the roster record and can be reversed by changing its status.`)) return
    setSaving(true)
    setError("")
    try {
      await onArchive(brother.memberId)
      setEditing(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Member could not be archived.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <tr>
        <td><Avatar name={brother.name} pos={brother.pos} imageUrl={brother.photoUrl} imageCrop={brother.photoCrop} /><strong>{brother.name}</strong></td>
        <td>{brother.status || "Status unknown"}</td>
        <td>{brother.boardPosition || "—"}</td>
        <td>{brother.committeeTeam || "—"}</td>
        <td>{brother.publicProfileConsent ? <Tag tone="green">Opted in</Tag> : <Tag tone="gray">Private</Tag>}</td>
        <td><button className="text-button" type="button" onClick={() => setEditing((current) => !current)}>{editing ? "Close" : "Edit"}</button></td>
      </tr>
      {editing && (
        <tr className="member-edit-row">
          <td colSpan={6}>
            <form onSubmit={save}>
              <div className="member-admin-fields">
                <label>Name<input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} /></label>
                <label>Family<select value={draft.family} onChange={(event) => setDraft((current) => ({ ...current, family: event.target.value }))}>
                  {!families.some((family) => family.name === draft.family) && <option value={draft.family}>{draft.family || "Choose family"}</option>}
                  {families.map((family) => <option key={family.name} value={family.name}>{family.name}</option>)}
                </select></label>
                <label>Major<input value={draft.major} onChange={(event) => setDraft((current) => ({ ...current, major: event.target.value }))} /></label>
                <label>Graduation / class year<input value={draft.year} onChange={(event) => setDraft((current) => ({ ...current, year: event.target.value }))} /></label>
                <label>School email<input type="email" value={draft.schoolEmail} onChange={(event) => setDraft((current) => ({ ...current, schoolEmail: event.target.value }))} /></label>
                <label>Status<input value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))} /></label>
                <label>Points<input type="number" min="0" step="1" value={draft.points} onChange={(event) => setDraft((current) => ({ ...current, points: Number(event.target.value) }))} /></label>
                <label>Board position<input value={draft.boardPosition} onChange={(event) => setDraft((current) => ({ ...current, boardPosition: event.target.value }))} /></label>
                <label>Committee / team<input value={draft.committeeTeam} onChange={(event) => setDraft((current) => ({ ...current, committeeTeam: event.target.value }))} /></label>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <div className="member-edit-actions">
                <button className="button" type="submit" disabled={saving}>{saving ? "Saving…" : "Save member"}</button>
                <button className="outline-button" type="button" disabled={saving} onClick={() => void archive()}>Archive member</button>
                <p>Public consent is shown here but must not be changed by board members.</p>
              </div>
            </form>
          </td>
        </tr>
      )}
    </>
  )
}

function EventAdminRow({
  event,
  onSave,
  onCancel,
}: {
  event: EventItem
  onSave: (event: EventItem) => Promise<void>
  onCancel: (eventId: string) => Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [name, setName] = useState(event.name)
  const [date, setDate] = useState(event.startsAt?.slice(0, 10) || "")
  const [time, setTime] = useState(event.time)
  const [place, setPlace] = useState(event.place)
  const [type, setType] = useState<EventItem["type"]>(event.type)
  const [detail, setDetail] = useState(event.detail)

  useEffect(() => {
    setName(event.name)
    setDate(event.startsAt?.slice(0, 10) || "")
    setTime(event.time)
    setPlace(event.place)
    setType(event.type)
    setDetail(event.detail)
  }, [event])

  const save = async (formEvent: React.FormEvent) => {
    formEvent.preventDefault()
    if (!event.id) return setError("This event has no database ID and cannot be edited safely.")
    if (!name.trim() || !date || !time.trim() || !place.trim()) return setError("Name, date, time, and location are required.")
    const dateValue = new Date(`${date}T12:00:00`)
    setSaving(true)
    setError("")
    try {
      await onSave({
        ...event,
        name: name.trim(),
        startsAt: dateValue.toISOString(),
        month: dateValue.toLocaleString("en-US", { month: "short" }).toUpperCase(),
        day: String(dateValue.getDate()).padStart(2, "0"),
        time: time.trim(),
        place: place.trim(),
        type,
        detail: detail.trim(),
      })
      setEditing(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Event could not be saved.")
    } finally {
      setSaving(false)
    }
  }

  const cancel = async () => {
    if (!event.id || !window.confirm(`Cancel “${event.name}”? This removes the event from the website database.`)) return
    setSaving(true)
    setError("")
    try {
      await onCancel(event.id)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Event could not be cancelled.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="event-admin-row">
      <div className="event-admin-summary">
        <div><Tag tone={event.type === "Public" ? "blue" : "gray"}>{event.type}</Tag><h3>{event.name}</h3><p>{event.month} {event.day} · {event.time} · {event.place}</p></div>
        <div className="event-admin-actions">
          <button type="button" className="text-button" onClick={() => setEditing((current) => !current)}>{editing ? "Close" : "Edit"}</button>
          <button type="button" className="text-button danger-link" disabled={saving || !event.id} onClick={() => void cancel()}>Cancel event</button>
        </div>
      </div>
      {editing && (
        <form className="event-admin-form" onSubmit={save}>
          <label>Event name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Time<input value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <label>Location<input value={place} onChange={(e) => setPlace(e.target.value)} /></label>
          <label>Visibility<select value={type} onChange={(e) => setType(e.target.value as EventItem["type"])}><option value="Internal">Internal</option><option value="Public">Public</option></select></label>
          <label className="event-detail-field">Details<textarea value={detail} onChange={(e) => setDetail(e.target.value)} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button" type="submit" disabled={saving}>{saving ? "Saving…" : "Save event"}</button>
        </form>
      )}
      {!editing && error && <p className="form-error" role="alert">{error}</p>}
    </article>
  )
}

function BoardAdmin({
  role,
  brothers,
  families,
  lineage,
  events,
  onAddBrother,
  onUpdateBrother,
  onArchiveBrother,
  onAddFamily,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onSetLineage,
}: {
  role: Exclude<Role, "public">
  brothers: Brother[]
  families: { name: string; symbol: string }[]
  lineage: LineageEdge[]
  events: EventItem[]
  onAddBrother: (brother: Brother) => Promise<void>
  onUpdateBrother: (memberId: string, draft: MemberAdminDraft) => Promise<void>
  onArchiveBrother: (memberId: string) => Promise<void>
  onAddFamily: (family: { name: string; symbol: string }) => Promise<void>
  onAddEvent: (event: EventItem) => Promise<void>
  onUpdateEvent: (event: EventItem) => Promise<void>
  onDeleteEvent: (eventId: string) => Promise<void>
  onSetLineage: (bigMemberId: string, littleMemberId: string, action: LineageAction) => Promise<void>
}) {
  const [tab, setTab] = useState("Points")
  const [savingAction, setSavingAction] = useState<"family" | "brother" | "event" | "lineage" | null>(null)
  const [actionError, setActionError] = useState("")
  const [actionSuccess, setActionSuccess] = useState("")
  const [familyName, setFamilyName] = useState("")
  const [familySymbol, setFamilySymbol] = useState("✦")
  const [newBrotherId, setNewBrotherId] = useState("")
  const [newBrotherName, setNewBrotherName] = useState("")
  const [newBrotherMajor, setNewBrotherMajor] = useState("")
  const [newBrotherYear, setNewBrotherYear] = useState("")
  const [newBrotherEmail, setNewBrotherEmail] = useState("")
  const [newBrotherFamily, setNewBrotherFamily] = useState(families[0]?.name ?? "")
  const [newEventName, setNewEventName] = useState("")
  const [newEventDate, setNewEventDate] = useState(new Date().toISOString().slice(0, 10))
  const [newEventTime, setNewEventTime] = useState("")
  const [newEventLocation, setNewEventLocation] = useState("")
  const [newEventType, setNewEventType] = useState<"Public" | "Internal">("Internal")
  const [bigMemberId, setBigMemberId] = useState("")
  const [littleMemberId, setLittleMemberId] = useState("")
  const spreadsheetUrl = "https://docs.google.com/spreadsheets/d/12KhdXXJl9qeehfWQKq2DyujEFx-LGOv1tsQU7nJX6xw/edit?usp=sharing"
  const internalCalendarUrl =
    "https://calendar.google.com/calendar/u/3?cid=a2FwaXB1cmR1ZUBnbWFpbC5jb20"

  const submitFamily = async () => {
    if (!familyName.trim()) return setActionError("Enter a family name.")
    setSavingAction("family")
    setActionError("")
    setActionSuccess("")
    try {
      await onAddFamily({ name: familyName.trim(), symbol: familySymbol.trim() || "✦" })
      setFamilyName("")
      setFamilySymbol("✦")
      setActionSuccess("Family added to the chapter database.")
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Family could not be saved.")
    } finally {
      setSavingAction(null)
    }
  }

  const submitBrother = async () => {
    const memberId = newBrotherId.trim().toUpperCase()
    if (!/^KAPI-\d{3}$/.test(memberId)) return setActionError("Use the existing roster ID format, such as KAPI-015.")
    if (!newBrotherName.trim() || !newBrotherEmail.trim() || !newBrotherFamily) {
      return setActionError("Name, school email, and family are required. Use the actual roster email; no placeholder values are generated.")
    }
    setSavingAction("brother")
    setActionError("")
    setActionSuccess("")
    try {
      await onAddBrother({
        memberId,
        name: newBrotherName.trim(),
        family: newBrotherFamily,
        symbol: families.find((family) => family.name === newBrotherFamily)?.symbol ?? "•",
        major: newBrotherMajor.trim(),
        year: newBrotherYear.trim(),
        active: true,
        points: 0,
        pos: "50%",
        schoolEmail: newBrotherEmail.trim(),
        personalEmail: "",
        phone: "",
      })
      setNewBrotherId("")
      setNewBrotherName("")
      setNewBrotherMajor("")
      setNewBrotherYear("")
      setNewBrotherEmail("")
      setActionSuccess("Member record added to Supabase.")
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Member could not be saved.")
    } finally {
      setSavingAction(null)
    }
  }

  const submitEvent = async () => {
    if (!newEventName.trim() || !newEventDate || !newEventTime.trim() || !newEventLocation.trim()) {
      return setActionError("Enter the event name, date, time, and location.")
    }
    const date = new Date(`${newEventDate}T12:00:00`)
    const event: EventItem = {
      month: date.toLocaleString("en-US", { month: "short" }).toUpperCase(),
      day: String(date.getDate()).padStart(2, "0"),
      startsAt: date.toISOString(),
      name: newEventName.trim(),
      time: newEventTime.trim(),
      place: newEventLocation.trim(),
      type: newEventType,
      detail: "",
    }
    setSavingAction("event")
    setActionError("")
    setActionSuccess("")
    try {
      await onAddEvent(event)
      setNewEventName("")
      setNewEventTime("")
      setNewEventLocation("")
      setActionSuccess("Event added to the chapter database. Google Calendar is not automatically updated.")
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Event could not be saved.")
    } finally {
      setSavingAction(null)
    }
  }

  const submitLineage = async () => {
    const big = bigMemberId || brothers[0]?.memberId || ""
    const little = littleMemberId || brothers.find((member) => member.memberId !== big)?.memberId || ""
    if (!big || !little) return setActionError("Select both members for this relationship.")
    setSavingAction("lineage")
    setActionError("")
    setActionSuccess("")
    try {
      await onSetLineage(big, little, "add")
      setActionSuccess("Big/Little relationship saved.")
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Relationship could not be saved.")
    } finally {
      setSavingAction(null)
    }
  }

  const removeLineage = async (edge: LineageEdge) => {
    setSavingAction("lineage")
    setActionError("")
    setActionSuccess("")
    try {
      await onSetLineage(edge.bigMemberId, edge.littleMemberId, "remove")
      setActionSuccess("Big/Little relationship removed.")
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Relationship could not be removed.")
    } finally {
      setSavingAction(null)
    }
  }

  if (!hasRequiredRole(role, "board")) {
    return <ForbiddenPage requiredRole="board" />
  }

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Board access"
        title="Chapter administration"
        description="Manage records stored in Supabase. External spreadsheet and calendar integrations are not enabled."
      />
      <section className="sync-bar">
        <div className="sync-icon">
          <RefreshCw size={20} />
        </div>
        <div>
          <strong>Chapter data source</strong>
          <span>Website records load from Supabase; spreadsheet changes do not sync automatically.</span>
        </div>
        <button
          className="outline-button"
          type="button"
          onClick={() => window.open(spreadsheetUrl, "_blank", "noopener,noreferrer")}
        >
          <ExternalLink size={15} /> Open spreadsheet
        </button>
        <button
          className="outline-button"
          type="button"
          onClick={() => window.open(internalCalendarUrl, "_blank", "noopener,noreferrer")}
        >
          <ExternalLink size={15} /> Open chapter calendar
        </button>
      </section>
      <section className="member-card admin-card">
        <div className="admin-tabs">
          {["Points", "Members", "Events", "Member info responses"].map((t) => (
            <button
              className={tab === t ? "active" : ""}
              onClick={() => setTab(t)}
              key={t}
            >
              {t}
            </button>
          ))}
        </div>
        {tab === "Points" ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Brother</th>
                  <th>Status</th>
                  <th>Points</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {brothers.map((brother) => (
                  <PointsAdminRow
                    key={brother.memberId}
                    brother={brother}
                    onSave={(memberId, points) => {
                      const member = brothers.find((item) => item.memberId === memberId)
                      if (!member) return Promise.reject(new Error("Member not found."))
                      return onUpdateBrother(memberId, {
                        name: member.name,
                        family: member.family,
                        major: member.major,
                        year: member.year,
                        schoolEmail: member.schoolEmail,
                        status: member.status || "",
                        points,
                        boardPosition: member.boardPosition || "",
                        committeeTeam: member.committeeTeam || "",
                      })
                    }}
                  />
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === "Members" ? (
          <div className="table-wrap">
            <table className="member-admin-table">
              <thead><tr><th>Member</th><th>Status</th><th>Board position</th><th>Committee</th><th>Public consent</th><th>Actions</th></tr></thead>
              <tbody>{brothers.map((brother) => <MemberAdminRow key={brother.memberId} brother={brother} families={families} onSave={onUpdateBrother} onArchive={onArchiveBrother} />)}</tbody>
            </table>
          </div>
        ) : tab === "Events" ? (
          <div className="event-admin-list">
            <div className="integration-note">Website events are stored in Supabase. Google Calendar synchronization is not configured.</div>
            {events.length ? events.map((event) => (
              <EventAdminRow key={event.id || `${event.name}-${event.day}`} event={event} onSave={onUpdateEvent} onCancel={onDeleteEvent} />
            )) : <p className="empty-state">No events are stored yet. Add one with the form below.</p>}
          </div>
        ) : (
          <div className="empty-tab">
            <RefreshCw />
            <h3>{tab} integration is not configured</h3>
            <p>
              This view is not connected to the spreadsheet API. The link above opens the external file only.
            </p>
          </div>
        )}
      </section>

      <section className="member-card">
        <div className="card-heading">
          <div>
            <h2>Populate chapter data</h2>
            <p>Quickly add real brothers, families, and events from this screen.</p>
          </div>
        </div>
        {actionError && <p className="form-error" role="alert">{actionError}</p>}
        {actionSuccess && <p className="form-success" role="status">{actionSuccess}</p>}

        <div className="data-editor-grid">
          <div className="data-editor-panel">
            <h3>Add family</h3>
            <div className="form-stack">
              <input
                placeholder="Family name"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
              />
              <input
                placeholder="Symbol (✦, ◆, ●, ▲)"
                value={familySymbol}
                onChange={(e) => setFamilySymbol(e.target.value)}
              />
              <button
                className="button"
                type="button"
                disabled={savingAction !== null}
                onClick={() => void submitFamily()}
              >
                {savingAction === "family" ? "Saving…" : "Add family"}
              </button>
            </div>
          </div>

          <div className="data-editor-panel">
            <h3>Add brother</h3>
            <div className="form-stack">
              <input
                placeholder="Roster ID (e.g. KAPI-015)"
                value={newBrotherId}
                onChange={(e) => setNewBrotherId(e.target.value)}
                aria-label="Roster member ID"
              />
              <input
                placeholder="Brother name"
                value={newBrotherName}
                onChange={(e) => setNewBrotherName(e.target.value)}
              />
              <input
                placeholder="Major"
                value={newBrotherMajor}
                onChange={(e) => setNewBrotherMajor(e.target.value)}
              />
              <input
                placeholder="Class year"
                value={newBrotherYear}
                onChange={(e) => setNewBrotherYear(e.target.value)}
              />
              <input
                placeholder="School email"
                value={newBrotherEmail}
                onChange={(e) => setNewBrotherEmail(e.target.value)}
              />
              <select
                value={newBrotherFamily}
                onChange={(e) => setNewBrotherFamily(e.target.value)}
              >
                {families.map((family) => (
                  <option key={family.name} value={family.name}>
                    {family.name}
                  </option>
                ))}
              </select>
              <button
                className="button"
                type="button"
                disabled={savingAction !== null}
                onClick={() => void submitBrother()}
              >
                {savingAction === "brother" ? "Saving…" : "Add member"}
              </button>
            </div>
          </div>

          <div className="data-editor-panel">
            <h3>Add event</h3>
            <div className="form-stack">
              <input
                placeholder="Event name"
                value={newEventName}
                onChange={(e) => setNewEventName(e.target.value)}
              />
              <input
                aria-label="Event date"
                type="date"
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
              />
              <input
                placeholder="Time"
                aria-label="Event time"
                value={newEventTime}
                onChange={(e) => setNewEventTime(e.target.value)}
              />
              <input
                placeholder="Location"
                aria-label="Event location"
                value={newEventLocation}
                onChange={(e) => setNewEventLocation(e.target.value)}
              />
              <select
                value={newEventType}
                onChange={(e) => setNewEventType(e.target.value as "Public" | "Internal")}
              >
                <option value="Public">Public</option>
                <option value="Internal">Internal</option>
              </select>
              <button
                className="button"
                type="button"
                disabled={savingAction !== null}
                onClick={() => void submitEvent()}
              >
                {savingAction === "event" ? "Saving…" : "Add event"}
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="member-card lineage-admin-card">
        <div className="card-heading">
          <div>
            <h2>Manage Big/Little relationships</h2>
            <p>Changes write to Supabase lineage. Self-links, duplicates, and cycles are rejected.</p>
          </div>
        </div>
        <div className="lineage-admin-form">
          <label>Big
            <select value={bigMemberId || brothers[0]?.memberId || ""} onChange={(event) => setBigMemberId(event.target.value)}>
              {brothers.map((member) => <option key={member.memberId} value={member.memberId}>{member.name}</option>)}
            </select>
          </label>
          <label>Little
            <select value={littleMemberId || brothers.find((member) => member.memberId !== (bigMemberId || brothers[0]?.memberId))?.memberId || ""} onChange={(event) => setLittleMemberId(event.target.value)}>
              {brothers.map((member) => <option key={member.memberId} value={member.memberId}>{member.name}</option>)}
            </select>
          </label>
          <button className="button" type="button" disabled={savingAction !== null || brothers.length < 2} onClick={() => void submitLineage()}>
            {savingAction === "lineage" ? "Saving…" : "Add relationship"}
          </button>
        </div>
        <div className="lineage-admin-list">
          {lineage.map((edge) => {
            const big = brothers.find((member) => member.memberId === edge.bigMemberId)
            const little = brothers.find((member) => member.memberId === edge.littleMemberId)
            return (
              <div className="lineage-admin-item" key={`${edge.bigMemberId}:${edge.littleMemberId}`}>
                <span>{big?.name || edge.bigMemberId} <ArrowRight size={14} /> {little?.name || edge.littleMemberId}</span>
                <button className="text-button danger-link" type="button" disabled={savingAction !== null} onClick={() => void removeLineage(edge)}>Remove</button>
              </div>
            )
          })}
          {lineage.length === 0 && <p className="empty-state">No Big/Little relationships are loaded.</p>}
        </div>
      </section>
    </main>
  )
}

function AdminSettings({ role }: { role: Exclude<Role, "public"> }) {
  if (!hasRequiredRole(role, "admin")) {
    return <ForbiddenPage requiredRole="admin" />
  }

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Admin only"
        title="Roles and settings"
        description="Manage role assignments and chapter-wide runtime settings."
      />
      <section className="member-card">
        <div className="card-heading">
          <div>
            <h2>Access policy</h2>
            <p>Role assignments are read from Supabase. Row-level security remains the authorization boundary.</p>
          </div>
          <Tag tone="navy">Admin only</Tag>
        </div>
        <ul className="admin-list">
          <li>Public: consented public pages and data only.</li>
          <li>Brother: member pages and self-service profile updates, subject to database policy.</li>
          <li>Board: chapter administration where the database grants write access.</li>
          <li>Admin: board access and role settings. Google integrations are not enabled here.</li>
        </ul>
      </section>
    </main>
  )
}

function ForbiddenPage({ requiredRole }: { requiredRole: "board" | "admin" }) {
  return (
    <main className="member-main">
      <section className="member-card forbidden-card">
        <span className="eyebrow">403</span>
        <h2>Access denied</h2>
        <p>
          This page requires {requiredRole} access. Contact your chapter admin
          if your role should be updated.
        </p>
      </section>
    </main>
  )
}

export default function App() {
  const [publicPage, setPublicPage] = useState<PublicPage>("home")
  const [memberPage, setMemberPage] = useState<MemberPage>("dashboard")
  const [role, setRole] = useState<Role>("public")
  const [showLogin, setShowLogin] = useState(false)
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(null)
  const [currentMemberName, setCurrentMemberName] = useState("Brother")
  const [brothers, setBrothers] = useState<Brother[]>([])
  const [families, setFamilies] = useState<{ name: string; symbol: string }[]>([])
  const [events, setEvents] = useState<EventItem[]>([])
  const [lineage, setLineage] = useState<LineageEdge[]>([])
  const [dataError, setDataError] = useState("")
  const [accessNotice, setAccessNotice] = useState("")
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const loadPublicData = async () => {
      setDataLoading(true)
      const [membersResult, eventsResult] = await Promise.all([
        supabase.from("public_members").select("public_id,full_name,family,symbol,majors,class_year,status,board_position,committee_team,is_founder"),
        supabase.from("events").select("id,name,month,day,time,place,type,detail,starts_at").eq("type", "Public"),
      ])

      if (membersResult.error || eventsResult.error) {
        setDataError(membersResult.error?.message || eventsResult.error?.message || "Could not load public chapter data.")
        setDataLoading(false)
        return
      }
      setDataError("")
      const publicRows = membersResult.data
      const publicEvents = eventsResult.data

      if (!isMounted) return

      setBrothers(
        (publicRows || []).map((row: any) => {
          return {
            memberId: row.public_id,
            name: row.full_name,
            family: row.family || "Unassigned",
            symbol: row.symbol || "•",
            major: row.majors || "",
            year: row.class_year || "",
            active: isActiveStatus(row.status),
            status: String(row.status || ""),
            points: 0,
            pos: "50%",
            schoolEmail: "",
            personalEmail: "",
            phone: "",
            photoUrl: "",
            bio: "",
            boardPosition: row.board_position || "",
            committeeTeam: row.committee_team || "",
            isFounder: Boolean(row.is_founder),
            publicProfileConsent: true,
          }
        }),
      )

      setEvents((publicEvents || []).map((row: any) => ({
        id: row.id,
        startsAt: row.starts_at || undefined,
        month: row.month || "",
        day: row.day || "",
        name: row.name,
        time: row.time || "",
        place: row.place || "",
        type: row.type,
        detail: row.detail || "",
      })))
      setDataLoading(false)
    }

    const loadAuthenticatedData = async (session: any) => {
      setDataLoading(true)
      if (!session) {
        setRole("public")
        setCurrentMemberId(null)
        setCurrentMemberName("Brother")
        await loadPublicData()
        return
      }

      const [roleResult, accountResult] = await Promise.all([
        supabase.from("roles").select("role,approved").eq("user_id", session.user.id).maybeSingle(),
        supabase.from("member_accounts").select("member_id").eq("user_id", session.user.id).maybeSingle(),
      ])

      const failedQuery = [roleResult, accountResult].find((result) => result.error)
      if (failedQuery?.error) {
        setDataError(failedQuery.error.message)
        setDataLoading(false)
        return
      }

      const roleRow = roleResult.data
      const accountRow = accountResult.data
      if (
        roleRow?.approved !== true ||
        !accountRow?.member_id ||
        !["member", "board", "admin"].includes(String(roleRow.role))
      ) {
        setRole("public")
        setCurrentMemberId(null)
        setCurrentMemberName("Brother")
        setDataLoading(false)
        await loadPublicData()
        setAccessNotice("This account is not approved or linked to an active chapter role. Contact an administrator if this is unexpected.")
        return
      }

      const [directoryResult, familyResult, eventsResult, lineageResult] = await Promise.all([
        supabase.from("member_directory").select("member_id,display_name,full_name,family,symbol,majors,class_year,graduation_date,status,points,board_position,committee_team,is_founder,bio"),
        supabase.from("families").select("name,symbol"),
        supabase.from("events").select("id,name,month,day,time,place,type,detail,starts_at"),
        supabase.from("lineage").select("big_member_id,little_member_id"),
      ])
      const privateReadError = [directoryResult, familyResult, eventsResult, lineageResult].find((result) => result.error)
      if (privateReadError?.error) {
        setDataError(privateReadError.error.message)
        setDataLoading(false)
        return
      }

      const directoryRows = directoryResult.data
      const familyRows = familyResult.data
      const internalEvents = eventsResult.data
      const lineageRows = lineageResult.data

      const profileResult = accountRow?.member_id
        ? await supabase.from("profiles").select("preferred_name,bio,personal_email,phone,photo_crop,photo_path").eq("member_id", accountRow.member_id).maybeSingle()
        : { data: null, error: null }
      if (profileResult.error) {
        setDataError(profileResult.error.message)
        setDataLoading(false)
        return
      }

      if (!isMounted) return

      let nextBrothers = (directoryRows || []).map((row: any) => {
          return {
            memberId: row.member_id,
            name: row.display_name || row.full_name,
            family: row.family || "Unassigned",
            symbol: row.symbol || "•",
            major: row.majors || "",
            year: row.class_year || row.graduation_date || "",
            active: isActiveStatus(row.status),
            status: String(row.status || ""),
            points: Number(row.points) || 0,
            pos: "50%",
            schoolEmail: row.school_email || "",
            personalEmail: "",
            phone: "",
            photoUrl: "",
            bio: row.bio || "",
            boardPosition: row.board_position || "",
            committeeTeam: row.committee_team || "",
            isFounder: Boolean(row.is_founder),
            publicProfileConsent: Boolean(row.public_profile_consent),
          }
        })

      const ownRow = nextBrothers.find((row) => row.memberId === accountRow?.member_id)
      const profile = profileResult.data as any
      if (ownRow && profile) {
        let photoUrl = ""
        if (profile.photo_path) {
          const { data: signedPhoto } = await supabase.storage
            .from("profile-pictures")
            .createSignedUrl(profile.photo_path, 3600)
          photoUrl = signedPhoto?.signedUrl || ""
        }
        Object.assign(ownRow, {
          name: profile.preferred_name || ownRow.name,
          personalEmail: profile.personal_email || "",
          phone: profile.phone || "",
          bio: profile.bio || "",
          photoCrop: profile.photo_crop || undefined,
          photoPath: profile.photo_path || "",
          photoUrl,
        })
      }
      setBrothers(nextBrothers)

      setFamilies((familyRows || []).map((row: any) => ({
        name: row.name,
        symbol: row.symbol || "•",
      })))

      setEvents((internalEvents || []).map((row: any) => ({
        id: row.id,
        startsAt: row.starts_at || undefined,
        month: row.month || "",
        day: row.day || "",
        name: row.name,
        time: row.time || "",
        place: row.place || "",
        type: row.type,
        detail: row.detail || "",
      })))
      setLineage((lineageRows || []).map((row: any) => ({
        bigMemberId: String(row.big_member_id ?? row.big_id ?? ""),
        littleMemberId: String(row.little_member_id ?? row.little_id ?? ""),
      })).filter((edge) => edge.bigMemberId && edge.littleMemberId))
      setDataError("")

      const nextRole: Exclude<Role, "public"> = roleRow?.approved
        ? roleRow.role === "admin"
          ? "admin"
          : roleRow.role === "board"
            ? "board"
            : "brother"
        : "brother"

      setRole(nextRole)
      setCurrentMemberId(accountRow?.member_id || null)
      setAccessNotice("")

      if (ownRow) setCurrentMemberName(ownRow.name || "Brother")
      setDataLoading(false)
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setDataError(error.message)
        setDataLoading(false)
        return
      }
      void loadAuthenticatedData(data.session)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadAuthenticatedData(session)
    })

    return () => {
      isMounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  const handleSaveBrother = async (
    updates: Partial<Brother>,
    memberIdToUpdate: string | null = null,
    _memberName?: string,
    photoFile?: File | null,
  ) => {
    if (!memberIdToUpdate) throw new Error("This account is not linked to a roster member.")

    let photoPath = brothers.find((member) => member.memberId === memberIdToUpdate)?.photoPath || ""
    if (photoFile) {
      const extension = photoFile.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "jpg"
      photoPath = `${memberIdToUpdate}/${Date.now()}.${extension}`
      const { error: uploadError } = await supabase.storage
        .from("profile-pictures")
        .upload(photoPath, photoFile, { upsert: false, contentType: photoFile.type })
      if (uploadError) throw new Error(`Photo upload failed: ${uploadError.message}`)
    }

    const profileUpdates: Record<string, unknown> = {
      preferred_name: updates.name,
      bio: updates.bio,
      personal_email: updates.personalEmail,
      phone: updates.phone,
      photo_crop: updates.photoCrop,
    }
    if (photoFile) profileUpdates.photo_path = photoPath
    const { data: savedProfile, error: saveError } = await supabase
      .from("profiles")
      .update(profileUpdates)
      .eq("member_id", memberIdToUpdate)
      .select("member_id,photo_path")
      .maybeSingle()

    if (saveError) throw new Error(`Profile save failed: ${saveError.message}`)
    if (!savedProfile) throw new Error("The profile was not updated. Check that this account can edit its linked profile.")

    let photoUrl: string | undefined
    if (photoPath) {
      const { data: signedPhoto, error: signedUrlError } = await supabase.storage
        .from("profile-pictures")
        .createSignedUrl(photoPath, 3600)
      if (!signedUrlError) photoUrl = signedPhoto?.signedUrl
    }

    setBrothers((current) => current.map((member) =>
      member.memberId === memberIdToUpdate
        ? { ...member, ...updates, photoPath, photoUrl: photoUrl || member.photoUrl }
        : member,
    ))
    if (updates.name) setCurrentMemberName(updates.name)
  }

  const handleAddBrother = async (brother: Brother) => {
    const { error } = await supabase.from("members").insert({
      member_id: brother.memberId,
      full_name: brother.name,
      family: brother.family,
      majors: brother.major,
      graduation_date: brother.year,
      email: brother.schoolEmail,
      status: "active",
      public_profile_consent: false,
    })
    if (error) throw new Error(`Member could not be added: ${error.message}`)
    setBrothers((current) => [...current, brother])
  }

  const handleUpdateBrother = async (memberId: string, draft: MemberAdminDraft) => {
    const { data, error } = await supabase.from("members").update({
      full_name: draft.name,
      family: draft.family,
      majors: draft.major,
      graduation_date: draft.year,
      email: draft.schoolEmail,
      status: draft.status,
      points: String(draft.points),
      board_position: draft.boardPosition || null,
      committee_team: draft.committeeTeam || null,
    }).eq("member_id", memberId).select("member_id").maybeSingle()
    if (error) throw new Error(`Member update failed: ${error.message}`)
    if (!data) throw new Error("No member row was updated. Check board permissions and the member ID.")
    setBrothers((current) => current.map((member) => member.memberId !== memberId ? member : {
      ...member,
      name: draft.name,
      family: draft.family,
      major: draft.major,
      year: draft.year,
      schoolEmail: draft.schoolEmail,
      status: draft.status,
      active: isActiveStatus(draft.status),
      points: draft.points,
      boardPosition: draft.boardPosition,
      committeeTeam: draft.committeeTeam,
    }))
  }

  const handleArchiveBrother = async (memberId: string) => {
    const { data, error } = await supabase.from("members").update({ status: "Inactive" })
      .eq("member_id", memberId).select("member_id").maybeSingle()
    if (error) throw new Error(`Member could not be archived: ${error.message}`)
    if (!data) throw new Error("No member row was updated. Check board permissions and the member ID.")
    setBrothers((current) => current.map((member) => member.memberId === memberId
      ? { ...member, status: "Inactive", active: false }
      : member,
    ))
  }

  const handleAddFamily = async (family: { name: string; symbol: string }) => {
    const { error } = await supabase.from("families").insert({ name: family.name, symbol: family.symbol })
    if (error) throw new Error(`Family could not be added: ${error.message}`)
    setFamilies((current) => [...current, family])
  }

  const handleAddEvent = async (event: EventItem) => {
    const { data, error } = await supabase.from("events").insert({
      name: event.name,
      month: event.month,
      day: event.day,
      time: event.time,
      place: event.place,
      type: event.type,
      detail: event.detail,
      starts_at: event.startsAt || null,
    }).select("id").single()
    if (error) throw new Error(`Event could not be added: ${error.message}`)
    setEvents((current) => [...current, { ...event, id: data.id }])
  }

  const handleUpdateEvent = async (event: EventItem) => {
    if (!event.id) throw new Error("This event has no database ID and cannot be edited safely.")
    const { data, error } = await supabase.from("events").update({
      name: event.name,
      month: event.month,
      day: event.day,
      time: event.time,
      place: event.place,
      type: event.type,
      detail: event.detail,
      starts_at: event.startsAt || null,
    }).eq("id", event.id).select("id").maybeSingle()
    if (error) throw new Error(`Event update failed: ${error.message}`)
    if (!data) throw new Error("No event row was updated. Check board permissions.")
    setEvents((current) => current.map((item) => item.id === event.id ? event : item))
  }

  const handleDeleteEvent = async (eventId: string) => {
    const { data, error } = await supabase.from("events").delete().eq("id", eventId).select("id").maybeSingle()
    if (error) throw new Error(`Event cancellation failed: ${error.message}`)
    if (!data) throw new Error("No event row was cancelled. Check board permissions.")
    setEvents((current) => current.filter((event) => event.id !== eventId))
  }

  const handleSetLineage = async (bigMemberId: string, littleMemberId: string, action: LineageAction) => {
    if (bigMemberId === littleMemberId) throw new Error("A member cannot be their own Big or Little.")
    const alreadyExists = lineage.some((edge) => edge.bigMemberId === bigMemberId && edge.littleMemberId === littleMemberId)
    if (action === "add" && alreadyExists) throw new Error("That Big/Little relationship already exists.")
    if (action === "remove" && !alreadyExists) return

    if (action === "add") {
      const adjacency = new Map<string, string[]>()
      for (const edge of lineage) adjacency.set(edge.bigMemberId, [...(adjacency.get(edge.bigMemberId) || []), edge.littleMemberId])
      const stack = [littleMemberId]
      const visited = new Set<string>()
      while (stack.length) {
        const node = stack.pop()!
        if (node === bigMemberId) throw new Error("That link would create a cycle in the family tree.")
        if (visited.has(node)) continue
        visited.add(node)
        stack.push(...(adjacency.get(node) || []))
      }
      const { error } = await supabase.from("lineage").insert({ big_member_id: bigMemberId, little_member_id: littleMemberId })
      if (error) throw new Error(`Relationship could not be added: ${error.message}`)
      setLineage((current) => [...current, { bigMemberId, littleMemberId }])
      return
    }

    const { data, error } = await supabase.from("lineage").delete()
      .eq("big_member_id", bigMemberId)
      .eq("little_member_id", littleMemberId)
      .select("big_member_id")
      .maybeSingle()
    if (error) throw new Error(`Relationship could not be removed: ${error.message}`)
    if (!data) throw new Error("No relationship row was removed. Check board permissions.")
    setLineage((current) => current.filter((edge) => !(edge.bigMemberId === bigMemberId && edge.littleMemberId === littleMemberId)))
  }

  const publicContent = useMemo(() => {
    if (dataLoading && publicPage !== "contact") {
      return <main className="page-main"><div className="app-loading"><span>Loading chapter information…</span></div></main>
    }
    if (publicPage === "events") return <EventsPublic events={events} />
    if (publicPage === "brothers") return <BrothersPublic brothers={brothers} />
    if (publicPage === "contact") return <Contact />
    return <Home setPage={setPublicPage} events={events} values={initialValues} />
  }, [brothers, dataLoading, events, publicPage])

  if (role !== "public") {
    return (
      <MemberShell
        role={role}
        page={memberPage}
        setPage={setMemberPage}
        logout={() => {
          void supabase.auth.signOut()
          setRole("public")
          setPublicPage("home")
          setCurrentMemberId(null)
          setCurrentMemberName("Brother")
          setAccessNotice("")
        }}
        brothers={brothers}
        families={families}
        events={events}
        lineage={lineage}
        dataError={dataError}
        dataLoading={dataLoading}
        memberId={currentMemberId}
        memberName={currentMemberName}
        onSaveBrother={handleSaveBrother}
        onAddBrother={handleAddBrother}
        onUpdateBrother={handleUpdateBrother}
        onArchiveBrother={handleArchiveBrother}
        onAddFamily={handleAddFamily}
        onAddEvent={handleAddEvent}
        onUpdateEvent={handleUpdateEvent}
        onDeleteEvent={handleDeleteEvent}
        onSetLineage={handleSetLineage}
      />
    )
  }

  return (
    <div>
      <PublicHeader
        page={publicPage}
        setPage={setPublicPage}
        onLogin={() => setShowLogin(true)}
      />
      {accessNotice && (
        <div className="access-notice" role="status">
          <span>{accessNotice}</span>
          <button type="button" onClick={() => void supabase.auth.signOut()}>Sign out</button>
        </div>
      )}
      {dataError && <p className="data-error public-data-error" role="alert">Chapter data could not be loaded: {dataError}</p>}
      {publicContent}
      <Footer setPage={setPublicPage} />
      {showLogin && (
        <LoginModal
          close={() => setShowLogin(false)}
          login={(nextRole, memberName, memberId) => {
            setRole(nextRole)
            setCurrentMemberId(memberId || null)
            setCurrentMemberName(memberName || "Brother")
            setShowLogin(false)
            setMemberPage("dashboard")
          }}
        />
      )}
    </div>
  )
}
