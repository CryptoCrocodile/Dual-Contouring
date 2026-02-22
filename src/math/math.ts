/**
 * Math utilities ported from EmiLib 3.0
 * Original by emilk, 2012-09-09
 */

// In TypeScript, all numbers are double-precision floats (equivalent to C++ `double`)
export type real = number;

export const PI = 3.1415926535897932384626433;
export const TAU = 2 * PI;
export const INF = Infinity;

export const EPSd = 1e-11;
export const EPSf = 2e-5;
export const EPS = EPSd; // real = double

export function floorI(f: number): number {
  return Math.floor(f);
}

export function ceilI(f: number): number {
  return Math.ceil(f);
}

export function roundI(f: number): number {
  return f < 0 ? Math.round(f) || 0 : Math.round(f);
}

export function abs(f: number): number {
  return f < 0 ? -f : f;
}

export function sign(val: number): number {
  return val < 0 ? -1 : val > 0 ? 1 : 0;
}

export function signF(val: number): number {
  return val < 0 ? -1 : val > 0 ? 1 : 0;
}

export function clamp(x: number, mn: number, mx: number): number {
  return x < mn ? mn : x > mx ? mx : x;
}

export function clamp01(x: number): number {
  return clamp(x, 0, 1);
}

export function lerp(a: number, b: number, t: number): number {
  return a * (1 - t) + b * t;
}

export function average(a: number, b: number): number {
  return (a + b) / 2;
}

export function sqr(x: number): number {
  return x * x;
}

export function cube(x: number): number {
  return x * x * x;
}

export function deg2Rad(a: number): number {
  return (a * PI) / 180;
}

export function wrapAngle(a: number): number {
  while (a < -PI) a += TAU;
  while (a > +PI) a -= TAU;
  return a;
}

export function lerpAngle(a0: number, a1: number, t: number): number {
  return a0 + t * wrapAngle(a1 - a0);
}

export function sortPair(a: number, b: number): [number, number] {
  return b < a ? [b, a] : [a, b];
}

export function isFiniteNum(t: number): boolean {
  return Number.isFinite(t) && !Number.isNaN(t);
}

export function isZero(v: number, eps: number = EPSf): boolean {
  return abs(v) <= eps;
}

export function max(a: number, b: number): number {
  return a > b ? a : b;
}

export function equals(
  a: number,
  b: number,
  eps: number = EPSd
): boolean {
  return abs(a - b) < eps;
}

export function hermite(
  p0: number,
  m0: number,
  p1: number,
  m1: number,
  t: number
): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * p0 +
    (t3 - 2 * t2 + t) * m0 +
    (-2 * t3 + 3 * t2) * p1 +
    (t3 - t2) * m1
  );
}

export function easeInEaseOut(t: number): number {
  return 3 * t * t - 2 * t * t * t;
}

export function sinc(x: number): number {
  if (x === 0) return 1;
  return Math.sin(PI * x) / (PI * x);
}
