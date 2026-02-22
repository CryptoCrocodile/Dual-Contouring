/**
 * 3D Vector class ported from EmiLib
 */

import {
  equals as equalsScalar,
  isZero,
  isFiniteNum,
  clamp as clampScalar,
} from "./math.js";
import { Vec2 } from "./vec2.js";

export class Vec3 {
  x: number;
  y: number;
  z: number;

  static readonly Axes: readonly Vec3[] = [
    new Vec3(1, 0, 0),
    new Vec3(0, 1, 0),
    new Vec3(0, 0, 1),
  ];

  constructor(x: number = 0, y?: number, z?: number) {
    if (y !== undefined && z !== undefined) {
      this.x = x;
      this.y = y;
      this.z = z;
    } else {
      // Single value: fill all components
      this.x = x;
      this.y = x;
      this.z = x;
    }
  }

  static zero(): Vec3 {
    return new Vec3(0, 0, 0);
  }

  static from(x: number, y: number, z: number): Vec3 {
    return new Vec3(x, y, z);
  }

  static fromVec2(v: Vec2, z: number): Vec3 {
    return new Vec3(v.x, v.y, z);
  }

  /** Create a Vec3 from unsigned integer components (for index positions) */
  static fromUint(x: number, y: number, z: number): Vec3 {
    return new Vec3(x, y, z);
  }

  clone(): Vec3 {
    return new Vec3(this.x, this.y, this.z);
  }

  /** Access xy as a Vec2 */
  get xy(): Vec2 {
    return new Vec2(this.x, this.y);
  }

  get(i: number): number {
    if (i === 0) return this.x;
    if (i === 1) return this.y;
    return this.z;
  }

  set(i: number, v: number): void {
    if (i === 0) this.x = v;
    else if (i === 1) this.y = v;
    else this.z = v;
  }

  lenSq(): number {
    return this.x * this.x + this.y * this.y + this.z * this.z;
  }

  len(): number {
    return Math.sqrt(this.lenSq());
  }

  isNormalized(): boolean {
    return equalsScalar(this.lenSq(), 1);
  }

  normalize(): number {
    const l = this.len();
    if (l !== 0) {
      const inv = 1.0 / l;
      this.x *= inv;
      this.y *= inv;
      this.z *= inv;
    }
    return l;
  }

  volume(): number {
    return this.x * this.y * this.z;
  }

  minVal(): number {
    return Math.min(this.x, this.y, this.z);
  }

  maxVal(): number {
    return Math.max(this.x, this.y, this.z);
  }

  minAbs(): number {
    return Math.min(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z));
  }

  maxAbs(): number {
    return Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z));
  }

  minAxis(): number {
    if (this.x <= this.y && this.x <= this.z) return 0;
    if (this.y <= this.x && this.y <= this.z) return 1;
    return 2;
  }

  maxAxis(): number {
    if (this.x >= this.y && this.x >= this.z) return 0;
    if (this.y >= this.x && this.y >= this.z) return 1;
    return 2;
  }

  maxAbsAxis(): number {
    return absVec3(this).maxAxis();
  }

  // Arithmetic operations (return new Vec3)
  neg(): Vec3 {
    return new Vec3(-this.x, -this.y, -this.z);
  }

  add(v: Vec3): Vec3 {
    return new Vec3(this.x + v.x, this.y + v.y, this.z + v.z);
  }

  sub(v: Vec3): Vec3 {
    return new Vec3(this.x - v.x, this.y - v.y, this.z - v.z);
  }

  scale(s: number): Vec3 {
    return new Vec3(this.x * s, this.y * s, this.z * s);
  }

  divScalar(s: number): Vec3 {
    return new Vec3(this.x / s, this.y / s, this.z / s);
  }

  mulComponents(v: Vec3): Vec3 {
    return new Vec3(this.x * v.x, this.y * v.y, this.z * v.z);
  }

  divComponents(v: Vec3): Vec3 {
    return new Vec3(this.x / v.x, this.y / v.y, this.z / v.z);
  }

  // In-place operations
  addEq(v: Vec3): Vec3 {
    this.x += v.x;
    this.y += v.y;
    this.z += v.z;
    return this;
  }

  subEq(v: Vec3): Vec3 {
    this.x -= v.x;
    this.y -= v.y;
    this.z -= v.z;
    return this;
  }

  scaleEq(s: number): Vec3 {
    this.x *= s;
    this.y *= s;
    this.z *= s;
    return this;
  }

  divEq(s: number): Vec3 {
    this.x /= s;
    this.y /= s;
    this.z /= s;
    return this;
  }

  equals(v: Vec3): boolean {
    return this.x === v.x && this.y === v.y && this.z === v.z;
  }

  isZero(): boolean {
    return this.x === 0 && this.y === 0 && this.z === 0;
  }

  toString(): string {
    return `<${this.x}, ${this.y}, ${this.z}>`;
  }
}

// Free functions

export function dot3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function cross3(lhs: Vec3, rhs: Vec3): Vec3 {
  return new Vec3(
    lhs.y * rhs.z - lhs.z * rhs.y,
    lhs.z * rhs.x - lhs.x * rhs.z,
    lhs.x * rhs.y - lhs.y * rhs.x
  );
}

export function mulVec3(lhs: Vec3, rhs: Vec3): Vec3 {
  return new Vec3(lhs.x * rhs.x, lhs.y * rhs.y, lhs.z * rhs.z);
}

export function divVec3(lhs: Vec3, rhs: Vec3): Vec3 {
  return new Vec3(lhs.x / rhs.x, lhs.y / rhs.y, lhs.z / rhs.z);
}

export function dist3(a: Vec3, b: Vec3): number {
  return a.sub(b).len();
}

export function distSq3(a: Vec3, b: Vec3): number {
  return a.sub(b).lenSq();
}

export function normalized3(v: Vec3): Vec3 {
  const len = v.len();
  if (len === 0) {
    return Vec3.zero();
  }
  return v.divScalar(len);
}

export function normalizedOrZero(v: Vec3): Vec3 {
  const len = v.len();
  if (isZero(len)) {
    return Vec3.zero();
  }
  return v.divScalar(len);
}

export function roundVec3(v: Vec3): Vec3 {
  return new Vec3(Math.round(v.x), Math.round(v.y), Math.round(v.z));
}

export function floorIVec3(v: Vec3): Vec3 {
  return new Vec3(Math.floor(v.x), Math.floor(v.y), Math.floor(v.z));
}

export function ceilIVec3(v: Vec3): Vec3 {
  return new Vec3(Math.ceil(v.x), Math.ceil(v.y), Math.ceil(v.z));
}

export function signVec3(v: Vec3): Vec3 {
  return new Vec3(
    Math.sign(v.x),
    Math.sign(v.y),
    Math.sign(v.z)
  );
}

export function absVec3(v: Vec3): Vec3 {
  return new Vec3(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z));
}

export function clampVec3(v: Vec3, mn: Vec3, mx: Vec3): Vec3 {
  return new Vec3(
    clampScalar(v.x, mn.x, mx.x),
    clampScalar(v.y, mn.y, mx.y),
    clampScalar(v.z, mn.z, mx.z)
  );
}

export function isFiniteVec3(v: Vec3): boolean {
  return isFiniteNum(v.x) && isFiniteNum(v.y) && isFiniteNum(v.z);
}

export function reflectVec3(d: Vec3, n: Vec3): Vec3 {
  return d.sub(n.scale(2 * dot3(d, n)));
}

export function projectOnto(v: Vec3, up: Vec3): Vec3 {
  return v.sub(up.scale(dot3(v, up)));
}
