/**
 * Global settings for easy access
 * Ported from Settings.hpp
 */

// ---- Field generation ----

/** Side of the cubic input field */
export const FieldSize = 128; // 512 -> very large memory usage

/** If true, will subtract a sphere from the scene, else add it.
 * Subtracting it produces very acute angles which produces intersecting triangles */
export const SubtractSphere = true;

/** Ensure a closed mesh by giving all field periphery a positive distance. */
export const ClosedField = true;

/** Emulate noisy input by perturbing the input field.
 * These are the standard deviation of the normal distribution of the jitter.
 * Dual contouring is VERY bad at handling noisy input,
 * even if we clamp and increase CenterPush. */
export const PerturbField = false;
export const DistJitter = 0.05;
export const NormalJitter = 0.05;

// ---- Contouring ----

/** If true, will restrict the vertex to the voxel.
 * Clamping is both necessary and sufficient to ensure no intersecting triangles.
 * Clamping will, however, not always produce as good results. */
export const Clamp = false;

/** A corner with an absolute distance greater than this will be disregarded from vertex generation.
 * A distance larger than 1 should never occur with a perfect distance field as input. */
export const MaxCornerDist = 1.0;

/** When is a vertex "far" from the voxel center?
 * Far pixels are always clamped */
export const FarAway = 2.5;

/** We add a weak push towards the center of the voxel.
 * This controls how weak. */
export const CenterPush = 0.01; // The actual push is the square of this
