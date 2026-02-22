/**
 * Dual Contouring implementation
 * Ported from Contouring.hpp / Contouring.cpp
 *
 * Implementation of:
 *   Dual Contouring on Hermite Data
 *   Proceedings of ACM SIGGRAPH, 2002
 *   Tao Ju, Frank Losasso, Scott Schaefer and Joe Warren
 *   http://www.cs.wustl.edu/~taoju/research/dualContour.pdf
 */

import { Vec3, dot3, dist3, clampVec3, isFiniteVec3 } from "../math/vec3.js";
import { Array3D, foreach3D } from "../util/array3d.js";
import { leastSquares } from "../math/solver.js";
import { Clamp, MaxCornerDist, FarAway, CenterPush } from "../settings.js";

/**
 * For all p so that dot(p, normal) == dist
 */
export interface Plane {
  dist: number; // Signed distance to closest feature
  normal: Vec3; // Unit-length normal of the feature
}

export function planeValid(p: Plane): boolean {
  return !p.normal.isZero();
}

export type Field = Array3D<Plane>;

export type Triangle = [number, number, number];

export function flipTriangle(t: Triangle): Triangle {
  return [t[0], t[2], t[1]];
}

export interface TriMesh {
  vecs: Vec3[];
  triangles: Triangle[];
}

// ---- Constants ----

const NumCorners = 8;
const NumEdges = 3 * 4;

const Corners: Vec3[] = [
  new Vec3(0, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 1, 0), new Vec3(0, 1, 1),
  new Vec3(1, 0, 0), new Vec3(1, 0, 1), new Vec3(1, 1, 0), new Vec3(1, 1, 1),
];

type Edge = [number, number];

const Edges: Edge[] = [
  [0, 1], [0, 2], [0, 4],
  [1, 3], [1, 5],
  [2, 3], [2, 6],
  [3, 7],
  [4, 5], [4, 6],
  [5, 7],
  [6, 7],
];

interface VoxelInfo {
  vertIx: number; // -1 == no vertex
}

function constructVertices(
  field: Field,
  mesh: TriMesh,
  voxels: Array3D<VoxelInfo>
): void {
  let numClamped = 0;
  let numDistant = 0;

  // Reused arrays to avoid allocations in inner loop
  const planes: Plane[] = [];
  const A: Vec3[] = [];
  const b: number[] = [];

  foreach3D(voxels.size(), (p: Vec3) => {
    const inside: boolean[] = new Array(NumCorners);
    let numInside = 0;

    for (let ci = 0; ci < NumCorners; ++ci) {
      inside[ci] = field.get(p.add(Corners[ci])).dist <= 0;
      if (inside[ci]) {
        numInside += 1;
      }
    }

    if (numInside === 0 || numInside === NumCorners) {
      // Fully contained, or fully excluded voxel
      return;
    }

    const crossingCorners: boolean[] = new Array(NumCorners).fill(false);

    const vox = voxels.get(p);
    for (let ai = 0; ai < NumEdges; ++ai) {
      const e = Edges[ai];
      if (inside[e[0]] !== inside[e[1]]) {
        crossingCorners[e[0]] = true;
        crossingCorners[e[1]] = true;
      }
    }

    planes.length = 0;
    A.length = 0;
    b.length = 0;

    // Add candidate planes from all corners with a sign-changing edge
    for (let ci = 0; ci < NumCorners; ++ci) {
      const p_n = p.add(Corners[ci]);
      const plane = field.get(p_n);
      if (!planeValid(plane)) {
        continue; // Broken field cell (bad input)
      }

      if (!crossingCorners[ci]) {
        continue;
      }

      if (Math.abs(plane.dist) > MaxCornerDist) {
        continue;
      }

      const adjustedDist = dot3(plane.normal, p_n) - plane.dist;
      planes.push({ dist: adjustedDist, normal: plane.normal });
    }

    // Add a weak 'push' towards the voxel center to improve conditioning
    for (let ai = 0; ai < 3; ++ai) {
      const normal = Vec3.Axes[ai].scale(CenterPush);
      const pos = p.add(new Vec3(0.5));
      planes.push({ dist: dot3(normal, pos), normal });
    }

    for (const pl of planes) {
      A.push(pl.normal);
      b.push(pl.dist);
    }

    let vertex = leastSquares(A.length, A, b);

    const voxelCenter = p.add(new Vec3(0.5));

    if (!isFiniteVec3(vertex)) {
      console.error("leastSquares failed");
      vertex = voxelCenter;
    }

    const clamped = clampVec3(vertex, p, p.add(new Vec3(1)));

    if (Clamp) {
      if (!vertex.equals(clamped)) {
        vertex = clamped;
        ++numClamped;
      }
    } else if (dist3(voxelCenter, vertex) > FarAway) {
      vertex = clamped;
      ++numDistant;
    }

    vox.vertIx = mesh.vecs.length;
    mesh.vecs.push(vertex);
  });

  if (numClamped > 0) {
    console.error(`Clamped ${numClamped} vertices to voxels`);
  }

  if (numDistant > 0) {
    console.error(
      `Warning: ${numDistant} vertices far outside voxel. They were clamped.`
    );
  }
}

