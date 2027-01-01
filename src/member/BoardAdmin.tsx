import { useEffect, useState } from "react"
import { ArrowRight, ExternalLink, RefreshCw } from "lucide-react"
import type {
  Brother,
  EventItem,
  LineageAction,
  LineageEdge,
  MemberAdminDraft,
} from "../data"
import { hasRequiredRole, type Role } from "../security"
import { PRACTICE_AREA_SUGGESTIONS } from "../lib/practice"
import { Avatar, Tag } from "../components/Brand"
import { MemberHeading } from "./MemberHeading"
import { ForbiddenPage } from "./ForbiddenPage"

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
      <td>
        <Avatar
          name={brother.name}
          pos={brother.pos}
          imageUrl={brother.photoUrl}
          imageCrop={brother.photoCrop}
          className="avatar-sm"
        />
        <strong>{brother.name}</strong>
      </td>
      <td>{brother.status || "Unknown"}</td>
      <td>
        <input
          aria-label={`${brother.name} points`}
          min="0"
          step="1"
          type="number"
          value={points}
          onChange={(event) => setPoints(event.target.value)}
        />
      </td>
      <td>
        <button
          className="text-button"
          type="button"
          disabled={saving}
          onClick={() => void save()}
        >
          {saving ? "Saving…" : "Save points"}
        </button>
        {message && (
          <small className="row-message" role="status">
            {message}
          </small>
        )}
      </td>
    </tr>
  )
}

