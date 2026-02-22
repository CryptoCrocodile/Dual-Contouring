/**
 * Main entry point for the Dual Contouring program.
 * Generates a distance field containing a cylinder, a box and a spherical hole,
 * then generates a triangle mesh and outputs it to a .obj file.
 *
 * Ported from main.cpp
 */

import { writeFileSync } from "node:fs";
import { Vec2 } from "./math/vec2.js";
import { Vec3, normalized3, dot3 } from "./math/vec3.js";
import { INF, sign } from "./math/math.js";
import { foreach2D, foreach3D } from "./util/array3d.js";
import { Array3D } from "./util/array3d.js";
import {
  type Plane,
  type Field,
  dualContouring,
} from "./vol/contouring.js";
import {
  FieldSize,
  SubtractSphere,
  ClosedField,
  PerturbField,
  DistJitter,
  NormalJitter,
} from "./settings.js";

function addCylinder(field: Field): void {
  const size = field.size();
  const rad = size.x / 10.0;
  const center = new Vec2(size.x, size.y).scale(0.5);

  foreach3D(size, (upos: Vec3) => {
    const cell = field.get(upos);
    const vec = new Vec2(upos.x, upos.y).sub(center);
    const d = vec.len() - rad;

    if (d < cell.dist) {
      cell.dist = d;
      const n2 = vec.len() > 0 ? vec.divScalar(vec.len()) : Vec2.zero();
      cell.normal = Vec3.fromVec2(n2, 0);
    }
  });
}

function addCube(field: Field, center: Vec3, rad: number): void {
  const cubeSize = new Vec3(rad);

  foreach3D(field.size(), (p: Vec3) => {
    const cell = field.get(p);
    const r = new Vec3(p.x, p.y, p.z).sub(center);

    const a = r.maxAbsAxis();
    const dist = Math.abs(r.get(a)) - cubeSize.get(a);
    const normal = Vec3.Axes[a].scale(sign(r.get(a)));

    if (dist < cell.dist) {
      cell.dist = dist;
      cell.normal = normal;
    }
  });
}

function addSphere(field: Field, center: Vec3, rad: number): void {
  foreach3D(field.size(), (upos: Vec3) => {
    const cell = field.get(upos);
    const vec = new Vec3(upos.x, upos.y, upos.z).sub(center);
    const d = vec.len() - rad;

    if (d < cell.dist) {
      cell.dist = d;
      cell.normal = normalized3(vec);
    }
  });
}

function removeSphere(field: Field, center: Vec3, rad: number): void {
  foreach3D(field.size(), (upos: Vec3) => {
    const cell = field.get(upos);
    const vec = new Vec3(upos.x, upos.y, upos.z).sub(center);
    const d = vec.len() - rad;

    if (-d > cell.dist) {
      cell.dist = -d;
      cell.normal = normalized3(vec).neg();
    }
  });
}

/** Box-Muller transform: generate normally-distributed random numbers */
function gaussianRandom(mean: number, stddev: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return z0 * stddev + mean;
}

/** Add random jitter to emulate noisy input */
function perturbField(field: Field): void {
  if (DistJitter <= 0 && NormalJitter <= 0) return;

  foreach3D(field.size(), (upos: Vec3) => {
    const cell = field.get(upos);
    cell.dist += gaussianRandom(0, DistJitter);
    cell.normal = cell.normal.add(
      new Vec3(
        gaussianRandom(0, NormalJitter),
        gaussianRandom(0, NormalJitter),
        gaussianRandom(0, NormalJitter)
      )
    );
    cell.normal.normalize();
  });
}

/** Ensure periphery has dist>0 */
function closeField(field: Field): void {
  const oa = [
    [1, 2],
    [0, 2],
    [0, 1],
  ];
  const fs = field.size();

  for (let a = 0; a < 3; ++a) {
    const a0 = oa[a][0];
    const a1 = oa[a][1];
    const sideSize = new Vec2(fs.get(a0), fs.get(a1));

    foreach2D(sideSize, (p2: Vec2) => {
      const p3 = Vec3.zero();
      p3.set(a0, p2.x);
      p3.set(a1, p2.y);
      p3.set(a, 0);

      const cell0 = field.get(p3);
      if (cell0.dist <= 0) {
        cell0.dist = 0.5;
        cell0.normal = Vec3.Axes[a].neg();
      }

      p3.set(a, fs.get(a) - 1);

      const cell1 = field.get(p3);
      if (cell1.dist <= 0) {
        cell1.dist = 0.5;
        cell1.normal = Vec3.Axes[a].clone();
      }
    });
  }
}

function generateField(): Field {
  const Size = new Vec3(FieldSize);
  const field = new Array3D<Plane>(Size, {
    dist: INF,
    normal: Vec3.zero(),
  });

  // Similar test case to the original Dual Contouring paper:
  // A cylinder with an added box and a sphere subtracted from that box.

  addCylinder(field);

  {
    const center = new Vec3(Size.x, Size.y, Size.z).scale(0.5);
    const rad = (Size.x * 3) / 16.0;
    addCube(field, center, rad);
  }

  if (SubtractSphere) {
    const center = new Vec3(Size.x, Size.y, Size.z)
      .scale(0.5)
      .add(new Vec3(0, 0, Size.z).scale(2.0 / 16.0));
    const rad = (Size.x * 3.5) / 16.0;
    removeSphere(field, center, rad);
  } else {
    const center = new Vec3(Size.x, Size.y, Size.z)
      .scale(0.5)
      .add(new Vec3(0, 0, Size.z).scale(2.0 / 16.0));
    const rad = (Size.x * 3.5) / 16.0;
    addSphere(field, center, rad);
  }

  if (PerturbField) {
    perturbField(field);
  }

  if (ClosedField) {
    closeField(field);
  }

  return field;
}

function main(): void {
  console.log(`Generating ${FieldSize}^3 field...`);
  const field = generateField();

  console.log("Contouring...");
  const mesh = dualContouring(field);

  console.log(
    `${mesh.vecs.length} vertices in ${mesh.triangles.length} triangles`
  );

  const fileName = "mesh.obj";
  console.log(`Saving as ${fileName}...`);

  const lines: string[] = [];

  lines.push("# Vertices:");
  const fieldSize = field.size();
  const halfSize = new Vec3(fieldSize.x, fieldSize.y, fieldSize.z).scale(0.5);

  for (const v_orig of mesh.vecs) {
    const v = v_orig.sub(halfSize);
    lines.push(`v ${v.x} ${v.y} ${v.z}`);
  }

  lines.push("");
  lines.push("# Triangles:");
  for (const tri of mesh.triangles) {
    lines.push(`f ${tri[0] + 1} ${tri[1] + 1} ${tri[2] + 1}`);
  }

  writeFileSync(fileName, lines.join("\n") + "\n");
  console.log("Done!");
}

main();
