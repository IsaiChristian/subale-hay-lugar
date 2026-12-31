# Chofer chibi de "Súbale, hay lugar". Blender -b --python chofer.py
# Reusa las herramientas de ../pasajeros/pasajeros.py. Crea chofer.blend, ../../chofer-modelo.js y fotos/.
import os
AQ_=os.path.dirname(os.path.abspath(__file__));exec(open(AQ_+'/../pasajeros/pasajeros.py').read().split('G=[]\n')[0])
for k,h in dict(Gorra='#e5196e',Visera='#a3124e',Camisa='#2f6fde',Cuello='#4b86ea',Toalla='#ffe08a',Raya='#ff8a4c',Diente='#ffffff',Lente='#241a30',Glint='#8fb4ff',Sudor='#7fd6ff',Aro='#3a3140',Lengua='#f2707a',Escl='#ffffff').items():
    m=bpy.data.materials.new(k);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(h);b.inputs['Roughness'].default_value=.18 if k=='Lente' else .55;MT[k]=m;HEX[k]=h;PAL.append(k)
Z={}
def pieza(n,piv=(0,0,0)):
    o=une(n);o.data.transform(__import__('mathutils').Matrix.Translation(-V(piv)));o.location=piv;Z[n]=o;return o
CU=(0,0,.55);OJ=(0,0,.775)
# --- cuerpo ---
piernas('Marino','Zapato',x=.095)
torno([(0,.17),(.19,.18),(.225,.24),(.232,.30),(.215,.38),(.175,.46),(.12,.535),(.06,.575),(0,.58)],'Camisa',.9,24)
torno([(.205,.175),(.222,.195),(.224,.225),(.212,.23)],'Zapato',.9,24);bola((0,-.205,.21),(.035,.014,.022),'Oro',4,8,4)
malla([(-.055,-.128,.535),(.055,-.128,.535),(0,-.188,.44),(0,-.16,.52)],[(0,2,3),(2,1,3),(0,3,1)],'Blanco',V((0,0,.45)))
for k in(-1,1):bola((k*.07,-.115,.53),(.065,.024,.030),'Cuello',2.2,10,5,(0,k*.75,0))
for z,y in((.41,-.198),(.345,-.212),(.28,-.213)):bola((0,y,z),(.013,.008,.013),'Blanco',2,7,4)
bola((.10,-.178,.385),(.042,.012,.04),'Cuello',4,8,4,(-.18,0,.35))
# toallita al hombro
for y,z,rx in((-.10,.47,-.55),(.10,.47,.55)):bola((-.125,y,z),(.052,.022,.10),'Toalla',3,10,6,(rx,0,0))
bola((-.125,0,.545),(.052,.085,.022),'Toalla',3,10,5);bola((-.125,-.142,.405),(.054,.024,.014),'Raya',3,10,4,(-.55,0,0))
pieza('Cuerpo')
# --- cabeza ---
bola(HC,tuple(HR),'Piel',HN,30,18)
for k in(-1,1):bola((k*.297,.02,.77),(.048,.052,.066),'Piel',2,12,7);sello(k*.205,.70,.046,.028,'Chapa',1.03,14)
bola(cara(0,.742,1.05),(.036,.034,.030),'Piel',2,12,7)
pelo(ang=94,g=1.05,zg=1.0)
for k in(-1,1):bola((k*.284,-.075,.775),(.018,.04,.055),'Pelo',2.4,8,5)
tubo([cara(-.185,.726,1.06),cara(-.150,.700,1.09),cara(-.085,.703,1.12),cara(-.03,.716,1.13),cara(.03,.716,1.13),cara(.085,.703,1.12),cara(.150,.700,1.09),cara(.185,.726,1.06)],[.007,.021,.033,.026,.026,.033,.021,.007],'Pelo',10)
def domo(f,t,e=1):return V((.325*math.sin(f)*math.cos(t)*e,.01+.305*math.sin(f)*math.sin(t)*e,.885+.25*math.cos(f)*e-.12*math.sin(f)*math.sin(t)))
n=30;vs=[domo(pi/2*j/9,i*2*pi/n) for j in range(10) for i in range(n)]
malla(vs,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(9) for i in range(n)],'Gorra',V((0,0,.9)))
tubo([domo(pi/2,i*2*pi/n,1.0) for i in range(n+1)],.013,'Visera',6)
bola((0,-.375,1.0),(.215,.155,.024),'Visera',2.4,20,5,(-.20,0,0));bola((0,.01,1.14),.026,'Visera',2,10,5)
pieza('Cabeza',CU)
# parche del número: conserva UV 0-1
vs=[];uv=[];N_,M_=10,6
for j in range(M_+1):
    for i in range(N_+1):vs.append(domo(math.radians(76-38*j/M_),-pi/2+math.radians(66)*(i/N_-.5)*(1+.35*j/M_),1.025));uv.append((i/N_,j/M_))
