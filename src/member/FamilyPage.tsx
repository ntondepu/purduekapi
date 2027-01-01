import { useState } from "react"
import type { Brother, LineageEdge } from "../data"
import { Avatar, FamilyMark } from "../components/Brand"
import { MemberHeading } from "./MemberHeading"
import { MemberDetailDialog } from "./MemberDetailDialog"

export function FamilyPage({
  brothers,
  families,
  lineage,
}: {
  brothers: Brother[]
  families: { name: string; symbol: string }[]
  lineage: LineageEdge[]
}) {
  const [selectedMember, setSelectedMember] = useState<Brother | null>(null)
  const memberById = new Map(brothers.map((brother) => [brother.memberId, brother]))
  const treeMap = new Map<
    string,
    { family: { name: string; symbol: string }; big: Brother; littles: Brother[] }
  >()
  for (const edge of lineage) {
    const big = memberById.get(edge.bigMemberId)
    const little = memberById.get(edge.littleMemberId)
    if (!big || !little) continue
    const family = families.find((item) => item.name === big.family) || {
      name: big.family,
      symbol: big.symbol,
    }
    const key = `${family.name}:${big.memberId}`
    const tree: {
      family: { name: string; symbol: string }
      big: Brother
      littles: Brother[]
    } = treeMap.get(key) || { family, big, littles: [] }
    tree.littles.push(little)
    treeMap.set(key, tree)
  }
  const trees = [...treeMap.values()]
  return (
    <main className="member-main">
      <MemberHeading
        eyebrow="Chapter lineage"
        title="Alumni families"
        description="Every family is a living story—one generation mentoring the next."
      />
      <div className="family-grid">
        {trees.map((tree) => (
          <article
            className="member-card family-tree"
            key={`${tree.family.name}:${tree.big.memberId}`}
          >
            <div className="family-title">
              <span className="family-mark" aria-hidden="true">
                <FamilyMark symbol={tree.family.symbol} size={16} />
              </span>
              <div>
                <h2>{tree.family.name}</h2>
                <p>{tree.littles.length + 1} family members</p>
              </div>
            </div>
            <button
              className="member-tree-node big-node"
              type="button"
              onClick={() => setSelectedMember(tree.big)}
              aria-label={`View ${tree.big.name}'s profile`}
            >
              <Avatar
                name={tree.big.name}
                pos={tree.big.pos}
                large
                imageUrl={tree.big.photoUrl}
                imageCrop={tree.big.photoCrop}
              />
              <h3>{tree.big.name}</h3>
              <span>Big{tree.big.year ? ` · ${tree.big.year}` : ""}</span>
              <small>View profile</small>
            </button>
            <div className="branch" aria-hidden="true">
              <span />
            </div>
            <div className="little-row">
              {tree.littles.map((little) => (
                <button
                  className="member-tree-node little-node"
                  type="button"
                  key={little.memberId}
                  onClick={() => setSelectedMember(little)}
                  aria-label={`View ${little.name}'s profile`}
                >
                  <Avatar
                    name={little.name}
                    pos={little.pos}
                    imageUrl={little.photoUrl}
                    imageCrop={little.photoCrop}
                    className="avatar-sm"
                  />
                  <h3>{little.name}</h3>
                  <span>Little{little.year ? ` · ${little.year}` : ""}</span>
                  <small>View profile</small>
                </button>
              ))}
            </div>
          </article>
        ))}
        {trees.length === 0 && (
          <section className="member-card family-empty">
            <h2>No lineage relationships available</h2>
            <p>
              Family connections will appear here when they are present in the
              chapter database.
            </p>
          </section>
        )}
      </div>
      {selectedMember && (
        <MemberDetailDialog
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </main>
  )
}
