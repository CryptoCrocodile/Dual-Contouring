/**
 * 3D Array container and iteration helpers
 * Ported from C++ Array3D.hpp
 */

import { Vec2 } from "../math/vec2.js";
import { Vec3 } from "../math/vec3.js";

export class Array3D<T> {
  private _size: Vec3;
  private _array: T[];

  constructor(size: Vec3, fill?: T) {
    this._size = size.clone();
    const vol = size.x * size.y * size.z;
    this._array = new Array(vol);
    if (fill !== undefined) {
      for (let i = 0; i < vol; i++) {
        // Deep copy for objects to avoid shared references
        if (typeof fill === "object" && fill !== null) {
          this._array[i] = { ...fill };
        } else {
          this._array[i] = fill;
        }
      }
    }
  }

  size(): Vec3 {
    return this._size;
  }

  private index(pos: Vec3): number {
    return ((pos.z * this._size.y) + pos.y) * this._size.x + pos.x;
  }

  get(pos: Vec3): T {
    return this._array[this.index(pos)];
  }

  set(pos: Vec3, val: T): void {
    this._array[this.index(pos)] = val;
  }
}

/**
 * Iterate over a 2D grid [min, max).
 * Calls fun(Vec2(x, y)) for each position.
 */
export function foreach2D(
  minOrMax: Vec2,
  maxOrFun: Vec2 | ((pos: Vec2) => void),
  fun?: (pos: Vec2) => void
): void {
  let min: Vec2;
  let max: Vec2;
  let callback: (pos: Vec2) => void;

  if (typeof maxOrFun === "function") {
    min = Vec2.zero();
    max = minOrMax;
    callback = maxOrFun;
  } else {
    min = minOrMax;
    max = maxOrFun;
    callback = fun!;
  }

  for (let y = min.y; y < max.y; ++y) {
    for (let x = min.x; x < max.x; ++x) {
      callback(new Vec2(x, y));
    }
  }
}

/**
 * Iterate over a 3D grid [min, max).
 * Calls fun(Vec3(x, y, z)) for each position.
 */
export function foreach3D(
  minOrMax: Vec3,
  maxOrFun: Vec3 | ((pos: Vec3) => void),
  fun?: (pos: Vec3) => void
): void {
  let min: Vec3;
  let max: Vec3;
  let callback: (pos: Vec3) => void;

  if (typeof maxOrFun === "function") {
    min = Vec3.zero();
    max = minOrMax;
    callback = maxOrFun;
  } else {
    min = minOrMax;
    max = maxOrFun;
    callback = fun!;
  }

  for (let z = min.z; z < max.z; ++z) {
    for (let y = min.y; y < max.y; ++y) {
      for (let x = min.x; x < max.x; ++x) {
        callback(new Vec3(x, y, z));
      }
    }
  }
}
