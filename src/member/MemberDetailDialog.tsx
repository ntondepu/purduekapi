import { useEffect } from "react"
import { X } from "lucide-react"
import type { Brother } from "../data"
import { Avatar } from "../components/Brand"

export function MemberDetailDialog({
  member,
  onClose,
}: {
  member: Brother
  onClose: () => void
}) {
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
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close profile details"
        >
          <X size={19} />
        </button>
        <div className="member-detail-heading">
          <Avatar
            name={member.name}
            pos={member.pos}
            large
            imageUrl={member.photoUrl}
            imageCrop={member.photoCrop}
          />
          <div>
            <span className="eyebrow plain">Member profile</span>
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
          <p className="empty-state">
            No additional profile details have been shared.
          </p>
        )}
      </section>
    </div>
  )
}
