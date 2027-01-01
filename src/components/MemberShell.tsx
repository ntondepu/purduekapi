import {
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react"
import type {
  Brother,
  EventItem,
  LineageAction,
  LineageEdge,
  MemberAdminDraft,
  MemberPage,
} from "../data"
import { hasRequiredRole, type Role } from "../security"
import { Avatar, Logo } from "./Brand"
import { Dashboard } from "../member/Dashboard"
import { InternalEvents } from "../member/InternalEvents"
import { Profile } from "../member/Profile"
import { FamilyPage } from "../member/FamilyPage"
import { BoardAdmin } from "../member/BoardAdmin"
import { AdminSettings } from "../member/AdminSettings"

const memberNav: {
  id: MemberPage
  label: string
  icon: React.ReactNode
  minRole?: Exclude<Role, "public">
}[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard /> },
  { id: "events", label: "Events", icon: <CalendarDays /> },
  { id: "families", label: "Alumni families", icon: <UsersRound /> },
  { id: "profile", label: "My profile", icon: <UserRound /> },
  { id: "admin", label: "Board admin", icon: <ShieldCheck />, minRole: "board" },
  {
    id: "settings",
    label: "Roles and settings",
    icon: <LockKeyhole />,
    minRole: "admin",
  },
]

const navGroups: { label: string; ids: MemberPage[] }[] = [
  { label: "Chapter", ids: ["dashboard", "events", "families"] },
  { label: "Member", ids: ["profile"] },
  { label: "Administration", ids: ["admin", "settings"] },
]

export function MemberShell({
  role,
  page,
  setPage,
  logout,
  brothers,
  families,
  lineage,
  events,
  dataError,
  dataLoading,
  interestsReady,
  memberId,
  memberName,
  onSaveBrother,
  onAddBrother,
  onUpdateBrother,
  onArchiveBrother,
  onAddFamily,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onSetLineage,
}: {
  role: Exclude<Role, "public">
  page: MemberPage
  setPage: (p: MemberPage) => void
  logout: () => void
  brothers: Brother[]
  families: { name: string; symbol: string }[]
  lineage: LineageEdge[]
  events: EventItem[]
  dataError: string
  dataLoading: boolean
  interestsReady: boolean
  memberId: string | null
  memberName: string
  onSaveBrother: (
    updates: Partial<Brother>,
    memberId?: string | null,
    memberName?: string,
    photoFile?: File | null,
  ) => Promise<void>
  onAddBrother: (brother: Brother) => Promise<void>
  onUpdateBrother: (memberId: string, draft: MemberAdminDraft) => Promise<void>
  onArchiveBrother: (memberId: string) => Promise<void>
  onAddFamily: (family: { name: string; symbol: string }) => Promise<void>
  onAddEvent: (event: EventItem) => Promise<void>
  onUpdateEvent: (event: EventItem) => Promise<void>
  onDeleteEvent: (eventId: string) => Promise<void>
  onSetLineage: (
    bigMemberId: string,
    littleMemberId: string,
    action: LineageAction,
  ) => Promise<void>
}) {
  const allowedNav = memberNav.filter((item) =>
    item.minRole ? hasRequiredRole(role, item.minRole) : true,
  )

  const activeMemberIndex = memberId
    ? brothers.findIndex((brother) => brother.memberId === memberId)
    : brothers.findIndex((brother) => brother.name === memberName)
  const currentBrother =
    activeMemberIndex >= 0 ? brothers[activeMemberIndex] : brothers[0] ?? null

  return (
    <div className="member-shell">
      <aside className="member-sidebar">
        <Logo light onClick={() => setPage("dashboard")} />
        <div className="sidebar-chapter">
          <span>Purdue chapter</span>
          <span className="role-badge">{role}</span>
        </div>
        <nav className="sidebar-nav" aria-label="Member portal">
          {navGroups.map((group) => {
            const items = group.ids
              .map((id) => allowedNav.find((item) => item.id === id))
              .filter((item): item is (typeof allowedNav)[number] => Boolean(item))
            if (items.length === 0) return null
            return (
              <div className="nav-group" key={group.label}>
                <span className="nav-label">{group.label}</span>
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item${page === item.id ? " is-active" : ""}`}
                    aria-current={page === item.id ? "page" : undefined}
                    onClick={() => setPage(item.id)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.minRole && (
                      <LockKeyhole className="lock" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            )
          })}
        </nav>
        <div className="member-user">
          <Avatar
            name={memberName || currentBrother?.name || "Brother"}
            pos={currentBrother?.pos || "16%"}
            imageUrl={currentBrother?.photoUrl}
            imageCrop={currentBrother?.photoCrop}
            className="avatar-sm"
          />
          <div className="member-user-info">
            <strong>{memberName || currentBrother?.name || "Brother"}</strong>
            <span>{currentBrother?.year || "Member"}</span>
          </div>
          <button type="button" onClick={logout} title="Log out" aria-label="Log out">
            <ExternalLink size={16} aria-hidden="true" />
          </button>
        </div>
      </aside>

      <div className="member-content">
        <div className="mobile-member-bar">
          <Logo onClick={() => setPage("dashboard")} />
          <select
            aria-label="Portal section"
            value={page}
            onChange={(event) => setPage(event.target.value as MemberPage)}
          >
            {allowedNav.map((item) => (
              <option value={item.id} key={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="mobile-logout"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
          >
            <ExternalLink size={16} aria-hidden="true" />
          </button>
        </div>
        {dataError && (
          <p className="data-error member-data-error" role="alert">
            Chapter data could not be loaded: {dataError}
          </p>
        )}
        {dataLoading ? (
          <div className="app-loading member-loading">
            <span>Loading chapter data…</span>
          </div>
        ) : (
          <>
            {page === "dashboard" && (
              <Dashboard
                setPage={setPage}
                role={role}
                brothers={brothers}
                events={events}
                memberName={memberName}
                member={currentBrother}
              />
            )}
            {page === "events" && <InternalEvents events={events} />}
            {page === "families" && (
              <FamilyPage brothers={brothers} families={families} lineage={lineage} />
            )}
            {page === "profile" && currentBrother && (
              <Profile
                role={role}
                brother={currentBrother}
                families={families}
                interestsReady={interestsReady}
                onSave={(updates, photoFile) =>
                  onSaveBrother(updates, memberId, currentBrother.name, photoFile)
                }
              />
            )}
            {page === "admin" && (
              <BoardAdmin
                role={role}
                brothers={brothers}
                families={families}
                events={events}
                interestsReady={interestsReady}
                onAddBrother={onAddBrother}
                onUpdateBrother={onUpdateBrother}
                onArchiveBrother={onArchiveBrother}
                onAddFamily={onAddFamily}
                onAddEvent={onAddEvent}
                onUpdateEvent={onUpdateEvent}
                onDeleteEvent={onDeleteEvent}
                lineage={lineage}
                onSetLineage={onSetLineage}
              />
            )}
            {page === "settings" && <AdminSettings role={role} />}
          </>
        )}
      </div>
    </div>
  )
}