function MemberAdminRow({
  brother,
  families,
  interestsReady,
  onSave,
  onArchive,
}: {
  brother: Brother
  families: { name: string; symbol: string }[]
  interestsReady: boolean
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
    practiceInterest: brother.practiceInterest || "",
  }
  const [draft, setDraft] = useState(initialDraft)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  useEffect(
    () =>
      setDraft({
        name: brother.name,
        family: brother.family,
        major: brother.major,
        year: brother.year,
        schoolEmail: brother.schoolEmail,
        status: brother.status || "",
        points: brother.points,
        boardPosition: brother.boardPosition || "",
        committeeTeam: brother.committeeTeam || "",
        practiceInterest: brother.practiceInterest || "",
      }),
    [brother],
  )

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
      await onSave(brother.memberId, {
        ...draft,
        name: draft.name.trim(),
        family: draft.family.trim(),
      })
      setEditing(false)
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Member changes could not be saved.",
      )
    } finally {
      setSaving(false)
    }
  }

  const archive = async () => {
    if (
      !window.confirm(
        `Archive ${brother.name}? This keeps the roster record and can be reversed by changing its status.`,
      )
    )
      return
    setSaving(true)
    setError("")
    try {
      await onArchive(brother.memberId)
      setEditing(false)
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Member could not be archived.",
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <tr>
        <td>
          <Avatar
            name={brother.name}
            pos={brother.pos}
            imageUrl={brother.photoUrl}
            imageCrop={brother.photoCrop}
            className="avatar-sm"
          />
          <strong>{brother.name}</strong>
        </td>
        <td>{brother.status || "Status unknown"}</td>
        <td>{brother.boardPosition || "—"}</td>
        <td>{brother.committeeTeam || "—"}</td>
        <td>
          {brother.publicProfileConsent ? (
            <Tag tone="green">Opted in</Tag>
          ) : (
            <Tag tone="gray">Private</Tag>
          )}
        </td>
        <td>
          <button
            className="text-button"
            type="button"
            onClick={() => setEditing((current) => !current)}
          >
            {editing ? "Close" : "Edit"}
          </button>
        </td>
      </tr>
      {editing && (
        <tr className="member-edit-row">
          <td colSpan={6}>
            <form onSubmit={save}>
              <div className="member-admin-fields">
                <label>
                  Name
                  <input
                    value={draft.name}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, name: event.target.value }))
                    }
                  />
                </label>
                <label>
                  Family
                  <select
                    value={draft.family}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        family: event.target.value,
                      }))
                    }
                  >
                    {!families.some((family) => family.name === draft.family) && (
                      <option value={draft.family}>
                        {draft.family || "Choose family"}
                      </option>
                    )}
                    {families.map((family) => (
                      <option key={family.name} value={family.name}>
                        {family.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Major
                  <input
                    value={draft.major}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, major: event.target.value }))
                    }
                  />
                </label>
                <label>
                  Graduation / class year
                  <input
                    value={draft.year}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, year: event.target.value }))
                    }
                  />
                </label>
                <label>
                  School email
                  <input
                    type="email"
                    value={draft.schoolEmail}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        schoolEmail: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Status
                  <input
                    value={draft.status}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, status: event.target.value }))
                    }
                  />
                </label>
                <label>
                  Points
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={draft.points}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        points: Number(event.target.value),
                      }))
                    }
                  />
                </label>
                <label>
                  Board position
                  <input
                    value={draft.boardPosition}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        boardPosition: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Committee / team
                  <input
                    value={draft.committeeTeam}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        committeeTeam: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Practice interest
                  <input
                    list="admin-practice-area-suggestions"
                    placeholder="e.g. Constitutional Law"
                    value={draft.practiceInterest}
                    disabled={!interestsReady}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        practiceInterest: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>
              <datalist id="admin-practice-area-suggestions">
                {PRACTICE_AREA_SUGGESTIONS.map((area) => (
                  <option key={area} value={area} />
                ))}
              </datalist>
              {!interestsReady && (
                <p className="field-hint">
                  Run the member_interests migration in Supabase to enable
                  practice areas.
                </p>
              )}
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="member-edit-actions">
                <button className="button button-small" type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save member"}
                </button>
                <button
                  className="outline-button"
                  type="button"
                  disabled={saving}
                  onClick={() => void archive()}
                >
                  Archive member
                </button>
                <p>
                  Public consent is shown here but must not be changed by board
                  members.
                </p>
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
    if (!event.id)
      return setError("This event has no database ID and cannot be edited safely.")
    if (!name.trim() || !date || !time.trim() || !place.trim())
      return setError("Name, date, time, and location are required.")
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
      setError(
        caught instanceof Error ? caught.message : "Event could not be saved.",
      )
    } finally {
      setSaving(false)
    }
  }

  const cancel = async () => {
    if (
      !event.id ||
      !window.confirm(
        `Cancel “${event.name}”? This removes the event from the website database.`,
      )
    )
      return
    setSaving(true)
    setError("")
    try {
      await onCancel(event.id)
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Event could not be cancelled.",
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="event-admin-row">
      <div className="event-admin-summary">
        <div>
          <Tag tone={event.type === "Public" ? "blue" : "gray"}>{event.type}</Tag>
          <h3>{event.name}</h3>
          <p>
            {event.month} {event.day} · {event.time} · {event.place}
          </p>
        </div>
        <div className="event-admin-actions">
          <button
            type="button"
            className="text-button"
            onClick={() => setEditing((current) => !current)}
          >
            {editing ? "Close" : "Edit"}
          </button>
          <button
            type="button"
            className="text-button danger-link"
            disabled={saving || !event.id}
            onClick={() => void cancel()}
          >
            Cancel event
          </button>
        </div>
      </div>
      {editing && (
        <form className="event-admin-form" onSubmit={save}>
          <label>
            Event name
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
          <label>
            Time
            <input value={time} onChange={(event) => setTime(event.target.value)} />
          </label>
          <label>
            Location
            <input value={place} onChange={(event) => setPlace(event.target.value)} />
          </label>
          <label>
            Visibility
            <select
              value={type}
              onChange={(event) => setType(event.target.value as EventItem["type"])}
            >
              <option value="Internal">Internal</option>
              <option value="Public">Public</option>
            </select>
          </label>
          <label className="event-detail-field">
            Details
            <textarea
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button button-small" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save event"}
          </button>
        </form>
      )}
      {!editing && error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </article>
  )
}

