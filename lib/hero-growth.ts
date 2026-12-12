/**
 * A deterministic, branching growth pattern for the home page hero.
 *
 * Roots start at the bottom edge and branch upward. Each branch is a curve whose
 * draw-in starts when its parent finishes, so the network visibly grows outward
 * from its seeds. The generator is seeded, so the server render and the browser
 * produce exactly the same markup (no hydration mismatch) and the picture never
 * changes between visits.
 */
export const GROWTH_VIEWBOX = { width: 1600, height: 900 } as const;

export interface GrowthBranch {
  d: string;
  /** Seconds before this branch starts drawing. */
  delay: number;
  /** Seconds it takes to draw. */
  dur: number;
  /** Stroke width in viewBox units; thinner toward the tips. */
  width: number;
  depth: number;
}

export interface GrowthNode {
  x: number;
  y: number;
  r: number;
  /** Seconds before the node appears (when its branch finishes). */
  delay: number;
}

export interface Growth {
  branches: GrowthBranch[];
  nodes: GrowthNode[];
  /** Seconds until the last branch has finished drawing. */
  totalSeconds: number;
}

/** Small, fast, well-distributed seeded PRNG (mulberry32). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);
const DEG = Math.PI / 180;

/** Keep branches growing upward (screen y points down, so up is -90 degrees). */
function clampUp(angle: number): number {
  return Math.min(-22, Math.max(-158, angle));
}

interface Options {
  seed?: number;
  /** Branches per root; the SVG stays light and every root grows evenly. */
  branchesPerRoot?: number;
  maxDepth?: number;
}

interface Pending {
  x: number;
  y: number;
  angle: number;
  len: number;
  depth: number;
  delay: number;
}

export function generateGrowth({ seed = 11, branchesPerRoot = 19, maxDepth = 5 }: Options = {}): Growth {
  const rnd = mulberry32(seed);
  const { height: H } = GROWTH_VIEWBOX;
  const branches: GrowthBranch[] = [];
  const nodes: GrowthNode[] = [];
  const SPEED = 105; // viewBox units drawn per second
  let totalSeconds = 0;

  // Seeds along the bottom, heights and angles varied so it reads as organic.
  const roots: Pending[] = [
    { x: 250, y: H - 6, angle: -78, len: 215, depth: 0, delay: 0.3 },
    { x: 640, y: H - 6, angle: -96, len: 240, depth: 0, delay: 1.4 },
    { x: 1010, y: H - 6, angle: -84, len: 250, depth: 0, delay: 0.1 },
    { x: 1330, y: H - 6, angle: -100, len: 230, depth: 0, delay: 1.0 },
    { x: 1500, y: H - 6, angle: -72, len: 190, depth: 0, delay: 2.0 },
  ];

  for (const root of roots) {
    // Breadth-first so a root grows evenly outward instead of one limb hogging the budget.
    const queue: Pending[] = [root];
    let used = 0;

    while (queue.length > 0) {
      const p = queue.shift()!;
      used += 1;

      const rad = p.angle * DEG;
      const x2 = p.x + Math.cos(rad) * p.len;
      const y2 = p.y + Math.sin(rad) * p.len;
      // Bend the curve sideways a little so no branch is a ruler-straight line.
      const bend = (rnd() - 0.5) * 0.55;
      const perp = rad + Math.PI / 2;
      const cx = (p.x + x2) / 2 + Math.cos(perp) * p.len * bend * 0.5;
      const cy = (p.y + y2) / 2 + Math.sin(perp) * p.len * bend * 0.5;
      const dur = p.len / SPEED;
      const end = p.delay + dur;
      totalSeconds = Math.max(totalSeconds, end);

      branches.push({
        d: `M${f(p.x)} ${f(p.y)} Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}`,
        delay: +p.delay.toFixed(2),
        dur: +dur.toFixed(2),
        width: +Math.max(0.9, 2.6 - p.depth * 0.42).toFixed(2),
        depth: p.depth,
      });

      const roll = rnd();
      const count = p.depth === 0 ? 2 : roll < 0.3 ? 1 : roll < 0.85 ? 2 : 3;
      const offsets =
        count === 1
          ? [(rnd() - 0.5) * 34]
          : count === 2
            ? [-(16 + rnd() * 26), 16 + rnd() * 26]
            : [-(28 + rnd() * 10), (rnd() - 0.5) * 14, 28 + rnd() * 10];
      const stop = rnd() < 0.18;

      const terminal =
        p.depth >= maxDepth ||
        p.len < 46 ||
        (p.depth >= 2 && stop) ||
        used + queue.length + count > branchesPerRoot;

      if (terminal) {
        nodes.push({ x: +f(x2), y: +f(y2), r: +(2.2 + rnd() * 2.4).toFixed(1), delay: +end.toFixed(2) });
        continue;
      }

      for (const offset of offsets) {
        queue.push({
          x: x2,
          y: y2,
          angle: clampUp(p.angle + offset),
          len: p.len * (0.68 + rnd() * 0.12),
          depth: p.depth + 1,
          delay: end,
        });
      }
    }
  }

  return { branches, nodes, totalSeconds: +totalSeconds.toFixed(2) };
}

/** Generated once at module load; identical on server and client. */
export const HERO_GROWTH: Growth = generateGrowth();
