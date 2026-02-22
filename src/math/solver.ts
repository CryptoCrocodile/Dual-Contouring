/**
 * Linear algebra solvers ported from C++
 * Simple low-dimensional solvers for 3x3 systems
 */

import { abs } from "./math.js";
import { Vec3 } from "./vec3.js";

function determinant(
  a: number, b: number, c: number,
  d: number, e: number, f: number,
  g: number, h: number, i: number
): number {
  return (
    a * e * i +
    b * f * g +
    c * d * h -
    a * f * h -
    b * d * i -
    c * e * g
  );
}

/**
 * Solves for x in A*x = b using Cramer's rule.
 * A is a 3x3 matrix stored row-wise (9 elements).
 * b is a 3-element column vector.
 */
export function solve3x3(A: number[], b: number[]): Vec3 {
  const det = determinant(
    A[0], A[1], A[2],
    A[3], A[4], A[5],
    A[6], A[7], A[8]
  );

  if (abs(det) <= 1e-12) {
    console.error("Oh-oh - small determinant:", det);
    return new Vec3(NaN);
  }

  const x = determinant(
    b[0], A[1], A[2],
    b[1], A[4], A[5],
    b[2], A[7], A[8]
  );

  const y = determinant(
    A[0], b[0], A[2],
    A[3], b[1], A[5],
    A[6], b[2], A[8]
  );

  const z = determinant(
    A[0], A[1], b[0],
    A[3], A[4], b[1],
    A[6], A[7], b[2]
  );

  return new Vec3(x / det, y / det, z / det);
}

/**
 * Solves A*x = b for over-determined systems.
 * Uses At*A*x = At*b (normal equations).
 * Each Vec3 in A is a row of the A-matrix.
 * N is the number of rows.
 */
export function leastSquares(N: number, A: Vec3[], b: number[]): Vec3 {
  if (N === 3) {
    const A_mat = [
      A[0].x, A[0].y, A[0].z,
      A[1].x, A[1].y, A[1].z,
      A[2].x, A[2].y, A[2].z,
    ];
    return solve3x3(A_mat, b);
  }

  // Compute At * A (3x3 matrix)
  const At_A: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];

  for (let i = 0; i < 3; ++i) {
    for (let j = 0; j < 3; ++j) {
      let sum = 0;
      for (let k = 0; k < N; ++k) {
        sum += A[k].get(i) * A[k].get(j);
      }
      At_A[i][j] = sum;
    }
  }

  // Compute At * b (3-element vector)
  const At_b: number[] = [0, 0, 0];

  for (let i = 0; i < 3; ++i) {
    let sum = 0;
    for (let k = 0; k < N; ++k) {
      sum += A[k].get(i) * b[k];
    }
    At_b[i] = sum;
  }

  // Flatten At_A to row-wise array
  const At_A_flat = [
    At_A[0][0], At_A[0][1], At_A[0][2],
    At_A[1][0], At_A[1][1], At_A[1][2],
    At_A[2][0], At_A[2][1], At_A[2][2],
  ];

  return solve3x3(At_A_flat, At_b);
}
