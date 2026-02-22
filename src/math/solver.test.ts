/**
 * Tests for the linear algebra solver
 * Ported from test.cpp
 */

import { describe, it, expect } from "vitest";
import { Vec3, dist3, normalized3 } from "./vec3.js";
import { leastSquares } from "./solver.js";

interface Plane {
  dist: number;
  normal: Vec3;
}

function intersectPlanes(planes: Plane[]): Vec3 {
  const A: Vec3[] = [];
  const b: number[] = [];

  for (const p of planes) {
    A.push(p.normal);
    b.push(p.dist);
  }

  return leastSquares(A.length, A, b);
}

describe("solve3x3", () => {
  it("overdetermined", () => {
    const v = intersectPlanes([
      { dist: 1, normal: new Vec3(1, 0, 0) },
      { dist: 2, normal: new Vec3(1, 0, 0) },

      { dist: 2, normal: new Vec3(0, 1, 0) },
      { dist: 3, normal: new Vec3(0, 1, 0) },

      { dist: 3, normal: new Vec3(0, 0, 1) },
      { dist: 4, normal: new Vec3(0, 0, 1) },
    ]);

    expect(dist3(v, new Vec3(1.5, 2.5, 3.5))).toBeLessThan(1e-5);
  });

  it("underdetermined", () => {
    // When contouring we always have a weak push towards voxel center,
    // in case of an underdetermined system.
    const W = 0.01;

    const v = intersectPlanes([
      { dist: 2 * W, normal: new Vec3(W, 0, 0) },
      { dist: 2 * W, normal: new Vec3(0, W, 0) },
      { dist: 2 * W, normal: new Vec3(0, 0, W) },

      {
        dist: 0.3 * Math.SQRT2,
        normal: normalized3(new Vec3(1, 1, 0)),
      },
    ]);

    expect(dist3(v, new Vec3(0.3, 0.3, 2))).toBeLessThan(1e-3);
  });
});
