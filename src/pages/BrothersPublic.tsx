import { useState } from "react"
import { ArrowRight, Search, UsersRound } from "lucide-react"
import type { Brother } from "../data"
import { isAlumniStatus, normalizeName } from "../lib/roster"
import {
  graduationYearOptions,
  matchesPracticeFilters,
  normalizePracticeInterest,
  practiceInterestOptions,
} from "../lib/practice"
import { Avatar, Tag } from "../components/Brand"

export function BrothersPublic({ brothers }: { brothers: Brother[] }) {
  const [query, setQuery] = useState("")
  const [practiceFilter, setPracticeFilter] = useState("all")
  const [graduationFilter, setGraduationFilter] = useState("all")
  const practiceOptions = practiceInterestOptions(brothers)
  const graduationOptions = graduationYearOptions(brothers)
  const hasActiveFilters = practiceFilter !== "all" || graduationFilter !== "all"

  const matchesQuery = (brother: Brother) =>
    normalizeName(
      `${brother.name} ${brother.major} ${brother.boardPosition || ""} ${
        brother.committeeTeam || ""
      } ${normalizePracticeInterest(brother.practiceInterest)}`,
    ).includes(normalizeName(query)) &&
    matchesPracticeFilters(brother, practiceFilter, graduationFilter)

  const boardMembers = brothers.filter(
    (brother) => brother.boardPosition && matchesQuery(brother),
  )
  const boardIds = new Set(boardMembers.map((brother) => brother.memberId))
  const activeMembers = brothers.filter(
    (brother) =>
      brother.active &&
      !boardIds.has(brother.memberId) &&
      matchesQuery(brother),
  )

  const alumniMembers = brothers
    .filter((brother) => isAlumniStatus(brother.status) && matchesQuery(brother))
    .sort((a, b) => {
      if (a.name === "Jake Hirshbeck") return 1
      if (b.name === "Jake Hirshbeck") return -1
      return a.name.localeCompare(b.name)
    })

  const renderBoardCard = (brother: Brother) => (
    <article className="board-card" key={brother.memberId || brother.name}>
      <Avatar
        name={brother.name}
        pos={brother.pos}
        imageUrl={brother.photoUrl}
        imageCrop={brother.photoCrop}
        shape="portrait"
      />
      <div className="board-card-body">
        <span className="board-role">{brother.boardPosition}</span>
        <h3>
          {brother.name}
          {brother.isFounder && <Tag tone="gray">Founder</Tag>}
        </h3>
        <p className="board-detail">
          {[brother.major, brother.committeeTeam].filter(Boolean).join(" · ") ||
            "Executive board"}
        </p>
        {brother.practiceInterest && (
          <p className="member-interest">{brother.practiceInterest}</p>
        )}
      </div>
    </article>
  )

  const renderBrotherCard = (brother: Brother & { role?: string }) => (
    <article className="brother-card" key={brother.memberId || brother.name}>
      <Avatar
        name={brother.name}
        pos={brother.pos}
        imageUrl={brother.photoUrl}
        imageCrop={brother.photoCrop}
        shape="portrait"
      />
      <div className="brother-card-info">
        <h3>
          {brother.name}
          {brother.isFounder && <Tag tone="gray">Founder</Tag>}
        </h3>
        <p>
          {brother.role || brother.major || "Brother"}
          {brother.committeeTeam && (
            <span className="member-team"> · {brother.committeeTeam}</span>
          )}
        </p>
        {brother.practiceInterest && (
          <p className="member-interest">{brother.practiceInterest}</p>
        )}
      </div>
    </article>
  )

  return (
    <main className="page-main">
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Leadership &amp; brotherhood</span>
          <h1>
            The Executive <em>Board.</em>
          </h1>
          <p>Get to know the people shaping Kappa Alpha Pi at Purdue.</p>
        </div>
      </section>

      {brothers.length === 0 ? (
        <section className="page-section">
          <div className="container">
            <div className="empty-panel">
              <UsersRound size={30} aria-hidden="true" />
              <h2>Member profiles are being updated</h2>
              <p>
                Profiles appear here when members choose to share them publicly.
                The private chapter directory is available after member
                sign-in.
              </p>
              <a
                className="button"
                href="mailto:kapipurdue@gmail.com?subject=KAPi%20Purdue%20membership%20inquiry"
              >
                Contact the chapter <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      ) : (
        <>
          <div className="container directory-search-row">
            <div className="directory-filters">
              <label className="search-box directory-search">
                <Search size={16} aria-hidden="true" />
                <input
                  aria-label="Search public members"
                  placeholder="Search people, roles, or teams"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <div className="filter-selects" role="group" aria-label="Filter directory">
                <label className="filter-select">
                  <span>Practice area</span>
                  <select
                    value={practiceFilter}
                    onChange={(event) => setPracticeFilter(event.target.value)}
                  >
                    <option value="all">All practice areas</option>
                    {practiceOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="filter-select">
                  <span>Graduation year</span>
                  <select
                    value={graduationFilter}
                    onChange={(event) => setGraduationFilter(event.target.value)}
                  >
                    <option value="all">All years</option>
                    {graduationOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="text-button filter-clear"
                    onClick={() => {
                      setPracticeFilter("all")
                      setGraduationFilter("all")
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          </div>

          <section className="page-section">
            <div className="container">
              <div className="section-label">
                <h2>Executive board</h2>
                <p>Leadership and chapter operations.</p>
              </div>
              <div className="board-grid">
                {boardMembers.map(renderBoardCard)}
                {boardMembers.length === 0 && (
                  <p className="empty-state">
                    No consented board profiles match your search.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="page-section page-section-tight">
            <div className="container">
              <div className="section-label">
                <h2>Active members</h2>
                <p>Current members of the chapter.</p>
              </div>
              <div className="brother-grid">
                {activeMembers.map(renderBrotherCard)}
                {activeMembers.length === 0 && (
                  <p className="empty-state">
                    No consented active profiles match your search.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="page-section">
            <div className="container">
              <div className="section-label">
                <h2>Alumni</h2>
                <p>Former brothers and chapter founders.</p>
              </div>
              <div className="brother-grid">
                {alumniMembers.map((brother) =>
                  renderBrotherCard({
                    ...brother,
                    role: brother.major || "Alumni brother",
                  }),
                )}
                {alumniMembers.length === 0 && (
                  <p className="empty-state">
                    No consented alumni profiles match your search.
                  </p>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </main>
  )
}
