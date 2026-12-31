# Monumentos chibi de "Súbale, hay lugar". Blender -b --python monumentos.py
# Cabeza Maya, Cristo y Diana llevan carita; los edificios solo proporción chibi (chaparros, gorditos, orillas redondas).
# Reusa las herramientas de ../pasajeros/pasajeros.py. Crea monumentos.blend, ../../monumentos-modelo.js y fotos/. Frente = -Y.
import os,bmesh
from mathutils import Matrix
exec(open(os.path.dirname(os.path.abspath(__file__))+'/../pasajeros/pasajeros.py').read().split('G=[]\n')[0])
for k,h in dict(Piso='#d8cdbb',PisoO='#b3a797',Pasto='#6fbf55',PastoO='#4f9f45',Hoja='#3f9f4a',HojaC='#62c05a',Tronco='#8a5f3c',Crema='#f6ecd2',Rojot='#e5473a',RojoO='#bf3329',Hierro='#2c3036',Madera='#b8693a',
  Piedra='#f4ecdc',PiedraO='#dccfb8',PiedraS='#c5b69c',Vidrio='#58b7ae',Vidrio2='#3f95a6',Losa='#fbf8ef',Tapa='#4aa3c4',Cal='#fdf9f0',CalO='#e4dccb',Teja='#d8693f',TejaO='#b9512e',Puerta='#6b3a22',AzulR='#2f5fd0',Verdin='#5fb59a',Bronce='#c48d58',BronceO='#6f4a2c',
  Plata='#dfe8f0',PlataO='#b9c7d6',Cielo='#7fc8ea',Marfil='#fffaf0',Barba='#a8866a',Arena='#e9cf9c',ArenaO='#d3b47c',Agua='#7fe0ec',Espuma='#f2fdff',Fuente='#5d646c',FuenteO='#454b52',Ocre='#f2b83a',OcreO='#dc9c24',Vino='#b5452f',Hueco='#4a2c22',
  Lad='#c9663f',LadO='#a94d2c',LadC='#dd8258',Domo='#f7dcc4',Roca='#d3a67c',RocaO='#b98760',RocaC='#e6c39b',Rio='#2fae9f',RioC='#5fd0bf',Maya='#d9d2ba',MayaO='#b9b096',MayaC='#ece6d2',Sombra='#4d463c',Lancha='#ffffff',Coco='#57b04a',Vaso='#ff8a3c').items():
    m=bpy.data.materials.new(k);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(h);b.inputs['Roughness'].default_value=.65;MT[k]=m;HEX[k]=h
    if k not in PAL:PAL.append(k)
# ---------- piezas ----------
def bisel(vs,fs,mt,r):
    me=bpy.data.meshes.new(mt);me.from_pydata([V(v) for v in vs],[],fs);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.materials.append(MT[mt]);me.shade_smooth()
    o=bpy.data.objects.new(mt,me);bpy.context.collection.objects.link(o)
    if r:
        q=o.modifiers.new('b','BEVEL');q.width=r;q.segments=2;q.limit_method='ANGLE';q.angle_limit=.5;q.harden_normals=True
        m2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));o.modifiers.clear();o.data=m2;o['h']=1
    else:me.shade_flat();o['h']=1
    P.append(o);return o
def prisma(pts,y0,y1,mt,r=.05,x=0,z=0):
    n=len(pts);vs=[(x+a,y0,z+b) for a,b in pts]+[(x+a,y1,z+b) for a,b in pts];return bisel(vs,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],mt,r)
