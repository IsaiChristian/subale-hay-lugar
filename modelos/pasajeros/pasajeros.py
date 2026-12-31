# Pasajeros chibi de "Súbale, hay lugar". Blender -b --python pasajeros.py
# Crea pasajeros.blend, pasajeros.glb, ../../pasajeros-modelo.js y fotos/. Frente = -Y. Alto aprox. 1.15 unidades del juego.
import bpy,math,json,os,struct,base64
from mathutils import Vector as V, Euler
AQ=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.read_factory_settings(use_empty=True);pi=math.pi
COL=dict(Piel='#d2946a',Ropa='#e5196e',Pelo='#2b1a20',Cana='#d9d5dc',Ojo='#2a1a22',Chispa='#ffffff',Chapa='#f58d84',Boca='#8f3140',Blanco='#fffaf0',Gris='#6d6a7c',Mezcla='#2f5fa8',Cafe='#7a4b34',Zapato='#38283a',
  Palma='#f3d58c',Cinta='#a8452b',Oro='#ffc928',Rosa='#ff4f93',Verde='#2fae66',Azul='#2f8fde',Noche='#33304d',Mochila='#3a3448',Rojo='#e8343f',Marino='#2f3d66',Metal='#c9a15a')
HEX=dict(COL);PAL=list(COL)
def lin(h):return [(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5))]+[1]
MT={}
for k,h in COL.items():
    m=bpy.data.materials.new(k);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(h);b.inputs['Roughness'].default_value=.25 if k in('Ojo','Chispa') else .6;MT[k]=m
sg=lambda q:(q>0)-(q<0);P=[]
def malla(vs,fs,mt,ref=None):
    vs=[V(v) for v in vs];s=0
    for f in fs:
        a,b,c=vs[f[0]],vs[f[1]],vs[f[2]];s+=(b-a).cross(c-a).dot((a+b+c)/3-(ref or V((0,0,0))))
        if len(f)>3:d=vs[f[3]];s+=(c-a).cross(d-a).dot((a+c+d)/3-(ref or V((0,0,0))))
    if s<0:fs=[f[::-1] for f in fs]
    me=bpy.data.meshes.new(mt);me.from_pydata(vs,[],fs);me.materials.append(MT[mt])
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(mt,me);bpy.context.collection.objects.link(o);P.append(o);return o
def bola(c,r,mt,n=2,N=10,M=6,rot=None):
    r=r if isinstance(r,(tuple,list)) else(r,r,r);p=lambda q:sg(q)*abs(q)**(2/n);R=Euler(rot).to_matrix() if rot else None
    vs=[V((0,0,-r[2])),V((0,0,r[2]))]
    for j in range(1,M):
        f=-pi/2+pi*j/M
        for i in range(N):t=2*pi*i/N;vs.append(V((r[0]*p(math.cos(f))*p(math.cos(t)),r[1]*p(math.cos(f))*p(math.sin(t)),r[2]*p(math.sin(f)))))
    vs=[(R@v if R else v)+V(c) for v in vs];g=lambda j,i:2+(j-1)*N+i%N
    fs=[(0,g(1,i+1),g(1,i)) for i in range(N)]+[(1,g(M-1,i),g(M-1,i+1)) for i in range(N)]+[(g(j,i),g(j,i+1),g(j+1,i+1),g(j+1,i)) for j in range(1,M-1) for i in range(N)]
    return malla(vs,fs,mt,V(c))
def torno(pf,mt,sy=.86,N=14,c=(0,0),ref=None,onda=0,alza=0):
    vs=[(c[0]+r*math.cos(i*2*pi/N),c[1]+sy*r*math.sin(i*2*pi/N),z+(onda*r*math.cos(i*4*pi/N) if onda else 0)-alza*sy*r*math.sin(i*2*pi/N)) for r,z in pf for i in range(N)]
    zc=sum(z for _,z in pf)/len(pf);fs=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(pf)-1) for i in range(N)]
    return malla(vs,fs,mt,V((*c,zc)))
