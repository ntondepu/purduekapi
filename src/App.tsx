import { useEffect, useMemo, useState } from "react"
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  ExternalLink,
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
  initialBrothers,
  initialEvents,
  initialFamilies,
  initialValues,
  type Brother,
  type EventItem,
} from "./data"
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

const seedFamilies = initialFamilies
const seedBrothers = initialBrothers
const seedEvents = initialEvents
const seedValues = initialValues

const normalizeName = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLowerCase()

const findBrotherMatch = (brothers: Brother[], name?: string, memberId?: string | null) => {
  if (memberId) {
    return brothers.find((member) => member.memberId === memberId)
  }

  if (!name) return undefined

  const normalized = normalizeName(name)
  return brothers.find((member) => normalizeName(member.name) === normalized)
}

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

  return (
    <div className={`avatar ${large ? "avatar-large" : ""}`}>
      <img
        src={imageUrl || "/assets/kapi-brothers.png"}
        alt={`${name}, Kappa Alpha Pi brother`}
        style={cropStyle}
      />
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
          <a className="footer-email" href="mailto:kapi@purdue.edu">
            kapi@purdue.edu <ArrowRight size={16} />
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Kappa Alpha Pi — Purdue University</span>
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
            <p>All official chapter updates are managed in the internal calendar.</p>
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
  const internalCalendarUrl =
    "https://calendar.google.com/calendar/u/3?cid=a2FwaXB1cmR1ZUBnbWFpbC5jb20"
  const publicEvents = events.filter((e) => e.type === "Public")

  return (
    <main className="page-main">
      <section className="page-intro">
        <span className="eyebrow">On the calendar</span>
        <h1>Chapter events.</h1>
        <p>
          All official chapter events are managed through the internal chapter
          calendar.
        </p>
      </section>
      <section className="section compact-section">
        {publicEvents.length === 0 ? (
          <div className="member-card">
            <h2>No public events right now.</h2>
            <p>All chapter updates and events live in the internal Google Calendar.</p>
            <button
              className="button"
              type="button"
              onClick={() => window.open(internalCalendarUrl, "_blank", "noopener,noreferrer")}
            >
              Open chapter calendar
            </button>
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
  const boardPositions = [
    { name: "Kashmala Khan", title: "President" },
    { name: "Keri Ann Chlystun", title: "Executive VP of Operations" },
    { name: "Abbie Madlem", title: "VP, Membership Team" },
    { name: "Tanya Patel", title: "Membership Team" },
    { name: "Kenzie Chesser", title: "Membership Team", displayName: "Makenzie Chesser" },
    { name: "Henry Morrow", title: "VP, Recruitment Team" },
    { name: "Nate O'Brien", title: "Recruitment Team" },
    { name: "Misri Shah", title: "Recruitment Team" },
    { name: "Richard de la Cruz", title: "Recruitment Team" },
    { name: "Anna Lindsey", title: "VP, Programming Team" },
    { name: "Lucy Liu", title: "Programming Team" },
    { name: "Christine Zheng", title: "Programming Team" },
    { name: "Elle Xiong", title: "VP, Communications Team" },
    { name: "Nakshatra Tondepu", title: "Communications Team" },
    { name: "Aditya Anand", title: "VP, Finance Team" },
    { name: "Aiden Xu", title: "Finance Team" },
    { name: "Phil Salvador", title: "VP of DEI", displayName: "Philip Salvador" },
  ]

  const founderNames = new Set(["Kashmala Khan", "Jake Hirshbeck"])
  const boardNames = new Set(boardPositions.map((member) => member.name))

  const boardMembers = boardPositions
    .map((entry) => {
      const brother =
        brothers.find((b) => b.name === entry.name) ||
        brothers.find((b) => b.name === entry.displayName) ||
        brothers.find((b) => normalizeName(b.name) === normalizeName(entry.name)) ||
        brothers.find((b) => normalizeName(b.name) === normalizeName(entry.displayName || entry.name))

      if (!brother) return null

      return {
        ...brother,
        role: entry.title,
        displayName: entry.displayName || brother.name,
      }
    })
    .filter(Boolean) as (Brother & { role: string; displayName?: string })[]

  const activeMembers = brothers
    .filter((brother) => brother.active && !boardNames.has(brother.name))
    .map((brother) => ({ ...brother, role: brother.major || "Active member" }))

  const alumniMembers = brothers
    .filter((brother) => !brother.active)
    .sort((a, b) => {
      if (a.name === "Jake Hirshbeck") return 1
      if (b.name === "Jake Hirshbeck") return -1
      return a.name.localeCompare(b.name)
    })

  const renderBrotherCard = (brother: Brother & { role?: string; displayName?: string }) => {
    const isFounder = founderNames.has(brother.name)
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
            {isFounder && <Tag tone="gray">FOUNDER</Tag>}
          </h3>
          <p>
            {brother.role || brother.major || "Brother"}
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

      <section className="section compact-section">
        <div className="card-heading">
          <div>
            <h2>Board</h2>
            <p>Leadership and chapter operations.</p>
          </div>
        </div>
        <div className="brother-grid public-grid">
          {boardMembers.map((brother) => renderBrotherCard({ ...brother, role: brother.role }))}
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
        </div>
      </section>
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
      <section className="contact-card">
        <div>
          <Mail size={25} />
          <span className="eyebrow">General inquiries</span>
          <a href="mailto:kapi@purdue.edu">kapi@purdue.edu</a>
        </div>
        <div>
          <MapPin size={25} />
          <span className="eyebrow">Our campus</span>
          <strong>Purdue University</strong>
          <p>West Lafayette, Indiana</p>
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
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const loadSessionIdentity = async (userId: string) => {
    const [{ data: roleRow }, { data: accountRow }] = await Promise.all([
      supabase.from("roles").select("role").eq("user_id", userId).maybeSingle(),
      supabase.from("member_accounts").select("member_id").eq("user_id", userId).maybeSingle(),
    ])

    const memberId = accountRow?.member_id as string | undefined
    let memberName = "Brother"

    if (memberId) {
      const { data: memberRow } = await supabase
        .from("members")
        .select("full_name")
        .eq("member_id", memberId)
        .maybeSingle()
      memberName = memberRow?.full_name || "Brother"
    }

    const nextRole = roleRow?.role === "admin"
      ? "admin"
      : roleRow?.role === "board"
        ? "board"
        : "brother"

    login(nextRole, memberName, memberId)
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
          setError("Account created. Check your email and verify it before signing in.")
          setLoading(false)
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
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
          />
        </label>

        {error && <div className="form-error">{error}</div>}

        <button className="button" onClick={handleSubmit} disabled={loading}>
          {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
        </button>

        <button
          className="text-button"
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login")
            setError("")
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
  events,
  memberId,
  memberName,
  onSaveBrother,
  onAddBrother,
  onAddFamily,
  onAddEvent,
}: {
  role: Exclude<Role, "public">
  page: MemberPage
  setPage: (p: MemberPage) => void
  logout: () => void
  brothers: Brother[]
  families: { name: string; symbol: string }[]
  events: EventItem[]
  memberId: string | null
  memberName: string
  onSaveBrother: (updates: Partial<Brother>, memberId?: string | null, memberName?: string) => void
  onAddBrother: (brother: Brother) => void
  onAddFamily: (family: { name: string; symbol: string }) => void
  onAddEvent: (event: EventItem) => void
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
        {page === "dashboard" && (
          <Dashboard
            setPage={setPage}
            role={role}
            brothers={brothers}
            events={events}
            memberName={memberName}
          />
        )}
        {page === "events" && <InternalEvents role={role} events={events} />}
        {page === "families" && <FamilyPage brothers={brothers} families={families} />}
        {page === "profile" && currentBrother && (
          <Profile
            role={role}
            brother={currentBrother}
            families={families}
            onSave={(updates) => onSaveBrother(updates, memberId, currentBrother.name)}
          />
        )}
        {page === "admin" && (
          <BoardAdmin
            role={role}
            brothers={brothers}
            families={families}
            events={events}
            onAddBrother={onAddBrother}
            onAddFamily={onAddFamily}
            onAddEvent={onAddEvent}
          />
        )}
        {page === "settings" && <AdminSettings role={role} />}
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
  const canSeePersonalContact = hasRequiredRole(role, "board")
  const displayName = memberName || "Brother"

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Monday, October 13"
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
            <input aria-label="Search brothers" placeholder="Search brothers" />
          </div>
        </div>
        <div className="directory-grid">
          {brothers.map((b) => (
            <article className="directory-card" key={b.name}>
              <Avatar name={b.name} pos={b.pos} imageUrl={b.photoUrl} imageCrop={b.photoCrop} />
              <h3>{b.name}</h3>
              <p>
                {b.major} · {b.year}
              </p>
              <p>{b.schoolEmail}</p>
              {canSeePersonalContact && <p>{b.personalEmail}</p>}
              {canSeePersonalContact && <p>{b.phone}</p>}
              <div>
                {b.active ? (
                  <>
                    <Tag tone="green">Active</Tag>
                    <strong>{b.points} pts</strong>
                  </>
                ) : (
                  <Tag tone="gray">Inactive</Tag>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function InternalEvents({
  role,
  events,
}: {
  role: Exclude<Role, "public">
  events: EventItem[]
}) {
  const [filter, setFilter] = useState("All")
  const internalCalendarUrl =
    "https://calendar.google.com/calendar/u/3?cid=a2FwaXB1cmR1ZUBnbWFpbC5jb20"
  const shown =
    filter === "All" ? events : events.filter((e) => e.type === filter)
  const canEditEvents = hasRequiredRole(role, "board")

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
            {shown.map((e) => (
              <EventRow event={e} key={e.name} />
            ))}
          </div>
        </section>
        {canEditEvents && (
          <section className="member-card add-event">
            <span className="eyebrow">Board tools</span>
            <h2>Add an event</h2>
            <p>New events default to chapter-only visibility.</p>
            <label>
              Event name
              <input placeholder="e.g. Alumni dinner" />
            </label>
            <label>
              Date
              <input type="date" />
            </label>
            <label>
              Location
              <input placeholder="Building or address" />
            </label>
            <label>
              Who can see it
              <select defaultValue="Internal only">
                <option>Internal only</option>
                <option>Public</option>
              </select>
            </label>
            <button className="button">Add to calendar</button>
          </section>
        )}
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
  onSave: (updates: Partial<Brother>) => void
}) {
  const [saved, setSaved] = useState(false)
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

    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || "")
      setPhotoPreview(result)
      setPhotoCrop({ zoom: 1.2, x: 50, y: 50 })
    }
    reader.readAsDataURL(file)
  }

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Member record"
        title="My profile"
        description="Keep your chapter and alumni information accurate."
      />
      <form
        className="member-card profile-form"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          const updates: Partial<Brother> = {
            name: String(form.get("full_name") ?? brother.name),
            family: String(form.get("family") ?? brother.family),
            major: String(form.get("major") ?? brother.major),
            schoolEmail: String(form.get("school_email") ?? brother.schoolEmail),
            personalEmail: String(form.get("personal_email") ?? brother.personalEmail),
            phone: String(form.get("phone") ?? brother.phone),
            year: String(form.get("grad_date") ?? brother.year),
            active: Boolean(form.get("still_in_school") !== null),
            photoUrl: photoPreview || brother.photoUrl || "",
            photoCrop,
            bio: String(form.get("notes") ?? brother.bio ?? ""),
            notes: String(form.get("notes") ?? brother.notes ?? ""),
          }
          onSave(updates)
          setSaved(true)
          setTimeout(() => setSaved(false), 2500)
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
              <Tag tone="green">Active</Tag>
              <strong>{brother.points} points</strong>
            </div>
            <small>Updated Oct 12</small>
          </div>
        </div>
        <div className="form-fields">
          <div className="field-grid">
            <Field
              label="Full name"
              scope="Public"
              name="full_name"
              defaultValue={brother.name}
            />
            <label className="field">
              <span>
                Family <Tag>Public</Tag>
              </span>
              <select name="family" defaultValue={brother.family}>
                {families.map((family) => (
                  <option key={family.name} value={family.name}>
                    {family.name}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Major" name="major" defaultValue={brother.major} />
            <Field
              label="School email"
              name="school_email"
              defaultValue={brother.schoolEmail}
              type="email"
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
            <Field label="Graduation date" name="grad_date" defaultValue={brother.year} />
            <Field
              label="School or program"
              name="school_program"
              defaultValue={brother.major}
            />
          </div>
          <label className="check-field">
            <input type="checkbox" name="still_in_school" defaultChecked={brother.active} />
            <span>
              <strong>Still in school</strong>
              <small>Your current enrollment status.</small>
            </span>
            <Tag tone="navy">Private</Tag>
          </label>
          <label className="field">
            <span>
              Law school plans <Tag tone="navy">Private</Tag>
            </span>
            <select name="law_school_plan" defaultValue="Considering">
              <option>Not planning</option>
              <option>Considering</option>
              <option>Applying</option>
              <option>Enrolled</option>
            </select>
          </label>
          <label className="field">
            <span>
              Notes <Tag tone="navy">Private</Tag>
            </span>
            <textarea name="notes" defaultValue="Interested in public interest law and summer opportunities in Indianapolis." />
          </label>
          <div className="save-row">
            <button className="button" type="submit">
              {saved ? (
                <>
                  <Check size={16} /> Saved
                </>
              ) : (
                "Save profile"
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
}: {
  brothers: Brother[]
  families: { name: string; symbol: string }[]
}) {
  const trees = [
    {
      family: families[0],
      big: brothers[0],
      littles: [brothers[2], brothers[4]],
    },
    {
      family: families[1],
      big: brothers[1],
      littles: [brothers[3], brothers[5]],
    },
    {
      family: families[2],
      big: brothers[2],
      littles: [brothers[0], brothers[5], brothers[3]],
    },
  ]
  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Chapter lineage"
        title="Alumni families"
        description="Every family is a living story—one generation mentoring the next."
      />
      <div className="family-grid">
        {trees.map((tree) => (
          <article className="member-card family-tree" key={tree.family.name}>
            <div className="family-title">
              <span>{tree.family.symbol}</span>
              <div>
                <h2>{tree.family.name}</h2>
                <p>{tree.littles.length + 1} family members</p>
              </div>
            </div>
            <div className="big-node">
              <Avatar name={tree.big.name} pos={tree.big.pos} imageUrl={tree.big.photoUrl} imageCrop={tree.big.photoCrop} />
              <h3>{tree.big.name}</h3>
              <span>Big · Class of {tree.big.year}</span>
            </div>
            <div className="branch">
              <span />
            </div>
            <div className="little-row">
              {tree.littles.map((l) => (
                <div className="little-node" key={l.name}>
                  <Avatar name={l.name} pos={l.pos} imageUrl={l.photoUrl} imageCrop={l.photoCrop} />
                  <h3>{l.name}</h3>
                  <span>Little · {l.year}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}

function BoardAdmin({
  role,
  brothers,
  families,
  events,
  onAddBrother,
  onAddFamily,
  onAddEvent,
}: {
  role: Exclude<Role, "public">
  brothers: Brother[]
  families: { name: string; symbol: string }[]
  events: EventItem[]
  onAddBrother: (brother: Brother) => void
  onAddFamily: (family: { name: string; symbol: string }) => void
  onAddEvent: (event: EventItem) => void
}) {
  const [tab, setTab] = useState("Points")
  const [syncing, setSyncing] = useState(false)
  const [lastSynced, setLastSynced] = useState("Today at 9:42 AM")
  const [familyName, setFamilyName] = useState("")
  const [familySymbol, setFamilySymbol] = useState("✦")
  const [newBrotherName, setNewBrotherName] = useState("")
  const [newBrotherMajor, setNewBrotherMajor] = useState("")
  const [newBrotherYear, setNewBrotherYear] = useState("")
  const [newBrotherEmail, setNewBrotherEmail] = useState("")
  const [newBrotherFamily, setNewBrotherFamily] = useState(families[0]?.name ?? "North Star")
  const [newEventName, setNewEventName] = useState("")
  const [newEventDate, setNewEventDate] = useState("2026-11-12")
  const [newEventTime, setNewEventTime] = useState("6:00 PM")
  const [newEventLocation, setNewEventLocation] = useState("")
  const [newEventType, setNewEventType] = useState<"Public" | "Internal">("Public")
  const spreadsheetUrl = "https://docs.google.com/spreadsheets/d/12KhdXXJl9qeehfWQKq2DyujEFx-LGOv1tsQU7nJX6xw/edit?usp=sharing"
  const internalCalendarUrl =
    "https://calendar.google.com/calendar/u/3?cid=a2FwaXB1cmR1ZUBnbWFpbC5jb20"

  const sync = () => {
    setSyncing(true)
    const nowText = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    })
    setTimeout(() => {
      setLastSynced(`Today at ${nowText}`)
      setSyncing(false)
    }, 1200)
  }

  if (!hasRequiredRole(role, "board")) {
    return <ForbiddenPage requiredRole="board" />
  }

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Board access"
        title="Chapter administration"
        description="Manage chapter records and keep the website in sync."
      />
      <section className="sync-bar">
        <div className="sync-icon">
          <RefreshCw size={20} />
        </div>
        <div>
          <strong>Chapter spreadsheet</strong>
          <span>
            {syncing ? "Syncing latest changes…" : `Last synced ${lastSynced}`}
          </span>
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
        <button className="button" onClick={sync} disabled={syncing} type="button">
          <RefreshCw size={15} className={syncing ? "spin" : ""} />{" "}
          {syncing ? "Syncing" : "Sync now"}
        </button>
      </section>
      <section className="member-card admin-card">
        <div className="admin-tabs">
          {["Points", "Member info responses", "Events"].map((t) => (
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
                  <th>Last updated</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {brothers.map((b, i) => (
                  <tr key={b.name}>
                    <td>
                      <Avatar name={b.name} pos={b.pos} imageUrl={b.photoUrl} imageCrop={b.photoCrop} />
                      <strong>{b.name}</strong>
                    </td>
                    <td>
                      {b.active ? (
                        <Tag tone="green">Active</Tag>
                      ) : (
                        <Tag tone="gray">Inactive</Tag>
                      )}
                    </td>
                    <td>
                      <input
                        aria-label={`${b.name} points`}
                        defaultValue={b.points}
                        type="number"
                      />
                    </td>
                    <td>{i < 2 ? "Today" : `${i + 1} days ago`}</td>
                    <td>
                      <button className="text-button">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-tab">
            <RefreshCw />
            <h3>{tab} syncs from the chapter spreadsheet</h3>
            <p>
              Use “Open spreadsheet” to review and edit this data, then sync
              your changes.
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
                onClick={() => {
                  if (!familyName.trim()) return
                  onAddFamily({
                    name: familyName.trim(),
                    symbol: familySymbol.trim() || "✦",
                  })
                  setFamilyName("")
                  setFamilySymbol("✦")
                }}
              >
                Add family
              </button>
            </div>
          </div>

          <div className="data-editor-panel">
            <h3>Add brother</h3>
            <div className="form-stack">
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
                onClick={() => {
                  if (!newBrotherName.trim()) return
                  onAddBrother({
                    memberId: `M${String(brothers.length + 1).padStart(3, "0")}`,
                    name: newBrotherName.trim(),
                    family: newBrotherFamily,
                    symbol: families.find((family) => family.name === newBrotherFamily)?.symbol ?? "✦",
                    major: newBrotherMajor.trim() || "TBD",
                    year: newBrotherYear.trim() || "TBD",
                    active: true,
                    points: 0,
                    pos: "50%",
                    schoolEmail: newBrotherEmail.trim() || `${newBrotherName.trim().toLowerCase().replace(/\s+/g, "")}@purdue.edu`,
                    personalEmail: "",
                    phone: "",
                  })
                  setNewBrotherName("")
                  setNewBrotherMajor("")
                  setNewBrotherYear("")
                  setNewBrotherEmail("")
                }}
              >
                Add brother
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
                placeholder="Date"
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
              />
              <input
                placeholder="Time"
                value={newEventTime}
                onChange={(e) => setNewEventTime(e.target.value)}
              />
              <input
                placeholder="Location"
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
                onClick={() => {
                  if (!newEventName.trim()) return
                  onAddEvent({
                    month: new Date(newEventDate).toLocaleString("en-US", { month: "short" }).toUpperCase(),
                    day: new Date(newEventDate).getDate().toString().padStart(2, "0"),
                    name: newEventName.trim(),
                    time: newEventTime.trim(),
                    place: newEventLocation.trim() || "Purdue University",
                    type: newEventType,
                    detail: "Added from the chapter data editor.",
                  })
                  setNewEventName("")
                  setNewEventLocation("")
                }}
              >
                Add event
              </button>
            </div>
          </div>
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
            <p>Roles are sourced from the Roles tab and sync every 5 minutes.</p>
          </div>
          <Tag tone="navy">Admin only</Tag>
        </div>
        <ul className="admin-list">
          <li>Public: public pages and APIs only.</li>
          <li>Brother: internal pages plus own profile editing.</li>
          <li>Board: chapter operations and board tooling.</li>
          <li>Admin: board access plus roles, settings, and sync controls.</li>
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

  useEffect(() => {
    let isMounted = true

    const loadPublicData = async () => {
      const [{ data: publicRows }, { data: publicEvents }] = await Promise.all([
        supabase.from("public_members").select("*"),
        supabase.from("events").select("*").eq("type", "Public"),
      ])

      if (!isMounted) return

      setBrothers((publicRows || []).map((row: any) => ({
        memberId: row.public_id,
        name: row.full_name,
        family: row.family || "Unassigned",
        symbol: row.symbol || "•",
        major: row.majors || "TBD",
        year: row.class_year || "TBD",
        active: String(row.status || "").toLowerCase() !== "alumni",
        points: 0,
        pos: "50%",
        schoolEmail: "",
        personalEmail: "",
        phone: "",
        photoUrl: "",
        bio: "",
      })))

      setEvents((publicEvents || []).map((row: any) => ({
        month: row.month || "",
        day: row.day || "",
        name: row.name,
        time: row.time || "",
        place: row.place || "",
        type: row.type,
        detail: row.detail || "",
      })))
    }

    const loadAuthenticatedData = async (session: any) => {
      if (!session) {
        setRole("public")
        setCurrentMemberId(null)
        setCurrentMemberName("Brother")
        await loadPublicData()
        return
      }

      const [{ data: roleRow }, { data: accountRow }, { data: directoryRows }, { data: familyRows }, { data: internalEvents }] = await Promise.all([
        supabase.from("roles").select("role,approved").eq("user_id", session.user.id).maybeSingle(),
        supabase.from("member_accounts").select("member_id").eq("user_id", session.user.id).maybeSingle(),
        supabase.from("member_directory").select("*"),
        supabase.from("families").select("name,symbol"),
        supabase.from("events").select("*"),
      ])

      if (!isMounted) return

      setBrothers(
        (directoryRows || []).map((row: any) => {
          return {
            memberId: row.member_id,
            name: row.display_name || row.full_name,
            family: row.family || "Unassigned",
            symbol: row.symbol || "•",
            major: row.majors || "TBD",
            year: row.class_year || row.graduation_date || "TBD",
            active: String(row.status || "").toLowerCase() !== "alumni",
            points: Number(row.points) || 0,
            pos: "50%",
            schoolEmail: row.school_email || "",
            personalEmail: "",
            phone: "",
            photoUrl: "",
            bio: row.bio || "",
          }
        }),
      )

      setFamilies((familyRows || []).map((row: any) => ({
        name: row.name,
        symbol: row.symbol || "•",
      })))

      setEvents((internalEvents || []).map((row: any) => ({
        month: row.month || "",
        day: row.day || "",
        name: row.name,
        time: row.time || "",
        place: row.place || "",
        type: row.type,
        detail: row.detail || "",
      })))

      const nextRole: Exclude<Role, "public"> = roleRow?.approved
        ? roleRow.role === "admin"
          ? "admin"
          : roleRow.role === "board"
            ? "board"
            : "brother"
        : "brother"

      setRole(nextRole)
      setCurrentMemberId(accountRow?.member_id || null)

      const ownRow = (directoryRows || []).find((row: any) => row.member_id === accountRow?.member_id)
      if (ownRow) setCurrentMemberName(ownRow.display_name || ownRow.full_name || "Brother")
    }

    void loadPublicData()

    supabase.auth.getSession().then(({ data }) => {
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

  const handleSaveBrother = (
    updates: Partial<Brother>,
    memberIdToUpdate: string | null = null,
  ) => {
    setBrothers((current) =>
      current.map((member) =>
        member.memberId === memberIdToUpdate ? { ...member, ...updates } : member,
      ),
    )

    if (memberIdToUpdate) {
      void supabase.from("profiles").update({
        preferred_name: updates.name,
        bio: updates.bio ?? updates.notes,
        personal_email: updates.personalEmail,
        phone: updates.phone,
        photo_crop: updates.photoCrop,
      }).eq("member_id", memberIdToUpdate)

      void supabase.from("members").update({
        preferred_name: updates.name,
        family: updates.family,
        majors: updates.major,
        graduation_date: updates.year,
        notes: updates.notes,
      }).eq("member_id", memberIdToUpdate)
    }
  }

  const handleAddBrother = (brother: Brother) => {
    setBrothers((current) => [...current, brother])
    void supabase.from("members").insert({
      member_id: brother.memberId,
      full_name: brother.name,
      family: brother.family,
      majors: brother.major,
      graduation_date: brother.year,
      email: brother.schoolEmail,
      status: "active",
      points: String(brother.points),
      preferred_name: brother.name,
      public_profile_consent: false,
    })
  }

  const handleAddFamily = (family: { name: string; symbol: string }) => {
    setFamilies((current) => [...current, family])
    void supabase.from("families").insert({ name: family.name, symbol: family.symbol })
  }

  const handleAddEvent = (event: EventItem) => {
    setEvents((current) => [...current, event])
    void supabase.from("events").insert({
      name: event.name,
      month: event.month,
      day: event.day,
      time: event.time,
      place: event.place,
      type: event.type,
      detail: event.detail,
    })
  }

  const publicContent = useMemo(() => {
    if (publicPage === "events") return <EventsPublic events={events} />
    if (publicPage === "brothers") return <BrothersPublic brothers={brothers} />
    if (publicPage === "contact") return <Contact />
    return <Home setPage={setPublicPage} events={events} values={seedValues} />
  }, [brothers, events, publicPage])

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
        }}
        brothers={brothers}
        families={families}
        events={events}
        memberId={currentMemberId}
        memberName={currentMemberName}
        onSaveBrother={handleSaveBrother}
        onAddBrother={handleAddBrother}
        onAddFamily={handleAddFamily}
        onAddEvent={handleAddEvent}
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
