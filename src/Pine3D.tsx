import { memo, useMemo, type ReactNode } from 'react'

type Point = { x: number; y: number; z: number }
type Draw = { z: number; node: ReactNode }

const turn = Math.PI * 2
const facets = 40
const tiers = [
  [305, 491, 207], [252, 424, 178], [200, 360, 148],
  [150, 294, 116], [105, 228, 82], [72, 163, 51],
]
const profile = [
  [0, .02], [.3, .23], [.55, .46], [.75, .69],
  [.89, .85], [1, 1], [.97, .72], [.95, .06],
]

function branch(tier: number, azimuth: number, height: number, radius: number): Point {
  const [top, bottom, width] = tiers[tier]
  const sway = Math.sin(azimuth * 7 + tier * 2.3)
  const tips = Math.cos(azimuth * 13 - tier)
  const r = width * radius * (1 + (.07 * sway + .075 * tips) * radius)
  return {
    x: Math.sin(azimuth) * r,
    z: Math.cos(azimuth) * r,
    y: top + (bottom - top) * height + (sway * 9 + tips * 10) * radius ** 2,
  }
}

const foliage = tiers.map((_, tier) => ({
  rings: profile.map(([height, radius]) => Array.from({ length: facets }, (_, i) =>
    branch(tier, i * turn / facets, height, radius),
  )),
  ornaments: Array.from({ length: 8 + (5 - tier) * 2 }, (_, i) => {
    const count = 8 + (5 - tier) * 2
    const a = i * turn / count + tier * .47
    const level = .79 + Math.sin(i * 15.6 + tier) * .095
    const point = branch(tier, a, level, level - .015)
    return { point, a, radius: (12.2 - tier * 1.02) * (.86 + .18 * Math.cos(i * 2.6)), tone: (i * 2 + tier) % 3 }
  }),
  garland: Array.from({ length: facets }, (_, i) => {
    const a = i * turn / facets
    const level = .75 + .084 * Math.cos(a * 2 + tier)
    return branch(tier, a, level, level + .027)
  }),
}))

function renderPine(angle: number) {
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  const project = ({ x, y, z }: Point) => {
    const dx = x * cos + z * sin
    const depth = z * cos - x * sin
    const scale = 980 / (980 - depth)
    return { x: 354 + dx * scale, y: 302 + (y - 302 + depth * .105) * scale, z: depth, scale }
  }
  const xy = ({ x, y }: Point) => `${x.toFixed(1)},${y.toFixed(1)}`
  return foliage.map(({ rings, ornaments, garland }, tier) => {
    const draw: Draw[] = []
    const rows = rings.map(ring => ring.map(project))
    for (let row = 0; row < rows.length - 1; row++) {
      for (let i = 0; i < facets; i++) {
        const j = (i + 1) % facets
        const [a, b, c, d] = [rows[row][i], rows[row][j], rows[row + 1][j], rows[row + 1][i]]
        const z = (a.z + b.z + c.z + d.z) / 4
        const theta = (i + .5) * turn / facets + angle
        const light = Math.max(0, Math.cos(theta + .64))
        const sheen = .5 + .5 * Math.sin(i * 1.83 + tier * 1.7)
        const value = row > 4 ? 0 : 12 + light * 35 + sheen * 13 - row * 1.4
        const color = `rgb(${14 + value * .78},${47 + value},${39 + value * .76})`
        const needle = row < 5 && z > 0 && row > 0
        draw.push({
          z,
          node: <g key={`facet-${row}-${i}`}>
            <polygon points={[a, b, c, d].map(xy).join(' ')} fill={color} stroke={color} strokeWidth=".8" />
            {needle && <path d={`M${(a.x + b.x) / 2} ${(a.y + b.y) / 2}L${(c.x * .72 + d.x * .28)} ${(c.y * .72 + d.y * .28)}m${(d.x - c.x) * .36} ${(d.y - c.y) * .36}l${(a.x - d.x) * .43} ${(a.y - d.y) * .43}`}
              stroke={i % 3 === 0 ? '#b7d3a3' : '#0d382f'} strokeOpacity={i % 3 === 0 ? '.3' : '.56'} strokeWidth="1.25" fill="none" strokeLinecap="round" />}
          </g>,
        })
      }
    }
    const thread = garland.map(project)
    thread.forEach((p, i) => {
      const n = thread[(i + 1) % facets]
      if (Math.cos((i + .5) * turn / facets + angle) < .04) return
      draw.push({ z: (p.z + n.z) / 2 + 3, node: <g key={`light-${i}`}>
        <path d={`M${xy(p)}L${xy(n)}`} stroke="#ff2d55" strokeWidth="1.05" fill="none" opacity=".85" />
        {i % 2 === tier % 2 && <>
          <circle cx={p.x} cy={p.y} r={4.6 * p.scale} fill="#ff1744" opacity=".4" />
          <circle cx={p.x} cy={p.y} r={1.75 * p.scale} fill="#ffffff" />
        </>}
      </g> })
    })
    ornaments.forEach(({ point, a, radius, tone }, i) => {
      if (Math.cos(a + angle) < -.055) return
      const { x, y, z, scale } = project(point)
      const r = radius * scale
      draw.push({ z: z + 8, node: <g key={`ornament-${i}`} transform={`translate(${x} ${y + r * .3})`}>
        <path d={`M0 ${-r - 7}v7`} stroke="#ffffff" strokeWidth="1" />
        <circle cx="1.5" cy="2" r={r + 1} fill="#0e3028" opacity=".52" />
        <circle r={r} fill={`url(#ball-${tone})`} />
        <rect x="-2.7" y={-r - 2} width="5.4" height="3.8" rx="1" fill="#ffffff" />
        <path d={`M${-r * .54} ${-r * .28}q${r * .1} ${-r * .26} ${r * .36} ${-r * .31}`} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity=".8" />
      </g> })
    })
    return <g key={tier}>{draw.sort((a, b) => a.z - b.z).map(({ node }) => node)}</g>
  })
}

export const Pine3D = memo(function Pine3D({ angle }: { angle: number }) {
  const tree = useMemo(() => renderPine(angle), [angle])
  return <g style={{ filter: 'drop-shadow(0 0 7px #ff174466)' }}>{tree}</g>
})
