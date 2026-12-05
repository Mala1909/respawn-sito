"""Personaggi fatti per il sito -> modelli/<nome>.glb con animazioni Idle, Walking, Running, Jump, Wave.
Fronte verso -Y (diventa +Z nel sito). Uso: blender -b -P personaggi.py -- <cartella uscita> <cavaliere|custode> [cartella anteprime]"""
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
import bpy, bmesh
from blh import *

argv = sys.argv[sys.argv.index("--") + 1:]
cartella, chi = argv[0], argv[1]
prev = argv[2] if len(argv) > 2 else None
pulisci()
tau = math.tau


def fin(o, osso_=None, pesi=None, netti=None):
    applica(o)
    if pesi:
        pesi_z(o, pesi)
    else:
        osso(o, osso_)
    if netti:
        spigoli(o, netti)
    return o


def P(tipo, osso_, mat, liv=0, netti=None, **k):
    o = prim(tipo, 'x', mat, **k)
    if liv:
        liscia(o, liv)
    return fin(o, osso_, netti=netti)


def interp(prof, z):
    """Raggio di un profilo [(r, z)] alla quota z."""
    for (r1, z1), (r2, z2) in zip(prof, prof[1:]):
        if z1 <= z <= z2:
            return r1 + (r2 - r1) * (z - z1) / (z2 - z1)
    return prof[0][0] if z < prof[0][1] else prof[-1][0]


def _mesh(nome, bm, mats, liscio=True):
    o = bpy.data.objects.new(nome, bpy.data.meshes.new(nome))
    bm.to_mesh(o.data); bm.free()
    bpy.context.scene.collection.objects.link(o)
    for m in mats:
        o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = liscio
    return o


def avvolto(nome, zt, zb, larg, raggio, mat, schiac=1., stacco=.012, nx=8, nz=14, punta=0.):
    """Pannello che segue il davanti di un corpo: larg(z) mezza larghezza, raggio(z) raggio del corpo."""
    bm = bmesh.new()
    righe = []
    for j in range(nz + 1):
        z = zt + (zb - zt) * j / nz
        w = larg(z)
        riga = []
        for i in range(nx + 1):
            u = i / nx * 2 - 1
            x = u * w
            R_ = max(raggio(z), abs(x) + .01)
            y = -math.sqrt(max(R_ * R_ - x * x, 0)) * schiac - stacco
            zz = z - (punta * (1 - abs(u)) if j == nz else 0)
            riga.append(bm.verts.new((x, y, zz)))
        righe.append(riga)
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((righe[j][i], righe[j + 1][i], righe[j + 1][i + 1], righe[j][i + 1]))
    return _mesh(nome, bm, [mat])


def fascia(nome, r, z0, z1, a0, a1, mat, seg=24, schiac=1.):
    """Striscia curva su un cilindro di raggio r, tra gli angoli a0 e a1 (gradi)."""
    bm = bmesh.new()
    giu, su = [], []
    for i in range(seg + 1):
        a = math.radians(a0 + (a1 - a0) * i / seg)
        giu.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r * schiac, z0)))
        su.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r * schiac, z1)))
    for i in range(seg):
        bm.faces.new((giu[i], giu[i + 1], su[i + 1], su[i]))
    return _mesh(nome, bm, [mat])


