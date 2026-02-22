Dual Contouring implementation in TypeScript
=============================================

# Who?
Emil Ernerfeldt, June 2013 (original C++ version)
Ported to TypeScript, 2026


# What?
This is a TypeScript implementation of Dual Contouring, as outlined in http://www.frankpetterson.com/publications/dualcontour/dualcontour.pdf

This originated from a small weekend project, so don't expect too much!


## License
This software is in the public domain. Where that dedication is not recognized, you are granted a perpetual, irrevocable license to copy and modify this file as you see fit.

# Program
The program generates a distance field containing a cylinder, a box and a spherical hole in these. It then proceeds to generate a triangle mesh for this, outputting it to a file 'mesh.obj'.

Settings can be found in `src/settings.ts`.


# Building

    > npm install
    > npm run build
    > npm start

# Testing

    > npm test

# Implementation
The differences from the paper include:
* No octrees, and hence no simplifications
* Adapted for input on a discrete lattice (3D grid): no interpolation on edges (tried it, works badly), instead uses points/normals from all corners on a sign-changing edge. This produces good results even for sharp corners.
* Uses standard "AtA" solving of the least-squares problems, as that is not only simple and fast, but sufficient when no simplifications are made (the paper recommends QR decomposition).
* JavaScript numbers are double-precision floats, which overcomes the numerical instability of the least-square solver.
* Currently, each input voxel must have a correct sign. One could extend the method to handle 'null' voxels, so that no surface is created between a null and a non-null voxel.


# Limitations of Dual Contouring
## Triangle intersection
Dual Contouring produces one vertex per voxel, but that vertex doesn't necessarily lay inside of the voxel. This produces potential triangle intersections, mostly at very acute angles (sharp corners). One can clamp the coordinates to the voxel. Clamping is both necessary and sufficient to ensure no intersecting triangles, but doesn't always produce quite as nice results.

A better solution is to check for triangle intersections and resolve as an extra step after the contouring algorithm is done. This is left as an exercise to the reader.

## Input jitter
Dual Contouring is VERY sensitive to input jitter, both on the input distances and the normals. You can test this by setting `PerturbField` in `src/settings.ts`. This makes it unsuitable to real-world data, and more apt for computer generated data (e.g. CSG output).
