"""Aiuti comuni per gli script Blender del sito RESPAWN (Blender 4.2, Z in alto, fronte verso -Y)."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler, noise

R = math.radians


def pulisci():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def materiale(nome, colore, rough=.6, metal=0., emis=None, forza=0.):
    m = bpy.data.materials.get(nome)
    if m:
        return m
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*lin(colore), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emis:
        b.inputs["Emission Color"].default_value = (*lin(emis), 1)
        b.inputs["Emission Strength"].default_value = forza
    m.diffuse_color = (*lin(emis or colore), 1)
    return m


def _oggetto(nome, bm):
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def prim(tipo, nome="p", mat=None, loc=(0, 0, 0), rot=(0, 0, 0), scala=(1, 1, 1), liscio=True, **k):
    bm = bmesh.new()
    if tipo == 'cubo':
        bmesh.ops.create_cube(bm, size=1)
    elif tipo == 'sfera':
        bmesh.ops.create_uvsphere(bm, u_segments=k.get('u', 24), v_segments=k.get('v', 14), radius=1)
    elif tipo == 'ico':
        bmesh.ops.create_icosphere(bm, subdivisions=k.get('sub', 2), radius=1)
    elif tipo in ('cono', 'cil'):
        r1 = k.get('r1', 1)
        r2 = k.get('r2', 0 if tipo == 'cono' else r1)
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=k.get('seg', 16),
                              radius1=r1, radius2=r2, depth=k.get('h', 1))
    elif tipo == 'toro':
        _toro(bm, k.get('R', 1), k.get('r', .1), k.get('seg', 32), k.get('segm', 8))
    o = _oggetto(nome, bm)
    o.location = loc
    o.rotation_euler = [R(a) for a in rot]
    o.scale = scala
    if mat:
        o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = liscio
    return o


def _toro(bm, Rg, r, seg, segm):
    anelli = []
    for i in range(seg):
        a = i / seg * math.tau
        c, s = math.cos(a), math.sin(a)
        an = []
        for j in range(segm):
            b = j / segm * math.tau
            d = Rg + r * math.cos(b)
            an.append(bm.verts.new((c * d, s * d, r * math.sin(b))))
        anelli.append(an)
    for i in range(seg):
        a, b = anelli[i], anelli[(i + 1) % seg]
        for j in range(segm):
            bm.faces.new((a[j], b[j], b[(j + 1) % segm], a[(j + 1) % segm]))


def mod(o, tipo, **kw):
    m = o.modifiers.new(tipo, tipo)
    for a, v in kw.items():
        setattr(m, a, v)
    return m


def applica(o):
    """Applica i modificatori e le trasformazioni dentro la mesh."""
    mats = list(o.data.materials)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    vecchia = o.data
    o.data = me
    bpy.data.meshes.remove(vecchia)
    if not me.materials:
        for m in mats:
            me.materials.append(m)
    me.transform(o.matrix_basis)
    o.matrix_basis = Matrix.Identity(4)
    return o


def smussa(o, larg=.03, seg=2, sub=0):
    mod(o, 'BEVEL', width=larg, segments=seg, limit_method='ANGLE')
    if sub:
        mod(o, 'SUBSURF', levels=sub, render_levels=sub)
    return o


def liscia(o, livelli=1):
    mod(o, 'SUBSURF', levels=livelli, render_levels=livelli)
    return o


def piatto(o):
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def rumore(o, forza=.3, scala=1.3, seme=0, dettaglio=.1):
    off = Vector((seme * 7.3, seme * 3.1, seme * 5.7))
    for v in o.data.vertices:
        p = v.co.copy()
        d = noise.noise(p * scala + off) * forza + noise.noise(p * scala * 3 + off) * dettaglio
        v.co = p + p.normalized() * d if p.length > 1e-5 else p
    return o


def unisci(oggetti, nome):
    for o in oggetti:
        applica(o)
    with bpy.context.temp_override(active_object=oggetti[0], selected_editable_objects=oggetti,
                                   selected_objects=oggetti):
        bpy.ops.object.join()
    o = oggetti[0]
    o.name = nome
    o.data.name = nome
    return o


def esporta(percorso, oggetti, animazioni=False):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in oggetti:
        o.select_set(True)
    bpy.context.view_layer.objects.active = oggetti[0]
    bpy.ops.export_scene.gltf(filepath=percorso, export_format='GLB', use_selection=True,
                              export_apply=False, export_animations=animazioni,
                              export_animation_mode='ACTIONS', export_texcoords=False,
                              export_normals=True, export_materials='EXPORT', export_yup=True,
                              export_morph=False, export_skins=True, export_def_bones=False)


# ---------------- forme più ricche ----------------

def tornio(nome, profilo, mat, seg=32, rmod=None, zmod=None, liscio=True, chiudi=True):
    """Solido di rotazione attorno a Z. profilo: [(raggio, z)] dal basso in alto."""
    bm = bmesh.new()
    anelli = []
    for (r, z) in profilo:
        if r < 1e-4:
            anelli.append([bm.verts.new((0, 0, z))])
            continue
        an = []
        for i in range(seg):
            a = i / seg * math.tau
            rr = r * (rmod(a, z) if rmod else 1)
            zz = z + (zmod(a, z) if zmod else 0)
            an.append(bm.verts.new((math.cos(a) * rr, math.sin(a) * rr, zz)))
        anelli.append(an)
    for k in range(len(anelli) - 1):
        a, b = anelli[k], anelli[k + 1]
        for i in range(seg):
            j = (i + 1) % seg
            if len(a) == 1:
                bm.faces.new((a[0], b[j], b[i]))
            elif len(b) == 1:
                bm.faces.new((a[i], a[j], b[0]))
            else:
                bm.faces.new((a[i], a[j], b[j], b[i]))
    if chiudi:
        if len(anelli[0]) > 1:
            bm.faces.new(list(reversed(anelli[0])))
        if len(anelli[-1]) > 1:
            bm.faces.new(anelli[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = _oggetto(nome, bm)
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = liscio
    return o


def curva(nome, punti, mat, raggio=.03, res=6, lati=4, tappi=True):
    """Tubo lungo una curva. punti: [(x, y, z, scala_del_raggio)]."""
    cu = bpy.data.curves.new(nome, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = raggio
    cu.bevel_resolution = lati
    cu.resolution_u = res
    cu.use_fill_caps = tappi
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(punti) - 1)
    for bp, (x, y, z, s) in zip(sp.bezier_points, punti):
        bp.co = (x, y, z)
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
        bp.radius = s
    oc = bpy.data.objects.new(nome + "_c", cu)
    bpy.context.scene.collection.objects.link(oc)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(oc.evaluated_get(dg))
    bpy.data.objects.remove(oc, do_unlink=True)
    o = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    return o


def sagoma(nome, punti, spessore, mat, liscio=False):
    """Profilo 2D (u, v) nel piano XZ, estruso lungo Y di 'spessore' (centrato)."""
    bm = bmesh.new()
    vv = [bm.verts.new((u, -spessore / 2, v)) for u, v in punti]
    f = bm.faces.new(vv)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    nuovi = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=nuovi, vec=(0, spessore, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = _oggetto(nome, bm)
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = liscio
    return o


def spigoli(o, gradi=40):
    """Ombreggiatura liscia con spigoli netti oltre un angolo (da chiamare dopo applica)."""
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.set_sharp_from_angle(angle=math.radians(gradi))
    return o


def pesi_z(o, ossa_z):
    """Pesi sfumati lungo Z: ossa_z = [(osso, z)] dall'alto in basso. Va chiamata DOPO applica."""
    gruppi = {n: o.vertex_groups.get(n) or o.vertex_groups.new(name=n) for n, _ in ossa_z}
    for v in o.data.vertices:
        z = v.co.z
        if z >= ossa_z[0][1]:
            gruppi[ossa_z[0][0]].add([v.index], 1, 'REPLACE'); continue
        if z <= ossa_z[-1][1]:
            gruppi[ossa_z[-1][0]].add([v.index], 1, 'REPLACE'); continue
        for (n1, z1), (n2, z2) in zip(ossa_z, ossa_z[1:]):
            if z2 <= z <= z1:
                t = (z1 - z) / (z1 - z2)
                t = t * t * (3 - 2 * t)
                gruppi[n1].add([v.index], 1 - t, 'REPLACE')
                gruppi[n2].add([v.index], t, 'REPLACE')
                break
    return o