o=malla(vs,[(j*(N_+1)+i,j*(N_+1)+i+1,(j+1)*(N_+1)+i+1,(j+1)*(N_+1)+i) for j in range(M_) for i in range(N_)],'Blanco',V((0,0,.8)));l=o.data.uv_layers.new(name='UVMap')
for lp in o.data.loops:l.data[lp.index].uv=uv[lp.vertex_index]
pieza('Parche',CU)
# --- gestos ---
def ojos(a,b,mt='Ojo'):
    for k in(-1,1):sello(k*.118,.788,a,b,mt,1.03,20)
ojos(.050,.068)
for k in(-1,1):sello(k*.118+.018,.815,.019,.023,'Chispa',1.045,12);sello(k*.118-.016,.762,.009,.011,'Chispa',1.045,8)
pieza('OjosOk',OJ)
def boca(w,h,z,mt,d,n=14):malla([cara(0,z-.004,d+.005)]+[cara(w*math.cos(a),z-h*math.sin(a),d) for a in[pi*i/n for i in range(n+1)]],[(0,1+i,2+i) for i in range(n)],mt,HC)
def cejas(z,inc,arco,r=.016):
    for k in(-1,1):tubo([cara(k*(.070+.10*q),z+inc*(1-q)+arco*math.sin(q*pi),1.04) for q in(0,.33,.66,1)],[r*.8,r,r,r*.6],'Pelo',7)
boca(.092,.062,.678,'Boca',1.03);boca(.082,.030,.676,'Diente',1.04);cejas(.892,.008,.014);pieza('BocaOk',CU)
ojos(.066,.084,'Ojo')
for k in(-1,1):sello(k*.118,.788,.058,.076,'Escl',1.042,20);sello(k*.118,.785,.022,.028,'Ojo',1.056,14)
pieza('OjosSusto',OJ)
malla([cara(0,.632,1.03)]+[cara(.050*math.cos(i*2*pi/18),.632+.050*math.sin(i*2*pi/18),1.03) for i in range(18)],[(0,1+i,1+(i+1)%18) for i in range(18)],'Boca',HC);sello(0,.606,.028,.018,'Lengua',1.045,12);cejas(.906,.022,.010)
bola(cara(.235,.885,1.05),(.022,.018,.034),'Sudor',2,10,6);pieza('BocaSusto',CU)
for k in(-1,1):
    malla([cara(k*.128,.788,1.13)]+[cara(k*.128+.092*sg(math.cos(a))*abs(math.cos(a))**.7,.788+(.066 if math.sin(a)>0 else .078)*sg(math.sin(a))*abs(math.sin(a))**.8,1.10) for a in[i*2*pi/24 for i in range(24)]],[(0,1+i,1+(i+1)%24) for i in range(24)],'Lente',HC)
    malla([cara(k*.128+x,z,1.145) for x,z in((-.050,.780),(-.028,.780),(.012,.835),(-.010,.835))],[(0,1,2,3)],'Glint',HC)
    tubo([cara(k*.215,.810,1.10),(k*.30,-.04,.815),(k*.31,.02,.815)],.012,'Lente',6)
