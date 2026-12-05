"""Personaggi giocabili -> modelli/<nome>.glb con animazioni Idle, Walking, Running, Jump, Wave.
Fronte verso -Y (diventa +Z nel sito). Uso: blender -b -P personaggi.py -- <cartella uscita> <nome> [anteprime]"""
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
import bpy, bmesh
from mathutils import Vector
from blh import *

argv = sys.argv[sys.argv.index("--") + 1:]
cartella, chi = argv[0], argv[1]
prev = argv[2] if len(argv) > 2 else None
pulisci()


def p(tipo, osso_, mat, liv=0, **k):
    o = prim(tipo, 'x', mat, **k)
    if liv:
        liscia(o, liv)
    return osso(o, osso_)


def mantello_mesh(mat, larg, alto, loc, curva=.12):
    bm = bmesh.new()
    nx, nz = 6, 6
    vv = []
    for j in range(nz + 1):
        riga = []
        for i in range(nx + 1):
            u = i / nx - .5
            t = j / nz
            w = larg * (1 + t * .35)
            riga.append(bm.verts.new((u * w, (u * u) * curva * 4 + t * .08, -t * alto)))
        vv.append(riga)
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((vv[j][i], vv[j][i + 1], vv[j + 1][i + 1], vv[j + 1][i]))
    me = bpy.data.meshes.new("m")
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("m", me)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mat)
    o.location = loc
    mod(o, 'SOLIDIFY', thickness=.025)
    liscia(o, 1)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


