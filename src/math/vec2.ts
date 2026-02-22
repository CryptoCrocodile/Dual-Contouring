/**
 * 2D Vector class ported from EmiLib 4
 * Original by Emil Ernerfeldt, 2012-05-27
 */

import { isZero, sign, signF, clamp as clampScalar } from "./math.js";

export class Vec2 {
  x: number;
  y: number;

  constructor(x: number = 0, y?: number) {
    this.x = x;
    this.y = y !== undefined ? y : x;
  }

  static zero(): Vec2 {
    return new Vec2(0, 0);
  }

  static from(x: number, y: number): Vec2 {
    return new Vec2(x, y);
  }

  /** Returns the unit-vector of a certain angle */
  static angled(a: number): Vec2 {
    let v = new Vec2(Math.cos(a), Math.sin(a));
    v = Vec2.idealizedNormal(v);
    return v;
  }

  /** If the angle is very close to a factor of 45deg, snap to it */
  static idealizedNormal(vec: Vec2): Vec2 {
    const result = vec.clone();
    if (isZero(Math.abs(result.x) - Math.abs(result.y))) {
      result.x = signF(result.x);
      result.y = signF(result.y);
      result.mulScalar(Math.SQRT2 / 2);
    } else {
      for (let a = 0; a < 2; ++a) {
        if (isZero(Math.abs(result.get(a)))) {
          result.set(a, 0);
          result.set(1 - a, sign(result.get(1 - a)));
          break;
        }
      }
    }
    return result;
  }

  static min(a: Vec2, b: Vec2): Vec2 {
    return new Vec2(Math.min(a.x, b.x), Math.min(a.y, b.y));
  }

  static max(a: Vec2, b: Vec2): Vec2 {
    return new Vec2(Math.max(a.x, b.x), Math.max(a.y, b.y));
  }

  clone(): Vec2 {
    return new Vec2(this.x, this.y);
  }

  get(i: number): number {
    return i === 0 ? this.x : this.y;
  }

  set(i: number, v: number): void {
    if (i === 0) this.x = v;
    else this.y = v;
  }

  lenSq(): number {
    return this.x * this.x + this.y * this.y;
  }

  len(): number {
    return Math.hypot(this.x, this.y);
  }

  normalize(): number {
    const l = this.len();
    if (l !== 0) {
      this.mulScalar(1.0 / l);
    }
    return l;
  }

  angle(): number {
    if (this.x === 0 && this.y === 0) return 0;
    return Math.atan2(this.y, this.x);
  }

  area(): number {
    return this.x * this.y;
  }

  minVal(): number {
    return Math.min(this.x, this.y);
  }

  maxVal(): number {
    return Math.max(this.x, this.y);
  }

  neg(): Vec2 {
    return new Vec2(-this.x, -this.y);
  }

  add(b: Vec2): Vec2 {
    return new Vec2(this.x + b.x, this.y + b.y);
  }

  sub(b: Vec2): Vec2 {
    return new Vec2(this.x - b.x, this.y - b.y);
  }

  mulScalar(s: number): Vec2 {
    this.x *= s;
    this.y *= s;
    return this;
  }

  scale(s: number): Vec2 {
    return new Vec2(this.x * s, this.y * s);
  }

  divScalar(s: number): Vec2 {
    return new Vec2(this.x / s, this.y / s);
  }

  addEq(b: Vec2): Vec2 {
    this.x += b.x;
    this.y += b.y;
    return this;
  }

  subEq(b: Vec2): Vec2 {
    this.x -= b.x;
    this.y -= b.y;
    return this;
  }

  equals(b: Vec2): boolean {
    return this.x === b.x && this.y === b.y;
  }

  toString(): string {
    return `<${this.x}, ${this.y}>`;
  }
}

export function dot2(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function cross2(a: Vec2, b: Vec2): number {
  return a.x * b.y - a.y * b.x;
}

export function dist2(a: Vec2, b: Vec2): number {
  return a.sub(b).len();
}

export function distSq2(a: Vec2, b: Vec2): number {
  return a.sub(b).lenSq();
}

export function normalized2(v: Vec2): Vec2 {
  const len = v.len();
  if (len === 0) return Vec2.zero();
  return v.divScalar(len);
}

export function rot90CCW(v: Vec2): Vec2 {
  return new Vec2(-v.y, v.x);
}

export function rot90CW(v: Vec2): Vec2 {
  return new Vec2(v.y, -v.x);
}

export function clampVec2(v: Vec2, mn: Vec2, mx: Vec2): Vec2 {
  return new Vec2(
    clampScalar(v.x, mn.x, mx.x),
    clampScalar(v.y, mn.y, mx.y)
  );
}
