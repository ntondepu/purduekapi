import type { Role } from "../security"
import { hasRequiredRole } from "../security"
import { Tag } from "../components/Brand"
import { MemberHeading } from "./MemberHeading"
import { ForbiddenPage } from "./ForbiddenPage"

export function AdminSettings({ role }: { role: Exclude<Role, "public"> }) {
  if (!hasRequiredRole(role, "admin")) {
    return <ForbiddenPage requiredRole="admin" />
  }

  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Admin only"
        title="Roles and settings"
        description="Manage role assignments and chapter-wide runtime settings."
      />
      <section className="member-card">
        <div className="card-heading">
          <div>
            <h2>Access policy</h2>
            <p>
              Role assignments are read from Supabase. Row-level security
              remains the authorization boundary.
            </p>
          </div>
          <Tag tone="navy">Admin only</Tag>
        </div>
        <ul className="admin-list">
          <li>Public: consented public pages and data only.</li>
          <li>
            Brother: member pages and self-service profile updates, subject to
            database policy.
          </li>
          <li>
            Board: chapter administration where the database grants write
            access.
          </li>
          <li>
            Admin: board access and role settings. Google integrations are not
            enabled here.
          </li>
        </ul>
      </section>
    </main>
  )
}