# =====================================================================
def cavaliere():
    ACC = materiale("Acciaio", "#aab3c6", rough=.3, metal=.85)
    ACC2 = materiale("AcciaioScuro", "#5d6478", rough=.4, metal=.8)
    ROSSO = materiale("Stoffa", "#c23b3b", rough=.8)
    CUOIO = materiale("Cuoio", "#4a3022", rough=.7)
    ORO = materiale("Oro", "#d8ae5a", rough=.3, metal=1)
    NERO = materiale("Nero", "#0b0b10", rough=.6)
    OCCHI = materiale("LuceOcchi", "#ffffff", emis="#8ff7ff", forza=6)
    ao = armatura("Cavaliere", [
        ("corpo", None, (0, 0, .5)),
        ("busto", "corpo", (0, 0, .66)),
        ("testa", "busto", (0, 0, .92)),
        ("pennacchio", "testa", (0, .02, 1.42)),
        ("braccio.R", "busto", (-.29, 0, .86)),
        ("braccio.L", "busto", (.29, 0, .86)),
        ("gamba.R", "corpo", (-.12, 0, .44)),
        ("gamba.L", "corpo", (.12, 0, .44)),
        ("mantello", "busto", (0, .17, .9)),
    ])
    parti = []
    for s, lato in ((-1, "R"), (1, "L")):
        g = "gamba." + lato
        parti += [
            p('cil', g, ACC2, 1, loc=(s * .12, 0, .28), r1=.085, h=.3, seg=12),
            p('cubo', g, CUOIO, 2, loc=(s * .12, -.035, .075), scala=(.17, .26, .15)),
            p('sfera', g, ACC, 0, loc=(s * .12, -.06, .3), scala=(.07, .05, .06), u=12, v=8),
        ]
        b = "braccio." + lato
        parti += [
            p('sfera', b, ACC, 0, loc=(s * .3, 0, .87), scala=(.13, .13, .1), u=16, v=10),
            p('cil', b, ROSSO, 1, loc=(s * .31, 0, .7), r1=.06, h=.26, seg=10),
            p('sfera', b, ACC, 1, loc=(s * .315, -.01, .54), scala=(.085, .085, .085), u=12, v=8),
        ]
    # scudo sul braccio sinistro
    parti += [
        p('cil', "braccio.L", ACC2, 0, loc=(.42, -.02, .66), rot=(0, 90, 0), r1=.21, h=.05, seg=24),
        p('toro', "braccio.L", ORO, 0, loc=(.447, -.02, .66), rot=(0, 90, 0), R=.2, r=.022, seg=32, segm=6),
        p('ico', "braccio.L", OCCHI, 0, loc=(.452, -.02, .66), sub=0, scala=(.03, .07, .07)),
    ]
    # spada dietro la schiena
    parti += [
        p('cubo', "busto", ACC, 0, loc=(.06, .25, .78), rot=(0, 35, 0), scala=(.06, .02, .62)),
        p('cubo', "busto", ORO, 0, loc=(-.11, .26, 1.03), rot=(0, 35, 0), scala=(.2, .04, .035)),
        p('cil', "busto", CUOIO, 0, loc=(-.16, .26, 1.1), rot=(0, 35, 0), r1=.022, h=.14, seg=8),
    ]
    parti += [
        p('cono', "corpo", ACC2, 1, loc=(0, 0, .47), r1=.25, r2=.2, h=.2, seg=16),
        p('toro', "corpo", CUOIO, 0, loc=(0, 0, .56), R=.215, r=.03, seg=24, segm=6),
        p('cubo', "corpo", ORO, 0, loc=(0, -.235, .56), scala=(.07, .03, .06)),
        p('sfera', "busto", ACC, 1, loc=(0, 0, .74), scala=(.25, .2, .22), u=20, v=12),
        p('cubo', "busto", ROSSO, 1, loc=(0, -.17, .68), scala=(.3, .06, .3)),
        p('ico', "busto", ORO, 0, loc=(0, -.205, .73), sub=0, scala=(.045, .02, .06)),
        p('cil', "busto", ACC2, 0, loc=(0, 0, .93), r1=.11, h=.08, seg=12),
        # elmo
        p('sfera', "testa", ACC, 1, loc=(0, 0, 1.17), scala=(.29, .3, .28), u=24, v=14),
        p('cubo', "testa", NERO, 1, loc=(0, -.24, 1.15), scala=(.36, .12, .085)),
        p('sfera', "testa", OCCHI, 0, loc=(-.075, -.295, 1.15), scala=(.03, .02, .03), u=10, v=6),
        p('sfera', "testa", OCCHI, 0, loc=(.075, -.295, 1.15), scala=(.03, .02, .03), u=10, v=6),
        p('cubo', "testa", ACC2, 1, loc=(0, 0, 1.3), scala=(.05, .58, .2)),
        p('toro', "testa", ORO, 0, loc=(0, 0, 1.08), R=.27, r=.02, seg=32, segm=6, scala=(1, 1.03, 1)),
        p('sfera', "pennacchio", ROSSO, 1, loc=(0, .04, 1.46), scala=(.07, .1, .08), u=12, v=8),
        p('sfera', "pennacchio", ROSSO, 1, loc=(0, .16, 1.47), scala=(.06, .1, .065), u=12, v=8),
        p('sfera', "pennacchio", ROSSO, 1, loc=(0, .27, 1.43), scala=(.045, .09, .05), u=12, v=8),
    ]
    parti.append(osso(mantello_mesh(ROSSO, .42, .62, (0, .19, .92)), "mantello"))
    pelle(parti, ao, "CavaliereCorpo")

    # --- animazioni ---
    a = Anim(ao, "Idle", 48)
    a.l("corpo", 25, z=-.012); a.r("busto", 25, x=-2); a.r("mantello", 25, x=5)
    a.r("braccio.R", 25, y=4); a.r("braccio.L", 25, y=-4); a.r("testa", 13, z=6); a.r("testa", 37, z=-6)
    a.r("pennacchio", 25, x=8)
    a.fine()

    a = Anim(ao, "Walking", 24)
    a.onda("gamba.R", [-28, 28]); a.onda("gamba.L", [28, -28])
    a.onda("braccio.R", [22, -22]); a.onda("braccio.L", [-18, 18])
    a.onda("corpo", [0, .035, 0, .035], asse='z', tipo='l')
    a.onda("corpo", [-4, 4], asse='z')
    a.onda("busto", [4, 6, 4, 6])
    a.onda("mantello", [10, 18, 10, 18])
    a.onda("pennacchio", [8, 16, 8, 16])
    a.fine()

    a = Anim(ao, "Running", 16)
    a.onda("gamba.R", [-50, 40]); a.onda("gamba.L", [40, -50])
    a.onda("braccio.R", [40, -45]); a.onda("braccio.L", [-35, 35])
    a.onda("corpo", [0, .07, 0, .07], asse='z', tipo='l')
    a.onda("corpo", [-6, 6], asse='z')
    a.onda("busto", [12, 15, 12, 15])
    a.onda("mantello", [35, 45, 35, 45])
    a.onda("pennacchio", [25, 35, 25, 35])
    a.fine()

    a = Anim(ao, "Jump", 18)
    a.l("corpo", 3, z=-.08); a.r("gamba.R", 3, x=-20); a.r("gamba.L", 3, x=-20); a.r("busto", 3, x=10)
    a.r("braccio.R", 3, x=20); a.r("braccio.L", 3, x=20)
    a.l("corpo", 7, z=.04); a.r("gamba.R", 7, x=-45); a.r("gamba.L", 7, x=-10); a.r("busto", 7, x=-4)
    a.r("braccio.R", 7, x=-150, y=20); a.r("braccio.L", 7, x=-60, y=-30); a.r("mantello", 7, x=40)
    a.r("gamba.R", 13, x=-15); a.r("gamba.L", 13, x=-15); a.r("braccio.R", 13, x=-40); a.r("braccio.L", 13, x=-20)
    a.r("mantello", 13, x=15); a.l("corpo", 15, z=-.04)
    a.fine()

    a = Anim(ao, "Wave", 40)
    a.r("braccio.R", 6, y=150); a.r("braccio.R", 11, y=130); a.r("braccio.R", 16, y=165)
    a.r("braccio.R", 21, y=130); a.r("braccio.R", 26, y=165); a.r("braccio.R", 31, y=150)
    a.r("testa", 8, y=-8, z=-8); a.r("testa", 30, y=-8, z=-8); a.r("busto", 8, y=-4); a.r("busto", 30, y=-4)
    a.fine()
    return ao


