import { useState } from "react"
import { Check, LockKeyhole } from "lucide-react"
import type { Brother } from "../data"
import { hasRequiredRole, type Role } from "../security"
import { PRACTICE_AREA_SUGGESTIONS } from "../lib/practice"
import { Avatar, Tag } from "../components/Brand"
import { MemberHeading } from "./MemberHeading"

export function Profile({
  role,
  brother,
  families,
  interestsReady,
  onSave,
}: {
  role: Exclude<Role, "public">
  brother: Brother
  families: { name: string; symbol: string }[]
  interestsReady: boolean
  onSave: (updates: Partial<Brother>, photoFile?: File | null) => Promise<void>
}) {
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [photoFile, setPhotoFile] = useState<File | null>(null)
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
    if (!file.type.startsWith("image/")) {
      setSaveError("Choose an image file to update your profile photo.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setSaveError("Choose an image smaller than 5 MB.")
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || "")
      setPhotoPreview(result)
      setPhotoCrop({ zoom: 1.2, x: 50, y: 50 })
      setPhotoFile(file)
      setSaveError("")
    }
    reader.readAsDataURL(file)
  }

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Member record"
        title="My profile"
        description="Update your preferred name, contact details, bio, and photo. Roster-managed fields are read-only here."
      />
      <form
        className="member-card profile-form"
        onSubmit={async (event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          const updates: Partial<Brother> = {
            name: String(form.get("full_name") ?? brother.name),
            personalEmail: String(form.get("personal_email") ?? brother.personalEmail),
            phone: String(form.get("phone") ?? brother.phone),
            photoCrop,
            bio: String(form.get("notes") ?? brother.bio ?? ""),
            practiceInterest: String(
              form.get("practice_interest") ?? brother.practiceInterest ?? "",
            ).trim(),
          }
          setSaving(true)
          setSaveError("")
          setSaved(false)
          try {
            await onSave(updates, photoFile)
            setPhotoFile(null)
            setSaved(true)
            window.setTimeout(() => setSaved(false), 2500)
          } catch (error) {
            setSaveError(
              error instanceof Error ? error.message : "Unable to save profile changes.",
            )
          } finally {
            setSaving(false)
          }
        }}
      >
        <div className="profile-side">
          <Avatar
            name={brother.name}
            pos={brother.pos}
            imageUrl={photoPreview || brother.photoUrl}
            imageCrop={photoCrop}
            shape="portrait"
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
                onChange={(event) =>
                  setPhotoCrop((current) => ({
                    ...current,
                    zoom: Number(event.target.value),
                  }))
                }
              />
            </label>
            <label>
              Horizontal
              <input
                type="range"
                min="0"
                max="100"
                value={photoCrop.x}
                onChange={(event) =>
                  setPhotoCrop((current) => ({
                    ...current,
                    x: Number(event.target.value),
                  }))
                }
              />
            </label>
            <label>
              Vertical
              <input
                type="range"
                min="0"
                max="100"
                value={photoCrop.y}
                onChange={(event) =>
                  setPhotoCrop((current) => ({
                    ...current,
                    y: Number(event.target.value),
                  }))
                }
              />
            </label>
          </div>
          <div className="standing">
            <span>Your standing</span>
            <div>
              <Tag tone={brother.active ? "green" : "gray"}>
                {brother.status || "Status unknown"}
              </Tag>
              <strong>{brother.points} points</strong>
            </div>
          </div>
        </div>
        <div className="form-fields">
          <div className="field-grid">
            <Field
              label="Preferred name"
              scope="Private"
              name="full_name"
              defaultValue={brother.name}
            />
            <label className="field">
              <span>
                Family <Tag tone="gray">Roster</Tag>
              </span>
              <select name="family" defaultValue={brother.family} disabled>
                {families.map((family) => (
                  <option key={family.name} value={family.name}>
                    {family.name}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="Major"
              scope="Private"
              name="major"
              defaultValue={brother.major}
              disabled
            />
            <Field
              label="School email"
              name="school_email"
              defaultValue={brother.schoolEmail}
              type="email"
              disabled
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
            <Field
              label="Graduation date"
              scope="Private"
              name="grad_date"
              defaultValue={brother.year}
              disabled
            />
            <label className="field">
              <span>
                Practice interest <Tag tone="blue">Public</Tag>
              </span>
              <input
                name="practice_interest"
                list="practice-area-suggestions"
                defaultValue={brother.practiceInterest || ""}
                placeholder="e.g. Constitutional Law"
                disabled={!interestsReady}
              />
              {!interestsReady && (
                <small className="field-hint">
                  Run the member_interests migration in Supabase to enable
                  practice areas.
                </small>
              )}
            </label>
          </div>
          <datalist id="practice-area-suggestions">
            {PRACTICE_AREA_SUGGESTIONS.map((area) => (
              <option key={area} value={area} />
            ))}
          </datalist>
          <label className="field">
            <span>
              Bio <Tag tone="navy">Private</Tag>
            </span>
            <textarea name="notes" defaultValue={brother.bio || ""} />
          </label>
          {saveError && (
            <p className="form-error" role="alert">
              {saveError}
            </p>
          )}
          <div className="save-row">
            <button className="button" type="submit" disabled={saving}>
              {saved ? (
                <>
                  <Check size={16} aria-hidden="true" /> Saved
                </>
              ) : saving ? (
                "Saving…"
              ) : (
                "Save profile"
              )}
            </button>
            <p>
              <LockKeyhole size={14} aria-hidden="true" /> Private details are
              only visible to board and admin users.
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