def caja(x,y,z,w,d,h,mt,r=.08,t=1,ty=None):
    ty=t if ty is None else ty;vs=[(x+a*w/2*(t if k else 1),y+b*d/2*(ty if k else 1),z+k*h) for k in(0,1) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
    return bisel(vs,[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mt,r)
def arcop(w,h,n=8):return[(-w/2,0),(w/2,0)]+[(w/2*math.cos(pi*i/n),h+w/2*math.sin(pi*i/n)) for i in range(n+1)]
def vano(x,z,w,h,y,mt,d=.05,marco=None,g=.06):
    prisma(arcop(w,h),y-d,y+.1,mt,.0,x,z)
    if marco:tubo([(x-w/2,y-d,z)]+[(x-w/2*math.cos(pi*i/10),y-d,z+h+w/2*math.sin(pi*i/10)) for i in range(11)]+[(x+w/2,y-d,z)],g,marco,6)
def cil(x,y,z0,z1,r0,r1,mt,N=12):return torno([(0,z0),(r0,z0),(r1,z1),(0,z1)],mt,1,N,(x,y))
def disco(r,mt='PisoO',mt2='Piso',h=.35,N=36):
    torno([(r,0),(r+.05,h*.35),(r,h*.8),(r-.14,h),(0,h)],mt,1,N)
    if mt2:torno([(r-.45,h-.02),(r-.5,h+.07),(0,h+.07)],mt2,1,N)
def aro(r,z,g,mt,N=28,c=(0,0),n=6):return tubo([(c[0]+r*math.cos(i*2*pi/N),c[1]+r*math.sin(i*2*pi/N),z) for i in range(N+1)],g,mt,n)
def arbolito(x,y,s=1,z=.3):
    cil(x,y,z,z+.75*s,.15*s,.11*s,'Tronco',8);bola((x,y,z+1.2*s),(.72*s,.72*s,.62*s),'Hoja',2,14,8);bola((x-.22*s,y-.3*s,z+1.45*s),(.42*s,.40*s,.36*s),'HojaC',2,10,6)
def cruz(x,y,z,s,mt,g=.05):prisma([(-g,0),(g,0),(g,s*.55),(s*.3,s*.55),(s*.3,s*.55+2*g),(g,s*.55+2*g),(g,s),(-g,s),(-g,s*.55+2*g),(-s*.3,s*.55+2*g),(-s*.3,s*.55),(-g,s*.55)],y-g,y+g,mt,.0,x,z)
def remate(x,y,z,s,mt):torno([(0,z),(.16*s,z),(.17*s,z+.12*s),(.09*s,z+.18*s),(.15*s,z+.30*s),(.13*s,z+.40*s),(.03*s,z+.62*s),(0,z+.64*s)],mt,1,8,(x,y))
def mueve(n0,M,mapa=None):
    for o in P[n0:]:
        o.data.transform(M)
        if mapa and o.data.materials[0].name in mapa:o.data.materials[0]=MT[mapa[o.data.materials[0].name]]
T_=Matrix.Translation;S_=lambda s:Matrix.Diagonal((s,s,s,1));Rz=lambda a:Matrix.Rotation(a,4,'Z')
def carita(ojos=1,ceja='Pelo',sonrisa=1,e=1):
    """cara kawaii sobre una cabeza a escala de pasajero"""
    for k in(-1,1):
        if ojos:sello(k*.118,.775,.052,.072,'Ojo',1.03,22);sello(k*.118+.018,.803,.020,.024,'Chispa',1.045,12);sello(k*.118-.017,.747,.010,.012,'Chispa',1.045,8)
        else:tubo([cara(k*.118+q*.055,.758+.030*q*q,1.03) for q in(-1,-.6,-.2,.2,.6,1)],.011,'Ojo',6)
        sello(k*.200,.692,.045,.028,'Chapa',1.03,16)
        if ceja:tubo([cara(k*(.075+.085*q),.893-.012*q+.016*math.sin(q*pi),1.035) for q in(0,.33,.66,1)],.011*e,ceja,6)
    if sonrisa==1:malla([cara(0,.690,1.035)]+[cara(.050*math.cos(a),.694-.044*math.sin(a),1.03) for a in[pi*i/12 for i in range(13)]],[(0,1+i,2+i) for i in range(12)],'Boca',HC)
    else:tubo([cara(q*.045,.672+.018*q*q,1.03) for q in(-1,-.5,0,.5,1)],.009,'Boca',6)
MON={}
def cierra(k):
    vs=[];col=[];idx=[];D={}
    for o in P:
        me=o.data
        if not o.get('h'):me.set_sharp_from_angle(angle=.75)
        me.calc_loop_triangles();cn=me.corner_normals
        for t in me.loop_triangles:
            c=PAL.index(me.materials[t.material_index].name)
            a,b,d=[me.vertices[i].co for i in t.vertices]
            if (b-a).cross(d-a).length<1e-7:continue
            for li,vi in zip(t.loops,t.vertices):
                v=me.vertices[vi].co;n=cn[li].vector;q=(round(v.x*3500),round(v.z*3500),round(-v.y*3500),round(n.x*127),round(n.z*127),round(-n.y*127),c)
                if q not in D:D[q]=len(D)
                idx.append(D[q])
    p=b''.join(struct.pack('<3h',*q[:3]) for q in D);n=b''.join(struct.pack('<3b',*q[3:6]) for q in D);c=b''.join(struct.pack('B',q[6]) for q in D);b6=lambda b:base64.b64encode(b).decode()
    assert len(D)<65536;MON[k]=dict(p=b6(p),v=b6(n),c=b6(c),i=b6(struct.pack('<%dH'%len(idx),*idx)));o=une(k);z=[v.co.z for v in o.data.vertices];r=max(math.hypot(v.co.x,v.co.y) for v in o.data.vertices);print(k,'tris',len(idx)//3,'verts',len(D),'alto %.1f radio %.1f'%(max(z),r));MON[k]['o']=o
# ================= TUXTLA =================
# Parque de la Marimba
disco(3.45);torno([(2.35,.35),(2.42,.5),(2.35,1.05),(2.5,1.12),(2.5,1.25),(0,1.25)],'Crema',1,8)
for i in range(3):caja(0,-2.55-.28*(2-i),.38,1.3,.5,.28*(i+1),'CalO',.06)
for i in range(8):
    a=pi/8+i*pi/4;x,y=2.12*math.cos(a),2.12*math.sin(a);cil(x,y,1.2,2.9,.13,.11,'Hierro',8);bola((x,y,2.75),.2,'Hierro',2,8,5)
    a2=a+pi/4;x2,y2=2.12*math.cos(a2),2.12*math.sin(a2)
    if i!=5:
        tubo([(x,y,1.85),(x2,y2,1.85)],.06,'Hierro',6)
        for q in(.2,.4,.6,.8):cil(x+(x2-x)*q,y+(y2-y)*q,1.25,1.85,.035,.035,'Hierro',5)
torno([(2.75,2.85),(3.12,2.92),(3.18,3.08),(3.05,3.2),(2.7,3.2)],'Hierro',1,8);torno([(3.0,3.12),(2.75,3.55),(2.05,4.1),(1.15,4.5),(.4,4.66),(0,4.68)],'Rojot',1,8)
for i in range(8):
    a=i*pi/4;tubo([(r*math.cos(a),r*math.sin(a),z+.02) for r,z in((3.0,3.14),(2.75,3.55),(2.05,4.1),(1.15,4.5),(.4,4.66))],.055,'RojoO',5);bola((3.1*math.cos(a),3.1*math.sin(a),3.25),.13,'Hierro',2,8,5)
torno([(.42,4.6),(.45,4.72),(.3,4.8),(0,4.8)],'Hierro',1,12);bola((0,0,5.08),.36,'Rojot',2,14,8);bola((0,0,5.5),(.07,.07,.16),'Hierro',2,6,5)
# la marimba, al frente
n0=len(P);prisma([(-.95,0),(.95,0),(.8,.26),(-.8,.26)],-.2,.2,'Madera',.04,0,.62)
for i in range(9):caja(-.8+i*.2,0,.9,.17,.62-.035*i,.07,('Oro','Rosa','Verde','Azul')[i%4],.02)
for k in(-1,1):cil(k*.7,0,0,.65,.07,.07,'Tronco',6)
for i in range(6):cil(-.62+i*.25,-.02,.25+.05*i,.64,.075,.085,'Arena',7)
mueve(n0,T_((-1.75,-2.35,.40))@Rz(-.55));bola((1.9,-2.35,.72),(.34,.34,.3),'HojaC',2,10,6);bola((2.3,-2.0,.7),(.3,.3,.27),'Hoja',2,10,6);bola((1.8,-2.6,.98),.09,'Rosa',2,6,4);bola((2.05,-2.45,1.02),.09,'Oro',2,6,4);cierra('marimba')
# Cabeza Maya
disco(3.05);caja(0,.1,.35,4.3,3.0,1.15,'PiedraO',.22);caja(0,.1,1.3,3.6,2.5,.65,'Piedra',.25,.82)
for i in range(7):bola((-1.35+i*.45,-1.28+.06*abs(i-3),1.72-.02*abs(i-3)),.2,'Verde' if i%2 else 'Tapa',2,9,6)
n0=len(P);bola(HC,tuple(HR),'Piedra',HN,32,20);carita(1,'PiedraS',1,1.5)
bola(cara(0,.79,1.02),(.030,.045,.085),'PiedraO',2,10,8);bola(cara(0,.735,1.09),(.044,.036,.030),'PiedraO',2,10,6)
for k in(-1,1):
    bola((k*.305,-.01,.78),(.035,.06,.085),'Piedra',2,10,6);torno([(0,-.02),(.085,-.02),(.095,0),(.085,.025),(.04,.03),(0,.02)],'Verde',1,16);P[-1].data.transform(T_((k*.335,-.03,.70))@Matrix.Rotation(pi/2*k,4,'Y'));bola((k*.365,-.03,.70),.028,'Oro',2,8,5);bola((k*.335,-.035,.575),(.03,.03,.055),'Piedra',2,8,5)
    for j in range(3):bola((k*(.255+.018*j),-.13+.09*j,.955-.015*j),(.034,.045,.085),'PiedraO',4,8,6)
for i in range(7):x=-.21+i*.07;bola(cara(x,.955,1.05),(.029,.030,.060+.012*(i%2)),'PiedraO',4,8,6)
torno([(.27,1.0),(.318,1.005),(.325,1.035),(.318,1.07),(.27,1.075)],'Piedra',.93,28)
for i in range(6):a=i*pi/3;bola((.052*math.cos(a),-.315,1.045+.052*math.sin(a)),(.032,.022,.032),'Rosa',2,8,5)
bola((0,-.335,1.045),.027,'Oro',2,8,5)
for i in range(9):
    a=(i-4)*.33;L_=.25 if i%2==0 else .21;R_=.27+(.10 if i%2==0 else .04);x,z=R_*math.sin(a),1.06+R_*math.cos(a);y=.10 if i%2==0 else .05
    bola((x,y,z),(.066,.03,L_),('Verde','Tapa')[i%2],2,12,8,(0,a,0));bola((x+.13*math.sin(a),y-.028,z+.13*math.cos(a)),(.030,.014,.07),('Oro','Rosa')[i%2],2,8,5,(0,a,0))
torno([(.25,1.05),(.255,1.10),(.20,1.17),(.09,1.21),(0,1.215)],'Piedra',.93,24);torno([(.258,1.075),(.264,1.09),(.256,1.105)],'Oro',.93,24)
mueve(n0,T_((0,.1,1.72))@S_(4.6)@Matrix.Rotation(-.20,4,'X')@T_((0,0,-.55)));cierra('maya')
# Torre Chiapas
disco(3.05);torno([(2.15,.4),(2.25,.5),(2.2,.75),(0,.75)],'Losa',1,32);nz=9;h=.56
for i in range(nz):
    z=.75+i*h;r=1.95-.045*i;torno([(r-.06,z),(r-.05,z+h-.14)],'Vidrio' if i%2 else 'Vidrio2',1,32,ref=V((0,0,z)));torno([(r-.08,z+h-.17),(r+.06,z+h-.13),(r+.06,z+h-.03),(r-.08,z+h)],'Losa',1,32)
    w=.34-.022*i;q=[-w+2*w*j/6 for j in range(7)];R_=r+.03;malla([(R_*math.sin(a),-R_*math.cos(a),zz) for zz in(z+.02,z+h-.18) for a in q],[(j,j+1,j+8,j+7) for j in range(6)],'Oro' if i%3==2 else 'Rojot',V((0,0,z)))
z=.75+nz*h;r=1.95-.045*nz;torno([(r,z-.02),(r+.08,z+.1),(r-.02,z+.3),(r*.8,z+.55),(r*.45,z+.72),(0,z+.78)],'Tapa',1,32);bola((0,0,z+.85),.16,'Losa',2,10,6);vano(0,.72,.75,.45,-1.95,'Sombra',.25,'Losa',.07)
for x,y in((-2.35,-1.2),(2.35,-1.2),(-2.3,1.2),(2.3,1.2)):arbolito(x,y,.8)
cierra('torre')
# Catedral San Marcos
disco(3.65);caja(.55,.7,.4,3.1,2.5,2.3,'Cal',.08);prisma([(-1.75,0),(1.75,0),(0,1.15)],-.75,2.05,'Teja',.1,.55,2.6)
esc=[(-1.65,0),(1.65,0),(1.65,2.0),(1.3,2.0),(1.3,2.4),(.95,2.4),(.95,2.8),(.55,2.8),(.55,3.2),(-.55,3.2),(-.55,2.8),(-.95,2.8),(-.95,2.4),(-1.3,2.4),(-1.3,2.0),(-1.65,2.0)];prisma(esc,-1.05,-.6,'Cal',.06,.55,.4)
for x,z in((-.72,2.15),(0,2.75),(.72,2.15)):vano(.55+x,z,.34,.2,-1.06,'Sombra',.03);bola((.55+x,-1.14,z+.16),(.11,.1,.13),'Oro',2,8,6)
vano(.55,.42,.85,.75,-1.06,'Puerta',.06,'Arena',.09);vano(.55,1.72,.36,.2,-1.06,'AzulR',.05,'CalO',.05);bola((.55,-1.18,.85),.05,'Oro',2,6,4)
caja(2.5,.35,.4,1.0,1.7,1.75,'Cal',.08);caja(2.5,.35,2.1,1.1,1.8,.14,'CalO',.05);vano(2.5,.42,.45,.6,-.51,'AzulR',.05,'CalO',.05)
caja(-1.85,-.35,.4,1.45,1.45,3.55,'Cal',.12,.94);caja(-1.85,-.35,3.9,1.6,1.6,.18,'CalO',.06);caja(-1.85,-.35,4.05,1.2,1.2,.75,'Cal',.08);vano(-1.85,4.1,.5,.25,-.96,'Sombra',.03);bola((-1.85,-1.0,4.3),(.15,.1,.17),'Oro',2,8,6);torno([(1.0,4.78),(1.02,4.86),(.62,5.35),(.12,6.0),(0,6.02)],'Teja',1,8,(-1.85,-.35));cruz(-1.85,-.35,5.95,.5,'Hierro',.04)
for a,b in((-1,-1),(1,-1),(-1,1),(1,1)):remate(-1.85+a*.66,-.35+b*.66,4.05,.75,'Cal')
torno([(0,-.05),(.5,-.05),(.5,.03),(.42,.06),(0,.06)],'Hierro',1,20);P[-1].data.transform(T_((-1.85,-1.05,3.3))@Matrix.Rotation(pi/2,4,'X'));torno([(0,.05),(.4,.05),(.4,.075),(0,.075)],'Losa',1,20);P[-1].data.transform(T_((-1.85,-1.05,3.3))@Matrix.Rotation(pi/2,4,'X'));tubo([(-1.85,-1.14,3.55),(-1.85,-1.14,3.3),(-1.67,-1.14,3.22)],.035,'Hierro',5)
for i in range(3):
    for j in range(2):bola((-2.15+i*.3,-1.08,2.45-j*.32),.095,'Oro',2,8,5)
vano(-1.85,.42,.45,.5,-1.10,'Ocre',.05,'CalO',.05);cil(.55,-2.5,.4,.6,.35,.3,'PisoO',10);cruz(.55,-2.5,.55,1.2,'Hierro',.06);bola((2.3,-1.9,.6),(.4,.4,.33),'HojaC',2,10,6);cierra('cat')
# Cristo de Copoya
disco(3.25,'PastoO','Pasto')
for i,(w,h) in enumerate(((4.2,.5),(3.3,.5),(2.4,.5))):caja(0,.35,.4+i*.48,w,w*.82,h,('Arena','ArenaO')[i%2],.1)
for i in range(4):caja(0,-1.32-.0-.22*(3-i)+.35-.35,.4,1.0,.4,.24*(i+1)+.1,'Losa',.04)
c=.52;prisma([(-c,0),(c,0),(c,2.75),(2.0,2.75),(2.0,3.8),(c,3.8),(c,4.75),(-c,4.75),(-c,3.8),(-2.0,3.8),(-2.0,2.75),(-c,2.75)],.15,.75,'Plata',.12,0,1.8);c=.36;prisma([(-c,0),(c,0),(c,2.75),(1.8,2.75),(1.8,3.45),(c,3.45),(c,4.4),(-c,4.4),(-c,3.45),(-1.8,3.45),(-1.8,2.75),(-c,2.75)],.08,.2,'Cielo',.04,0,1.97)
n0=len(P);torno([(0,.02),(.19,.0),(.215,.04),(.17,.25),(.15,.45),(.10,.55),(0,.57)],'Marfil',.8,22);tubo([(-.10,-.09,.53),(.02,-.145,.36),(.13,-.12,.18)],[.03,.04,.045],'PlataO',7)
for k in(-1,1):tubo([(k*.10,0,.46),(k*.30,0,.485),(k*.52,-.01,.50)],[.075,.08,.10],'Marfil',10);bola((k*.60,-.02,.505),(.075,.045,.05),'Marfil',2,10,6);bola((k*.06,-.10,.02),(.06,.09,.045),'Marfil',2,10,5)
n1=len(P);bola(HC,tuple(HR),'Marfil',HN,28,18);carita(0,'Barba',2);pelo('Barba',106,.62,1.07,28,8,1.05,raya=.26)
for k in(-1,1):tubo([(k*.265,.03,.86),(k*.29,.02,.70),(k*.255,.03,.54),(k*.22,.04,.46)],[.07,.075,.065,.03],'Barba',9)
vs=[cara(x,.655-.035*(1-abs(x)/.16)*0+.0,1.05) for x in(-.2,.2)];tubo([cara(-.215,.70,1.02),cara(-.175,.63,1.04),cara(-.09,.592,1.05),cara(0,.582,1.05),cara(.09,.592,1.05),cara(.175,.63,1.04),cara(.215,.70,1.02)],[.02,.036,.045,.05,.045,.036,.02],'Barba',9)
tubo([cara(-.10,.700,1.05),cara(-.04,.712,1.07),cara(0,.706,1.07),cara(.04,.712,1.07),cara(.10,.700,1.05)],[.008,.016,.014,.016,.008],'Barba',7)
mueve(n1,T_((0,0,.55))@Matrix.Rotation(-.20,4,'X')@T_((0,0,-.55)))
mueve(n0,T_((0,-.32,1.95))@S_(2.75))
for x,y in((-2.4,-1.3),(2.4,-1.3),(-2.5,.9),(2.5,.9)):bola((x,y,.65),(.45,.45,.4),'HojaC',2,10,6);bola((x*.9,y-.35,.55),(.28,.28,.25),'Hoja',2,8,5)
for i,(x,y) in enumerate(((-1.75,-2.1),(1.7,-2.1),(-1.3,-2.45),(1.25,-2.5))):bola((x,y,.55),.13,('Rosa','Oro')[i%2],2,7,5)
cierra('cristo')
# Diana Cazadora
torno([(3.6,0),(3.68,.12),(3.6,.3),(3.4,.36),(3.3,.36)],'Ocre',1,40);torno([(3.35,.3),(3.32,.5),(3.1,.55),(2.95,.5),(2.95,.4),(0,.4)],'Piso',1,40);torno([(2.97,.38),(2.9,.47),(0,.5)],'PastoO',1,32)
for i in range(16):
    a=i*2*pi/16+.1;r=2.45 if i%2 else 2.6;s=.36 if i%2 else .3;bola((r*math.cos(a),r*math.sin(a),.68),(s,s,s*.9),('HojaC','Oro','Hoja','Rosa')[i%4],2,10,6)
torno([(.9,.45),(.7,.7),(.75,.85),(1.5,1.15),(1.85,1.5),(1.9,1.68),(1.78,1.74),(1.66,1.66),(1.6,1.5),(0,1.5)],'Fuente',1,32);torno([(1.7,1.58),(0,1.60)],'Agua',1,32,ref=V((0,0,0)));torno([(.55,1.5),(.42,1.85),(.8,2.05),(.98,2.25),(.92,2.36),(.82,2.3),(0,2.28)],'FuenteO',1,24);torno([(.84,2.29),(0,2.31)],'Agua',1,24,ref=V((0,0,0)));torno([(.5,2.2),(.46,2.6),(.52,2.66),(.5,2.75),(0,2.75)],'Fuente',1,16)
for i in range(8):a=i*pi/4+.39;tubo([((.75+1.0*q-.0)*math.cos(a),(.75+1.0*q)*math.sin(a),2.32+1.5*q*(1-q)-.72*q*q) for q in(0,.2,.4,.6,.8,.95)],[.05,.055,.055,.05,.045,.03],'Espuma',6);bola((1.45*math.cos(a),1.45*math.sin(a),1.62),(.16,.16,.07),'Espuma',2,8,4)
n0=len(P);piernas('Bronce','BronceO');falda('Verdin',.17,.225,.36);torso('Verdin',.32,.155,.12);tubo([(-.10,-.06,.53),(0,-.145,.42),(.12,-.11,.34)],.022,'Oro',6);aro(.166,.345,.022,'Oro',18)
brazo(1,'Bronce',(.40,-.05,.50));brazo(-1,'Bronce',(.31,-.10,.50));n1=len(P);bola(HC,tuple(HR),'Bronce',HN,28,18);carita(1,'BronceO');pelo('BronceO',101,.62,1.09,28,8,1.07,raya=.18)
for k in(-1,1):bola((k*.295,.02,.77),(.045,.05,.062),'Bronce',2,8,5)
bola((0,.10,1.12),(.12,.11,.10),'BronceO',2,12,7);torno([(.10,1.055),(.12,1.07),(.10,1.085)],'Oro',.95,14,(0,.09));tubo([(k_*.0+(.31*math.cos(a)),.285*math.sin(a),.955) for k_ in(1,) for a in[pi+pi*i/14 for i in range(15)]],.017,'Oro',6);bola((0,-.30,.965),(.03,.02,.03),'Rojot',2,8,5)
mueve(n1,T_((0,0,.55))@Matrix.Rotation(-.24,4,'X')@T_((0,0,-.55)))
ar=[(.44+.15*math.cos(a),-.07,.50+.50*math.sin(a)) for a in[-pi/2+pi*i/12 for i in range(13)]];tubo(ar,[.016,.024]+[.032]*9+[.024,.016],'Oro',7);tubo([ar[0],(-.27,-.13,.50),ar[-1]],.006,'Chispa',4);tubo([(-.28,-.13,.50),(.70,-.07,.50)],.011,'Madera',5);bola((.72,-.07,.525),(.034,.02,.034),'Rosa',2,8,5);bola((.755,-.07,.50),(.034,.02,.034),'Rosa',2,8,5);bola((.75,-.07,.52),(.04,.022,.035),'Rosa',2,8,5)
tubo([(-.06,.17,.30),(.10,.20,.62)],.055,'Madera',8);mueve(n0,T_((0,0,2.72))@S_(2.45));cierra('diana')
# ================= SAN CRISTÓBAL =================
# Catedral
disco(4.05);caja(0,1.1,.4,4.6,2.6,2.5,'OcreO',.08);prisma([(-2.5,0),(2.5,0),(0,1.2)],-.35,2.5,'Teja',.1,0,2.85);caja(0,-.55,.4,5.5,1.1,1.75,'Ocre',.08);caja(0,-.55,2.15,5.7,1.25,.17,'Vino',.05);caja(0,-.55,2.3,5.4,1.0,1.15,'Ocre',.08);caja(0,-.55,3.42,5.65,1.2,.17,'Losa',.06)
gab=[(-1.9,0),(1.9,0),(1.85,.3),(1.45,.42),(1.2,.75),(.75,.85),(.5,1.2),(0,1.35),(-.5,1.2),(-.75,.85),(-1.2,.75),(-1.45,.42),(-1.85,.3)];prisma(gab,-1.0,-.5,'Ocre',.06,0,3.55);tubo([(a,-1.0,3.55+b+.03) for a,b in gab[2:]],.075,'Losa',6)
for x,w,h in((-1.75,.72,.7),(0,.95,.75),(1.75,.72,.7)):vano(x,.42,w,h,-1.10,'Puerta',.05,'Losa',.08);vano(x,2.45,.42,.3,-1.05,'Vino' if x==0 else 'Puerta',.05,'Losa',.06)
for x in(-2.6,-.88,.88,2.6):
    for z,h in((.4,1.72),(2.32,1.08)):cil(x,-1.18,z,z+h,.17,.15,'Losa',10);caja(x,-1.18,z,.46,.4,.16,'Cal',.04);caja(x,-1.18,z+h-.14,.46,.4,.16,'Cal',.04)
    remate(x,-.8,3.58,1.25,'Losa')
for x in(-.55,0,.55):bola((x,-1.02,4.05+(.12 if x==0 else 0)),(.17,.06,.2+(.06 if x==0 else 0)),'Losa',2.2,10,6)
cruz(0,-.75,4.85,.65,'Vino',.055);cil(0,-2.75,.4,.65,.5,.42,'PisoO',10);cruz(0,-2.75,.6,1.45,'Puerta',.08);arbolito(-3.05,-1.6,.6,.35);arbolito(3.05,-1.6,.6,.35);cierra('sanCat')
# Arco del Carmen
disco(3.45);caja(2.0,1.0,.4,1.7,2.0,1.5,'Ocre',.08);prisma([(-1.05,0),(1.05,0),(0,.65)],-.1,2.1,'Teja',.07,2.0,1.88);w=3.2;z=.4
caja(0,0,z,w,2.4,2.0,'Rojot',.1);vano(0,.41,1.25,.75,-1.21,'Hueco',.03,'Losa',.11);caja(0,0,2.35,w+.3,2.7,.2,'Losa',.07);caja(0,0,2.52,2.75,2.05,1.45,'Rojot',.1);vano(0,2.75,.62,.42,-1.03,'Hueco',.03,'Losa',.09)
for k in(-1,1):
    remate(k*1.5,-1.15,2.53,1.0,'Losa');vano(k*.92,2.8,.3,.35,-1.03,'RojoO',.02,'Losa',.05);cil(k*1.42,-1.2,.4,2.38,.16,.14,'Losa',10);remate(k*1.25,-.9,4.12,.9,'Rojot');bola((k*1.12,-1.23,1.9),(.18,.06,.18),'Losa',2,10,6)
caja(0,0,3.93,3.0,2.3,.2,'Losa',.07);caja(0,0,4.1,2.2,1.65,1.0,'Rojot',.09)
for k in(-1,1):vano(k*.5,4.28,.5,.25,-.83,'Hueco',.03,'Losa',.07);bola((k*.5,-.92,4.5),(.13,.1,.15),'Oro',2,8,6)
caja(0,0,5.05,2.45,1.9,.18,'Losa',.06);caja(0,0,5.2,2.4,1.85,.65,'Teja',.08,.35,.12);cruz(0,0,5.8,.6,'Hierro',.05);arbolito(-2.45,-1.1,.7,.35);bola((2.2,-1.7,.65),(.42,.42,.36),'HojaC',2,10,6);bola((2.55,-1.3,.6),(.3,.3,.28),'Rosa',2,9,6);cierra('arco')
# ================= CHIAPA DE CORZO =================
# La Pila
disco(3.75,'PisoO','LadC');torno([(3.0,.4),(3.0,.62),(2.9,.68),(0,.68)],'Lad',1,8)
for i in range(8):
    a=i*pi/4;n0=len(P);ap=2.15;w=1.8;prisma([(-w/2,0),(w/2,0),(w/2,1.75),(-w/2,1.75)],-ap,-ap+.35,'Lad',.05,0,.65);vano(0,.66,.95,.6,-ap,'Hueco',.02,'LadC',.11);caja(0,-ap+.12,2.36,w+.1,.6,.2,'LadC',.05);bola((0,-ap-.03,2.02),(.13,.05,.13),'Domo',2,8,5);mueve(n0,Rz(a))
    a+=pi/8;x,y=2.65*math.cos(a),2.65*math.sin(a);cil(x,y,.4,2.3,.36,.30,'LadO',10);torno([(.40,2.26),(.42,2.36),(.38,2.46),(0,2.46)],'LadC',1,10,(x,y));torno([(.30,2.45),(.33,2.6),(.24,2.85),(.08,3.0),(0,3.02)],'Lad',1,10,(x,y));bola((x,y,3.08),.10,'Domo',2,7,5);aro(.35,1.1,.045,'LadC',10,(x,y),5);aro(.33,1.7,.045,'LadC',10,(x,y),5)
torno([(2.05,2.5),(2.1,2.7),(1.95,2.82),(0,2.82)],'LadO',1,8);torno([(1.85,2.8),(1.88,3.1),(1.7,3.6),(1.25,4.1),(.65,4.4),(0,4.5)],'Domo',1,24)
for i in range(8):a=i*pi/4+pi/8;tubo([(r*math.cos(a),r*math.sin(a),z+.02) for r,z in((1.86,2.85),(1.88,3.1),(1.7,3.6),(1.25,4.1),(.65,4.4),(.1,4.5))],.065,'Lad',6)
torno([(.38,4.42),(.4,4.58),(.3,4.66),(.3,4.9),(.36,4.95),(.2,5.2),(0,5.28)],'Lad',1,10);bola((0,0,5.36),.13,'Domo',2,8,6);cierra('pila')
# Cañón del Sumidero
disco(4.4,'PastoO','Pasto');caja(0,-.1,.36,2.7,8.2,.14,'Rio',.05)
for x,y in((-.7,-2.9),(.75,-1.4),(-.8,-.6),(.6,-3.4)):bola((x,y,.5),(.28,.07,.035),'RioC',2,8,4)
import random;random.seed(5)
for k in(-1,1):
    for j,(y,H_,x) in enumerate(((2.5,5.6,2.35),(.9,4.9,2.55),(-.7,3.6,2.75),(-2.1,2.1,2.75))):
        n=max(2,round(H_/.95));z=.35
        for i in range(n):h=H_/n;q=1.75-.10*i+.14*(i%2);caja(k*(x+.05*i),y,z,q,1.75-.05*i,h+.06,('Roca','RocaC','RocaO')[(i+j)%3],.22);z+=h
        bola((k*(x+.1),y,z+.12),(.85,.85,.38),'Hoja',2,12,7);bola((k*(x-.35),y-.4,z+.2),(.45,.45,.32),'HojaC',2,10,6)
        for i in range(2):bola((k*(x-.8),y-.45+.5*i,.9+H_*.33*(i+.6)),(.3,.34,.24),('HojaC','Hoja')[i],2,9,6)
caja(0,2.75,.35,2.6,1.3,5.0,'RocaO',.3)
for i in range(5):
    r=1.25-.21*i;z=1.35+.78*i;torno([(r*.55,z-.22),(r,z-.1),(r*1.02,z+.08),(r*.75,z+.36),(0,z+.48)],('Hoja','HojaC')[i%2],.85,16,(0,1.9))
    for j in range(5):
        a=-pi/2+(j-2)*.42;x,y=r*.98*math.cos(a),1.9+.85*r*.98*math.sin(a);cil(x,y,z-.52,z-.02,.035,.055,'Espuma',6)
bola((0,1.9,5.05),(.3,.3,.3),'Hoja',2,10,6)
for i in range(6):bola((-.95+.38*i,.72-.08*(i%2),.58),(.3,.24,.17),'Espuma',2,9,5)
n0=len(P);prisma([(-.42,0),(.42,0),(.52,.34),(-.52,.34)],-.95,.75,'Lancha',.1,0,.5);caja(0,-.1,.8,.72,1.4,.08,'AzulR',.02)
for i in range(3):
    for k in(-1,1):bola((k*.2,-.55+.42*i,1.0),(.15,.13,.16),'Vaso',2.4,9,6);bola((k*.2,-.57+.42*i,1.27),.17,('Bronce','Piel')[(i+k)%2],2,10,7);bola((k*.2,-.55+.42*i,1.33),(.175,.175,.13),'Pelo',2,10,6)
mueve(n0,T_((.15,-1.55,0)))
n0=len(P);bola((0,0,.55),(.2,.5,.16),'Coco',2.3,12,7);bola((0,-.58,.56),(.15,.32,.11),'Coco',2.4,10,6);tubo([(0,.4,.55),(.08,.75,.53),(-.04,1.05,.52)],[.13,.08,.02],'Coco',7)
for k in(-1,1):bola((k*.09,-.36,.70),.075,'Coco',2,8,5);bola((k*.09,-.42,.72),.045,'Chispa',2,8,5);bola((k*.09,-.455,.725),.024,'Ojo',2,6,4)
for i in range(4):bola((0,-.1+.17*i,.72),(.04,.07,.06),'HojaC',2,6,4)
mueve(n0,T_((-.62,-3.0,0))@Rz(.35));cierra('canon')
# ================= PALENQUE =================
def templete(x,y,z,w,d,h,np,mt='Maya'):
    caja(x,y,z,w,d,h,mt,.06)
    for i in range(np):q=x+(i-(np-1)/2)*w/np;caja(q,y-d/2,z+.02,w/np*.55,.12,h*.72,'Sombra',.0)
    caja(x,y,z+h-.02,w+.25,d+.25,.14,'MayaC',.05);caja(x,y,z+h+.1,w+.12,d+.12,h*.62,'MayaO',.1,.80,.62);caja(x,y,z+h*1.72,w*.8,d*.42,.13,'MayaC',.05)
def sillares(x0,x1,y,z,n,s):
    random.seed(s)
    for i in range(n):q=random.random();caja(x0+(x1-x0)*(i+.5)/n+random.uniform(-.1,.1),y,z+random.uniform(-.05,.05),random.uniform(.32,.5),.10,.22,('MayaC','MayaO')[i%2],.035)
# Templo de las Inscripciones
disco(4.85,'PastoO','Pasto');n=5
for i in range(n):
    w,d=7.4-1.05*i,5.6-.85*i;z=.38+.74*i;caja(0,.25,z,w,d,.68,'Maya' if i%2==0 else 'MayaO',.09,.965);caja(0,.25,z+.62,w-.12,d-.12,.14,'MayaC',.05)
    for k in(-1,1):sillares(k*.95,k*(w/2-.3),.25-d/2-.0,z+.2,3 if i<3 else 2,i*7+k)
zt=.38+.74*n;nst=11
for i in range(nst):y0=-3.05+2.55*i/nst;caja(0,(y0+.3)/2,.38,1.35,.3-y0,(zt-.36)*(i+1)/nst,'MayaC' if i%2 else 'Piedra',.035)
for k in(-1,1):prisma([(-3.2,0),(-.45,zt-.30),(.2,zt-.30),(.2,0)],-.14,.14,'MayaO',.05);P[-1].data.transform(T_((k*.82,0,.38))@Rz(pi/2))
templete(0,.55,zt+.02,2.9,1.55,.95,3);nc=5
for i in range(nc):caja(-.9+.45*i,.55,zt+1.75,.3,.25,.42,'MayaC',.05)
for x,y,s in((-3.7,-1.8,1.0),(3.7,-1.8,1.0),(-3.9,1.2,1.25),(3.9,1.2,1.25)):arbolito(x,y,s)
cierra('templo')
# El Palacio
disco(4.65,'PastoO','Pasto');caja(0,.2,.38,7.0,5.4,.75,'Maya',.1,.97);caja(0,.2,1.08,6.7,5.1,.16,'MayaC',.05);caja(0,.35,1.2,6.0,4.4,.55,'MayaO',.09,.97);caja(0,.35,1.7,5.8,4.2,.12,'Pasto',.05)
for k in(-1,1):sillares(k*1.2,k*3.2,-2.48,.6,3,3+k);sillares(k*1.2,k*2.8,-1.83,1.36,2,9+k)
for i in range(6):caja(0,-3.1+.25*i,.38,1.9,.7,.235*(i+1),'MayaC' if i%2 else 'Piedra',.04)
templete(-1.75,-.95,1.8,2.1,1.1,.95,3);templete(1.75,-.95,1.8,2.1,1.1,.95,3);templete(-1.9,1.45,1.8,1.8,1.2,1.1,2);templete(1.9,1.45,1.8,1.8,1.2,1.1,2);z=1.8
for i,(w,h) in enumerate(((1.7,1.15),(1.45,1.05),(1.2,.95))):caja(0,.7,z,w,w,h,'Maya',.08);caja(0,.7-w/2,z+.25,w*.42,.10,h*.55,'Sombra',.0);caja(0,.7,z+h-.04,w+.28,w+.28,.17,'MayaC',.06);z+=h+.1
caja(0,.7,z,1.3,1.3,.6,'MayaO',.1,.45);bola((0,.7,z+.65),.15,'MayaC',2,8,6)
for x,y,s in((-3.75,-1.5,1.0),(3.75,-1.5,1.0),(-3.8,1.6,1.2),(3.8,1.6,1.2)):arbolito(x,y,s)
cierra('palacio')
# ---------- juego y fotos ----------
OB={k:v.pop('o') for k,v in MON.items()};us=PAL
open(AQ+'/../../monumentos-modelo.js','w').write('/* Generado por modelos/monumentos/monumentos.py. No editar a mano. */\nconst MONUMENTOS='+json.dumps(dict(paleta=[HEX[k] for k in us],m=MON),separators=(',',':'))+';\n')
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE_NEXT';sc.eevee.taa_render_samples=32;sc.eevee.use_raytracing=True;sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=lin('#cfeee8');w.node_tree.nodes['Background'].inputs[1].default_value=1
l=bpy.data.lights.new('sol','SUN');l.energy=2.2;l.angle=.15;l.color=lin('#fff0d8')[:3];o=bpy.data.objects.new('sol',l);o.rotation_euler=(.75,-.35,0);bpy.context.collection.objects.link(o)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(cam);sc.camera=cam;cd.type='ORTHO';cd.ortho_scale=10.5;sc.render.resolution_x=sc.render.resolution_y=640
p=V((-4,-14,11));m=V((0,0,2.6));cam.location=p;cam.rotation_euler=(m-p).to_track_quat('-Z','Y').to_euler()
for k in OB:
    for q,o in OB.items():o.hide_render=q!=k
    sc.render.filepath=AQ+f'/fotos/{k}.png';bpy.ops.render.render(write_still=True)
for i,o in enumerate(OB.values()):o.hide_render=False;o.location=(i%4*11,i//4*12,0)
bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=AQ+'/monumentos.blend')
