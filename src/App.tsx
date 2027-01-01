import { useEffect, useMemo, useState } from "react"
import {
  initialValues,
  type Brother,
  type EventItem,
  type LineageAction,
  type MemberAdminDraft,
  type MemberPage,
  type PublicPage,
} from "./data.ts"
import { type Role } from "./security"
import { isSupabaseConfigured, supabase } from "./supabaseClient"
import { isActiveStatus } from "./lib/roster"
import { isMissingRelationError, normalizePracticeInterest } from "./lib/practice"
import { PublicHeader } from "./components/PublicHeader"
import { Footer } from "./components/Footer"
import { LoginModal } from "./components/LoginModal"
import { MemberShell } from "./components/MemberShell"
import { Home } from "./pages/Home"
import { Recruitment } from "./pages/Recruitment"
import { EventsPublic } from "./pages/EventsPublic"
import { BrothersPublic } from "./pages/BrothersPublic"
import { Contact } from "./pages/Contact"

// Supabase is the source of truth for accounts, roster data, and events.

export default function App() {
  const [publicPage, setPublicPage] = useState<PublicPage>("home")
  const [memberPage, setMemberPage] = useState<MemberPage>("dashboard")
  const [role, setRole] = useState<Role>("public")
  const [showLogin, setShowLogin] = useState(false)
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(null)
  const [currentMemberName, setCurrentMemberName] = useState("Brother")
  const [brothers, setBrothers] = useState<Brother[]>([])
  const [families, setFamilies] = useState<{ name: string; symbol: string }[]>([])
  const [events, setEvents] = useState<EventItem[]>([])
  const [lineage, setLineage] = useState<{ bigMemberId: string; littleMemberId: string }[]>([])
  const [dataError, setDataError] = useState("")
  const [accessNotice, setAccessNotice] = useState("")
  const [dataLoading, setDataLoading] = useState(true)
  const [interestsReady, setInterestsReady] = useState(false)

  useEffect(() => {
    let isMounted = true

    const loadPracticeInterests = async () => {
      const { data, error } = await supabase
        .from("member_interests")
        .select("member_id,practice_interest")
      if (error) {
        return { map: new Map<string, string>(), ready: false }
      }
      const map = new Map<string, string>()
      for (const row of (data || []) as any[]) {
        const memberId = String(row.member_id ?? "")
        const value = normalizePracticeInterest(row.practice_interest)
        if (memberId && value) map.set(memberId, value)
      }
      return { map, ready: true }
    }

    const loadPublicData = async () => {
      setDataLoading(true)
      const [membersResult, eventsResult] = await Promise.all([
        supabase
          .from("public_members")
          .select(
            "public_id,full_name,family,symbol,majors,class_year,status,board_position,committee_team,is_founder",
          ),
        supabase
          .from("events")
          .select("id,name,month,day,time,place,type,detail,starts_at")
          .eq("type", "Public"),
      ])

      if (membersResult.error || eventsResult.error) {
        setDataError(
          membersResult.error?.message ||
            eventsResult.error?.message ||
            "Could not load public chapter data.",
        )
        setDataLoading(false)
        return
      }
      setDataError("")
      const publicRows = membersResult.data
      const publicEvents = eventsResult.data

      if (!isMounted) return

      const interests = await loadPracticeInterests()
      if (!isMounted) return
      setInterestsReady(interests.ready)

      setBrothers(
        (publicRows || []).map((row: any) => {
          return {
            memberId: row.public_id,
            name: row.full_name,
            family: row.family || "Unassigned",
            symbol: row.symbol || "•",
            major: row.majors || "",
            year: row.class_year || "",
            active: isActiveStatus(row.status),
            status: String(row.status || ""),
            points: 0,
            pos: "50%",
            schoolEmail: "",
            personalEmail: "",
            phone: "",
            photoUrl: "",
            bio: "",
            boardPosition: row.board_position || "",
            committeeTeam: row.committee_team || "",
            isFounder: Boolean(row.is_founder),
            publicProfileConsent: true,
            practiceInterest: interests.map.get(String(row.public_id)) || "",
          }
        }),
      )

      setEvents(
        (publicEvents || []).map((row: any) => ({
          id: row.id,
          startsAt: row.starts_at || undefined,
          month: row.month || "",
          day: row.day || "",
          name: row.name,
          time: row.time || "",
          place: row.place || "",
          type: row.type,
          detail: row.detail || "",
        })),
      )
      setDataLoading(false)
    }

    const loadAuthenticatedData = async (session: any) => {
      setDataLoading(true)
      if (!session) {
        setRole("public")
        setCurrentMemberId(null)
        setCurrentMemberName("Brother")
        await loadPublicData()
        return
      }

      const [roleResult, accountResult] = await Promise.all([
        supabase
          .from("roles")
          .select("role,approved")
          .eq("user_id", session.user.id)
          .maybeSingle(),
        supabase
          .from("member_accounts")
          .select("member_id")
          .eq("user_id", session.user.id)
          .maybeSingle(),
      ])

      const failedQuery = [roleResult, accountResult].find((result) => result.error)
      if (failedQuery?.error) {
        setDataError(failedQuery.error.message)
        setDataLoading(false)
        return
      }

      const roleRow = roleResult.data
      const accountRow = accountResult.data
      if (
        roleRow?.approved !== true ||
        !accountRow?.member_id ||
        !["member", "board", "admin"].includes(String(roleRow.role))
      ) {
        setRole("public")
        setCurrentMemberId(null)
        setCurrentMemberName("Brother")
        setDataLoading(false)
        await loadPublicData()
        setAccessNotice(
          "This account is not approved or linked to an active chapter role. Contact an administrator if this is unexpected.",
        )
        return
      }

      const [directoryResult, familyResult, eventsResult, lineageResult] =
        await Promise.all([
          supabase
            .from("member_directory")
            .select(
              "member_id,display_name,full_name,family,symbol,majors,class_year,graduation_date,status,points,board_position,committee_team,is_founder,bio",
            ),
          supabase.from("families").select("name,symbol"),
          supabase
            .from("events")
            .select("id,name,month,day,time,place,type,detail,starts_at"),
          supabase.from("lineage").select("big_member_id,little_member_id"),
        ])
      const privateReadError = [
        directoryResult,
        familyResult,
        eventsResult,
        lineageResult,
      ].find((result) => result.error)
      if (privateReadError?.error) {
        setDataError(privateReadError.error.message)
        setDataLoading(false)
        return
      }

      const directoryRows = directoryResult.data
      const familyRows = familyResult.data
      const internalEvents = eventsResult.data
      const lineageRows = lineageResult.data

      const profileResult = accountRow?.member_id
        ? await supabase
            .from("profiles")
            .select("preferred_name,bio,personal_email,phone,photo_crop,photo_path")
            .eq("member_id", accountRow.member_id)
            .maybeSingle()
        : { data: null, error: null }
      if (profileResult.error) {
        setDataError(profileResult.error.message)
        setDataLoading(false)
        return
      }

      if (!isMounted) return

      const interests = await loadPracticeInterests()
      if (!isMounted) return
      setInterestsReady(interests.ready)

      let nextBrothers = (directoryRows || []).map((row: any) => {
        return {
          memberId: row.member_id,
          name: row.display_name || row.full_name,
          family: row.family || "Unassigned",
          symbol: row.symbol || "•",
          major: row.majors || "",
          year: row.class_year || row.graduation_date || "",
          active: isActiveStatus(row.status),
          status: String(row.status || ""),
          points: Number(row.points) || 0,
          pos: "50%",
          schoolEmail: row.school_email || "",
          personalEmail: "",
          phone: "",
          photoUrl: "",
          bio: row.bio || "",
          boardPosition: row.board_position || "",
          committeeTeam: row.committee_team || "",
          isFounder: Boolean(row.is_founder),
          publicProfileConsent: Boolean(row.public_profile_consent),
          practiceInterest: interests.map.get(String(row.member_id)) || "",
        }
      })

      const ownRow = nextBrothers.find((row) => row.memberId === accountRow?.member_id)
      const profile = profileResult.data as any
      if (ownRow && profile) {
        let photoUrl = ""
        if (profile.photo_path) {
          const { data: signedPhoto } = await supabase.storage
            .from("profile-pictures")
            .createSignedUrl(profile.photo_path, 3600)
          photoUrl = signedPhoto?.signedUrl || ""
        }
        Object.assign(ownRow, {
          name: profile.preferred_name || ownRow.name,
          personalEmail: profile.personal_email || "",
          phone: profile.phone || "",
          bio: profile.bio || "",
          photoCrop: profile.photo_crop || undefined,
          photoPath: profile.photo_path || "",
          photoUrl,
        })
      }
      setBrothers(nextBrothers)

      setFamilies(
        (familyRows || []).map((row: any) => ({
          name: row.name,
          symbol: row.symbol || "•",
        })),
      )

      setEvents(
        (internalEvents || []).map((row: any) => ({
          id: row.id,
          startsAt: row.starts_at || undefined,
          month: row.month || "",
          day: row.day || "",
          name: row.name,
          time: row.time || "",
          place: row.place || "",
          type: row.type,
          detail: row.detail || "",
        })),
      )
      setLineage(
        (lineageRows || [])
          .map((row: any) => ({
            bigMemberId: String(row.big_member_id ?? row.big_id ?? ""),
            littleMemberId: String(row.little_member_id ?? row.little_id ?? ""),
          }))
          .filter((edge) => edge.bigMemberId && edge.littleMemberId),
      )
      setDataError("")

      const nextRole: Exclude<Role, "public"> = roleRow?.approved
        ? roleRow.role === "admin"
          ? "admin"
          : roleRow.role === "board"
            ? "board"
            : "brother"
        : "brother"

      setRole(nextRole)
      setCurrentMemberId(accountRow?.member_id || null)
      setAccessNotice("")

      if (ownRow) setCurrentMemberName(ownRow.name || "Brother")
      setDataLoading(false)
    }

    if (!isSupabaseConfigured) {
      setDataLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setDataError(error.message)
        setDataLoading(false)
        return
      }
      void loadAuthenticatedData(data.session)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadAuthenticatedData(session)
    })

    return () => {
      isMounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  const handleSaveBrother = async (
    updates: Partial<Brother>,
    memberIdToUpdate: string | null = null,
    _memberName?: string,
    photoFile?: File | null,
  ) => {
    if (!memberIdToUpdate)
      throw new Error("This account is not linked to a roster member.")

    let photoPath =
      brothers.find((member) => member.memberId === memberIdToUpdate)?.photoPath || ""
    if (photoFile) {
      const extension =
        photoFile.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "jpg"
      photoPath = `${memberIdToUpdate}/${Date.now()}.${extension}`
      const { error: uploadError } = await supabase.storage
        .from("profile-pictures")
        .upload(photoPath, photoFile, { upsert: false, contentType: photoFile.type })
      if (uploadError) throw new Error(`Photo upload failed: ${uploadError.message}`)
    }

    const profileUpdates: Record<string, unknown> = {
      preferred_name: updates.name,
      bio: updates.bio,
      personal_email: updates.personalEmail,
      phone: updates.phone,
      photo_crop: updates.photoCrop,
    }
    if (photoFile) profileUpdates.photo_path = photoPath
    const { data: savedProfile, error: saveError } = await supabase
      .from("profiles")
      .update(profileUpdates)
      .eq("member_id", memberIdToUpdate)
      .select("member_id,photo_path")
      .maybeSingle()

    if (saveError) throw new Error(`Profile save failed: ${saveError.message}`)
    if (!savedProfile)
      throw new Error(
        "The profile was not updated. Check that this account can edit its linked profile.",
      )

    if (updates.practiceInterest !== undefined && interestsReady) {
      const { error: interestError } = await supabase
        .from("member_interests")
        .upsert({
          member_id: memberIdToUpdate,
          practice_interest: normalizePracticeInterest(updates.practiceInterest),
          updated_at: new Date().toISOString(),
        })
      if (interestError && !isMissingRelationError(interestError)) {
        throw new Error(`Practice interest save failed: ${interestError.message}`)
      }
    }

    let photoUrl: string | undefined
    if (photoPath) {
      const { data: signedPhoto, error: signedUrlError } = await supabase.storage
        .from("profile-pictures")
        .createSignedUrl(photoPath, 3600)
      if (!signedUrlError) photoUrl = signedPhoto?.signedUrl
    }

    setBrothers((current) =>
      current.map((member) =>
        member.memberId === memberIdToUpdate
          ? { ...member, ...updates, photoPath, photoUrl: photoUrl || member.photoUrl }
          : member,
      ),
    )
    if (updates.name) setCurrentMemberName(updates.name)
  }

  const handleAddBrother = async (brother: Brother) => {
    const { error } = await supabase.from("members").insert({
      member_id: brother.memberId,
      full_name: brother.name,
      family: brother.family,
      majors: brother.major,
      graduation_date: brother.year,
      email: brother.schoolEmail,
      status: "active",
      public_profile_consent: false,
    })
    if (error) throw new Error(`Member could not be added: ${error.message}`)
    if (brother.practiceInterest && interestsReady) {
      const { error: interestError } = await supabase
        .from("member_interests")
        .upsert({
          member_id: brother.memberId,
          practice_interest: normalizePracticeInterest(brother.practiceInterest),
          updated_at: new Date().toISOString(),
        })
      if (interestError && !isMissingRelationError(interestError)) {
        throw new Error(`Practice interest save failed: ${interestError.message}`)
      }
    }
    setBrothers((current) => [...current, brother])
  }

  const handleUpdateBrother = async (memberId: string, draft: MemberAdminDraft) => {
    const { data, error } = await supabase
      .from("members")
      .update({
        full_name: draft.name,
        family: draft.family,
        majors: draft.major,
        graduation_date: draft.year,
        email: draft.schoolEmail,
        status: draft.status,
        points: String(draft.points),
        board_position: draft.boardPosition || null,
        committee_team: draft.committeeTeam || null,
      })
      .eq("member_id", memberId)
      .select("member_id")
      .maybeSingle()
    if (error) throw new Error(`Member update failed: ${error.message}`)
    if (!data)
      throw new Error(
        "No member row was updated. Check board permissions and the member ID.",
      )
    if (interestsReady) {
      const { error: interestError } = await supabase
        .from("member_interests")
        .upsert({
          member_id: memberId,
          practice_interest: normalizePracticeInterest(draft.practiceInterest),
          updated_at: new Date().toISOString(),
        })
      if (interestError && !isMissingRelationError(interestError)) {
        throw new Error(`Practice interest update failed: ${interestError.message}`)
      }
    }
    setBrothers((current) =>
      current.map((member) =>
        member.memberId !== memberId
          ? member
          : {
              ...member,
              name: draft.name,
              family: draft.family,
              major: draft.major,
              year: draft.year,
              schoolEmail: draft.schoolEmail,
              status: draft.status,
              active: isActiveStatus(draft.status),
              points: draft.points,
              boardPosition: draft.boardPosition,
              committeeTeam: draft.committeeTeam,
              practiceInterest: normalizePracticeInterest(draft.practiceInterest),
            },
      ),
    )
  }

  const handleArchiveBrother = async (memberId: string) => {
    const { data, error } = await supabase
      .from("members")
      .update({ status: "Inactive" })
      .eq("member_id", memberId)
      .select("member_id")
      .maybeSingle()
    if (error) throw new Error(`Member could not be archived: ${error.message}`)
    if (!data)
      throw new Error(
        "No member row was updated. Check board permissions and the member ID.",
      )
    setBrothers((current) =>
      current.map((member) =>
        member.memberId === memberId
          ? { ...member, status: "Inactive", active: false }
          : member,
      ),
    )
  }

  const handleAddFamily = async (family: { name: string; symbol: string }) => {
    const { error } = await supabase
      .from("families")
      .insert({ name: family.name, symbol: family.symbol })
    if (error) throw new Error(`Family could not be added: ${error.message}`)
    setFamilies((current) => [...current, family])
  }

  const handleAddEvent = async (event: EventItem) => {
    const { data, error } = await supabase
      .from("events")
      .insert({
        name: event.name,
        month: event.month,
        day: event.day,
        time: event.time,
        place: event.place,
        type: event.type,
        detail: event.detail,
        starts_at: event.startsAt || null,
      })
      .select("id")
      .single()
    if (error) throw new Error(`Event could not be added: ${error.message}`)
    setEvents((current) => [...current, { ...event, id: data.id }])
  }

  const handleUpdateEvent = async (event: EventItem) => {
    if (!event.id)
      throw new Error("This event has no database ID and cannot be edited safely.")
    const { data, error } = await supabase
      .from("events")
      .update({
        name: event.name,
        month: event.month,
        day: event.day,
        time: event.time,
        place: event.place,
        type: event.type,
        detail: event.detail,
        starts_at: event.startsAt || null,
      })
      .eq("id", event.id)
      .select("id")
      .maybeSingle()
    if (error) throw new Error(`Event update failed: ${error.message}`)
    if (!data) throw new Error("No event row was updated. Check board permissions.")
    setEvents((current) =>
      current.map((item) => (item.id === event.id ? event : item)),
    )
  }

  const handleDeleteEvent = async (eventId: string) => {
    const { data, error } = await supabase
      .from("events")
      .delete()
      .eq("id", eventId)
      .select("id")
      .maybeSingle()
    if (error) throw new Error(`Event cancellation failed: ${error.message}`)
    if (!data)
      throw new Error("No event row was cancelled. Check board permissions.")
    setEvents((current) => current.filter((event) => event.id !== eventId))
  }

  const handleSetLineage = async (
    bigMemberId: string,
    littleMemberId: string,
    action: LineageAction,
  ) => {
    if (bigMemberId === littleMemberId)
      throw new Error("A member cannot be their own Big or Little.")
    const alreadyExists = lineage.some(
      (edge) =>
        edge.bigMemberId === bigMemberId && edge.littleMemberId === littleMemberId,
    )
    if (action === "add" && alreadyExists)
      throw new Error("That Big/Little relationship already exists.")
    if (action === "remove" && !alreadyExists) return

    if (action === "add") {
      const adjacency = new Map<string, string[]>()
      for (const edge of lineage)
        adjacency.set(edge.bigMemberId, [
          ...(adjacency.get(edge.bigMemberId) || []),
          edge.littleMemberId,
        ])
      const stack = [littleMemberId]
      const visited = new Set<string>()
      while (stack.length) {
        const node = stack.pop()!
        if (node === bigMemberId)
          throw new Error("That link would create a cycle in the family tree.")
        if (visited.has(node)) continue
        visited.add(node)
        stack.push(...(adjacency.get(node) || []))
      }
      const { error } = await supabase
        .from("lineage")
        .insert({ big_member_id: bigMemberId, little_member_id: littleMemberId })
      if (error) throw new Error(`Relationship could not be added: ${error.message}`)
      setLineage((current) => [...current, { bigMemberId, littleMemberId }])
      return
    }

    const { data, error } = await supabase
      .from("lineage")
      .delete()
      .eq("big_member_id", bigMemberId)
      .eq("little_member_id", littleMemberId)
      .select("big_member_id")
      .maybeSingle()
    if (error) throw new Error(`Relationship could not be removed: ${error.message}`)
    if (!data)
      throw new Error("No relationship row was removed. Check board permissions.")
    setLineage((current) =>
      current.filter(
        (edge) =>
          !(edge.bigMemberId === bigMemberId && edge.littleMemberId === littleMemberId),
      ),
    )
  }

  const publicContent = useMemo(() => {
    if (dataLoading && publicPage !== "contact") {
      return (
        <main className="page-main">
          <div className="app-loading">
            <span>Loading chapter information…</span>
          </div>
        </main>
      )
    }
    if (publicPage === "events") return <EventsPublic events={events} />
    if (publicPage === "brothers") return <BrothersPublic brothers={brothers} />
    if (publicPage === "contact") return <Contact />
    if (publicPage === "recruitment")
      return (
        <Recruitment
          setPage={setPublicPage}
          events={events}
          values={initialValues}
        />
      )
    return <Home setPage={setPublicPage} events={events} values={initialValues} />
  }, [brothers, dataLoading, events, publicPage])

  if (role !== "public") {
    return (
      <MemberShell
        role={role}
        page={memberPage}
        setPage={setMemberPage}
        logout={() => {
          void supabase.auth.signOut()
          setRole("public")
          setPublicPage("home")
          setCurrentMemberId(null)
          setCurrentMemberName("Brother")
          setAccessNotice("")
        }}
        brothers={brothers}
        families={families}
        events={events}
        lineage={lineage}
        dataError={dataError}
        dataLoading={dataLoading}
        interestsReady={interestsReady}
        memberId={currentMemberId}
        memberName={currentMemberName}
        onSaveBrother={handleSaveBrother}
        onAddBrother={handleAddBrother}
        onUpdateBrother={handleUpdateBrother}
        onArchiveBrother={handleArchiveBrother}
        onAddFamily={handleAddFamily}
        onAddEvent={handleAddEvent}
        onUpdateEvent={handleUpdateEvent}
        onDeleteEvent={handleDeleteEvent}
        onSetLineage={handleSetLineage}
      />
    )
  }

  return (
    <div>
      <PublicHeader
        page={publicPage}
        setPage={setPublicPage}
        onLogin={() => setShowLogin(true)}
      />
      {!isSupabaseConfigured && (
        <div className="config-notice" role="status">
          <strong>Chapter data is not connected in this environment.</strong> Add{" "}
          <code>VITE_SUPABASE_URL</code> and{" "}
          <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to load live member, event,
          and roster records.
        </div>
      )}
      {accessNotice && (
        <div className="access-notice" role="status">
          <span>{accessNotice}</span>
          <button type="button" onClick={() => void supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      )}
      {dataError && (
        <p className="data-error public-data-error" role="alert">
          Chapter data could not be loaded: {dataError}
        </p>
      )}
      {publicContent}
      <Footer setPage={setPublicPage} />
      {showLogin && (
        <LoginModal
          close={() => setShowLogin(false)}
          login={(nextRole, memberName, memberId) => {
            setRole(nextRole)
            setCurrentMemberId(memberId || null)
            setCurrentMemberName(memberName || "Brother")
            setShowLogin(false)
            setMemberPage("dashboard")
          }}
        />
      )}
    </div>
  )
}
