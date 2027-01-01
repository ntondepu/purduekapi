import { useState } from "react"
import { ExternalLink } from "lucide-react"
import type { EventItem } from "../data"
import { EventRow } from "../components/EventRow"
import { MemberHeading } from "./MemberHeading"

export function InternalEvents({ events }: { events: EventItem[] }) {
  const [filter, setFilter] = useState("All")
  const internalCalendarUrl =
    "https://calendar.google.com/calendar/u/3?cid=a2FwaXB1cmR1ZUBnbWFpbC5jb20"
  const shown =
    filter === "All" ? events : events.filter((event) => event.type === filter)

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
            onClick={() =>
              window.open(internalCalendarUrl, "_blank", "noopener,noreferrer")
            }
          >
            <ExternalLink size={15} aria-hidden="true" /> Open chapter calendar
          </button>
        }
      />
      <section className="member-card">
        <div className="filter-row" role="group" aria-label="Filter events">
          {["All", "Public", "Internal"].map((option) => (
            <button
              type="button"
              key={option}
              className={filter === option ? "is-active" : ""}
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
            >
              {option === "Internal" ? "Internal only" : option}
            </button>
          ))}
        </div>
        <div className="event-list internal-events">
          {shown.length ? (
            shown.map((event) => (
              <EventRow event={event} key={event.id || event.name} />
            ))
          ) : (
            <p className="empty-state">No events are stored for this filter.</p>
          )}
        </div>
      </section>
    </main>
  )
}
