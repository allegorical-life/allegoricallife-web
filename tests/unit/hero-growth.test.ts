import { describe, expect, it } from "vitest";

import { GROWTH_VIEWBOX, HERO_GROWTH, generateGrowth, type GrowthBranch } from "@/lib/hero-growth";

/** The `[x1, y1, cx, cy, x2, y2]` numbers from a branch's `M x y Q cx cy x2 y2` path. */
function points(b: GrowthBranch) {
  const [x1, y1, cx, cy, x2, y2] = b.d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  return { x1, y1, cx, cy, x2, y2 };
}

describe("hero growth network", () => {
  it("is deterministic: the same seed always gives the same picture", () => {
    expect(generateGrowth()).toEqual(generateGrowth());
    expect(HERO_GROWTH).toEqual(generateGrowth());
  });

  it("a different seed gives a different picture", () => {
    expect(generateGrowth({ seed: 12 }).branches[0].d).not.toBe(generateGrowth({ seed: 11 }).branches[0].d);
  });

  it("stays light: a bounded number of branches, spread across five roots", () => {
    const { branches, nodes } = HERO_GROWTH;
    expect(branches.length).toBeGreaterThanOrEqual(60);
    expect(branches.length).toBeLessThanOrEqual(5 * 19);
    expect(branches.filter((b) => b.depth === 0)).toHaveLength(5);
    expect(nodes.length).toBeGreaterThan(20);
  });

  it("every root grows, not just the first (no starved roots)", () => {
    const perRoot = new Map<number, number>();
    const roots = HERO_GROWTH.branches.filter((b) => b.depth === 0).map((b) => points(b).x1);
    for (const b of HERO_GROWTH.branches) {
      // Attribute each branch to the nearest root along x at its start (roots are far apart).
      const { x1 } = points(b);
      const root = roots.reduce((best, r) => (Math.abs(r - x1) < Math.abs(best - x1) ? r : best));
      perRoot.set(root, (perRoot.get(root) ?? 0) + 1);
    }
    for (const r of roots) expect(perRoot.get(r) ?? 0).toBeGreaterThanOrEqual(8);
  });

  it("grows upward from the bottom edge", () => {
    for (const b of HERO_GROWTH.branches) {
      const p = points(b);
      expect(p.y2).toBeLessThan(p.y1);
      if (b.depth === 0) expect(p.y1).toBeGreaterThan(GROWTH_VIEWBOX.height - 20);
    }
  });

  it("each branch starts where its parent ends, at the moment the parent finishes drawing", () => {
    const { branches } = HERO_GROWTH;
    for (const child of branches.filter((b) => b.depth > 0)) {
      const c = points(child);
      const parent = branches.find((b) => {
        if (b.depth !== child.depth - 1) return false;
        const p = points(b);
        return Math.abs(p.x2 - c.x1) < 0.11 && Math.abs(p.y2 - c.y1) < 0.11;
      });
      expect(parent, `no parent for ${child.d}`).toBeDefined();
      expect(Math.abs(parent!.delay + parent!.dur - child.delay)).toBeLessThan(0.03);
    }
  });

  it("tips appear exactly when their branch finishes, and branches thin toward the tips", () => {
    const { branches, nodes } = HERO_GROWTH;
    for (const n of nodes) {
      const owner = branches.find((b) => {
        const p = points(b);
        return Math.abs(p.x2 - n.x) < 0.11 && Math.abs(p.y2 - n.y) < 0.11;
      });
      expect(owner, `no branch ends at ${n.x},${n.y}`).toBeDefined();
      expect(Math.abs(owner!.delay + owner!.dur - n.delay)).toBeLessThan(0.03);
    }
    const root = branches.find((b) => b.depth === 0)!;
    const deepest = branches.reduce((a, b) => (b.depth > a.depth ? b : a));
    expect(deepest.width).toBeLessThan(root.width);
  });

  it("finishes growing within a calm, bounded time", () => {
    expect(HERO_GROWTH.totalSeconds).toBeGreaterThan(5);
    expect(HERO_GROWTH.totalSeconds).toBeLessThan(12);
  });
});
