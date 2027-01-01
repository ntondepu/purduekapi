import type { Brother } from "../data"

export const PRACTICE_AREA_SUGGESTIONS = [
  "Constitutional Law",
  "Corporate Law",
  "Criminal Law",
  "Environmental Law",
  "Family Law",
  "Immigration Law",
  "Intellectual Property Law",
  "International Law",
  "Labor & Employment Law",
  "Litigation",
  "Public Interest Law",
  "Real Estate Law",
  "Tax Law",
  "Undecided",
]

export const normalizePracticeInterest = (value: unknown) =>
  String(value ?? "").trim()

export const normalizeGraduationYear = (value: unknown) => {
  const text = String(value ?? "").trim()
  const year = text.match(/\d{4}/)
  return year ? year[0] : text
}

export function practiceInterestOptions(members: Brother[]) {
  return [...new Set(members.map((member) => normalizePracticeInterest(member.practiceInterest)).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b),
  )
}

export function graduationYearOptions(members: Brother[]) {
  return [
    ...new Set(
      members
        .map((member) => normalizeGraduationYear(member.year))
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b))
}

export function matchesPracticeFilters(
  member: Brother,
  practiceInterest: string,
  graduationYear: string,
) {
  if (practiceInterest !== "all") {
    if (normalizePracticeInterest(member.practiceInterest) !== practiceInterest) {
      return false
    }
  }
  if (graduationYear !== "all") {
    if (normalizeGraduationYear(member.year) !== graduationYear) {
      return false
    }
  }
  return true
}

export function isMissingRelationError(
  error: { code?: string; message?: string } | null | undefined,
) {
  if (!error) return false
  const code = error.code || ""
  const message = error.message || ""
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    (/member_interests/i.test(message) &&
      /(does not exist|schema cache|could not find)/i.test(message))
  )
}