def tubo(pts,r,mt,n=6):
    pts=[V(p) for p in pts];rs=r if isinstance(r,(list,tuple)) else[r]*len(pts);vs=[];up=None;L=len(pts)
    for i,p in enumerate(pts):
        t=(pts[min(i+1,L-1)]-pts[max(i-1,0)]).normalized();a=up or(V((0,0,1)) if abs(t.z)<.9 else V((1,0,0)));a=(a-t*a.dot(t)).normalized();up=a;b=t.cross(a);vs+=[p+(a*math.cos(k*2*pi/n)+b*math.sin(k*2*pi/n))*rs[i] for k in range(n)]
    fs=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(L-1) for k in range(n)]+[tuple(range(n))[::-1],tuple((L-1)*n+k for k in range(n))]
    # orientación por volumen con respecto al centro del tramo
    vs2=vs;s=0
    for f in fs[:n]:a,b,c=[vs2[q] for q in f[:3]];s+=(b-a).cross(c-a).dot((a+c)/2-(pts[0]+pts[1])/2)
    if s<0:fs=[f[::-1] for f in fs]
    me=bpy.data.meshes.new(mt);me.from_pydata(vs,[],fs);me.materials.append(MT[mt])
    for p in me.polygons:p.use_smooth=len(p.vertices)<5
    o=bpy.data.objects.new(mt,me);bpy.context.collection.objects.link(o);P.append(o);return o
# ---------- cabeza ----------
HN=2.25;HC=V((0,0,.80));HR=V((.30,.275,.272))
def cara(u,v,d=1.0):return V((u,-HR.y*d*max(.02,1-abs(u/HR.x)**HN-abs((v-HC.z)/HR.z)**HN)**(1/HN),v))
def sello(u,v,a,b,mt,d,n=12):
    return malla([cara(u,v,d)]+[cara(u+a*math.cos(i*2*pi/n),v+b*math.sin(i*2*pi/n),d-.004) for i in range(n)],[(0,1+i,1+(i+1)%n) for i in range(n)],mt,HC)
def cabeza(ojos=1,bigote=0,lentes=0,cejas=1,pelo='Pelo'):
    bola(HC,tuple(HR),'Piel',HN,18,11)
    for k in(-1,1):
        bola((k*.295,.02,.77),(.045,.05,.062),'Piel',2,8,5)
        if ojos:sello(k*.118,.775,.05,.07,'Ojo',1.03);sello(k*.118+.018,.803,.019,.023,'Chispa',1.045,8);sello(k*.118-.016,.748,.009,.011,'Chispa',1.045,6)
        else:tubo([cara(k*.118+q*.05,.765+.03*(1-q*q),1.03) for q in(-1,-.5,0,.5,1)],.011,'Ojo',5)
        sello(k*.195,.695,.043,.027,'Chapa',1.03,10)
        if cejas:tubo([cara(k*(.075+.085*q),.893-.012*q+.016*math.sin(q*pi),1.035) for q in(0,.5,1)],.011,pelo,5)
        if lentes:
            tubo([cara(k*.12+.078*math.cos(a),.775+.082*math.sin(a),1.12) for a in[i*2*pi/12 for i in range(13)]],.010,'Metal',5);tubo([cara(k*.196,.785,1.12),(k*.29,-.03,.80)],.009,'Metal',5)
    if lentes:tubo([cara(-.045,.79,1.12),cara(.045,.79,1.12)],.009,'Metal',5)
    if bigote:
        for k in(-1,1):bola(cara(k*.05,.700,1.04),(.062,.026,.027),pelo,2,8,5,(0,k*.32,0))
        sello(0,.662,.032,.014,'Boca',1.03,8)
    else:malla([cara(0,.707,1.035)]+[cara(.047*math.cos(a),.708-.040*math.sin(a),1.03) for a in[pi*i/8 for i in range(9)]],[(0,1+i,2+i) for i in range(8)],'Boca',HC)