export function BoardAdmin({
  role,
  brothers,
  families,
  lineage,
  events,
  interestsReady,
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
  interestsReady: boolean
  onAddBrother: (brother: Brother) => Promise<void>
  onUpdateBrother: (memberId: string, draft: MemberAdminDraft) => Promise<void>
  onArchiveBrother: (memberId: string) => Promise<void>
  onAddFamily: (family: { name: string; symbol: string }) => Promise<void>
  onAddEvent: (event: EventItem) => Promise<void>
  onUpdateEvent: (event: EventItem) => Promise<void>
  onDeleteEvent: (eventId: string) => Promise<void>
  onSetLineage: (
    bigMemberId: string,
    littleMemberId: string,
    action: LineageAction,
  ) => Promise<void>
}) {
  const [tab, setTab] = useState("Points")
  const [savingAction, setSavingAction] = useState<
    "family" | "brother" | "event" | "lineage" | null
  >(null)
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
  const [newBrotherPractice, setNewBrotherPractice] = useState("")
  const [newEventName, setNewEventName] = useState("")
  const [newEventDate, setNewEventDate] = useState(new Date().toISOString().slice(0, 10))
  const [newEventTime, setNewEventTime] = useState("")
  const [newEventLocation, setNewEventLocation] = useState("")
  const [newEventType, setNewEventType] = useState<"Public" | "Internal">("Internal")
  const [bigMemberId, setBigMemberId] = useState("")
  const [littleMemberId, setLittleMemberId] = useState("")
  const spreadsheetUrl =
    "https://docs.google.com/spreadsheets/d/12KhdXXJl9qeehfWQKq2DyujEFx-LGOv1tsQU7nJX6xw/edit?usp=sharing"
  const internalCalendarUrl =
    "https://calendar.google.com/calendar/u/3?cid=a2FwaXB1cmR1ZUBnbWFpbC5jb20"

  const submitFamily = async () => {
    if (!familyName.trim()) return setActionError("Enter a family name.")
    setSavingAction("family")
    setActionError("")
    setActionSuccess("")
    try {
      await onAddFamily({
        name: familyName.trim(),
        symbol: familySymbol.trim() || "✦",
      })
      setFamilyName("")
      setFamilySymbol("✦")
      setActionSuccess("Family added to the chapter database.")
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Family could not be saved.",
      )
    } finally {
      setSavingAction(null)
    }
  }

  const submitBrother = async () => {
    const memberId = newBrotherId.trim().toUpperCase()
    if (!/^KAPI-\d{3}$/.test(memberId))
      return setActionError("Use the existing roster ID format, such as KAPI-015.")
    if (!newBrotherName.trim() || !newBrotherEmail.trim() || !newBrotherFamily) {
      return setActionError(
        "Name, school email, and family are required. Use the actual roster email; no placeholder values are generated.",
      )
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
        practiceInterest: newBrotherPractice.trim(),
      })
      setNewBrotherId("")
      setNewBrotherName("")
      setNewBrotherMajor("")
      setNewBrotherYear("")
      setNewBrotherEmail("")
      setNewBrotherPractice("")
      setActionSuccess("Member record added to Supabase.")
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Member could not be saved.",
      )
    } finally {
      setSavingAction(null)
    }
  }

  const submitEvent = async () => {
    if (
      !newEventName.trim() ||
      !newEventDate ||
      !newEventTime.trim() ||
      !newEventLocation.trim()
    ) {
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
      setActionSuccess(
        "Event added to the chapter database. Google Calendar is not automatically updated.",
      )
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Event could not be saved.",
      )
    } finally {
      setSavingAction(null)
    }
  }

  const submitLineage = async () => {
    const big = bigMemberId || brothers[0]?.memberId || ""
    const little =
      littleMemberId ||
      brothers.find((member) => member.memberId !== big)?.memberId ||
      ""
    if (!big || !little)
      return setActionError("Select both members for this relationship.")
    setSavingAction("lineage")
    setActionError("")
    setActionSuccess("")
    try {
      await onSetLineage(big, little, "add")
      setActionSuccess("Big/Little relationship saved.")
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Relationship could not be saved.",
      )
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
      setActionError(
        error instanceof Error
          ? error.message
          : "Relationship could not be removed.",
      )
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
      <section className="source-bar">
        <div className="source-icon">
          <RefreshCw size={19} aria-hidden="true" />
        </div>
        <div>
          <strong>Chapter data source</strong>
          <span>
            Website records load from Supabase; spreadsheet changes do not sync
            automatically.
          </span>
        </div>
        <button
          className="outline-button"
          type="button"
          onClick={() => window.open(spreadsheetUrl, "_blank", "noopener,noreferrer")}
        >
          <ExternalLink size={15} aria-hidden="true" /> Open spreadsheet
        </button>
        <button
          className="outline-button"
          type="button"
          onClick={() => window.open(internalCalendarUrl, "_blank", "noopener,noreferrer")}
        >
          <ExternalLink size={15} aria-hidden="true" /> Open chapter calendar
        </button>
      </section>
      <section className="member-card admin-card">
        <div className="admin-tabs" role="tablist" aria-label="Administration views">
          {["Points", "Members", "Events", "Member info responses"].map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={tab === option}
              className={tab === option ? "is-active" : ""}
              onClick={() => setTab(option)}
            >
              {option}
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
                        practiceInterest: member.practiceInterest || "",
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
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Status</th>
                  <th>Board position</th>
                  <th>Committee</th>
                  <th>Public consent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {brothers.map((brother) => (
                  <MemberAdminRow
                    key={brother.memberId}
                    brother={brother}
                    families={families}
                    interestsReady={interestsReady}
                    onSave={onUpdateBrother}
                    onArchive={onArchiveBrother}
                  />
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === "Events" ? (
          <div className="event-admin-list">
            <div className="integration-note">
              Website events are stored in Supabase. Google Calendar
              synchronization is not configured.
            </div>
            {events.length ? (
              events.map((event) => (
                <EventAdminRow
                  key={event.id || `${event.name}-${event.day}`}
                  event={event}
                  onSave={onUpdateEvent}
                  onCancel={onDeleteEvent}
                />
              ))
            ) : (
              <p className="empty-state" style={{ padding: "18px" }}>
                No events are stored yet. Add one with the form below.
              </p>
            )}
          </div>
        ) : (
          <div className="empty-tab">
            <RefreshCw />
            <h3>{tab} integration is not configured</h3>
            <p>
              This view is not connected to the spreadsheet API. The link above
              opens the external file only.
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
        {actionError && (
          <p className="form-error" role="alert">
            {actionError}
          </p>
        )}
        {actionSuccess && (
          <p className="form-success" role="status">
            {actionSuccess}
          </p>
        )}

        <div className="data-editor-grid">
          <div className="data-editor-panel">
            <h3>Add family</h3>
            <div className="form-stack">
              <input
                aria-label="Family name"
                placeholder="Family name"
                value={familyName}
                onChange={(event) => setFamilyName(event.target.value)}
              />
              <input
                aria-label="Family symbol"
                placeholder="Symbol (✦, ◆, ●, ▲)"
                value={familySymbol}
                onChange={(event) => setFamilySymbol(event.target.value)}
              />
              <button
                className="button button-small"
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
                onChange={(event) => setNewBrotherId(event.target.value)}
                aria-label="Roster member ID"
              />
              <input
                placeholder="Brother name"
                aria-label="Brother name"
                value={newBrotherName}
                onChange={(event) => setNewBrotherName(event.target.value)}
              />
              <input
                placeholder="Major"
                aria-label="Major"
                value={newBrotherMajor}
                onChange={(event) => setNewBrotherMajor(event.target.value)}
              />
              <input
                placeholder="Class year"
                aria-label="Class year"
                value={newBrotherYear}
                onChange={(event) => setNewBrotherYear(event.target.value)}
              />
              <input
                placeholder="School email"
                aria-label="School email"
                value={newBrotherEmail}
                onChange={(event) => setNewBrotherEmail(event.target.value)}
              />
              <input
                placeholder="Practice interest (optional)"
                aria-label="Practice interest"
                list="admin-practice-area-suggestions"
                value={newBrotherPractice}
                disabled={!interestsReady}
                onChange={(event) => setNewBrotherPractice(event.target.value)}
              />
              <select
                aria-label="Family"
                value={newBrotherFamily}
                onChange={(event) => setNewBrotherFamily(event.target.value)}
              >
                {families.map((family) => (
                  <option key={family.name} value={family.name}>
                    {family.name}
                  </option>
                ))}
              </select>
              <button
                className="button button-small"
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
                aria-label="Event name"
                value={newEventName}
                onChange={(event) => setNewEventName(event.target.value)}
              />
              <input
                aria-label="Event date"
                type="date"
                value={newEventDate}
                onChange={(event) => setNewEventDate(event.target.value)}
              />
              <input
                placeholder="Time"
                aria-label="Event time"
                value={newEventTime}
                onChange={(event) => setNewEventTime(event.target.value)}
              />
              <input
                placeholder="Location"
                aria-label="Event location"
                value={newEventLocation}
                onChange={(event) => setNewEventLocation(event.target.value)}
              />
              <select
                aria-label="Event visibility"
                value={newEventType}
                onChange={(event) =>
                  setNewEventType(event.target.value as "Public" | "Internal")
                }
              >
                <option value="Public">Public</option>
                <option value="Internal">Internal</option>
              </select>
              <button
                className="button button-small"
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
            <p>
              Changes write to Supabase lineage. Self-links, duplicates, and
              cycles are rejected.
            </p>
          </div>
        </div>
        <div className="lineage-admin-form">
          <label>
            Big
            <select
              value={bigMemberId || brothers[0]?.memberId || ""}
              onChange={(event) => setBigMemberId(event.target.value)}
            >
              {brothers.map((member) => (
                <option key={member.memberId} value={member.memberId}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Little
            <select
              value={
                littleMemberId ||
                brothers.find(
                  (member) =>
                    member.memberId !== (bigMemberId || brothers[0]?.memberId),
                )?.memberId ||
                ""
              }
              onChange={(event) => setLittleMemberId(event.target.value)}
            >
              {brothers.map((member) => (
                <option key={member.memberId} value={member.memberId}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button"
            type="button"
            disabled={savingAction !== null || brothers.length < 2}
            onClick={() => void submitLineage()}
          >
            {savingAction === "lineage" ? "Saving…" : "Add relationship"}
          </button>
        </div>
        <div className="lineage-admin-list">
          {lineage.map((edge) => {
            const big = brothers.find((member) => member.memberId === edge.bigMemberId)
            const little = brothers.find(
              (member) => member.memberId === edge.littleMemberId,
            )
            return (
              <div
                className="lineage-admin-item"
                key={`${edge.bigMemberId}:${edge.littleMemberId}`}
              >
                <span>
                  {big?.name || edge.bigMemberId}{" "}
                  <ArrowRight size={14} aria-hidden="true" />{" "}
                  {little?.name || edge.littleMemberId}
                </span>
                <button
                  className="text-button danger-link"
                  type="button"
                  disabled={savingAction !== null}
                  onClick={() => void removeLineage(edge)}
                >
                  Remove
                </button>
              </div>
            )
          })}
          {lineage.length === 0 && (
            <p className="empty-state">No Big/Little relationships are loaded.</p>
          )}
        </div>
      </section>
    </main>
  )
}
