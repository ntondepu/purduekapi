import { Clock3, MapPin } from "lucide-react"
import type { EventItem } from "../data"
import { Tag } from "./Brand"

export function EventRow({ event }: { event: EventItem }) {
  return (
    <article className="event-row">
      <div className="event-date">
        <span>{event.month}</span>
        <strong>{event.day}</strong>
      </div>
      <div className="event-main">
        <Tag tone={event.type === "Public" ? "blue" : "gray"}>
          {event.type === "Public" ? "Open to all" : "Internal only"}
        </Tag>
        <h3>{event.name}</h3>
        {event.detail && <p>{event.detail}</p>}
      </div>
      <div className="event-meta">
        <span>
          <Clock3 size={15} aria-hidden="true" />
          {event.time}
        </span>
        <span>
          <MapPin size={15} aria-hidden="true" />
          {event.place}
        </span>
      </div>
    </article>
  )
}