def pelo(mt='Pelo',ang=100,inc=.62,g=1.09,N=24,M=8,zg=1.07,raya=0,fleco=0):
    """casquete inclinado hacia atrás que deja libre la cara"""
    vs=[];R=Euler((-inc,0,0)).to_matrix();A=math.radians(ang)
    for j in range(M+2):
        f=A*min(j,M)/M;e=1 if j<=M else .86
        for i in range(N):
            t=2*pi*i/N;dt=(t-1.5*pi)/1.05;w=(min(j,M)/M)**3;ff=f*(1+w*((-raya*math.exp(-(dt/.33)**2) if raya else 0)+(fleco*abs(math.cos(dt*4.2))*max(0,1-dt*dt)**.5 if fleco and abs(dt)<1 else 0)))
            q=R@V((math.sin(ff)*math.cos(t),math.sin(ff)*math.sin(t),math.cos(ff)));q*=(abs(q.x)**HN+abs(q.y)**HN+abs(q.z)**HN)**(-1/HN);vs.append(HC+V((q.x*HR.x*g*e,q.y*HR.y*g*e,q.z*HR.z*zg*e)))
    malla(vs,[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(M+1) for i in range(N)],mt,HC)
# ---------- cuerpo ----------
def piernas(mt,zap='Zapato',calc=None,x=.085):
    for k in(-1,1):
        tubo([(k*x,0,.04),(k*x,0,.24)],[.062,.075],mt,8)
        if calc:tubo([(k*x,0,.04),(k*x,.005,.13)],.080,calc,8)
        bola((k*x,-.03,.045),(.072,.11,.05),zap,2.4,10,5)
def torso(mt,z0=.20,r0=.185,r1=.13):torno([(0,z0-.01),(r0*.9,z0),(r0,z0+.05),(r0*.96,z0+.15),(r1*1.12,.50),(r1*.6,.56),(0,.57)],mt)
def falda(mt,z0=.10,r=.27,z1=.36):torno([(0,z0+.02),(r*.93,z0),(r,z0+.025),(r*.80,(z0+z1)/2),(.165,z1),(.12,z1+.02)],mt)
def brazo(k,manga,hasta=(.27,-.05,.27),corta=0,mano=1):
    a=V((k*.135,0,.485));b=V((k*hasta[0],hasta[1],hasta[2]));m=(a+b)/2+V((k*.035,0,.01))
    if corta:tubo([a,m],[.062,.072],manga,8);tubo([m,b],[.045,.04],'Piel',7)
    else:tubo([a,m,b],[.06,.062,.058],manga,8)
    if mano:bola(b+(b-m).normalized()*.02,.055,'Piel',2,8,5)
def une(n):
    bpy.ops.object.select_all(action='DESELECT')
    for o in P:o.select_set(True)
    bpy.context.view_layer.objects.active=P[0];bpy.ops.object.join();o=bpy.context.object;o.name=o.data.name=n;P.clear();return o
def mochila(mt,mt2):
    bola((0,.215,.39),(.155,.085,.165),mt,3,12,7);bola((0,.295,.35),(.105,.03,.075),mt2,3,10,5);tubo([(-.04,.21,.55),(0,.21,.585),(.04,.21,.55)],.012,mt,5)
    for k in(-1,1):tubo([(k*.10,.13,.51),(k*.105,-.02,.555),(k*.115,-.135,.47),(k*.125,-.16,.36)],.021,mt,6)
G=[]
# 1. Señora del mercado: trenzas, blusa bordada y bolsa de mandado
piernas('Piel','Cafe');falda('Noche',.09,.275);torno([(.262,.135),(.272,.15),(.255,.185),(.243,.19)],'Rosa');torso('Ropa',.32,.165)
torno([(.155,.455),(.172,.475),(.135,.525),(.10,.55)],'Blanco')
for i,c in enumerate(('Rosa','Oro','Verde','Rosa','Azul','Oro','Rosa','Verde')):a=i*2*pi/8+.39;bola((.158*math.cos(a),.136*math.sin(a),.49),.024,c,2,6,4)
brazo(-1,'Ropa',corta=1);brazo(1,'Ropa',(.27,-.06,.30),corta=1);cabeza();pelo(ang=104,raya=.24)
for k in(-1,1):
    for i in range(5):bola((k*(.285-.012*i),-.03-.022*i,.70-.066*i),(.050-.003*i,.050-.003*i,.045),'Pelo',2,8,5)
    bola((k*.232,-.13,.395),(.045,.03,.03),'Rosa',2,8,4);bola((k*.232,-.13,.355),(.026,.026,.035),'Pelo',2,7,4);bola((k*.315,-.02,.70),.02,'Oro',2,6,4)
