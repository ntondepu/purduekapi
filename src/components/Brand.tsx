import type { ReactNode } from "react"

export function Crest({
  light = false,
  size = "md",
}: {
  light?: boolean
  size?: "sm" | "md" | "lg" | "xl"
}) {
  return (
    <span
      className={`crest crest-${size}${light ? " crest-light" : ""}`}
      aria-hidden="true"
    >
      <span>ΚΑΠ</span>
    </span>
  )
}

export function Logo({
  light = false,
  onClick,
}: {
  light?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      className={`brand${light ? " brand-light" : ""}`}
      onClick={
        onClick ??
        (() => window.scrollTo({ top: 0, behavior: "smooth" }))
      }
      aria-label="Kappa Alpha Pi — back to top"
    >
      <Crest light={light} />
      <span className="brand-text">
        <strong>Kappa Alpha Pi</strong>
        <small>Purdue University</small>
      </span>
    </button>
  )
}

export function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function LinkedInIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6.5 0h3.8v1.64h.06c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.77 2.5 4.77 5.75V21h-4v-5.55c0-1.32-.02-3.02-1.9-3.02-1.9 0-2.2 1.44-2.2 2.93V21h-4V9Z" />
    </svg>
  )
}

export function FamilyMark({
  symbol,
  size = 16,
}: {
  symbol: string
  size?: number
}) {
  const label = symbol.trim() || "•"
  const svgProps = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
  }

  if (label === "✦") {
    return (
      <svg {...svgProps} fill="currentColor">
        <path d="M12 1.5c.7 5.9 4.6 9.8 10.5 10.5C16.6 12.7 12.7 16.6 12 22.5 11.3 16.6 7.4 12.7 1.5 12 7.4 11.3 11.3 7.4 12 1.5Z" />
      </svg>
    )
  }
  if (label === "◆") {
    return (
      <svg {...svgProps} fill="currentColor">
        <path d="M12 2.5 21.5 12 12 21.5 2.5 12 12 2.5Z" />
      </svg>
    )
  }
  if (label === "●") {
    return (
      <svg {...svgProps} fill="currentColor">
        <circle cx="12" cy="12" r="8.5" />
      </svg>
    )
  }
  if (label === "▲") {
    return (
      <svg {...svgProps} fill="currentColor">
        <path d="M12 3.5 21.5 20.5h-19L12 3.5Z" />
      </svg>
    )
  }
  return <span>{label}</span>
}

export function Tag({
  children,
  tone = "blue",
}: {
  children: ReactNode
  tone?: "blue" | "navy" | "gray" | "green"
}) {
  return <span className={`tag tag-${tone}`}>{children}</span>
}

export function Avatar({
  name,
  pos = "50%",
  large = false,
  imageUrl,
  imageCrop,
  shape = "circle",
  className = "",
}: {
  name: string
  pos?: string
  large?: boolean
  imageUrl?: string
  imageCrop?: { zoom: number; x: number; y: number }
  shape?: "circle" | "portrait"
  className?: string
}) {
  const cropStyle = imageCrop
    ? {
        objectPosition: `${imageCrop.x}% ${imageCrop.y}%`,
        transform: `scale(${imageCrop.zoom})`,
      }
    : { objectPosition: `${pos} 35%` }

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase()

  const shapeClass =
    shape === "portrait"
      ? "avatar-portrait"
      : `avatar-circle ${large ? "avatar-lg" : "avatar-md"}`

  return (
    <div className={`avatar ${shapeClass} ${className}`.trim()}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`${name}, Kappa Alpha Pi brother`}
          style={cropStyle}
        />
      ) : (
        <span
          className="avatar-initials"
          role="img"
          aria-label={`${name} profile image not set`}
        >
          {initials}
        </span>
      )}
    </div>
  )
}
