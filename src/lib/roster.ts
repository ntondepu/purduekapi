export const normalizeName = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLowerCase()

export const isActiveStatus = (value: unknown) =>
  ["active", "current", "active member", "undergraduate"].includes(
    String(value ?? "").trim().toLowerCase(),
  )

export const isAlumniStatus = (value: unknown) =>
  ["alumni", "alumnus", "alumna", "graduate"].includes(
    String(value ?? "").trim().toLowerCase(),
  )