bola((.34,-.07,.13),(.07,.135,.11),'Azul',4,10,5);bola((.34,-.07,.13),(.073,.138,.03),'Oro',4,10,4);tubo([(.34,-.15,.23),(.30,-.10,.30),(.30,-.03,.30),(.34,.01,.23)],.012,'Rosa',5)
bola((.34,-.13,.25),.05,'Verde',2,7,4);bola((.34,-.02,.25),.05,'Rojo',2,7,4);G.append(une('Senora'))
# 2. Estudiante: coleta, chaleco y mochila; hace la parada
piernas('Piel','Zapato','Blanco');falda('Mezcla',.17,.235,.35);torso('Blanco',.32,.15);torno([(.178,.31),(.188,.33),(.186,.40),(.172,.47),(.130,.515)],'Ropa')
for k in(-1,1):bola((k*.045,-.115,.52),(.045,.02,.022),'Blanco',2,7,4,(0,k*.5,0))
bola((0,-.135,.495),(.022,.016,.022),'Rojo',2,6,4);brazo(-1,'Blanco',(.37,-.05,.74),corta=1);brazo(1,'Blanco',corta=1);cabeza();pelo(ang=99,fleco=.13)
bola((0,.27,1.0),(.05,.045,.05),'Ropa',2,8,5);bola((0,.36,.93),(.10,.09,.14),'Pelo',2,10,7,(.5,0,0));bola((0,.385,.79),(.06,.055,.09),'Pelo',2,8,5)
mochila('Ropa','Oro');G.append(une('Estudiante'))
# 3. Señor de sombrero: bigote, guayabera y morral
piernas('Cafe','Zapato');torso('Blanco',.19,.20,.14);torno([(.19,.225),(.205,.235),(.205,.262),(.195,.27)],'Cafe')
for k in(-1,1):tubo([(k*.075,-.168,.30),(k*.072,-.163,.40),(k*.062,-.128,.50)],.013,'Ropa',5);bola((k*.04,-.112,.53),(.045,.022,.02),'Blanco',2,7,4,(0,k*.5,0))
for z in(.33,.40,.47):bola((0,-.172+.12*max(0,z-.36),z),.011,'Cafe',2,5,3)
brazo(-1,'Blanco',corta=1);brazo(1,'Blanco',corta=1);cabeza(bigote=1);pelo(ang=92,g=1.05,zg=1.02)
torno([(.27,.945),(.40,.935),(.475,.965),(.485,.985),(.41,.965),(.27,.985)],'Palma',.93,20,(0,.03),onda=.10,alza=.27);torno([(.285,.94),(.272,1.05),(.255,1.15),(.20,1.215),(.10,1.215),(0,1.19)],'Palma',.92,16,(0,.03),alza=.27);torno([(.288,.975),(.292,.985),(.284,1.03),(.276,1.035)],'Cinta',.92,16,(0,.03),alza=.27)
tubo([(-.10,-.09,.54),(.06,-.17,.40),(.19,-.10,.28)],.014,'Cinta',5);bola((.235,-.02,.24),(.045,.10,.085),'Ropa',3.5,9,5);G.append(une('Senor'))
# 4. Abuelita: chongo, lentes, rebozo y bastón
piernas('Piel','Zapato');falda('Gris',.07,.265);torso('Gris',.32,.16)
torno([(.258,.275),(.268,.29),(.225,.40),(.165,.51),(.10,.575),(.05,.58)],'Ropa',.84,16);torno([(.262,.268),(.272,.28),(.266,.302),(.255,.305)],'Blanco',.84,16)
for k in(-1,1):bola((k*.03,-.205,.40),(.05,.028,.13),'Ropa',2.4,8,5,(-.32,k*.18,0))
bola((-.20,-.185,.33),.05,'Piel',2,8,5);bola((.15,-.2,.33),.05,'Piel',2,8,5);tubo([(-.21,-.24,.02),(-.205,-.215,.37),(-.205,-.25,.415),(-.205,-.30,.40)],.018,'Cafe',6)
cabeza(ojos=0,lentes=1,pelo='Cana');pelo('Cana',104,raya=.2);bola((0,.10,1.115),(.115,.105,.09),'Cana',2,10,6);torno([(.098,1.055),(.118,1.065),(.10,1.08)],'Ropa',.95,10,(0,.09));G.append(une('Abuelita'))
# 5. Chavo de gorra y mochila; hace la parada
piernas('Marino','Blanco');torso('Ropa',.19,.19,.14);torno([(.176,.185),(.192,.20),(.194,.235),(.186,.24)],'Marino')
bola((0,-.155,.38),(.055,.022,.055),'Blanco',2,8,4,(-.12,0,0));brazo(1,'Ropa',(.38,-.05,.74),corta=1);brazo(-1,'Ropa',corta=1);cabeza();pelo(ang=97,g=1.05,zg=1.0)
vs=[];n=18
for j in range(7):
    f=pi/2*j/6
    for i in range(n):vs.append((.318*math.sin(f+.0)*math.cos(i*2*pi/n),.01+.300*math.sin(f)*math.sin(i*2*pi/n),  .885+.24*math.cos(f)-.12*math.sin(f)*math.sin(i*2*pi/n)))
