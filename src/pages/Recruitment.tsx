import { ArrowRight } from "lucide-react"
import type { EventItem, PublicPage } from "../data"
import { EventRow } from "../components/EventRow"
import { InstagramIcon, LinkedInIcon } from "../components/Brand"

export function Recruitment({
  setPage,
  events,
  values,
}: {
  setPage: (p: PublicPage) => void
  events: EventItem[]
  values: { n: string; title: string; text: string }[]
}) {
  const publicEvents = events.filter((event) => event.type === "Public")
  const inquiryLink =
    "mailto:kapipurdue@gmail.com?subject=KAPi%20Purdue%20recruitment%20inquiry"

  return (
    <main className="page-main">
      <section className="page-hero">
        <div className="container page-hero-split">
          <div>
            <span className="eyebrow">Recruitment</span>
            <h1>
              Begin something <em>lasting.</em>
            </h1>
            <p>
              Kappa Alpha Pi welcomes Purdue students drawn to law, public
              service, and a brotherhood that extends well beyond graduation.
              Come meet the chapter and see where you fit.
            </p>
            <div className="page-hero-actions">
              <a className="button" href={inquiryLink}>
                Email the chapter <ArrowRight size={16} aria-hidden="true" />
              </a>
              <button className="text-button" onClick={() => setPage("brothers")}>
                Meet the executive board{" "}
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
          <figure className="photo-frame">
            <img
              src="/assets/kapi-brothers.png"
              alt="Kappa Alpha Pi brothers together on Purdue's campus in autumn"
            />
            <figcaption>The chapter at Purdue · West Lafayette, Indiana</figcaption>
          </figure>
        </div>
      </section>

      <section className="recruit-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">What we look for</span>
              <h2>
                Character first.
                <br />
                Then commitment.
              </h2>
            </div>
            <p>
              We look for students who are curious about the law and public
              service, willing to serve, and ready to invest in a brotherhood
              that lasts well beyond graduation.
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

      <section className="recruit-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">How recruitment works</span>
              <h2>
                Three ways to
                <br />
                get to know us.
              </h2>
            </div>
            <p>
              There is no formal application portal here. Recruitment happens
              in person, at chapter events, and over email with the officers.
            </p>
          </div>
          <div className="steps-grid">
            <article className="step">
              <span className="step-num">01</span>
              <h3>Come to an open event</h3>
              <p>
                Public programs on the chapter calendar are open to all. They
                are the easiest place to meet brothers and see how the chapter
                works.
              </p>
            </article>
            <article className="step">
              <span className="step-num">02</span>
              <h3>Start a conversation</h3>
              <p>
                Send a note to kapipurdue@gmail.com. Tell us what draws you to
                law and public service, and we will follow up with next steps.
              </p>
            </article>
            <article className="step">
              <span className="step-num">03</span>
              <h3>Meet the brothers</h3>
              <p>
                Spend time with the chapter, learn about our families and
                committees, and decide together whether Kappa Alpha Pi is the
                right fit.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="statement-band">
        <div className="container">
          <span className="eyebrow light">Our purpose</span>
          <p className="statement-text">
            Kappa Alpha Pi develops thoughtful leaders for law and public
            service—<em>grounded in character</em>, strengthened by community,
            and ready to make a difference.
          </p>
        </div>
      </section>

      <section className="recruit-section">
        <div className="container">
          <div className="section-title-row">
            <div>
              <span className="eyebrow">On the calendar</span>
              <h2>Upcoming ways to meet us</h2>
            </div>
            <button className="text-button" onClick={() => setPage("events")}>
              View all events <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
          {publicEvents.length === 0 ? (
            <div className="recruit-empty">
              No public events are listed right now. Email{" "}
              <a href={inquiryLink}>kapipurdue@gmail.com</a> and the chapter will
              share the next opportunity to meet.
            </div>
          ) : (
            <div className="event-list">
              {publicEvents.map((event) => (
                <EventRow event={event} key={event.id || event.name} />
              ))}
            </div>
          )}
          <div className="contact-strip">
            <a className="button" href={inquiryLink}>
              Ask about recruitment <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a
              className="contact-social-link"
              href="https://www.instagram.com/purduekapi/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <InstagramIcon size={15} /> @purduekapi
            </a>
            <a
              className="contact-social-link"
              href="https://www.linkedin.com/company/purduekapi/home/?viewAsMember=true"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkedInIcon size={15} /> KAPi Purdue on LinkedIn
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