# =====================================================================
def custode():
    VESTE = materiale("Veste", "#4a3a8f", rough=.85)
    VESTE2 = materiale("VesteScura", "#2c2257", rough=.85)
    ORO = materiale("Oro", "#d8ae5a", rough=.3, metal=1)
    SCIARPA = materiale("Sciarpa", "#2ec2a0", rough=.8)
    NERO = materiale("Nero", "#07060c", rough=.9)
    GUANTI = materiale("Guanti", "#e9dcc6", rough=.7)
    LEGNO = materiale("Legno", "#5b3b26", rough=.8)
    OCCHI = materiale("LuceOcchi", "#ffffff", emis="#ffd36b", forza=7)
    FIAMMA = materiale("LuceLanterna", "#ffffff", emis="#ffb347", forza=6)
    ao = armatura("Custode", [
        ("corpo", None, (0, 0, .5)),
        ("testa", "corpo", (0, 0, .92)),
        ("braccio.R", "corpo", (-.24, 0, .82)),
        ("braccio.L", "corpo", (.24, 0, .82)),
        ("orlo", "corpo", (0, 0, .35)),
    ])
    parti = [
        p('cono', "corpo", VESTE, 1, loc=(0, 0, .6), r1=.27, r2=.2, h=.55, seg=24),
        p('cono', "orlo", VESTE, 1, loc=(0, 0, .25), r1=.38, r2=.27, h=.28, seg=24),
        p('toro', "orlo", ORO, 0, loc=(0, 0, .15), R=.325, r=.028, seg=40, segm=6),
        p('cubo', "corpo", VESTE2, 1, loc=(0, -.2, .45), scala=(.12, .05, .55)),
        p('toro', "corpo", SCIARPA, 1, loc=(0, 0, .87), R=.19, r=.065, seg=24, segm=8),
        p('cubo', "corpo", SCIARPA, 1, loc=(.12, -.16, .72), rot=(10, 0, -12), scala=(.09, .04, .3)),
        # cappuccio
        p('sfera', "testa", VESTE, 1, loc=(0, .02, 1.1), scala=(.31, .32, .3), u=24, v=14),
        p('cono', "testa", VESTE, 1, loc=(0, .2, 1.36), rot=(-40, 0, 0), r1=.17, r2=.02, h=.32, seg=12),
        p('sfera', "testa", NERO, 1, loc=(0, -.17, 1.07), scala=(.2, .17, .19), u=20, v=12),
        p('toro', "testa", VESTE2, 1, loc=(0, -.2, 1.08), rot=(80, 0, 0), R=.2, r=.04, seg=24, segm=8, scala=(1, 1.05, 1)),
        p('sfera', "testa", OCCHI, 0, loc=(-.075, -.33, 1.1), scala=(.035, .02, .045), u=10, v=6),
        p('sfera', "testa", OCCHI, 0, loc=(.075, -.33, 1.1), scala=(.035, .02, .045), u=10, v=6),
    ]
    for s, lato in ((-1, "R"), (1, "L")):
        b = "braccio." + lato
        parti += [
            p('cono', b, VESTE, 1, loc=(s * .3, -.01, .7), r1=.1, r2=.07, h=.26, seg=12),
            p('sfera', b, GUANTI, 1, loc=(s * .31, -.03, .54), scala=(.075, .075, .08), u=12, v=8),
        ]
    # bastone con lanterna nella mano sinistra
    parti += [
        p('cil', "braccio.L", LEGNO, 0, loc=(.33, -.06, .62), r1=.022, h=1.2, seg=8),
        p('toro', "braccio.L", ORO, 0, loc=(.33, -.06, 1.23), rot=(90, 0, 0), R=.08, r=.015, seg=16, segm=6),
        p('cubo', "braccio.L", ORO, 1, loc=(.33, -.06, 1.07), scala=(.13, .13, .04)),
        p('cubo', "braccio.L", ORO, 1, loc=(.33, -.06, .91), scala=(.13, .13, .03)),
        p('ico', "braccio.L", FIAMMA, 1, loc=(.33, -.06, .99), sub=1, scala=(.05, .05, .065)),
    ]
    for sx, sy in [(1, 1), (1, -1), (-1, 1), (-1, -1)]:
        parti.append(p('cubo', "braccio.L", ORO, 0, loc=(.33 + sx * .055, -.06 + sy * .055, .99), scala=(.012, .012, .15)))
    pelle(parti, ao, "CustodeCorpo")

    a = Anim(ao, "Idle", 48)
    a.onda("corpo", [.04, .09], asse='z', tipo='l')
    a.onda("orlo", [-4, 4], asse='z')
    a.onda("braccio.R", [0, -6]); a.onda("braccio.L", [0, 5])
    a.r("testa", 13, y=6); a.r("testa", 37, y=-4)
    a.fine()

    a = Anim(ao, "Walking", 24)
    a.onda("corpo", [.05, .08, .05, .08], asse='z', tipo='l')
    a.onda("corpo", [8, 10, 8, 10])
    a.onda("orlo", [14, 22, 14, 22])
    a.onda("braccio.R", [20, -20]); a.onda("braccio.L", [-12, 12])
    a.onda("testa", [-6, -4, -6, -4])
    a.fine()

    a = Anim(ao, "Running", 16)
    a.onda("corpo", [.06, .1, .06, .1], asse='z', tipo='l')
    a.onda("corpo", [18, 20, 18, 20])
    a.onda("orlo", [32, 40, 32, 40])
    a.onda("braccio.R", [55, 40]); a.onda("braccio.L", [20, 10])
    a.onda("testa", [-12, -10, -12, -10])
    a.fine()

    a = Anim(ao, "Jump", 18)
    a.l("corpo", 3, z=0); a.r("corpo", 3, x=8)
    a.l("corpo", 7, z=.12); a.r("braccio.R", 7, y=120); a.r("braccio.L", 7, y=-60); a.r("orlo", 7, x=-20)
    a.r("braccio.R", 13, y=40); a.r("orlo", 13, x=15); a.l("corpo", 16, z=.02)
    a.fine()

    a = Anim(ao, "Wave", 40)
    a.r("braccio.R", 6, y=150); a.r("braccio.R", 11, y=125); a.r("braccio.R", 16, y=160)
    a.r("braccio.R", 21, y=125); a.r("braccio.R", 26, y=160); a.r("braccio.R", 31, y=150)
    a.r("testa", 8, y=-10); a.r("testa", 30, y=-10)
    a.onda("corpo", [.04, .07], asse='z', tipo='l')
    a.fine()
    return ao


