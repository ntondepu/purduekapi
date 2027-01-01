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