malla(vs,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(6) for i in range(n)],'Rojo',V((0,0,.9)))
bola((0,-.365,1.0),(.20,.145,.024),'Rojo',2.4,14,4,(-.22,0,0));bola((0,.01,1.12),.024,'Blanco',2,6,4);bola((0,-.262,1.105),(.062,.03,.045),'Blanco',2.4,8,4,(-.6,0,0))
mochila('Mochila','Rojo');G.append(une('Chavo'))
# 6. Oficinista: camisa, corbata, gafete y portafolio
piernas('Marino','Zapato');torso('Blanco',.19,.185,.135);torno([(.172,.185),(.188,.20),(.192,.255),(.182,.262)],'Marino');torno([(.19,.245),(.196,.25),(.196,.272),(.186,.275)],'Zapato')
for k in(-1,1):bola((k*.047,-.112,.525),(.05,.022,.024),'Blanco',2,7,4,(0,k*.55,0))
bola((0,-.128,.50),(.028,.02,.024),'Ropa',2.5,7,4);bola((0,-.172,.385),(.036,.016,.10),'Ropa',2.6,8,5,(-.16,0,0));bola((.09,-.165,.40),(.038,.014,.03),'Azul',2.6,8,5)
brazo(-1,'Blanco');brazo(1,'Blanco',(.27,-.03,.30));cabeza();pelo(ang=96,g=1.08);bola((.07,-.17,1.03),(.19,.10,.07),'Pelo',2,12,6,(.35,.22,0));bola((-.16,-.12,1.03),(.10,.09,.05),'Pelo',2,8,5,(.2,-.5,0))
bola((.30,-.03,.15),(.042,.145,.095),'Cafe',5,10,5);bola((.30,-.178,.17),(.022,.012,.02),'Oro',3,6,3);tubo([(.30,-.08,.24),(.295,-.07,.28),(.295,.01,.28),(.30,.02,.24)],.012,'Cafe',5);G.append(une('Oficinista'))
# ---------- juego ----------
b64=lambda b:base64.b64encode(b).decode();TP=[];tot=0
for o in G:
    md=o.modifiers.new('d','DECIMATE');md.ratio=.45;ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=ev.to_mesh();me.calc_loop_triangles();D={};I=[]
    for t in me.loop_triangles:
        c=PAL.index(me.materials[t.material_index].name)
        for q in t.vertices:
            k=(q,c)
            if k not in D:D[k]=len(D)
            I.append(D[k])
    p=n=c=b''
    for q,m in D:
        a,b=me.vertices[q].co,me.vertices[q].normal;p+=struct.pack('<3h',*[round(x*20000) for x in(a.x,a.z,-a.y)]);n+=struct.pack('<3b',*[round(x*127) for x in(b.x,b.z,-b.y)]);c+=struct.pack('B',m)
    TP.append(dict(n=o.name,p=b64(p),v=b64(n),c=b64(c),i=b64(struct.pack('<%dH'%len(I),*I))));print(o.name,'tris',len(I)//3,'verts',len(D),'alto',round(o.dimensions.z,2));ev.to_mesh_clear();o.modifiers.clear()
open(AQ+'/../../pasajeros-modelo.js','w').write('/* Generado por modelos/pasajeros/pasajeros.py. No editar a mano. */\nconst GENTE='+json.dumps(dict(nombres=PAL,paleta=[HEX[k] for k in PAL],tipos=TP),separators=(',',':'))+';\n')
bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=AQ+'/pasajeros.glb',use_selection=True)
# ---------- fotos ----------
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE_NEXT';sc.eevee.taa_render_samples=64;sc.eevee.use_raytracing=True;sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;q=w.node_tree;FON='#ffe3c2';bg=q.nodes['Background'];bg.inputs[0].default_value=lin('#fffaf4');bg.inputs[1].default_value=.65
b2=q.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=lin(FON);lp=q.nodes.new('ShaderNodeLightPath');mx=q.nodes.new('ShaderNodeMixShader')
q.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);q.links.new(bg.outputs[0],mx.inputs[1]);q.links.new(b2.outputs[0],mx.inputs[2]);q.links.new(mx.outputs[0],q.nodes['World Output'].inputs[0])
bpy.ops.mesh.primitive_plane_add(size=60);m=bpy.data.materials.new('Piso');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(FON);b.inputs['Roughness'].default_value=1;b.inputs['Emission Color'].default_value=lin(FON);b.inputs['Emission Strength'].default_value=0;bpy.context.object.data.materials.append(m)
q=m.node_tree;gr=q.nodes.new('ShaderNodeNewGeometry');sx=q.nodes.new('ShaderNodeSeparateXYZ');ab=q.nodes.new('ShaderNodeMath');ab.operation='ABSOLUTE';mr=q.nodes.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHSTEP'
for k_,v_ in(('From Min',.3),('From Max',1.6),('To Min',.55),('To Max',0)):mr.inputs[k_].default_value=v_
q.links.new(gr.outputs['Position'],sx.inputs[0]);q.links.new(sx.outputs['Y'],ab.inputs[0]);q.links.new(ab.outputs[0],mr.inputs['Value']);q.links.new(mr.outputs[0],b.inputs['Alpha']);m.surface_render_method='BLENDED'
def luz(p,e,t,c):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=t;l.color=lin(c)[:3];o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(V((0,0,.6))-V(p)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
luz((-3,-4,5),215,3,'#fff6ea');luz((4,-3,3),110,4,'#ffeaf0');luz((0,4,4),120,4,'#eaf3ff')
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(cam);sc.camera=cam;cd.type='ORTHO'
def foto(n,p,esc,rx,ry,gz,m=(0,0,.58)):
    for i,o in enumerate(G):o.location=((i-2.5)*.98,0,0);o.rotation_euler=(0,0,gz)
    cam.location=V(p);cam.rotation_euler=(V(m)-V(p)).to_track_quat('-Z','Y').to_euler();cd.ortho_scale=esc;sc.render.resolution_x=rx;sc.render.resolution_y=ry;sc.render.filepath=AQ+f'/fotos/{n}.png';bpy.ops.render.render(write_still=True)
foto('frente',(0,-9,2.6),6.1,1800,560,.0);foto('tres-cuartos',(0,-9,4.2),6.1,1800,600,.55);foto('atras',(0,-9,4.2),6.1,1800,600,pi-.5)
bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=AQ+'/pasajeros.blend')
