"""Web 3D models from the shop's own Blender scripts (repo vd-3d-produk-washer-tower-blender).
usage (needs `pip install bpy`): python scripts/export_3d.py path/to/washer_tower.py public/3d/washtower.glb
                                 python scripts/export_3d.py path/to/fridge.py public/3d/fridge.glb"""
import os, re, sys
import bpy

source, out = sys.argv[1], os.path.abspath(sys.argv[2])
# Only the product: stop before the neon sign, studio, lights and render loop. Fewer segments on the tiny drum holes.
code = re.split('# studio cinematic|# ---- papan neon', open(source).read())[0].replace('n=48)', 'n=10)')
sys.argv = ['model.py']
exec(code, {'__file__': source, '__name__': 'model'})

# Curves and lettering to meshes, modifiers applied, then one mesh per material so phones draw it quickly.
for o in list(bpy.context.scene.objects):
    if o.type == 'MESH' and o.hide_render:
        o.hide_viewport = False
bpy.ops.object.select_all(action='DESELECT')
solid = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE', 'FONT') and not o.hide_render]
for o in solid:
    o.select_set(True)
bpy.context.view_layer.objects.active = solid[0]
bpy.ops.object.convert(target='MESH')  # bakes modifiers, so the hole cutters are no longer needed
for o in list(bpy.context.scene.objects):
    if o.type == 'MESH' and o.hide_render:
        bpy.data.objects.remove(o)
groups = {}
for o in bpy.context.scene.objects:
    if o.type == 'MESH':
        groups.setdefault(o.data.materials[0].name, []).append(o)
for name, objs in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(objs) > 1:
        bpy.ops.object.join()
    bpy.context.view_layer.objects.active.name = name
for o in list(bpy.context.scene.objects):
    if o.type != 'MESH':
        bpy.data.objects.remove(o)
os.makedirs(os.path.dirname(out), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_texcoords=False,
                          export_draco_mesh_compression_enable=False)
top = max(v.co.z for o in bpy.context.scene.objects for v in o.data.vertices)
print(f'{out}: {os.path.getsize(out) // 1024} KB, {len(groups)} materials, height {top:.3f} m')
