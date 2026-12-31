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
  bio?: string
  hometown?: string
  linkedIn?: string
  notes?: string
}

export type EventItem = {
  month: string
  day: string
  name: string
  time: string
  place: string
  type: "Public" | "Internal"
  detail: string
}

const normalizeFamily = (value: string | undefined) => {
  const clean = String(value ?? "").trim()
  if (!clean || clean === "--") return "Unassigned"
  return clean
}

const normalizeMajor = (value: string | undefined) => {
  const clean = String(value ?? "").trim()
  if (!clean || clean === "--") return "TBD"
  return clean
}

const normalizeYear = (value: string | undefined) => {
  const clean = String(value ?? "").trim()
  if (!clean || clean === "--") return "TBD"
  return clean
}

const parsePoints = (value: string | undefined) => {
  const clean = String(value ?? "").trim()
  if (!clean || clean === "--" || clean === "N/A") return 0
  const parsed = Number(clean.replace(/[^0-9.-]/g, ""))
  return Number.isFinite(parsed) ? parsed : 0
}

const toSchoolEmail = (name: string) => {
  const normalized = name
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim()
    .replace(/\s+/g, ".")
  return `${normalized}@purdue.edu`
}

const sheetRoster = [
  { name: "Jake Hirshbeck", family: "--", status: "Alumni", points: "--", gradYear: "May 2026", email: "--", major: "--", minor: "--", big: "--", little: "Keri Ann Chlystun, Samara Bhardwaj, Abbie Madlem, Aditya Anand, Aiden Xu, Anna Lindsey, Christine Zheng, Elle Xiong, Henry Morrow, Kenzie Chesser, Lucy Liu, Misri Shah, Nakshatra Tondepu, Nate O'Brien, Phil Salvador, Richard de la Cruz, Tanya Patel", hometown: "--", classYear: "--", linkedIn: "--", notes: "FOUNDED CHAPTER" },
  { name: "Kashmala Khan", family: "--", status: "", points: "--", gradYear: "", email: "khan672@purdue.edu", major: "--", minor: "--", big: "Keri Ann Chlystun, Samara Bhardwaj, Abbie Madlem, Aditya Anand, Aiden Xu, Anna Lindsey, Christine Zheng, Elle Xiong, Henry Morrow, Kenzie Chesser, Lucy Liu, Misri Shah, Nakshatra Tondepu, Nate O'Brien, Phil Salvador, Richard de la Cruz, Tanya Patel", little: "", hometown: "Senior", classYear: "", linkedIn: "", notes: "FOUNDED CHAPTER" },
  { name: "Keri Ann Chlystun", family: "--", status: "", points: "--", gradYear: "", email: "kchlystu@purdue.edu", major: "Entomology", minor: "Political Science", big: "Jake Hirshbeck, Kashmala Khan", little: "Chloe Ngueda, Kvlee Hendron", hometown: "New Buffalo, Michigan", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Samara Bhardwaj", family: "Spade", status: "", points: "--", gradYear: "", email: "bhardw50@purdue.edu", major: "Business Analytics and Information Management", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Hannah Bixler, Noah Brucculeri, Shrinidhi Balaji", hometown: "Dubai", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Abbie Madlem", family: "Coi Fish", status: "", points: "--", gradYear: "", email: "amadlem@purdue.edu", major: "Law & Society; Political Science; WGSS", minor: "CIT", big: "Jake Hirshbeck, Kashmala Khan", little: "Addie Krupinski, Lizzy Wiesner", hometown: "Greenwood, Indiana", classYear: "Senior", linkedIn: "", notes: "" },
  { name: "Aditya Anand", family: "--", status: "", points: "--", gradYear: "", email: "anand201@purdue.edu", major: "Economics; Philosophy", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Noah Potter, Shea Casey", hometown: "fremont ca", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Aiden Xu", family: "--", status: "", points: "--", gradYear: "", email: "xu1895@purdue.edu", major: "Computer Science; Artificial Intelligence", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Abby Frank, Elena Petros, Shrevas Bommireddipalli", hometown: "Pleasanton CA", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Anna Lindsey", family: "--", status: "", points: "--", gradYear: "", email: "lindse45@purdue.edu", major: "Finance; Political Science", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Aidan Vollen, Hendrix Mitchell, Rigley Irby", hometown: "Novi, Michigan", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Christine Zheng", family: "--", status: "", points: "--", gradYear: "", email: "zheng857@purdue.edu", major: "Environmental Science; Political Science", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Kat Sanchez, Noma Sebata, Maddie Philips", hometown: "Arcadia, California", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Elle Xiong", family: "--", status: "", points: "--", gradYear: "", email: "xiong180@purdue.edu", major: "Philosophy; Psychology", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Bhavana Rupakula, Sahara Kandula, Aditi Kapadia", hometown: "CARMEL in", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Henry Morrow", family: "--", status: "", points: "--", gradYear: "", email: "morrow62@purdue.edu", major: "Quantitative Business Economics; History", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Taki Spyratos, Ashlesha Mishra, Nicole Dobrynski", hometown: "Chicago, IL", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Kenzie Chesser", family: "--", status: "", points: "--", gradYear: "", email: "", major: "", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "--", hometown: "", classYear: "", linkedIn: "", notes: "" },
  { name: "Lucy Liu", family: "--", status: "", points: "--", gradYear: "", email: "liu3994@purdue.edu", major: "", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Ka Lay, Payton Gautreau", hometown: "", classYear: "", linkedIn: "", notes: "" },
  { name: "Misri Shah", family: "--", status: "", points: "--", gradYear: "", email: "shah1013@purdue.edu", major: "Political Science; Finance", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Ashley Nester, Viana Porrata-Doria", hometown: "india", classYear: "Senior", linkedIn: "", notes: "" },
  { name: "Nakshatra Tondepu", family: "Star", status: "", points: "--", gradYear: "", email: "ntondepu@purdue.edu", major: "Computer Science; Political Science", minor: "Finance", big: "Jake Hirshbeck, Kashmala Khan", little: "Alfie Taylor, DezMarie Mago, Gitali Teckchandani", hometown: "Aldie, VA", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Nate O'Brien", family: "--", status: "", points: "--", gradYear: "", email: "obrie293@purdue.edu", major: "Political Science; Financial Planning", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Indian Polletta, Jacob Mullen, Vincent Salinas", hometown: "Indianapolis, IN", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Phil Salvador", family: "White Rose", status: "", points: "--", gradYear: "", email: "psalvado@purdue.edu", major: "Political Science; Anthropology", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Aubrey Capehart, Hailey Pan", hometown: "Elgin, Illinois (Chicago Suburb)", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Richard de la Cruz", family: "Dragon", status: "", points: "--", gradYear: "", email: "delacrr@purdue.edu", major: "Artificial Intelligence; Political Science", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Alex Ra, Caitln Shamo", hometown: "West Lafayette, IN", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Tanya Patel", family: "Infinity", status: "", points: "--", gradYear: "", email: "pate2477@gmail.com", major: "Business Analytics and Information Management", minor: "", big: "Jake Hirshbeck, Kashmala Khan", little: "Arushi Raghavendra, Sarah Keith", hometown: "monroe township, new jersey", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Sarah Keith", family: "Infinity", status: "", points: "7", gradYear: "", email: "keith43@purdue.edu", major: "History; Political Science", minor: "Dance", big: "Tanya Patel", little: "--", hometown: "Lebanon, IN", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Alfie Taylor", family: "Star", status: "", points: "3", gradYear: "", email: "tayl1752@purdue.edu", major: "Political Science", minor: "", big: "Nakshatra Tondepu", little: "--", hometown: "England", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Abby Frank", family: "--", status: "", points: "7", gradYear: "", email: "frank156@purdue.edu", major: "Political Science", minor: "", big: "Aiden Xu", little: "--", hometown: "Lansing, MI", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Bhavana Rupakula", family: "--", status: "", points: "9", gradYear: "", email: "brupakul@purdue.edu", major: "Data Science", minor: "", big: "Elle Xiong", little: "--", hometown: "Carmel, Indiana", classYear: "Freshman", linkedIn: "", notes: "" },
  { name: "Shea Casey", family: "--", status: "", points: "8", gradYear: "", email: "casey92@purdue.edu", major: "Political Science", minor: "Spanish", big: "Aditya Anand", little: "--", hometown: "Orland Park, IL", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Gitali Teckchandani", family: "Star", status: "", points: "3", gradYear: "", email: "gteckcha@purdue.edu", major: "Environmental Geosciences", minor: "Political Science; EEE", big: "Nakshatra Tondepu", little: "--", hometown: "Fremont, CA", classYear: "Junior", linkedIn: "", notes: "Certificate: Applied Data Science" },
  { name: "Caitlyn Shamo", family: "Dragon", status: "", points: "4", gradYear: "", email: "cshamo@purdue.edu", major: "Ecology, Evolution, and Environmental Biology", minor: "Law & Society", big: "Richard de la Cruz", little: "--", hometown: "Noblesville, IN", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Shrinidhi Balaji", family: "Spade", status: "", points: "3", gradYear: "", email: "balaji96@purdue.edu", major: "Political Science", minor: "", big: "Samara Bhardwaj", little: "--", hometown: "Frankfort, KY", classYear: "Freshman", linkedIn: "", notes: "" },
  { name: "Maddie Phillips", family: "--", status: "", points: "6", gradYear: "", email: "phill575@purdue.edu", major: "Philosophy", minor: "Political Science; Spanish", big: "Christine Zheng", little: "--", hometown: "Fishers, Indiana", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Hannah Bixler", family: "Spade", status: "", points: "3", gradYear: "", email: "hbixler@purdue.edu", major: "Law and Society", minor: "Communications", big: "Samara Bhardwaj", little: "--", hometown: "Terre haute Indiana", classYear: "Freshman", linkedIn: "", notes: "" },
  { name: "Hendrix Mitchell", family: "--", status: "", points: "4", gradYear: "", email: "mitch701@purdue.edu", major: "Law & Society; Political Science", minor: "", big: "Anna Lindsey", little: "--", hometown: "Mooresville Indiana", classYear: "Freshman", linkedIn: "", notes: "" },
  { name: "Ashley Nester", family: "--", status: "", points: "6", gradYear: "", email: "nestera@purdue.edu", major: "Business Communications", minor: "Business Management", big: "Misri Shah", little: "--", hometown: "Crown Point, Indiana", classYear: "Senior", linkedIn: "", notes: "" },
  { name: "Hailey Pan", family: "White Rose", status: "", points: "6", gradYear: "", email: "pan483@purdue.edu", major: "Economics", minor: "", big: "Phil Salvador", little: "--", hometown: "Fremont (Bay Area), CA", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Noah Potter", family: "--", status: "", points: "5", gradYear: "", email: "potter85@purdue.edu", major: "Political Science", minor: "", big: "Aditya Anand", little: "--", hometown: "Clear Lake, Iowa", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Noah Brucculeri", family: "Spade", status: "", points: "3", gradYear: "", email: "nbruccul@purdue.edu", major: "Integrated Business Engineering", minor: "", big: "Samara Bhardwaj", little: "--", hometown: "Tampa, FL", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Taki Spyratos", family: "--", status: "", points: "4", gradYear: "", email: "espyrat@purdue.edu", major: "", minor: "", big: "Henry Morrow", little: "--", hometown: "", classYear: "", linkedIn: "", notes: "" },
  { name: "Ashlesha Mishra", family: "--", status: "", points: "5", gradYear: "December 2026", email: "mishr202@purdue.edu", major: "Psychology, Communication", minor: "", big: "Henry Morrow", little: "--", hometown: "Seattle, WA", classYear: "Senior", linkedIn: "", notes: "" },
  { name: "Viana Porrata-Doria", family: "--", status: "", points: "8", gradYear: "", email: "vporrata@purdue.edu", major: "Brain and Behavioral Sciences, Law & Society", minor: "Forensic Sciences", big: "Misri Shah", little: "--", hometown: "Toa Alta, Puerto Rico", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Chloe Ngueda", family: "--", status: "", points: "13", gradYear: "", email: "angueda@purdue.edu", major: "Political Science", minor: "", big: "Keri Ann Chlystun", little: "--", hometown: "Bethesda, Maryland", classYear: "Freshman", linkedIn: "", notes: "" },
  { name: "Addison Krupinski", family: "Coi Fish", status: "", points: "10", gradYear: "", email: "krupinsk@purdue.edu", major: "Political Science", minor: "Spanish; Law & Society; Critical Disability Studies", big: "Abbie Madlem", little: "--", hometown: "Libertyville, Illinois", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Shreyas Bommireddipalli", family: "--", status: "", points: "8", gradYear: "", email: "bommired@purdue.edu", major: "", minor: "", big: "Aiden Xu", little: "--", hometown: "", classYear: "", linkedIn: "", notes: "" },
  { name: "Rigley Irby", family: "--", status: "", points: "16", gradYear: "", email: "irbyr@purdue.edu", major: "Political Science", minor: "Spanish", big: "Anna Lindsey", little: "--", hometown: "Terre Haute, IN", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Aditi Kapadia", family: "--", status: "", points: "0", gradYear: "", email: "kapadia9@purdue.edu", major: "Psychological Sciences", minor: "Law & Society; Spanish for the Professions", big: "Elle Xiong", little: "--", hometown: "Rochester Hills, MI", classYear: "Senior", linkedIn: "", notes: "" },
  { name: "Sahasra Kandula", family: "--", status: "", points: "6", gradYear: "", email: "kanduls@purdue.edu", major: "General Management", minor: "Business Economics", big: "Elle Xiong", little: "--", hometown: "Issaquah (Seattle), Washington", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Kylee Hendron", family: "--", status: "", points: "6", gradYear: "", email: "khendron@purdue.edu", major: "Professional Writing; Law and Society", minor: "Political Science", big: "Keri Ann Chlystun", little: "--", hometown: "Westville (LaPorte), Indiana", classYear: "Senior", linkedIn: "", notes: "" },
  { name: "Vincent Salinas", family: "--", status: "", points: "6", gradYear: "", email: "salinav@purdue.edu", major: "Political Science", minor: "", big: "Nate O'Brien", little: "--", hometown: "Hammond , IN", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Noma Sebata", family: "--", status: "", points: "7", gradYear: "", email: "sebaln01@purdue.edu", major: "Political Science", minor: "", big: "Christine Zheng", little: "--", hometown: "Manhattan, New York", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Katherine Sanchez", family: "--", status: "", points: "7", gradYear: "", email: "sanch489@purdue.edu", major: "Environmental Science", minor: "Political Science", big: "Christine Zheng", little: "--", hometown: "Washington DC", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Elena Petros", family: "--", status: "", points: "5", gradYear: "", email: "ejpetros@gmail.com", major: "Law and Society, Psychology", minor: "Spanish", big: "Aiden Xu", little: "--", hometown: "Ada, Michigan", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Alex Ra", family: "Dragon", status: "", points: "6", gradYear: "", email: "ra5@purdue.edu", major: "Political Science; Accounting", minor: "", big: "Richard de la Cruz", little: "--", hometown: "Fairfax, Va", classYear: "Freshman", linkedIn: "", notes: "" },
  { name: "Lizzy Wiesner", family: "Coi Fish", status: "", points: "5", gradYear: "", email: "ewiesner@purdue.edu", major: "Economics; Political Science", minor: "", big: "Abbie Madlem", little: "--", hometown: "Pittsburgh, PA", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Jacob Mullen", family: "--", status: "", points: "8", gradYear: "", email: "mullen63@purdue.edu", major: "Political Science; Aviation Management", minor: "", big: "Nate O'Brien", little: "--", hometown: "Island Lake, Illinois", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Nicole Dobrzynski", family: "--", status: "", points: "8", gradYear: "", email: "ndobrzyn@purdue.edu", major: "General Management; English Literature", minor: "", big: "Henry Morrow", little: "--", hometown: "Orland Park, Illinois", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Ka Lay", family: "--", status: "", points: "4", gradYear: "", email: "layk01@purdue.edu", major: "Environmental Science, Language, & Hearing Sciences", minor: "Law & Society", big: "Lucy Liu", little: "--", hometown: "Fort Wayne, IN", classYear: "Sophomore", linkedIn: "", notes: "" },
  { name: "Arushi Raghavendra", family: "Infinity", status: "", points: "4", gradYear: "", email: "raghave4@purdue.edu", major: "Quantitative Business Economics", minor: "", big: "Tanya Patel", little: "--", hometown: "Aldie, VA", classYear: "Freshman", linkedIn: "", notes: "" },
  { name: "Aubrey Capehart", family: "White Rose", status: "", points: "10", gradYear: "", email: "capehart@purdue.edu", major: "Public Relations; Political Science", minor: "", big: "Phil Salvador", little: "--", hometown: "Chesterton, IN", classYear: "Senior", linkedIn: "", notes: "" },
  { name: "DezMarie Mago", family: "Star", status: "", points: "11", gradYear: "", email: "dmago@purdue.edu", major: "Political Science", minor: "", big: "Nakshatra Tondepu", little: "--", hometown: "Lowell, Indiana", classYear: "Freshman", linkedIn: "", notes: "" },
  { name: "Aidan Vollen", family: "--", status: "", points: "8", gradYear: "", email: "vollen@purdue.edu", major: "Mechanical Engineering (intended)", minor: "", big: "Anna Lindsey", little: "--", hometown: "Vernon Hills, IL", classYear: "Freshman", linkedIn: "", notes: "" },
  { name: "Indian Polletta", family: "--", status: "", points: "8", gradYear: "", email: "ipollett@purdue.edu", major: "Political Science", minor: "Spanish", big: "Nate O'Brien", little: "--", hometown: "Dyer, IN", classYear: "Junior", linkedIn: "", notes: "" },
  { name: "Payton Gautreau", family: "--", status: "", points: "8", gradYear: "", email: "pgautrea@purdue.edu", major: "Integrated Business Engineering (ECE concentration)", minor: "", big: "Lucy Liu", little: "--", hometown: "Cleveland Ohio", classYear: "Sophomore", linkedIn: "", notes: "" },
]

export const initialFamilies: Family[] = Array.from(
  new Set(sheetRoster.map((row) => normalizeFamily(row.family))),
)
  .filter((family) => family !== "Unassigned" || family === "Unassigned")
  .map((family) => ({
    name: family,
    symbol: family,
  }))

export const initialBrothers: Brother[] = sheetRoster.map((row, index) => {
  const family = normalizeFamily(row.family)
  const status = String(row.status ?? "").trim()

  return {
    memberId: `M${String(index + 1).padStart(3, "0")}`,
    name: row.name,
    family,
    symbol: family === "Unassigned" ? "•" : family,
    major: normalizeMajor(row.major),
    year: normalizeYear(row.gradYear || row.classYear),
    active: status.toLowerCase() !== "alumni",
    points: parsePoints(row.points),
    pos: `${(index % 10) * 10 + 10}%`,
    schoolEmail: row.email && row.email !== "--" ? row.email : toSchoolEmail(row.name),
    personalEmail: "",
    phone: "",
  }
})

export const initialEvents: EventItem[] = []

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
