import { useState } from "react"
import { ArrowRight, Clock3, MapPin, Search } from "lucide-react"
import type { Brother, EventItem, MemberPage } from "../data"
import { hasRequiredRole, type Role } from "../security"
import { normalizeName } from "../lib/roster"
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
  const canSeePersonalContact = hasRequiredRole(role, "board")
  const displayName = memberName || "Brother"
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date())
  const filteredBrothers = brothers.filter((brother) =>
    normalizeName(
      `${brother.name} ${brother.major} ${brother.family} ${brother.year}`,
    ).includes(normalizeName(query)),
  )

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
              <div className="search-box">
                <Search size={15} aria-hidden="true" />
                <input
                  aria-label="Search brothers"
                  placeholder="Search brothers"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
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
                <p className="empty-state">No members match “{query}”.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
