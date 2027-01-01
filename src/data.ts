export type Family = {
  name: string
  symbol: string
}

export type Brother = {
  memberId: string
  name: string
  family: string
  symbol: string
  major: string
  year: string
  active: boolean
  status?: string
  points: number
  pos: string
  schoolEmail: string
  personalEmail: string
  phone: string
  photoUrl?: string
  photoCrop?: {
    zoom: number
    x: number
    y: number
  }
  photoPath?: string
  bio?: string
  hometown?: string
  linkedIn?: string
  notes?: string
  boardPosition?: string
  committeeTeam?: string
  isFounder?: boolean
  publicProfileConsent?: boolean
  practiceInterest?: string
}

export type EventItem = {
  id?: string
  startsAt?: string
  month: string
  day: string
  name: string
  time: string
  place: string
  type: "Public" | "Internal"
  detail: string
}

export type PublicPage = "home" | "recruitment" | "events" | "brothers" | "contact"

export type MemberPage =
  | "dashboard"
  | "events"
  | "families"
  | "profile"
  | "admin"
  | "settings"

export type LineageEdge = { bigMemberId: string; littleMemberId: string }

export type LineageAction = "add" | "remove"

export type MemberAdminDraft = {
  name: string
  family: string
  major: string
  year: string
  schoolEmail: string
  status: string
  points: number
  boardPosition: string
  committeeTeam: string
  practiceInterest: string
}

// Public-facing chapter copy, not member or event records.
export const initialValues = [
  {
    n: "01",
    title: "Brotherhood",
    text: "We build lifelong bonds through trust, accountability, and shared purpose.",
  },
  {
    n: "02",
    title: "Service",
    text: "We put leadership into action by serving Purdue and Greater Lafayette.",
  },
  {
    n: "03",
    title: "Excellence",
    text: "We pursue excellence in scholarship, character, and professional growth.",
  },
]
