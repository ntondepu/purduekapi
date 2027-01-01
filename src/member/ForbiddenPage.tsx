export function ForbiddenPage({ requiredRole }: { requiredRole: "board" | "admin" }) {
  return (
    <main className="member-main">
      <section className="member-card forbidden-card">
        <span className="eyebrow plain">403</span>
        <h2>Access denied</h2>
        <p>
          This page requires {requiredRole} access. Contact your chapter admin
          if your role should be updated.
        </p>
      </section>
    </main>
  )
}