# ---------------- personaggi ----------------

def armatura(nome, ossa):
    """ossa: (nome, genitore, testa). Tutte le ossa puntano in alto: assi locali = assi del mondo."""
    ad = bpy.data.armatures.new(nome)
    ao = bpy.data.objects.new(nome, ad)
    bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao
    bpy.ops.object.mode_set(mode='EDIT')
    for n, p, h in ossa:
        b = ad.edit_bones.new(n)
        b.head = h
        b.tail = Vector(h) + Vector((0, 0, .1))
        b.roll = 0
        if p:
            b.parent = ad.edit_bones[p]
            b.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in ao.pose.bones:
        pb.rotation_mode = 'XYZ'
    return ao


def osso(o, nome):
    """Assegna tutta la parte a un osso (peso 1)."""
    vg = o.vertex_groups.new(name=nome)
    vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    return o


def pelle(parti, ao, nome):
    corpo = unisci(parti, nome)
    corpo.parent = ao
    m = corpo.modifiers.new("Armature", 'ARMATURE')
    m.object = ao
    return corpo


class Anim:
    """Chiavi in gradi attorno agli assi del MONDO (X destra, Y dietro, Z su), spostamenti in metri."""

    def __init__(s, ao, nome, durata):
        s.ao, s.nome, s.durata = ao, nome, durata
        s.act = bpy.data.actions.new(nome)
        ao.animation_data_create()
        ao.animation_data.action = s.act
        for pb in ao.pose.bones:
            for f in (1, durata):
                pb.rotation_euler = (0, 0, 0)
                pb.location = (0, 0, 0)
                pb.keyframe_insert('rotation_euler', frame=f, group=pb.name)
                pb.keyframe_insert('location', frame=f, group=pb.name)

    def r(s, osso, f, x=0, y=0, z=0):
        pb = s.ao.pose.bones[osso]
        pb.rotation_euler = (R(x), R(z), R(-y))
        pb.keyframe_insert('rotation_euler', frame=f, group=osso)

    def l(s, osso, f, x=0, y=0, z=0):
        pb = s.ao.pose.bones[osso]
        pb.location = (x, z, -y)
        pb.keyframe_insert('location', frame=f, group=osso)

    def fine(s):
        ad = s.ao.animation_data
        tr = ad.nla_tracks.new()
        tr.name = s.nome
        tr.strips.new(s.nome, 1, s.act)
        ad.action = None
        s.act.use_fake_user = True

    def onda(s, osso, valori, asse='x', tipo='r'):
        """Valori distribuiti in modo uniforme sul ciclo; l'ultimo fotogramma torna al primo valore."""
        n = len(valori)
        for i, v in enumerate(list(valori) + [valori[0]]):
            f = 1 + round(i / n * (s.durata - 1))
            (s.r if tipo == 'r' else s.l)(osso, f, **{asse: v})


def anteprima(percorso, ao_o_oggetti, azione=None, frame=1, vista=(2.2, -2.6, 1.4), guarda=(0, 0, .7), lente=50,
              ris=(480, 480)):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.light = 'STUDIO'
    sc.display.shading.color_type = 'MATERIAL'
    sc.display.shading.show_shadows = True
    sc.display.shading.show_cavity = True
    sc.render.resolution_x, sc.render.resolution_y = ris
    sc.render.film_transparent = False
    if sc.world is None:
        sc.world = bpy.data.worlds.new("W")
    cam = bpy.data.objects.get("CamPrev")
    if cam is None:
        cam = bpy.data.objects.new("CamPrev", bpy.data.cameras.new("CamPrev"))
        sc.collection.objects.link(cam)
    cam.data.lens = lente
    cam.location = vista
    d = Vector(guarda) - Vector(vista)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam
    if azione is not None:
        ao = ao_o_oggetti
        ao.animation_data.action = bpy.data.actions[azione]
    sc.frame_set(frame)
    sc.render.filepath = percorso
    bpy.ops.render.render(write_still=True)
