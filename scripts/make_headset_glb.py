"""Needs: pip install trimesh numpy shapely
Build public/models/headset.glb: an original, low-poly over-ear headset (no third-party assets)."""
import sys
import numpy as np
import trimesh
from trimesh.visual.material import PBRMaterial

def mat(rgb, metal, rough):
    return PBRMaterial(baseColorFactor=[*rgb, 255], metallicFactor=metal, roughnessFactor=rough)

def paint(mesh, material):
    mesh.visual = trimesh.visual.TextureVisuals(material=material)
    return mesh

shell, cushion, band_m, accent = (mat((28, 32, 40), .6, .35), mat((14, 16, 20), 0, .9),
                                   mat((44, 50, 60), .7, .3), mat((45, 212, 191), .2, .4))
R = 1.0
band = trimesh.creation.torus(major_radius=R, minor_radius=.07, major_sections=96, minor_sections=24)
band = trimesh.intersections.slice_mesh_plane(band, [0, 1, 0], [0, -.05, 0], cap=False)  # keep the top arc
pad = trimesh.creation.box(extents=[.5, .045, .16]); pad.apply_translation([0, R + .075, 0])
parts = [paint(band, band_m), paint(pad, cushion)]

for side in (-1, 1):
    x = side * R
    def cyl(r, h, dx):
        c = trimesh.creation.cylinder(radius=r, height=h, sections=64)
        c.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, [0, 1, 0]))
        c.apply_translation([x + side * dx, 0, 0]); return c
    parts += [paint(cyl(.46, .34, 0), shell),
              paint(cyl(.36, .03, .19), accent)]                       # outer accent disc
    ring = trimesh.creation.torus(major_radius=.36, minor_radius=.12, major_sections=64, minor_sections=24)
    ring.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, [0, 1, 0]))
    ring.apply_translation([x - side * .22, 0, 0]); parts.append(paint(ring, cushion))
    yoke = trimesh.creation.box(extents=[.08, .5, .1]); yoke.apply_translation([x + side * .04, .27, 0])
    parts.append(paint(yoke, band_m))

scene = trimesh.Scene(parts)
scene.export(sys.argv[1] if len(sys.argv) > 1 else "frontend/public/models/headset.glb")