function constructFaces(
  field: Field,
  mesh: TriMesh,
  voxels: Array3D<VoxelInfo>
): void {
  // The edges leading to our far corner
  const FarEdges: Edge[] = [
    [3, 7],
    [5, 7],
    [6, 7],
  ];

  foreach3D(voxels.size(), (p: Vec3) => {
    const vox = voxels.get(p);
    const v0 = vox.vertIx;

    if (v0 === -1) {
      return;
    }

    const inside: boolean[] = new Array(NumCorners);

    for (let ci = 0; ci < NumCorners; ++ci) {
      inside[ci] = field.get(p.add(Corners[ci])).dist <= 0;
    }

    for (let ai = 0; ai < 3; ++ai) {
      const e = FarEdges[ai];
      if (inside[e[0]] === inside[e[1]]) {
        continue; // Not a crossing
      }

      let v1: number, v2: number, v3: number;

      if (ai === 0) {
        v1 = voxels.get(p.add(new Vec3(0, 0, 1))).vertIx;
        v2 = voxels.get(p.add(new Vec3(0, 1, 0))).vertIx;
        v3 = voxels.get(p.add(new Vec3(0, 1, 1))).vertIx;
      } else if (ai === 1) {
        v1 = voxels.get(p.add(new Vec3(0, 0, 1))).vertIx;
        v2 = voxels.get(p.add(new Vec3(1, 0, 0))).vertIx;
        v3 = voxels.get(p.add(new Vec3(1, 0, 1))).vertIx;
      } else {
        v1 = voxels.get(p.add(new Vec3(0, 1, 0))).vertIx;
        v2 = voxels.get(p.add(new Vec3(1, 0, 0))).vertIx;
        v3 = voxels.get(p.add(new Vec3(1, 1, 0))).vertIx;
      }

      if (v1 < 0 || v2 < 0 || v3 < 0) {
        console.error(
          "Bad triangle: the model will contain holes!"
        );
        continue;
      }

      let t0: Triangle = [v0, v1, v3];
      let t1: Triangle = [v0, v3, v2];

      // Get the normals right
      if (inside[e[0]] !== (ai === 1)) {
        t0 = flipTriangle(t0);
        t1 = flipTriangle(t1);
      }

      mesh.triangles.push(t0);
      mesh.triangles.push(t1);
    }
  });
}

/**
 * Dual Contouring algorithm.
 * Will use the same resolution as the field for the dual contouring.
 * No simplification.
 */
export function dualContouring(field: Field): TriMesh {
  // The field describes values at the vertices (voxel corners).
  // The size of the voxel grid is therefore one less on each dimension.
  const voxelSize = field.size().sub(new Vec3(1));
  const voxels = new Array3D<VoxelInfo>(voxelSize, { vertIx: -1 });
  const mesh: TriMesh = { vecs: [], triangles: [] };

  constructVertices(field, mesh, voxels);
  constructFaces(field, mesh, voxels);

  return mesh;
}
