import { useState } from "react"
import { ArrowRight, Clock3, MapPin, Search } from "lucide-react"
import type { Brother, EventItem, MemberPage } from "../data"
import { hasRequiredRole, type Role } from "../security"
import { isAlumniStatus, normalizeName } from "../lib/roster"
import {
  graduationYearOptions,
  matchesPracticeFilters,
  normalizePracticeInterest,
  practiceInterestOptions,
} from "../lib/practice"
import { Avatar, Crest, FamilyMark, Tag } from "../components/Brand"
import { MemberHeading } from "./MemberHeading"

export function Dashboard({
  setPage,
  role,
  brothers,
  events,
  memberName,
  member,
}: {
  setPage: (p: MemberPage) => void
  role: Exclude<Role, "public">
  brothers: Brother[]
  events: EventItem[]
  memberName: string
  member: Brother | null
}) {
  const [query, setQuery] = useState("")
  const [practiceFilter, setPracticeFilter] = useState("all")
  const [graduationFilter, setGraduationFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const canSeePersonalContact = hasRequiredRole(role, "board")
  const displayName = memberName || "Brother"
  const practiceOptions = practiceInterestOptions(brothers)
  const graduationOptions = graduationYearOptions(brothers)
  const hasActiveFilters =
    practiceFilter !== "all" || graduationFilter !== "all" || statusFilter !== "all"
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date())
  const filteredBrothers = brothers.filter((brother) => {
    if (statusFilter === "active" && !brother.active) return false
    if (statusFilter === "alumni" && !isAlumniStatus(brother.status)) return false
    if (!matchesPracticeFilters(brother, practiceFilter, graduationFilter)) {
      return false
    }
    return normalizeName(
      `${brother.name} ${brother.major} ${brother.family} ${brother.year} ${normalizePracticeInterest(brother.practiceInterest)}`,
    ).includes(normalizeName(query))
  })

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow={todayLabel}
        title={`Welcome back, ${displayName.split(" ")[0] || "brother"}.`}
        description="Here’s what’s happening around the chapter."
        action={
          <button className="button" onClick={() => setPage("profile")}>
            Update my profile <ArrowRight size={15} aria-hidden="true" />
          </button>
        }
      />

      <div className="dashboard-grid">
        {member && (
          <aside className="dashboard-aside">
            <section className="id-card" aria-label="Your member record">
              <div className="id-card-top">
                <Crest light size="sm" />
                <span>Member record</span>
              </div>
              <Avatar
                name={member.name}
                pos={member.pos}
                imageUrl={member.photoUrl}
                imageCrop={member.photoCrop}
                large
              />
              <h2>{member.name}</h2>
              <p className="id-card-meta">
                {[member.year, member.family ? `${member.family} family` : ""]
                  .filter(Boolean)
                  .join(" · ") || "Chapter member"}
              </p>
              <dl className="id-stats">
                <div>
                  <dt>Standing</dt>
                  <dd>{member.status || "—"}</dd>
                </div>
                <div>
                  <dt>Points</dt>
                  <dd>{member.points}</dd>
                </div>
                <div>
                  <dt>Family</dt>
                  <dd>
                    <span className="symbol-inline">
                      <FamilyMark symbol={member.symbol} size={12} />
                    </span>
                    {member.family}
                  </dd>
                </div>
                {member.boardPosition && (
                  <div>
                    <dt>Board</dt>
                    <dd>{member.boardPosition}</dd>
                  </div>
                )}
                {member.committeeTeam && (
                  <div>
                    <dt>Committee</dt>
                    <dd>{member.committeeTeam}</dd>
                  </div>
                )}
              </dl>
              <button
                className="button button-white button-small"
                onClick={() => setPage("profile")}
              >
                View my profile <ArrowRight size={14} aria-hidden="true" />
              </button>
            </section>
          </aside>
        )}

        <div className="dashboard-main">
          <section className="member-card">
            <div className="card-heading">
              <div>
                <h2>Chapter agenda</h2>
                <p>Your next four events.</p>
              </div>
              <button className="text-button" onClick={() => setPage("events")}>
                Full calendar <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
            {events.length === 0 ? (
              <p className="empty-state">No events are on the chapter calendar yet.</p>
            ) : (
              <div className="agenda">
                {events.slice(0, 4).map((event) => (
                  <div className="agenda-row" key={event.id || event.name}>
                    <div className="mini-date">
                      <span>{event.month}</span>
                      <strong>{event.day}</strong>
                    </div>
                    <div>
                      <h3>{event.name}</h3>
                      <p>
                        <Clock3 size={13} aria-hidden="true" /> {event.time}{" "}
                        <i>·</i> <MapPin size={13} aria-hidden="true" />{" "}
                        {event.place}
                      </p>
                    </div>
                    <Tag tone={event.type === "Public" ? "blue" : "gray"}>
                      {event.type}
                    </Tag>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="member-card">
            <div className="card-heading">
              <div>
                <h2>Brother directory</h2>
                <p>Current chapter members and standing.</p>
              </div>
            </div>
            <div className="filter-bar">
              <div className="search-box directory-search">
                <Search size={15} aria-hidden="true" />
                <input
                  aria-label="Search brothers"
                  placeholder="Search brothers"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <label className="filter-select">
                <span>Practice area</span>
                <select
                  value={practiceFilter}
                  onChange={(event) => setPracticeFilter(event.target.value)}
                >
                  <option value="all">All practice areas</option>
                  {practiceOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="filter-select">
                <span>Graduation year</span>
                <select
                  value={graduationFilter}
                  onChange={(event) => setGraduationFilter(event.target.value)}
                >
                  <option value="all">All years</option>
                  {graduationOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="filter-select">
                <span>Standing</span>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">All members</option>
                  <option value="active">Active</option>
                  <option value="alumni">Alumni</option>
                </select>
              </label>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="text-button filter-clear"
                  onClick={() => {
                    setPracticeFilter("all")
                    setGraduationFilter("all")
                    setStatusFilter("all")
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
            <div className="directory-grid">
              {filteredBrothers.map((brother) => (
                <article
                  className="directory-card"
                  key={brother.memberId || brother.name}
                >
                  <Avatar
                    name={brother.name}
                    pos={brother.pos}
                    imageUrl={brother.photoUrl}
                    imageCrop={brother.photoCrop}
                  />
                  <h3>{brother.name}</h3>
                  <p>
                    {[brother.major, brother.year].filter(Boolean).join(" · ") ||
                      "Member details not provided"}
                  </p>
                  {brother.practiceInterest && (
                    <p className="member-interest">{brother.practiceInterest}</p>
                  )}
                  {brother.schoolEmail && <p>{brother.schoolEmail}</p>}
                  {canSeePersonalContact && brother.personalEmail && (
                    <p>{brother.personalEmail}</p>
                  )}
                  {canSeePersonalContact && brother.phone && <p>{brother.phone}</p>}
                  <div>
                    {brother.active ? (
                      <>
                        <Tag tone="green">Active</Tag>
                        <strong>{brother.points} pts</strong>
                      </>
                    ) : (
                      <Tag tone="gray">
                        {brother.status || "Status unknown"}
                      </Tag>
                    )}
                  </div>
                </article>
              ))}
              {filteredBrothers.length === 0 && (
                <p className="empty-state">
                  {query.trim()
                    ? `No members match “${query.trim()}”.`
                    : "No members match these filters."}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
