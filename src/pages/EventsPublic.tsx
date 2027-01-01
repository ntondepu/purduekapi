import { ArrowRight, CalendarDays } from "lucide-react"
import type { EventItem } from "../data"
import { EventRow } from "../components/EventRow"

export function EventsPublic({ events }: { events: EventItem[] }) {
  const publicEvents = events.filter((event) => event.type === "Public")

  return (
    <main className="page-main">
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">On the calendar</span>
          <h1>
            Chapter <em>events.</em>
          </h1>
          <p>Public programs and events shared by the chapter.</p>
        </div>
      </section>
      <section className="page-section">
        <div className="container">
          {publicEvents.length === 0 ? (
            <div className="empty-panel">
              <CalendarDays size={30} aria-hidden="true" />
              <h2>No public events right now.</h2>
              <p>
                There are no public events to display at this time. For chapter
                event questions, contact the Purdue chapter.
              </p>
              <a
                className="button"
                href="mailto:kapipurdue@gmail.com?subject=KAPi%20Purdue%20event%20inquiry"
              >
                Ask about events <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          ) : (
            <div className="event-list">
              {publicEvents.map((event) => (
                <EventRow event={event} key={event.id || event.name} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