def mantello_grid(nome, mats, nx=12, nz=12):
    bm = bmesh.new()
    righe = []
    for j in range(nz + 1):
        t = j / nz
        riga = []
        for i in range(nx + 1):
            u = i / nx - .5
            x = u * (.46 + .22 * t)
            y = .2 + .13 * t - (u * u) * .36 * (1 - .55 * t) + .02 * math.sin(u * math.pi * 6) * t
            z = .9 - .64 * t + (.022 * math.sin(u * math.pi * 7 + 1) if j == nz else 0)
            riga.append(bm.verts.new((x, y, z)))
        righe.append(riga)
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((righe[j][i], righe[j][i + 1], righe[j + 1][i + 1], righe[j + 1][i]))
    bm.normal_update()
    bm.faces.ensure_lookup_table()
    if bm.faces[len(bm.faces) // 2].normal.y < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    o = _mesh(nome, bm, mats)
    mod(o, 'SOLIDIFY', thickness=.016, offset=-1, material_offset=1, material_offset_rim=1)
    liscia(o, 1)
    return o


def diamante(nome, h, w, spess, mat):
    return sagoma(nome, [(0, h), (w, 0), (0, -h), (-w, 0)], spess, mat)


# =====================================================================
def cavaliere():
    ACC = materiale("Acciaio", "#c6cddb", rough=.28, metal=.85)
    ACC2 = materiale("AcciaioScuro", "#5b6279", rough=.38, metal=.75)
    MAGLIA = materiale("Maglia", "#3e4355", rough=.55, metal=.55)
    ROSSO = materiale("Stoffa", "#b3262f", rough=.75)
    ROSSO2 = materiale("Fodera", "#5c1219", rough=.85)
    CUOIO = materiale("Cuoio", "#5b3a26", rough=.7)
    ORO = materiale("Oro", "#e3b55e", rough=.28, metal=1)
    NERO = materiale("Nero", "#07070b", rough=.7)
    OCCHI = materiale("LuceOcchi", "#ffffff", emis="#7ff3ff", forza=8)
    GEMMA = materiale("LuceGemma", "#ffffff", emis="#2ee6a8", forza=5)
    ao = armatura("Cavaliere", [
        ("corpo", None, (0, 0, .5)),
        ("busto", "corpo", (0, 0, .62)),
        ("testa", "busto", (0, 0, .95)),
        ("pennacchio", "testa", (0, .04, 1.42)),
        ("spalla.R", "busto", (-.27, 0, .85)), ("avambraccio.R", "spalla.R", (-.3, 0, .68)),
        ("spalla.L", "busto", (.27, 0, .85)), ("avambraccio.L", "spalla.L", (.3, 0, .68)),
        ("gamba.R", "corpo", (-.11, 0, .46)), ("stinco.R", "gamba.R", (-.11, 0, .26)),
        ("gamba.L", "corpo", (.11, 0, .46)), ("stinco.L", "gamba.L", (.11, 0, .26)),
        ("mantello", "busto", (0, .17, .9)), ("mantello2", "mantello", (0, .24, .55)),
    ])
    parti = []
    # ---- gambe: maglia, ginocchiere, schinieri, scarpe d'acciaio
    for s, L in ((-1, "R"), (1, "L")):
        x = .11 * s
        g = tornio('g', [(.058, .09), (.064, .16), (.07, .24), (.068, .28), (.078, .36), (.082, .44), (.07, .5)], MAGLIA, seg=16)
        g.location.x = x
        parti.append(fin(g, pesi=[("gamba." + L, .3), ("stinco." + L, .22)]))
        parti.append(P('sfera', "stinco." + L, ACC, loc=(x, -.055, .262), scala=(.062, .05, .056), u=16, v=10))
        sch = tornio('s', [(.074, .1), (.08, .16), (.076, .22), (.062, .238)], ACC, seg=24,
                     rmod=lambda a, z: 1 + .07 * max(0, -math.sin(a)) ** 6)
        sch.location.x = x
        parti.append(fin(sch, "stinco." + L, netti=50))
        st = prim('sfera', 'b', ACC2, u=24, v=14)
        for v in st.data.vertices:
            v.co.z = max(v.co.z, -.45)
        st.location, st.scale = (x, -.04, .06), (.088, .135, .075)
        liscia(st, 1)
        parti.append(fin(st, "stinco." + L))
        parti.append(P('cubo', "stinco." + L, CUOIO, loc=(x, -.04, .014), scala=(.16, .25, .028)))
        parti.append(P('cubo', "stinco." + L, ORO, loc=(x, -.165, .07), rot=(-35, 0, 0), scala=(.06, .012, .05)))
    # ---- fianchi: lame, cintura, borsa, spada nel fodero
    for z0, z1, r0, r1 in ((.5, .57, .225, .215), (.44, .51, .24, .228), (.38, .45, .257, .244)):
        l = tornio('l', [(r0 + .01, z0), (r0, z0 + .012), (r1, z1)], ACC, seg=40, chiudi=False)
        mod(l, 'SOLIDIFY', thickness=.014, offset=-1)
        parti.append(fin(l, "corpo", netti=45))
    parti.append(P('toro', "corpo", ORO, loc=(0, 0, .382), R=.262, r=.009, seg=48, segm=6))
    c = tornio('c', [(.224, .56), (.229, .572), (.229, .598), (.224, .61)], CUOIO, seg=40, chiudi=False)
    mod(c, 'SOLIDIFY', thickness=.012, offset=-1)
    parti.append(fin(c, "corpo"))
    parti.append(P('cubo', "corpo", ORO, loc=(0, -.232, .585), scala=(.075, .022, .06)))
    parti.append(P('cubo', "corpo", NERO, loc=(0, -.243, .585), scala=(.035, .006, .028)))
    borsa = smussa(prim('cubo', 'b', CUOIO, loc=(-.18, -.14, .52), rot=(0, 0, 38), scala=(.08, .055, .085), liscio=False), .015, 2)
    parti.append(fin(borsa, "corpo", netti=40))
    parti.append(P('cubo', "corpo", ORO, loc=(-.198, -.165, .55), rot=(0, 0, 38), scala=(.03, .008, .02)))
    parti.append(fin(curva('fo', [(.2, -.03, .56, 1), (.225, .07, .37, 1), (.245, .17, .17, .85)], CUOIO, raggio=.03, lati=2), "corpo"))
    parti.append(P('sfera', "corpo", ORO, loc=(.247, .18, .155), scala=(.03, .03, .03), u=12, v=8))
    parti.append(P('cubo', "corpo", ORO, loc=(.198, -.04, .585), rot=(-28, 0, 0), scala=(.14, .03, .03)))
    parti.append(fin(curva('im', [(.197, -.045, .59, 1), (.19, -.08, .67, 1)], CUOIO, raggio=.018, lati=2), "corpo"))
    parti.append(P('sfera', "corpo", ORO, loc=(.188, -.088, .69), scala=(.03, .03, .03), u=12, v=8))
    # ---- busto: corazza, tabarro, gorgiera
    prof = [(.215, .56), (.235, .62), (.25, .7), (.247, .78), (.225, .85), (.17, .9), (.12, .93)]
    cor = tornio('cor', prof, ACC, seg=48, rmod=lambda a, z: 1 + .05 * max(0, -math.sin(a)) ** 8)
    cor.scale = (1, .86, 1)
    parti.append(fin(cor, "busto", netti=55))
    raggio_t = lambda z: interp(prof, z) if z >= .56 else (.265 if z >= .38 else .28)
    larg_t = lambda z: .17 if z > .6 else (.18 if z > .4 else .16)
    for mat, k, dz, st in ((ORO, 1.12, .016, .006), (ROSSO, 1., 0, .014)):
        tb = avvolto('tab', .86, .3 - dz, lambda z, k=k: larg_t(z) * k, raggio_t, mat, schiac=.86, stacco=st, punta=.07)
        mod(tb, 'SOLIDIFY', thickness=.012, offset=-1)
        liscia(tb, 1)
        parti.append(fin(tb, pesi=[("busto", .62), ("corpo", .5)]))
    em = diamante('em', .075, .055, .012, ORO); em.location = (0, -.245, .72)
    parti.append(fin(em, "busto", netti=30))
    gm = diamante('gm', .04, .028, .016, GEMMA); gm.location = (0, -.25, .72)
    parti.append(fin(gm, "busto"))
    go = tornio('go', [(.14, .88), (.145, .915), (.122, .965), (.1, .975)], ACC2, seg=32, chiudi=False)
    mod(go, 'SOLIDIFY', thickness=.012, offset=-1)
    parti.append(fin(go, "busto", netti=45))
    for s in (-1, 1):
        parti.append(P('cil', "busto", ORO, loc=(s * .17, .135, .89), rot=(90, 0, 0), r1=.034, h=.02, seg=16))
    # ---- braccia: spallacci a lame, gomitiere, bracciali, guanti
    for s, L in ((-1, "R"), (1, "L")):
        sp, av = "spalla." + L, "avambraccio." + L
        b = tornio('br', [(.05, .56), (.055, .6), (.058, .66), (.056, .72), (.06, .8), (.055, .86)], MAGLIA, seg=14)
        b.location.x = .3 * s
        parti.append(fin(b, pesi=[(sp, .73), (av, .65)]))
        for prof_p in ([(.135, 0), (.132, .03), (.112, .07), (.075, .1), (0, .115)],
                       [(.15, -.036), (.137, -.004)], [(.158, -.07), (.146, -.04)]):
            pz = tornio('pz', prof_p, ACC, seg=32, chiudi=len(prof_p) > 2)
            if len(prof_p) == 2:
                mod(pz, 'SOLIDIFY', thickness=.012, offset=-1)
            pz.location, pz.rotation_euler = (s * .27, 0, .885), (0, math.radians(32 * s), 0)
            parti.append(fin(pz, sp, netti=45))
        tr = prim('toro', 't', ORO, R=.136, r=.01, seg=40, segm=6)
        tr.location, tr.rotation_euler = (s * .27, 0, .885), (0, math.radians(32 * s), 0)
        parti.append(fin(tr, sp))
        parti.append(P('sfera', av, ACC, loc=(s * .31, .04, .68), scala=(.048, .042, .048), u=16, v=10))
        vb = tornio('vb', [(.062, .57), (.069, .6), (.067, .66), (.058, .682)], ACC, seg=20,
                    rmod=lambda a, z: 1 + .06 * max(0, -math.sin(a)) ** 6)
        vb.location.x = .305 * s
        parti.append(fin(vb, av, netti=50))
        cf = tornio('cf', [(.071, .553), (.082, .575), (.065, .592)], ACC2, seg=20)
        cf.location.x = .31 * s
        parti.append(fin(cf, av, netti=50))
        parti.append(P('sfera', av, ACC2, liv=1, loc=(s * .312, -.01, .5), scala=(.064, .056, .072), u=16, v=10))
        parti.append(P('sfera', av, ACC2, liv=1, loc=(s * .285, -.058, .515), scala=(.026, .026, .036), u=12, v=8))
    # scudo a mandorla sul braccio sinistro (guarda verso +X)
    forma = [(-.19, .2), (-.1, .215), (0, .222), (.1, .215), (.19, .2), (.19, .02), (.16, -.1), (.1, -.2), (0, -.27),
             (-.1, -.2), (-.16, -.1), (-.19, .02)]
    for mat, k, sp_ in ((ACC, 1., .034), (ROSSO, .85, .046)):
        sc = sagoma('sc', [(u * k, v * k) for u, v in forma], sp_, mat)
        smussa(sc, .008, 2)
        sc.location, sc.rotation_euler = (.41, -.02, .62), (0, 0, math.radians(90))
        parti.append(fin(sc, "avambraccio.L", netti=40))
    for mat, h, w, sp_ in ((ORO, .1, .07, .056), (GEMMA, .05, .035, .062)):
        d = diamante('sd', h, w, sp_, mat)
        d.location, d.rotation_euler = (.41, -.02, .63), (0, 0, math.radians(90))
        parti.append(fin(d, "avambraccio.L", netti=30))
    parti.append(P('cubo', "avambraccio.L", ORO, loc=(.41, -.02, .79), rot=(0, 0, 90), scala=(.3, .05, .022)))
    # ---- elmo
    pe = [(.25, .97), (.285, 1.02), (.305, 1.1), (.31, 1.18), (.295, 1.26), (.25, 1.33), (.17, 1.39), (.08, 1.425), (0, 1.435)]
    el = tornio('el', pe, ACC, seg=48)
    el.scale = (1, 1.02, 1)
    parti.append(fin(el, "testa", netti=60))
    parti.append(P('toro', "testa", ORO, loc=(0, 0, .978), R=.255, r=.018, seg=48, segm=8, scala=(1, 1.02, 1)))
    parti.append(P('toro', "testa", ACC2, loc=(0, 0, 1.24), R=.3, r=.012, seg=48, segm=6, scala=(1, 1.02, 1)))
    fe = fascia('fe', .309, 1.118, 1.168, -152, -28, NERO, schiac=1.02)
    mod(fe, 'SOLIDIFY', thickness=.012, offset=0)
    parti.append(fin(fe, "testa"))
    parti.append(P('cubo', "testa", ACC2, loc=(0, -.318, 1.11), scala=(.032, .022, .2)))
    for s in (-1, 1):
        a = math.radians(-90 + 23 * s)
        parti.append(P('sfera', "testa", OCCHI, loc=(math.cos(a) * .306, math.sin(a) * .312, 1.143),
                       rot=(0, 0, math.degrees(a) + 90), scala=(.034, .012, .017), u=12, v=8))
        for ga in (-58, -46):
            for z in (1.035, 1.07):
                aa = math.radians(-90 + (90 + ga) * s)
                parti.append(P('cil', "testa", NERO, loc=(math.cos(aa) * .3, math.sin(aa) * .306, z),
                               rot=(90, 0, math.degrees(aa) + 90), r1=.011, h=.02, seg=8))
    cr = sagoma('cr', [(-.2, 1.37), (-.12, 1.43), (0, 1.465), (.12, 1.44), (.22, 1.37), (.2, 1.335), (0, 1.405), (-.18, 1.335)], .028, ACC2)
    smussa(cr, .006, 1)
    cr.rotation_euler = (0, 0, math.radians(90))
    parti.append(fin(cr, "testa", netti=40))
    parti.append(fin(curva('pn', [(0, -.04, 1.43, 1), (0, .08, 1.535, 1.25), (0, .24, 1.535, 1.05), (0, .36, 1.42, .7), (0, .42, 1.28, .3)],
                           ROSSO, raggio=.07, res=8), "pennacchio"))
    for s in (-1, 1):
        parti.append(fin(curva('pn2', [(.035 * s, 0, 1.44, .8), (.05 * s, .14, 1.5, .9), (.05 * s, .3, 1.45, .6), (.035 * s, .4, 1.33, .2)],
                               ROSSO2, raggio=.05, res=8), "pennacchio"))
    # ---- mantello
    parti.append(fin(mantello_grid('ma', [ROSSO, ROSSO2]), pesi=[("mantello", .86), ("mantello2", .45)]))
    pelle(parti, ao, "CavaliereCorpo")

    # ---------------- animazioni ----------------
    a = Anim(ao, "Idle", 60)
    a.onda("corpo", [0, -.012], asse='z', tipo='l'); a.onda("busto", [0, -2.5])
    a.onda("spalla.R", [5, 8], asse='y'); a.onda("spalla.L", [-5, -8], asse='y')
    a.onda("avambraccio.R", [-8, -13]); a.onda("avambraccio.L", [-10, -14])
    a.r("testa", 16, z=9, x=-2); a.r("testa", 44, z=-8, x=2)
    a.onda("mantello", [4, 8]); a.onda("mantello2", [3, 7]); a.onda("pennacchio", [6, 13])
    a.fine()

    a = Anim(ao, "Walking", 24)
    a.onda("gamba.R", [-28, 26]); a.onda("gamba.L", [26, -28])
    a.onda("stinco.R", [5, 10, 15, 48]); a.onda("stinco.L", [15, 48, 5, 10])
    a.onda("corpo", [-.012, .028, -.012, .028], asse='z', tipo='l')
    a.onda("corpo", [-5, 5], asse='z'); a.onda("busto", [6, -6], asse='z'); a.onda("busto", [5, 6, 5, 6])
    a.onda("spalla.R", [24, -22]); a.onda("spalla.L", [-16, 16])
    a.onda("avambraccio.R", [-12, -28]); a.onda("avambraccio.L", [-22, -14])
    a.onda("testa", [-4, 4], asse='z')
    a.onda("mantello", [4, 7, 4, 7]); a.onda("mantello2", [3, 7, 3, 7]); a.onda("pennacchio", [10, 19, 10, 19])
    a.fine()

    a = Anim(ao, "Running", 16)
    a.onda("gamba.R", [-52, 40]); a.onda("gamba.L", [40, -52])
    a.onda("stinco.R", [12, 35, 40, 90]); a.onda("stinco.L", [40, 90, 12, 35])
    a.onda("corpo", [0, .07, 0, .07], asse='z', tipo='l'); a.onda("corpo", [-7, 7], asse='z')
    a.onda("busto", [15, 17, 15, 17]); a.onda("busto", [9, -9], asse='z')
    a.onda("spalla.R", [48, -52]); a.onda("spalla.L", [-40, 38])
    a.onda("avambraccio.R", [-55, -90]); a.onda("avambraccio.L", [-85, -55])
    a.onda("testa", [-10, -8, -10, -8])
    a.onda("mantello", [13, 18, 13, 18]); a.onda("mantello2", [6, 12, 6, 12]); a.onda("pennacchio", [32, 42, 32, 42])
    a.fine()

    a = Anim(ao, "Jump", 20)
    a.l("corpo", 4, z=-.1); a.r("busto", 4, x=12)
    for L in "RL":
        a.r("gamba." + L, 4, x=-35); a.r("stinco." + L, 4, x=62); a.r("spalla." + L, 4, x=28)
        a.r("gamba." + L, 13, x=-46); a.r("stinco." + L, 13, x=72)
        a.r("gamba." + L, 17, x=-24); a.r("stinco." + L, 17, x=44); a.r("spalla." + L, 17, x=12)
    a.l("corpo", 8, z=.03); a.r("busto", 8, x=-6)
    a.r("gamba.R", 8, x=-22); a.r("gamba.L", 8, x=8); a.r("stinco.R", 8, x=22); a.r("stinco.L", 8, x=12)
    a.r("spalla.R", 8, x=-135, y=15); a.r("spalla.L", 8, x=-55, y=-20); a.r("avambraccio.R", 8, x=-20)
    a.r("mantello", 8, x=14); a.r("pennacchio", 8, x=32)
    a.r("spalla.R", 13, x=-95); a.r("spalla.L", 13, x=-40); a.r("mantello", 13, x=8)
    a.l("corpo", 17, z=-.07); a.r("busto", 17, x=10)
    a.fine()

    a = Anim(ao, "Wave", 40)
    a.r("spalla.R", 6, y=150); a.r("spalla.R", 34, y=150)
    for f, v in ((6, 0), (10, 26), (15, -20), (20, 26), (25, -20), (30, 26), (34, 0)):
        a.r("avambraccio.R", f, y=v)
    a.r("testa", 8, y=-8, z=-10); a.r("testa", 32, y=-8, z=-10)
    a.r("busto", 8, y=-4); a.r("busto", 32, y=-4); a.r("spalla.L", 8, y=-10); a.r("spalla.L", 32, y=-10)
    a.r("mantello", 10, x=8); a.r("pennacchio", 12, x=14)
    a.fine()
    return ao


# =====================================================================
def custode():
    VESTE = materiale("Veste", "#3e3685", rough=.85)
    VESTE2 = materiale("VesteScura", "#262056", rough=.85)
    ORO = materiale("Oro", "#e3b55e", rough=.28, metal=1)
    CORDA = materiale("Corda", "#c9a46a", rough=.9)
    SCIARPA = materiale("Sciarpa", "#2ec2a0", rough=.8)
    NERO = materiale("Nero", "#050409", rough=.9)
    GUANTI = materiale("Guanti", "#eadcc4", rough=.7)
    LEGNO = materiale("Legno", "#5e3d27", rough=.8)
    OCCHI = materiale("LuceOcchi", "#ffffff", emis="#ffd36b", forza=8)
    FIAMMA = materiale("LuceLanterna", "#ffffff", emis="#ffb347", forza=5)
    GEMMA = materiale("LuceGemma", "#ffffff", emis="#2ee6a8", forza=5)
    ao = armatura("Custode", [
        ("corpo", None, (0, 0, .5)),
        ("testa", "corpo", (0, 0, .88)),
        ("spalla.R", "corpo", (-.2, 0, .78)), ("avambraccio.R", "spalla.R", (-.25, 0, .66)),
        ("spalla.L", "corpo", (.2, 0, .78)), ("avambraccio.L", "spalla.L", (.25, 0, .66)),
        ("orlo", "corpo", (0, 0, .3)),
        ("sciarpa", "corpo", (.07, -.17, .82)),
    ])
    parti = []
    PV = [("corpo", .48), ("orlo", .2)]
    pv = [(.4, .06), (.385, .13), (.335, .3), (.28, .48), (.235, .64), (.2, .76), (.15, .84), (.12, .87)]
    pieghe = lambda a, z: 1 + .05 * math.sin(a * 9 + .5) * max(0, (.7 - z) / .64) ** 1.3
    onde = lambda a, z: .026 * math.sin(a * 7) if z < .09 else 0
    ve = tornio('ve', pv, VESTE, seg=56, rmod=pieghe, zmod=onde)
    parti.append(fin(ve, pesi=PV))
    ot = tornio('ot', [(.402, .056), (.4, .088)], ORO, seg=56, rmod=pieghe, zmod=onde, chiudi=False)
    mod(ot, 'SOLIDIFY', thickness=.01, offset=1)
    parti.append(fin(ot, pesi=PV))
    rv = lambda z: interp(pv, z) * .98
    larg_p = lambda z: .045 + .03 * (.62 - z)
    pa = avvolto('pa', .62, .07, larg_p, rv, VESTE2, stacco=.022, nz=16, nx=4)
    mod(pa, 'SOLIDIFY', thickness=.01, offset=-1)
    parti.append(fin(pa, pesi=PV))
    for s in (-1, 1):
        pts = []
        for z in (.62, .5, .38, .26, .14, .07):
            w = larg_p(z) * s
            R_ = rv(z)
            pts.append((w, -math.sqrt(max(R_ * R_ - w * w, 0)) - .03, z, 1))
        parti.append(fin(curva('tr', pts, ORO, raggio=.008, res=4, lati=2), pesi=PV))
    # cintura di corda
    parti.append(P('toro', "corpo", CORDA, liv=1, loc=(0, 0, .55), R=.262, r=.02, seg=48, segm=8))
    parti.append(P('sfera', "corpo", CORDA, liv=1, loc=(.09, -.25, .55), scala=(.035, .03, .03), u=12, v=8))
    for dx in (0, .03):
        parti.append(fin(curva('ce', [(.09 + dx, -.26, .54, 1), (.1 + dx, -.28, .45, 1), (.105 + dx, -.29, .38, .9)], CORDA, raggio=.012, lati=2), "corpo"))
        parti.append(P('cono', "corpo", ORO, loc=(.105 + dx, -.29, .36), r1=.022, r2=.008, h=.05, seg=8))
    # mantellina a smerli
    sc_onde = lambda a, z: -.045 * max(0, math.cos(a * 6)) ** 2 if z < .63 else 0
    ca = tornio('ca', [(.3, .6), (.27, .68), (.22, .76), (.16, .82), (.13, .85)], VESTE2, seg=56, zmod=sc_onde, chiudi=False)
    mod(ca, 'SOLIDIFY', thickness=.016, offset=1)
    liscia(ca, 1)
    parti.append(fin(ca, "corpo"))
    ct = tornio('ct', [(.305, .6), (.3, .622)], ORO, seg=56, zmod=sc_onde, chiudi=False)
    mod(ct, 'SOLIDIFY', thickness=.01, offset=1)
    parti.append(fin(ct, "corpo"))
    parti.append(P('cil', "corpo", ORO, loc=(0, -.222, .8), rot=(90, 0, 0), r1=.04, h=.02, seg=20))
    parti.append(P('ico', "corpo", GEMMA, loc=(0, -.235, .8), sub=1, scala=(.02, .014, .02)))
    # cappuccio aperto davanti, punta ricadente all'indietro
    ph = [(.2, .82), (.26, .9), (.295, 1.0), (.3, 1.1), (.28, 1.2), (.22, 1.29), (.14, 1.35), (.05, 1.385), (0, 1.39)]
    hd = tornio('hd', ph, VESTE, seg=48)
    bm = bmesh.new(); bm.from_mesh(hd.data)
    for v in bm.verts:
        if v.co.z > 1.18:
            v.co.y += (v.co.z - 1.18) * .9
    dentro = lambda v: v.co.y < -.1 and (v.co.x / .2) ** 2 + ((v.co.z - 1.06) / .205) ** 2 < 1
    via = [f for f in bm.faces if sum(1 for v in f.verts if dentro(v)) >= 2]
    bmesh.ops.delete(bm, geom=via, context='FACES')
    bm.to_mesh(hd.data); bm.free()
    mod(hd, 'SOLIDIFY', thickness=.03, offset=-1)
    liscia(hd, 1)
    parti.append(fin(hd, "testa"))
    parti.append(fin(curva('pt', [(0, .2, 1.35, 1), (0, .31, 1.37, .8), (0, .41, 1.31, .5), (0, .46, 1.19, .15)], VESTE, raggio=.08, res=8), "testa"))
    parti.append(P('sfera', "testa", NERO, loc=(0, -.05, 1.06), scala=(.215, .17, .205), u=24, v=14))
    for s in (-1, 1):
        parti.append(P('sfera', "testa", OCCHI, loc=(.074 * s, -.215, 1.075), rot=(0, -14 * s, 0), scala=(.036, .016, .052), u=14, v=10))
    # maniche a campana, mani
    for s, L in ((-1, "R"), (1, "L")):
        sp, av = "spalla." + L, "avambraccio." + L
        mn = tornio('mn', [(.128, .57), (.12, .585), (.09, .66), (.075, .75), (.07, .82)], VESTE, seg=24, chiudi=False)
        mod(mn, 'SOLIDIFY', thickness=.012, offset=-1)
        mn.location.x = .26 * s
        parti.append(fin(mn, pesi=[(sp, .72), (av, .64)]))
        mt = tornio('mt', [(.13, .568), (.127, .59)], ORO, seg=24, chiudi=False)
        mod(mt, 'SOLIDIFY', thickness=.008, offset=1)
        mt.location.x = .26 * s
        parti.append(fin(mt, av))
        parti.append(P('cil', av, NERO, loc=(.26 * s, 0, .585), r1=.112, h=.006, seg=24))
        parti.append(P('sfera', av, GUANTI, liv=1, loc=(.26 * s, -.02, .53), scala=(.056, .049, .066), u=16, v=10))
        parti.append(P('sfera', av, GUANTI, liv=1, loc=(.236 * s, -.062, .545), scala=(.022, .022, .03), u=12, v=8))
    # sciarpa
    parti.append(P('toro', "corpo", SCIARPA, liv=1, loc=(0, 0, .848), R=.158, r=.055, seg=32, segm=10, scala=(1, .95, .8)))
    parti.append(fin(curva('sc', [(.07, -.17, .84, 1), (.1, -.2, .75, 1), (.13, -.215, .64, .85), (.15, -.205, .55, .6)], SCIARPA, raggio=.045, res=8), "sciarpa"))
    for k in range(3):
        parti.append(P('cil', "sciarpa", SCIARPA, loc=(.14 + k * .012, -.2, .52), r1=.008, h=.06, seg=6))
    pelle(parti, ao, "CustodeCorpo")

    # ---------------- animazioni ----------------
    a = Anim(ao, "Idle", 60)
    a.onda("corpo", [.05, .1], asse='z', tipo='l')
    a.onda("orlo", [-3, 3]); a.onda("orlo", [-3, 3], asse='z')
    a.onda("spalla.R", [4, 8], asse='y'); a.onda("spalla.L", [-3, -6], asse='y')
    a.onda("avambraccio.R", [-10, -16]); a.onda("avambraccio.L", [-18, -22])
    a.r("testa", 16, y=7); a.r("testa", 44, y=-5)
    a.onda("sciarpa", [4, 10])
    a.fine()

    a = Anim(ao, "Walking", 24)
    a.onda("corpo", [.06, .1, .06, .1], asse='z', tipo='l'); a.onda("corpo", [8, 9.5, 8, 9.5]); a.onda("corpo", [-4, 4], asse='z')
    a.onda("orlo", [8, 13, 8, 13]); a.onda("orlo", [-4, 4], asse='z')
    a.onda("spalla.R", [20, -18]); a.onda("avambraccio.R", [-15, -30])
    a.onda("spalla.L", [-8, 8]); a.onda("avambraccio.L", [-22, -20])
    a.onda("testa", [-6, -4, -6, -4]); a.onda("sciarpa", [18, 28, 18, 28])
    a.fine()

    a = Anim(ao, "Running", 16)
    a.onda("corpo", [.08, .13, .08, .13], asse='z', tipo='l'); a.onda("corpo", [13, 15, 13, 15]); a.onda("corpo", [-5, 5], asse='z')
    a.onda("orlo", [18, 25, 18, 25])
    a.onda("spalla.R", [55, 45]); a.onda("avambraccio.R", [-10, -22])
    a.onda("spalla.L", [26, 16]); a.onda("avambraccio.L", [-42, -52])
    a.onda("testa", [-14, -12, -14, -12]); a.onda("sciarpa", [45, 62, 45, 62])
    a.fine()

    a = Anim(ao, "Jump", 20)
    a.l("corpo", 1, z=.05); a.l("corpo", 20, z=.05)
    a.l("corpo", 4, z=.02); a.r("orlo", 4, x=-10); a.r("spalla.R", 4, y=20); a.r("spalla.L", 4, y=-20)
    a.l("corpo", 8, z=.17); a.r("spalla.R", 8, y=130); a.r("avambraccio.R", 8, x=-10); a.r("spalla.L", 8, y=-45)
    a.r("orlo", 8, x=26); a.r("sciarpa", 8, x=40)
    a.l("corpo", 14, z=.11); a.r("orlo", 14, x=10); a.r("spalla.R", 14, y=60)
    a.l("corpo", 18, z=.03)
    a.fine()

    a = Anim(ao, "Wave", 40)
    a.onda("corpo", [.05, .09], asse='z', tipo='l')
    a.r("spalla.R", 6, y=150); a.r("spalla.R", 34, y=150)
    for f, v in ((6, 0), (10, 26), (15, -20), (20, 26), (25, -20), (30, 26), (34, 0)):
        a.r("avambraccio.R", f, y=v)
    a.r("testa", 8, y=-10); a.r("testa", 32, y=-10); a.r("orlo", 12, z=5); a.r("orlo", 28, z=-5)
    a.fine()
    return ao


ao = {"cavaliere": cavaliere, "custode": custode}[chi]()
corpo = [o for o in bpy.context.scene.objects if o.parent == ao][0]
print("PERSONAGGIO", chi, "vertici", len(corpo.data.vertices), "azioni", [a.name for a in bpy.data.actions])
esporta(os.path.join(cartella, chi + ".glb"), [ao, corpo], animazioni=True)

if prev:
    viste = [("Idle", 1, (1.9, -2.6, 1.15)), ("Idle", 1, (0, -3.2, 1.0)), ("Walking", 7, (2.6, -1.4, 1.1)),
             ("Running", 5, (2.6, -1.6, 1.1)), ("Jump", 8, (2.2, -2.4, 1.1)), ("Wave", 16, (0, -3.2, 1.0)), ("Idle", 1, (-1.6, 2.6, 1.3)), ("Idle", 1, (0, 3.2, 1.0))]
    for k, (azione, f, vista) in enumerate(viste):
        anteprima(os.path.join(prev, f"prev_{chi}_{k}.png"), ao, azione, f, vista=vista, guarda=(0, 0, .72), lente=50, ris=(420, 420))