tubo([cara(-.05,.815,1.13),cara(0,.822,1.14),cara(.05,.815,1.13)],.014,'Lente',6)
boca(.080,.052,.678,'Boca',1.03);boca(.072,.028,.676,'Diente',1.04);cejas(.905,-.004,.016);pieza('Lentes',CU)
# --- brazos ---
H1=(.165,0,.475);tubo([(.12,0,.47),(.225,-.02,.515),(.315,-.04,.565)],[.068,.074,.076],'Camisa',10);tubo([(.295,-.035,.55),(.385,-.05,.63),(.425,-.06,.74)],[.050,.047,.042],'Piel',10)
bola((.437,-.065,.79),(.058,.036,.062),'Piel',2.3,12,7,(0,.2,0));bola((.384,-.07,.785),(.020,.020,.036),'Piel',2,8,5,(0,-.6,0))
for i in range(3):bola((.410+.032*i,-.065,.845-.004*abs(i-1)),(.017,.02,.032),'Piel',2,8,5,(0,.12*(i-1)+.15,0))
pieza('Saluda',H1)
tubo([(-.12,0,.47),(-.235,.01,.42),(-.285,.01,.37)],[.068,.074,.074],'Camisa',10);tubo([(-.28,.01,.38),(-.31,-.02,.32),(-.235,-.09,.275)],[.050,.047,.042],'Piel',10);bola((-.215,-.115,.268),.052,'Piel',2,10,6);pieza('Cadera')
VO=(0,-.40,.42)
for k in(-1,1):tubo([(k*.12,0,.47),(k*.27,-.09,.41),(k*.28,-.17,.40)],[.068,.074,.072],'Camisa',10);tubo([(k*.275,-.15,.40),(k*.24,-.27,.45),(k*.195,-.37,.50)],[.048,.045,.042],'Piel',10)
pieza('BrazosVolante')
E3=Euler((-.45,0,0)).to_matrix();q=lambda a,r,y=0:V(VO)+E3@V((r*math.cos(a),y,r*math.sin(a)))
tubo([q(i*2*pi/28,.205) for i in range(29)],.021,'Aro',8);bola(VO,(.058,.022,.045),'Aro',2.6,12,6,(-.45,0,0))
for a in(pi*.03,pi*.97,pi*1.5):tubo([q(a,.04),q(a,.2)],.016,'Aro',6)
for a in(.62,pi-.62):bola(q(a,.205,-.01),(.054,.050,.056),'Piel',2.2,12,7)
pieza('Volante',VO)
# zapatito de bebé colgado del espejo
ZP=(-.47,-.30,1.16);tubo([ZP,(-.47,-.30,1.0)],.006,'Blanco',5);bola((-.47,-.32,.955),(.034,.062,.030),'Rosa',2.4,12,6);bola((-.47,-.285,.985),(.032,.032,.030),'Rosa',2.6,10,5);bola((-.47,-.285,1.008),(.036,.036,.011),'Blanco',2.4,10,4);bola((-.47,-.325,.93),(.036,.066,.010),'Blanco',2.4,12,4);bola((-.47,-.352,.984),(.016,.012,.012),'Blanco',2,8,4)
pieza('Zapatito',ZP)
# --- exportar ---
b64=lambda b:base64.b64encode(b).decode();TP=[];tot=0
for n,o in Z.items():
    me=o.data;me.calc_loop_triangles();D={};I=[];uvl=me.uv_layers[0].data if n=='Parche' else None
    for t in me.loop_triangles:
        c=PAL.index(me.materials[t.material_index].name)
        for li,qv in zip(t.loops,t.vertices):
            k=(qv,c,tuple(uvl[li].uv) if uvl else 0)
            if k not in D:D[k]=len(D)
            I.append(D[k])
    p=nn=c=u=b''
    for a,m,w in D:
        v,b=me.vertices[a].co,me.vertices[a].normal;p+=struct.pack('<3h',*[round(x*20000) for x in(v.x,v.z,-v.y)]);nn+=struct.pack('<3b',*[round(x*127) for x in(b.x,b.z,-b.y)]);c+=struct.pack('B',m)
        if w:u+=struct.pack('<2H',round(w[0]*65535),round(w[1]*65535))
    d=dict(n=n,o=[round(o.location.x,4),round(o.location.z,4),round(-o.location.y,4)],p=b64(p),v=b64(nn),c=b64(c),i=b64(struct.pack('<%dH'%len(I),*I)));tot+=len(I)//3
    if u:d['u']=b64(u)
    TP.append(d)
open(AQ+'/../../chofer-modelo.js','w').write('/* Generado por modelos/chofer/chofer.py. No editar a mano. */\nconst CHOFER='+json.dumps(dict(nombres=PAL,paleta=[HEX[k] for k in PAL],piezas=TP),separators=(',',':'))+';\n');print('CHOFER tris',tot)
# --- fotos ---
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE_NEXT';sc.eevee.taa_render_samples=48;sc.eevee.use_raytracing=True;sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=lin('#ffe3c2');w.node_tree.nodes['Background'].inputs[1].default_value=1
im=bpy.data.images.load(AQ+'/../combi/texturas/numero.png');m=bpy.data.materials.new('Num');m.use_nodes=True;t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;mix=m.node_tree.nodes.new('ShaderNodeMix');mix.data_type='RGBA';mix.inputs[6].default_value=lin('#fff8ea');L=m.node_tree.links;L.new(t.outputs[0],mix.inputs[7]);L.new(t.outputs[1],mix.inputs[0]);L.new(mix.outputs[2],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']);Z['Parche'].data.materials[0]=m
def luz(p,e,t,c):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=t;l.color=lin(c)[:3];o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(V((0,0,.7))-V(p)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
luz((-1.6,-2.4,2.6),55,1.5,'#fff6ea');luz((2,-1.5,1.4),16,2,'#ffeaf0');luz((0,2,2),30,2,'#eaf3ff')
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(cam);sc.camera=cam
def foto(n,ver,p,m,lens,rx,ry):
    for k,o in Z.items():o.hide_render=k not in ver
    cam.location=p;cam.rotation_euler=(V(m)-V(p)).to_track_quat('-Z','Y').to_euler();cd.lens=lens;sc.render.resolution_x=rx;sc.render.resolution_y=ry;sc.render.filepath=AQ+f'/fotos/{n}.png';bpy.ops.render.render(write_still=True)
CB=['Cuerpo','Cabeza','Parche'];MN=CB+['BrazosVolante','Volante','Zapatito']
foto('cuerpo',CB+['OjosOk','BocaOk','Saluda','Cadera'],(-1.0,-4,1.35),(.02,0,.6),95,900,900)
for g,e in(('contento',['OjosOk','BocaOk']),('susto',['OjosSusto','BocaSusto']),('lentes',['Lentes'])):foto(g,MN+e,(0,-4.2,.92),(0,0,.80),105,756,408)
for o in Z.values():o.hide_render=False
bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=AQ+'/chofer.blend')
