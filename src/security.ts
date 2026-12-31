export type Role = "public" | "brother" | "board" | "admin"

export type Session = {
  email: string
  role: Role
  memberId?: string
}

const ROLE_ORDER: Record<Role, number> = {
  public: 0,
  brother: 1,
  board: 2,
  admin: 3,
}

export function hasRequiredRole(role: Role, minRole: Role): boolean {
  return ROLE_ORDER[role] >= ROLE_ORDER[minRole]
}

export function requireRole(session: Session | null, minRole: Role): Role {
  const role = session?.role ?? "public"
  if (!hasRequiredRole(role, minRole)) {
    throw new Error(session ? "403" : "401")
  }
  return role
}

export const SELF_EDITABLE = [
  "full_name",
  "photo_url",
  "major",
  "school_program",
  "grad_date",
  "still_in_school",
  "law_school_plan",
  "school_email",
  "personal_email",
  "phone",
  "notes",
  "show_on_public_page",
] as const

const FIELDS = {
  public: [
    "public_id",
    "full_name",
    "photo_url",
    "family_name",
    "family_symbol",
    "role_title",
  ],
  brother: [
    "member_id",
    "full_name",
    "photo_url",
    "family_id",
    "role_title",
    "status",
    "points_total",
    "major",
    "grad_date",
    "still_in_school",
    "law_school_plan",
    "school_email",
    "school_program",
    "notes",
  ],
  board: ["*"],
}

export function projectMember<T extends Record<string, unknown>>(
  row: T,
  viewerRole: Role,
): Partial<T> {
  const allowed = FIELDS[viewerRole === "admin" ? "board" : viewerRole]
  if (allowed[0] === "*") {
    const result = { ...row }
    delete (result as Record<string, unknown>).role
    return result
  }

  const projected: Partial<T> = {}
  for (const field of allowed) {
    if (field in row) {
      ;(projected as Record<string, unknown>)[field] = row[field as keyof T]
    }
  }
  return projected
}
