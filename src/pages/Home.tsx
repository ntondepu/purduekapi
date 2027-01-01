import { ArrowRight } from "lucide-react"
import type { EventItem, PublicPage } from "../data"
import { EventRow } from "../components/EventRow"

export function Home({
  setPage,
  events,
  values,
}: {
  setPage: (p: PublicPage) => void
  events: EventItem[]
  values: { n: string; title: string; text: string }[]
}) {
  const publicEvents = events.filter((event) => event.type === "Public")

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Kappa Alpha Pi · Purdue University</span>
          <h1>
            Purpose in <span className="nowrap">our work.</span>
            <br />
            <em>Brotherhood</em> <span className="nowrap">for life.</span>
          </h1>
          <p>
            Kappa Alpha Pi develops thoughtful leaders for law and public
            service—grounded in character, strengthened by community, and ready
            to make a difference.
          </p>
          <div className="hero-actions">
            <button className="button" onClick={() => setPage("recruitment")}>
              Explore recruitment <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button className="text-button" onClick={() => setPage("brothers")}>
              Meet the executive board{" "}
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="hero-meta">
            <strong>Building Purdue&apos;s next generation</strong>
            <span>of advocates, leaders, and public servants.</span>
          </div>
        </div>
        <figure className="hero-figure">
          <img
            src="/assets/kapi-brothers.png"
            alt="Kappa Alpha Pi brothers together on Purdue's campus"
          />
          <figcaption className="hero-caption">
            The brotherhood at Purdue.
            <em>West Lafayette, Indiana</em>
          </figcaption>
        </figure>
      </section>

      <section className="section values">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">What we stand for</span>
              <h2>
                Values that guide us,
                <br />
                on campus and beyond.
              </h2>
            </div>
            <p>
              Our chapter is a place to grow—intellectually, professionally,
              and personally—alongside people who expect the best from one
              another.
            </p>
          </div>
          <div className="values-grid">
            {values.map((value) => (
              <article className="value" key={value.title}>
                <span className="value-index">{value.n}</span>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section events-band">
        <div className="container">
          <div className="section-title-row">
            <div>
              <span className="eyebrow">Chapter calendar</span>
              <h2>Upcoming events</h2>
            </div>
            <button className="text-button" onClick={() => setPage("events")}>
              View all events <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
          {publicEvents.length === 0 ? (
            <div className="recruit-empty">
              No public events are listed right now.{" "}
              <a href="mailto:kapipurdue@gmail.com?subject=KAPi%20Purdue%20event%20inquiry">
                Ask the chapter about upcoming programs.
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

      <section className="cta-band">
        <div className="container">
          <span className="eyebrow light">Find your people</span>
          <h2>
            A foundation for wherever <em>your path</em> leads.
          </h2>
          <p>Meet the brothers building Kappa Alpha Pi at Purdue.</p>
          <div className="cta-actions">
            <button
              className="button button-white"
              onClick={() => setPage("recruitment")}
            >
              Start your recruitment journey{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <a
              className="text-button light"
              href="mailto:kapipurdue@gmail.com?subject=KAPi%20Purdue%20recruitment%20inquiry"
            >
              Email the chapter <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