# =====================================================================
def volpe():
    PELO = materiale("Pelo", "#e8833a", rough=.85)
    CREMA = materiale("Crema", "#f4e6cf", rough=.85)
    SCURO = materiale("PeloScuro", "#3b2219", rough=.85)
    NERO = materiale("Nero", "#100c0c", rough=.25)
    SPIRITO = materiale("LuceSpirito", "#ffffff", emis="#6ff5d2", forza=5)
    ao = armatura("Volpe", [
        ("corpo", None, (0, 0, .42)),
        ("testa", "corpo", (0, -.3, .55)),
        ("coda1", "corpo", (0, .3, .48)),
        ("coda2", "coda1", (0, .58, .66)),
        ("zampa.FR", "corpo", (-.12, -.22, .36)),
        ("zampa.FL", "corpo", (.12, -.22, .36)),
        ("zampa.BR", "corpo", (-.12, .22, .36)),
        ("zampa.BL", "corpo", (.12, .22, .36)),
    ])
    parti = [
        p('sfera', "corpo", PELO, 1, loc=(0, 0, .44), scala=(.2, .36, .19), u=20, v=12),
        p('sfera', "corpo", CREMA, 1, loc=(0, -.03, .37), scala=(.15, .28, .13), u=16, v=10),
        p('ico', "corpo", CREMA, 1, loc=(0, -.28, .47), sub=2, scala=(.16, .12, .17)),
        # testa
        p('sfera', "testa", PELO, 1, loc=(0, -.42, .66), scala=(.2, .19, .17), u=20, v=12),
        p('sfera', "testa", CREMA, 1, loc=(-.12, -.47, .6), scala=(.1, .08, .08), u=12, v=8),
        p('sfera', "testa", CREMA, 1, loc=(.12, -.47, .6), scala=(.1, .08, .08), u=12, v=8),
        p('cono', "testa", CREMA, 1, loc=(0, -.6, .61), rot=(90, 0, 0), r1=.085, r2=.03, h=.2, seg=12),
        p('sfera', "testa", NERO, 0, loc=(0, -.705, .62), scala=(.03, .025, .025), u=10, v=6),
        p('sfera', "testa", NERO, 0, loc=(-.085, -.575, .7), scala=(.03, .015, .035), u=10, v=6),
        p('sfera', "testa", NERO, 0, loc=(.085, -.575, .7), scala=(.03, .015, .035), u=10, v=6),
        p('sfera', "testa", SPIRITO, 0, loc=(0, -.585, .79), scala=(.02, .01, .035), u=8, v=6),
    ]
    for s in (-1, 1):
        parti += [
            p('cono', "testa", PELO, 0, loc=(s * .11, -.4, .86), rot=(0, s * -18, 0), r1=.08, r2=0, h=.2, seg=4),
            p('cono', "testa", SCURO, 0, loc=(s * .112, -.42, .865), rot=(0, s * -18, 0), r1=.045, r2=0, h=.14, seg=4),
        ]
    for nome, (x, y) in {"zampa.FR": (-.11, -.22), "zampa.FL": (.11, -.22), "zampa.BR": (-.11, .22), "zampa.BL": (.11, .22)}.items():
        parti += [
            p('cono', nome, PELO, 1, loc=(x, y, .25), r1=.045, r2=.075, h=.38, seg=12),
            p('cil', nome, SCURO, 1, loc=(x, y, .11), r1=.052, h=.16, seg=12),
            p('sfera', nome, SCURO, 1, loc=(x, y - .025, .035), scala=(.06, .075, .045), u=12, v=8),
        ]
    n = 7
    for k in range(n):
        t0 = k / (n - 1)
        y, z = .3 + .52 * t0, .47 + .5 * t0 ** 1.6
        dy, dz = .52, .8 * t0 ** .6 + .05
        ang = math.degrees(math.atan2(dz, dy))
        r = .06 + .1 * math.sin(math.pi * (.15 + t0 * .75))
        parti.append(p('sfera', "coda1" if k < 3 else "coda2", CREMA if k == n - 1 else PELO, 1,
                       loc=(0, y, z), rot=(ang, 0, 0), scala=(r, r * 1.7, r), u=16, v=10))
    parti.append(p('ico', "coda2", SPIRITO, 1, loc=(0, .86, 1.03), sub=1, scala=(.05, .05, .08)))
    pelle(parti, ao, "VolpeCorpo")

    a = Anim(ao, "Idle", 48)
    a.onda("corpo", [0, -.01], asse='z', tipo='l')
    a.onda("coda1", [-12, 12], asse='z'); a.onda("coda2", [8, -14], asse='z')
    a.r("testa", 13, y=8, z=6); a.r("testa", 37, y=-6, z=-6)
    a.fine()

    a = Anim(ao, "Walking", 24)
    for z, v in (("zampa.FR", [-28, 28]), ("zampa.BL", [-28, 28]), ("zampa.FL", [28, -28]), ("zampa.BR", [28, -28])):
        a.onda(z, v)
    a.onda("corpo", [0, .025, 0, .025], asse='z', tipo='l')
    a.onda("coda1", [-10, 10], asse='z'); a.onda("coda2", [6, -6], asse='z')
    a.onda("testa", [3, -3, 3, -3])
    a.fine()

    a = Anim(ao, "Running", 16)
    a.onda("zampa.FR", [-50, 40]); a.onda("zampa.FL", [-40, 45])
    a.onda("zampa.BR", [45, -45]); a.onda("zampa.BL", [40, -50])
    a.onda("corpo", [-8, 8])
    a.onda("corpo", [0, .07], asse='z', tipo='l')
    a.onda("coda1", [-35, -28]); a.onda("coda2", [-20, -10])
    a.onda("testa", [6, -6])
    a.fine()

    a = Anim(ao, "Jump", 18)
    a.l("corpo", 3, z=-.06); a.r("corpo", 3, x=8)
    for z in ("zampa.FR", "zampa.FL"):
        a.r(z, 3, x=15); a.r(z, 7, x=-55); a.r(z, 13, x=-20)
    for z in ("zampa.BR", "zampa.BL"):
        a.r(z, 3, x=-15); a.r(z, 7, x=55); a.r(z, 13, x=20)
    a.r("corpo", 7, x=-14); a.r("corpo", 13, x=6); a.r("coda1", 7, x=-30); a.r("coda1", 13, x=10)
    a.fine()

    a = Anim(ao, "Wave", 40)
    for f in (6, 12, 18, 24, 30):
        a.r("coda1", f, z=25 if f % 12 else -25)
        a.r("coda2", f, z=-20 if f % 12 else 20)
    a.r("testa", 8, y=-15, x=-8); a.r("testa", 30, y=-15, x=-8)
    a.r("zampa.FR", 10, x=-60); a.r("zampa.FR", 16, x=-40); a.r("zampa.FR", 22, x=-60); a.r("zampa.FR", 30, x=0)
    a.fine()
    return ao


ao = {"cavaliere": cavaliere, "custode": custode, "volpe": volpe}[chi]()
corpo = [o for o in bpy.context.scene.objects if o.parent == ao][0]
print("PERSONAGGIO", chi, "vertici", len(corpo.data.vertices), "azioni", [a.name for a in bpy.data.actions])
esporta(os.path.join(cartella, chi + ".glb"), [ao, corpo], animazioni=True)

if prev:
    for azione, f in (("Idle", 1), ("Walking", 7), ("Running", 5), ("Jump", 7), ("Wave", 16)):
        anteprima(os.path.join(prev, f"prev_{chi}_{azione}.png"), ao, azione, f,
                  vista=(2.3, -2.6, 1.2), guarda=(0, 0, .65), lente=50, ris=(360, 360))
    for azione, f in (("Wave", 16), ("Jump", 7)):
        anteprima(os.path.join(prev, f"prev_{chi}_{azione}_fronte.png"), ao, azione, f, vista=(0, -3.4, 1.0), guarda=(0, 0, .7), lente=50, ris=(360, 360))



