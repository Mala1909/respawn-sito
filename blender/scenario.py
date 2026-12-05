"""Oggetti della sala dei portali -> modelli/scenario.glb (un nodo per oggetto, tutti nell'origine).
Materiali che iniziano con "Luce" vengono ricolorati dal sito col colore del gioco vicino."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(__file__))
import bpy, bmesh
from mathutils import Vector, Matrix
from blh import *

uscita = sys.argv[sys.argv.index("--") + 1]
prev = sys.argv[sys.argv.index("--") + 2] if len(sys.argv) > sys.argv.index("--") + 2 else None
pulisci()

PIETRA = materiale("Pietra", "#2c2a36", rough=.85)
PIETRA2 = materiale("PietraChiara", "#45414f", rough=.75)
SCURA = materiale("PietraScura", "#18171f", rough=.9)
ORO = materiale("Oro", "#c39a52", rough=.35, metal=1)
MUSCHIO = materiale("Muschio", "#25463c", rough=.95)
CORTECCIA = materiale("Corteccia", "#2a2230", rough=.9)
CAPPELLO = materiale("Cappello", "#3d2c52", rough=.6)
GAMBO = materiale("Gambo", "#cfc6d8", rough=.7)
LUCE = materiale("Luce", "#ffffff", emis="#ffffff", forza=4)
LUCE_CR = materiale("LuceCristallo", "#9ff5dc", rough=.2, emis="#ffffff", forza=1.6)
LUCE_FO = materiale("LuceFoglie", "#9ff5dc", rough=.5, emis="#ffffff", forza=1.1)
LUCE_LA = materiale("LuceLanterna", "#ffffff", emis="#7dffd6", forza=5)

radici = []


def gruppo(nome, parti):
    o = unisci(parti, nome)
    radici.append(o)
    return o


# ---------- cristallo singolo ----------
def cristallo(r, h, punta=1.4, lati=6, seme=0):
    random.seed(seme)
    bm = bmesh.new()
    giu = [bm.verts.new((math.cos(a) * r, math.sin(a) * r, 0)) for a in [i / lati * math.tau for i in range(lati)]]
    su = [bm.verts.new((math.cos(a) * r * .9, math.sin(a) * r * .9, h)) for a in [i / lati * math.tau for i in range(lati)]]
    apice = bm.verts.new((random.uniform(-.2, .2) * r, random.uniform(-.2, .2) * r, h + r * punta))
    bm.faces.new(list(reversed(giu)))
    for i in range(lati):
        j = (i + 1) % lati
        bm.faces.new((giu[i], giu[j], su[j], su[i]))
        bm.faces.new((su[i], su[j], apice))
    me = bpy.data.meshes.new("cr")
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("cr", me)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(LUCE_CR)
    return piatto(o)


def grappolo(nome, n=7, scala=1., seme=1, base=True):
    random.seed(seme)
    parti = []
    if base:
        b = prim('ico', 'b', PIETRA, loc=(0, 0, .05), scala=(.65 * scala, .55 * scala, .3 * scala), sub=2)
        rumore(b, .25, 1.6, seme)
        mod(b, 'DECIMATE', ratio=.45)
        parti.append(piatto(b))
    for i in range(n):
        r = random.uniform(.07, .2) * scala
        h = random.uniform(.35, 1.3) * scala * (1.25 if i == 0 else 1)
        c = cristallo(r, h, random.uniform(1.1, 1.8), 6, seme * 10 + i)
        a = random.uniform(0, math.tau)
        d = 0 if i == 0 else random.uniform(.12, .45) * scala
        incl = 0 if i == 0 else random.uniform(15, 40)
        c.location = (math.cos(a) * d, math.sin(a) * d, 0)
        c.rotation_euler = (math.radians(incl) * -math.sin(a), math.radians(incl) * math.cos(a), random.uniform(0, 6))
        parti.append(c)
    for i in range(4):
        a = random.uniform(0, math.tau)
        c = cristallo(.04 * scala, .12 * scala, 1.5, 5, seme * 50 + i)
        c.location = (math.cos(a) * .7 * scala, math.sin(a) * .7 * scala, -.02)
        c.rotation_euler = (random.uniform(-.8, .8), random.uniform(-.8, .8), 0)
        parti.append(c)
    return gruppo(nome, parti)


# ---------- rocce ----------
def masso(seme, sx, sy, sz, loc=(0, 0, 0), strati=5):
    o = prim('ico', 'r', PIETRA, sub=3)
    rumore(o, .42, 1.3, seme, .14)
    for v in o.data.vertices:          # gradoni: la roccia sembra stratificata
        z = v.co.z
        v.co.z = z * .4 + round(z * strati) / strati * .6
        if v.co.z < -.35:
            v.co.z = -.35
    o.scale = (sx, sy, sz)
    o.location = (loc[0], loc[1], sz * .3)
    o.rotation_euler = (0, 0, seme * 1.7)
    mod(o, 'DECIMATE', ratio=.3)
    return piatto(o)


def roccia(nome, seme, sx, sy, sz, muschio=False):
    random.seed(seme)
    parti = [masso(seme, sx, sy, sz)]
    for k in range(2):
        a = random.uniform(0, math.tau)
        s = random.uniform(.3, .45)
        parti.append(masso(seme * 10 + k, sx * s, sy * s, sz * s * 1.2,
                           (math.cos(a) * sx * 1.05, math.sin(a) * sy * 1.05)))
    if muschio:
        m = prim('ico', 'm', MUSCHIO, sub=2, scala=(sx * .62, sy * .62, sz * .16), loc=(0, 0, sz * 1.0))
        rumore(m, .3, 2, seme + 3)
        mod(m, 'DECIMATE', ratio=.4)
        parti.append(piatto(m))
    return gruppo(nome, parti)


# ---------- colonna in rovina ----------
def colonna(nome, seme=3, alta=2.3):
    random.seed(seme)
    parti = []
    p1 = smussa(prim('cubo', 'p', PIETRA2, loc=(0, 0, .12), scala=(1.0, 1.0, .24), liscio=False), .04, 2)
    p2 = smussa(prim('cubo', 'p', PIETRA, loc=(0, 0, .33), scala=(.82, .82, .18), liscio=False), .03, 2)
    parti += [p1, p2]
    # fusto scanalato e spezzato
    bm = bmesh.new()
    lati, anelli = 32, 10
    righe = []
    for k in range(anelli + 1):
        z = .42 + alta * k / anelli
        riga = []
        for i in range(lati):
            a = i / lati * math.tau
            rr = .3 * (1 - .06 * k / anelli) * (.93 if i % 2 else 1.0)
            if k == anelli:
                z2 = z - (math.cos(a) * .25 + random.uniform(-.06, .06)) - .25
            else:
                z2 = z
            riga.append(bm.verts.new((math.cos(a) * rr, math.sin(a) * rr, z2)))
        righe.append(riga)
    for k in range(anelli):
        for i in range(lati):
            j = (i + 1) % lati
            bm.faces.new((righe[k][i], righe[k][j], righe[k + 1][j], righe[k + 1][i]))
    bm.faces.new(righe[-1])
    me = bpy.data.meshes.new("f")
    bm.to_mesh(me)
    bm.free()
    f = bpy.data.objects.new("f", me)
    bpy.context.scene.collection.objects.link(f)
    f.data.materials.append(PIETRA2)
    for p in f.data.polygons:
        p.use_smooth = True
    parti.append(f)
    # anello di rune luminoso e fascia d'oro
    parti.append(prim('toro', 'a', LUCE, loc=(0, 0, .95), R=.31, r=.022, seg=40, segm=6))
    parti.append(prim('toro', 'a', ORO, loc=(0, 0, .48), R=.31, r=.035, seg=40, segm=8))
    # capitello caduto e detriti
    cap = smussa(prim('cubo', 'c', PIETRA2, loc=(.85, .35, .17), rot=(8, 4, 30), scala=(.7, .7, .3), liscio=False), .04, 2)
    parti.append(cap)
    for i in range(5):
        d = prim('ico', 'd', PIETRA, sub=1, loc=(random.uniform(-.9, .9), random.uniform(-.9, .9), .04),
                 scala=[random.uniform(.06, .14)] * 3)
        rumore(d, .2, 2, i)
        parti.append(piatto(d))
    m = prim('ico', 'm', MUSCHIO, sub=2, loc=(-.25, -.2, .44), scala=(.35, .3, .07))
    rumore(m, .25, 2, 9)
    parti.append(piatto(m))
    return gruppo(nome, parti)


# ---------- albero di luce ----------
def albero(nome, seme=5, alto=3.3):
    random.seed(seme)
    bm = bmesh.new()
    raggi = []
    punte = []

    def ramo(inizio, dirz, lungo, r, livello, vprec):
        passi = 4
        v0 = vprec
        p = Vector(inizio)
        for s in range(1, passi + 1):
            dirz = (dirz + Vector((random.uniform(-.25, .25), random.uniform(-.25, .25), .1))).normalized()
            p = p + dirz * (lungo / passi)
            v = bm.verts.new(p)
            bm.edges.new((v0, v))
            raggi.append(r * (1 - .55 * s / passi))
            v0 = v
        if livello < 2:
            figli = 3 if livello == 0 else 2
            for c in range(figli):
                a = c / figli * math.tau + random.uniform(-.4, .4)
                nd = Vector((math.cos(a) * .9, math.sin(a) * .9, 1.0 if livello == 0 else .6)).normalized()
                ramo(p, nd, lungo * .6, r * .45, livello + 1, v0)
        else:
            punte.append(p.copy())

    v0 = bm.verts.new((0, 0, 0))
    raggi.append(.3)
    ramo((0, 0, 0), Vector((.1, 0, 1)), alto * .5, .24, 0, v0)
    # radici
    for i in range(4):
        a = i / 4 * math.tau + .4
        v = bm.verts.new((math.cos(a) * .45, math.sin(a) * .45, -.05))
        bm.edges.new((v0, v))
        raggi.append(.06)
    me = bpy.data.meshes.new("t")
    bm.to_mesh(me)
    bm.free()
    t = bpy.data.objects.new("t", me)
    bpy.context.scene.collection.objects.link(t)
    t.data.materials.append(CORTECCIA)
    sk = t.modifiers.new("Skin", 'SKIN')
    for i, rr in enumerate(raggi):
        t.data.skin_vertices[0].data[i].radius = (rr, rr)
    t.data.skin_vertices[0].data[0].use_root = True
    liscia(t, 1)
    for p in t.data.polygons:
        p.use_smooth = True
    parti = [t]
    for i, p in enumerate(punte):
        for k in range(3):
            f = prim('ico', 'f', LUCE_FO, sub=1,
                     loc=p + Vector((random.uniform(-.3, .3), random.uniform(-.3, .3), random.uniform(-.05, .25))),
                     scala=(random.uniform(.32, .5), random.uniform(.32, .5), random.uniform(.2, .3)),
                     rot=(0, 0, random.uniform(0, 90)))
            rumore(f, .15, 2, i * 3 + k)
            parti.append(piatto(f))
    return gruppo(nome, parti)


# ---------- funghi ----------
def fungo(loc, alto, r, seme):
    random.seed(seme)
    g = prim('cono', 'g', GAMBO, loc=(loc[0], loc[1], alto / 2), r1=r * .32, r2=r * .22, h=alto, seg=12)
    liscia(g, 1)
    c = prim('sfera', 'c', CAPPELLO, loc=(loc[0], loc[1], alto), scala=(r, r, r * .55), u=20, v=12)
    bm = bmesh.new()
    bm.from_mesh(c.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.05], context='VERTS')
    bm.to_mesh(c.data)
    bm.free()
    sotto = prim('cil', 's', LUCE, loc=(loc[0], loc[1], alto - .01), r1=r * .95, h=.02, seg=20)
    parti = [g, c, sotto]
    for k in range(5):
        a = random.uniform(0, math.tau)
        e = random.uniform(.2, .75)
        z = math.sqrt(max(0, 1 - e * e)) * r * .55
        parti.append(prim('sfera', 'p', LUCE, u=8, v=6,
                          loc=(loc[0] + math.cos(a) * e * r, loc[1] + math.sin(a) * e * r, alto + z),
                          scala=(r * .12, r * .12, r * .06)))
    return parti


def funghi(nome, seme=7):
    random.seed(seme)
    parti = []
    for i, (x, y, h, r) in enumerate([(0, 0, .55, .32), (.32, .15, .32, .2), (-.25, .2, .25, .16), (.1, -.3, .18, .12)]):
        parti += fungo((x, y), h, r, seme + i)
    m = prim('ico', 'm', MUSCHIO, sub=2, loc=(0, 0, 0), scala=(.6, .55, .08))
    rumore(m, .2, 2, seme)
    parti.append(piatto(m))
    return gruppo(nome, parti)


# ---------- lanterna del sentiero ----------
def lanterna(nome):
    parti = [
        smussa(prim('cil', 'b', PIETRA2, loc=(0, 0, .08), r1=.2, h=.16, seg=8, liscio=False), .02, 1),
        smussa(prim('cubo', 'p', PIETRA, loc=(0, 0, .75), scala=(.11, .11, 1.2), liscio=False), .015, 1),
        smussa(prim('cubo', 'f', ORO, loc=(0, 0, 1.36), scala=(.26, .26, .04), liscio=False), .01, 1),
        prim('cono', 't', PIETRA2, loc=(0, 0, 1.75), r1=.24, r2=.0, h=.22, seg=4, rot=(0, 0, 45), liscio=False),
        prim('sfera', 'k', ORO, loc=(0, 0, 1.9), scala=(.04, .04, .04), u=10, v=6),
        prim('ico', 'l', LUCE_LA, loc=(0, 0, 1.53), sub=2, scala=(.09, .09, .11)),
    ]
    for sx, sy in [(1, 1), (1, -1), (-1, 1), (-1, -1)]:
        parti.append(prim('cubo', 's', ORO, loc=(sx * .1, sy * .1, 1.52), scala=(.02, .02, .3), liscio=False))
    return gruppo(nome, parti)


# ---------- cornice del portale (apertura 5.0 x 2.81, base a 0.2) ----------
def portale(nome):
    W, H, B = 5.0, 2.81, .2
    px = W / 2 + .45
    parti = [
        smussa(prim('cubo', 'b1', PIETRA, loc=(0, .1, .06), scala=(7.6, 2.8, .12), liscio=False), .04, 2),
        smussa(prim('cubo', 'b2', PIETRA2, loc=(0, 0, .16), scala=(6.6, 1.5, .09), liscio=False), .03, 2),
        smussa(prim('cubo', 'archi', PIETRA, loc=(0, 0, B + H + .42), scala=(W + 2.1, .9, .42), liscio=False), .05, 2),
        smussa(prim('cubo', 'cornic', PIETRA2, loc=(0, 0, B + H + .68), scala=(W + 2.4, 1.0, .12), liscio=False), .03, 2),
        smussa(prim('cubo', 'fascia', ORO, loc=(0, -.46, B + H + .38), scala=(W + 1.6, .03, .07), liscio=False), .01, 1),
    ]
    # frontone a punta col castone della gemma
    bm = bmesh.new()
    pts = [(-1.5, B + H + .74), (1.5, B + H + .74), (0, B + H + 1.55)]
    fr = [bm.verts.new((x, -.38, z)) for x, z in pts]
    re = [bm.verts.new((x, .38, z)) for x, z in pts]
    bm.faces.new(fr[::-1])
    bm.faces.new(re)
    for i in range(3):
        j = (i + 1) % 3
        bm.faces.new((fr[i], fr[j], re[j], re[i]))
    me = bpy.data.meshes.new("fr")
    bm.to_mesh(me)
    bm.free()
    fo = bpy.data.objects.new("fr", me)
    bpy.context.scene.collection.objects.link(fo)
    fo.data.materials.append(PIETRA)
    smussa(piatto(fo), .04, 2)
    parti.append(fo)
    parti.append(prim('toro', 'cast', ORO, loc=(0, -.4, B + H + 1.12), rot=(90, 0, 0), R=.3, r=.045, seg=32, segm=8))
    for s in (-1, 1):
        parti += [
            smussa(prim('cubo', 'pl', PIETRA2, loc=(s * px, 0, B + .18), scala=(.95, 1.0, .36), liscio=False), .04, 2),
            smussa(prim('cil', 'fu', PIETRA, loc=(s * px, 0, B + .36 + 1.3), r1=.32, h=2.6, seg=8, liscio=False), .03, 2),
            prim('toro', 'an', ORO, loc=(s * px, 0, B + .9), R=.33, r=.035, seg=8, segm=6, liscio=False),
            prim('toro', 'an', ORO, loc=(s * px, 0, B + 2.3), R=.33, r=.035, seg=8, segm=6, liscio=False),
            smussa(prim('cubo', 'ca', PIETRA2, loc=(s * px, 0, B + H + .1), scala=(.9, .95, .24), liscio=False), .04, 2),
            smussa(prim('cubo', 'st', LUCE, loc=(s * (px - .3), -.12, B + 1.6), scala=(.04, .05, 2.3), liscio=False), .01, 1),
            prim('cono', 'pin', PIETRA2, loc=(s * (W / 2 + 1.0), 0, B + H + 1.02), r1=.2, r2=0, h=.55, seg=4, rot=(0, 0, 45), liscio=False),
            prim('ico', 'pun', LUCE, loc=(s * (W / 2 + 1.0), 0, B + H + 1.35), sub=1, scala=(.07, .07, .07)),
        ]
    # bordo luminoso attorno all'apertura
    parti += [
        prim('cubo', 'bt', LUCE, loc=(0, -.06, B + H + .04), scala=(W + .1, .06, .05), liscio=False),
        prim('cubo', 'bb', LUCE, loc=(0, -.06, B + .02), scala=(W + .1, .06, .04), liscio=False),
        prim('cubo', 'bs', LUCE, loc=(-W / 2 - .04, -.06, B + H / 2), scala=(.05, .06, H), liscio=False),
        prim('cubo', 'bd', LUCE, loc=(W / 2 + .04, -.06, B + H / 2), scala=(.05, .06, H), liscio=False),
    ]
    return gruppo(nome, parti)


# ---------- isola sospesa ----------
def isola(nome, seme=11):
    random.seed(seme)
    corpo = prim('ico', 's', PIETRA, sub=4)
    rumore(corpo, .28, 1.2, seme, .1)
    for v in corpo.data.vertices:
        x, y, z = v.co
        if z > 0:
            v.co.z = z * .12
        else:
            k = max(.08, 1 + z * .8)               # si stringe verso il basso
            v.co.x, v.co.y = x * k, y * k
            v.co.z = z * 1.7
            v.co.z = v.co.z * .5 + round(v.co.z * 4) / 4 * .5
    corpo.scale = (2.4, 2.1, 1.3)
    mod(corpo, 'DECIMATE', ratio=.25)
    parti = [piatto(corpo)]
    for k in range(5):
        a = random.uniform(0, math.tau)
        d = random.uniform(.5, 1.4)
        s = prim('cono', 'st', PIETRA, loc=(math.cos(a) * d, math.sin(a) * d, -1.2 - random.uniform(0, .6)),
                 r1=random.uniform(.25, .45), r2=0, h=random.uniform(1.0, 2.0), seg=6, rot=(180, 0, random.uniform(0, 60)),
                 liscio=False)
        parti.append(s)
    for k in range(6):
        a = random.uniform(0, math.tau)
        c = cristallo(random.uniform(.06, .14), random.uniform(.25, .6), 1.5, 6, seme * 7 + k)
        c.location = (math.cos(a) * 1.6, math.sin(a) * 1.4, -random.uniform(.4, 1.2))
        c.rotation_euler = (math.radians(110) * -math.sin(a), math.radians(110) * math.cos(a), 0)
        parti.append(c)
    erba = prim('ico', 'e', MUSCHIO, sub=3, loc=(0, 0, .1), scala=(2.25, 1.95, .16))
    rumore(erba, .18, 1.5, seme + 2)
    mod(erba, 'DECIMATE', ratio=.35)
    parti.append(piatto(erba))
    for k in range(3):
        parti.append(masso(seme * 3 + k, .35, .3, .3, (random.uniform(-1.2, 1.2), random.uniform(-1, 1))))
    return gruppo(nome, parti)


# ---------- costruzione ----------
grappolo("cristalli_1", 7, 1.0, 1)
grappolo("cristalli_2", 5, .7, 2)
roccia("roccia_1", 1, 1.0, .8, .7)
roccia("roccia_2", 2, .7, .9, 1.1, muschio=True)
roccia("roccia_3", 3, 1.4, 1.1, .5, muschio=True)
colonna("colonna", 3)
albero("albero", 5)
funghi("funghi", 7)
lanterna("lanterna")
portale("portale")
isola("isola", 11)

for o in radici:
    o.location = (0, 0, 0)
esporta(uscita, radici)
print("ESPORTATI:", [o.name for o in radici], "vertici:", sum(len(o.data.vertices) for o in radici))

if prev:
    per_nome = {o.name: o for o in radici}
    gruppi = [
        (["cristalli_1", "cristalli_2", "roccia_1", "roccia_2", "roccia_3"], (0, -9, 2.6), (0, 0, .6)),
        (["colonna", "albero", "funghi", "lanterna"], (0, -9.5, 2.8), (0, 0, 1.3)),
        (["portale"], (2.5, -9, 2.5), (0, 0, 2.0)),
        (["isola"], (3, -9, 1.5), (0, 0, -.8)),
    ]
    for n, (nomi, vista, guarda) in enumerate(gruppi):
        for o in radici:
            o.hide_render = o.name not in nomi
        for k, nm in enumerate(nomi):
            per_nome[nm].location = ((k - (len(nomi) - 1) / 2) * 2.6, 0, 0)
        anteprima(prev.replace(".png", f"_{n}.png"), None, vista=vista, guarda=guarda, lente=35, ris=(900, 500))
