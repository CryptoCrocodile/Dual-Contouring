/**
 * Integer utilities ported from EmiLib 3.0
 * Original by emilk, 2012-11-03
 */

export function nextPowerOfTwo(k: number): number {
  if (k === 0) return 1;
  k--;
  for (let i = 1; i < 32; i *= 2) {
    k = k | (k >> i);
  }
  return k + 1;
}

export function isPowerOfTwo(k: number): boolean {
  return (k & (k - 1)) === 0;
}

export function nextMultipleOfN(v: number, N: number): number {
  return v === 0 ? 0 : (Math.floor((v - 1) / N) + 1) * N;
}

export function prevMultipleOfN(v: number, N: number): number {
  return Math.floor(v / N) * N;
}

export function isMultipleOfN(v: number, N: number): boolean {
  return Math.floor(v / N) * N === v;
}

export const HUGE_PRIME_0 = 0x8da6b343;
export const HUGE_PRIME_1 = 0xd8163841;
export const HUGE_PRIME_2 = 0xcb1ab31f;
