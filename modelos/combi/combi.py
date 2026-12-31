# Combi chibi de "Súbale, hay lugar". Uso:
#   Blender -b --python combi.py -- modelo | fotos | giro
# Frente = -Y en Blender (= +Z en three.js, como el juego). 1 unidad = 1 unidad del juego.
import bpy,math,json,os,sys
from mathutils import Vector as V
AQ=os.path.dirname(os.path.abspath(__file__));modo=(sys.argv+['modelo'])[sys.argv.index('--')+1] if '--' in sys.argv else 'modelo'
bpy.ops.wm.read_factory_settings(use_empty=True)
RO=json.load(open(AQ+'/texturas/rotulos.json'))
# ---------- materiales ----------
def lin(h):return [(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5))]+[1]
def mat(n,c,r=.5,emi=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r
    if emi:b.inputs['Emission Color'].default_value=lin(c);b.inputs['Emission Strength'].default_value=emi
    m.use_backface_culling=False;return m
COL=dict(Pintura=('#fffdf8',.32),Banda=('#12936a',.35),Vidrio=('#27324f',.12),Marco=('#2a2533',.45),Brillo=('#7fa3cf',.2),Llanta=('#322c3a',.8),Rin=('#d9d6df',.35),
  Defensa=('#5c5868',.6),Faro=('#fff6d6',.2,.2),Pupila=('#2b2030',.12),Chispa=('#ffffff',.2,.5),Calavera=('#ea3140',.2),Naranja=('#ff9a3c',.25),Chapa=('#ff9d94',.6),Lengua=('#f2707a',.5),
  Linea=('#cfc3b8',.6),Curita=('#f0b887',.7),Curita2=('#f9d9b6',.7));MT={k:mat(k,*v) for k,v in COL.items()};HEX={k:v[0] for k,v in COL.items()}
for nom,arch in(('Rotulos','rotulos'),('TextoBanda','rotulos'),('Numero','numero'),('Ruta','ruta')):
  m=bpy.data.materials.new(nom);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(AQ+'/texturas/'+arch+'.png')
  nt.links.new(t.outputs['Color'],b.inputs['Base Color']);nt.links.new(t.outputs['Alpha'],b.inputs['Alpha']);b.inputs['Roughness'].default_value=.6;m.surface_render_method='BLENDED';MT[nom]=m
# ---------- forma de la carrocería ----------
def curva(K):
    z=[k[0] for k in K];y=[k[1] for k in K];n=len(K);d=[(y[i+1]-y[i])/(z[i+1]-z[i]) for i in range(n-1)]
    s=[d[0]]+[0 if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i]) for i in range(1,n-1)]+[d[-1]]
    def f(q):
        q=min(max(q,z[0]),z[-1]);i=min(max(sum(q>=k for k in z)-1,0),n-2);h=z[i+1]-z[i];t=(q-z[i])/h
        return (1+2*t)*(1-t)**2*y[i]+t*(1-t)**2*h*s[i]+t*t*(3-2*t)*y[i+1]+t*t*(t-1)*h*s[i+1]
    return f
Z0,ZT,HT,ME,NE=.2,1.72,.32,2.7,4.4
an=curva([(.2,.68),(.32,.755),(.7,.80),(1,.785),(1.4,.735),(1.72,.685)])
fr=curva([(.2,-1.17),(.32,-1.27),(.68,-1.33),(.94,-1.29),(1.1,-1.2),(1.5,-1.0),(1.72,-.87)])
at=curva([(.2,1.15),(.32,1.24),(.7,1.28),(1.1,1.26),(1.72,1.16)])
sg=lambda q:(q>0)-(q<0)
def anillo(z,th,s=1):
    a,f,t=an(z),fr(z),at(z);c,b=(f+t)/2,(t-f)/2;C,S=math.cos(th),math.sin(th)
    return V((a*s*sg(C)*abs(C)**(2/NE),c+b*s*sg(S)*abs(S)**(2/NE),0))
def base(vista,u,v):
    if vista=='techo':
        a,f,t=an(ZT),fr(ZT),at(ZT);c,b=(f+t)/2,(t-f)/2;s=min((abs(u/a)**NE+abs((v-c)/b)**NE)**(1/NE),1);return V((u,v,ZT+HT*(1-s**ME)**(1/ME)))
    a,f,t=an(v),fr(v),at(v);c,b=(f+t)/2,(t-f)/2
    if vista in('der','izq'):
        k=-1 if vista=='der' else 1;y=k*u;q=min(abs((y-c)/b),.9999);return V((k*a*(1-q**NE)**(1/NE),y,v))
    k=1 if vista=='fre' else -1;x=k*u;q=min(abs(x/a),.9999);w=b*(1-q**NE)**(1/NE);return V((x,c-k*w,v))
def P(vista,u,v,d=0):
    e=.004;n=(base(vista,u+e,v)-base(vista,u-e,v)).cross(base(vista,u,v+e)-base(vista,u,v-e)).normalized();return base(vista,u,v)+n*d
# ---------- constructores ----------
partes=[]
def malla(n,vs,fs,mt,uv=None,suave=True):
    me=bpy.data.meshes.new(n);me.from_pydata(vs,[],fs);me.materials.append(MT[mt]);l=me.uv_layers.new(name='UVMap')
    if uv:
        for p in me.polygons:
            for i in p.loop_indices:l.data[i].uv=uv[me.loops[i].vertex_index]
    for p in me.polygons:p.use_smooth=suave
    o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);partes.append(o);return o
def rp(pts,r,seg=4,paso=.13):
    """polígono con esquinas redondeadas"""
    out=[];n=len(pts);r=r if isinstance(r,(list,tuple)) else [r]*n;Q=[V((*p,0)) for p in pts]
    for i in range(n):
        p,a,b=Q[i],Q[i-1],Q[(i+1)%n];ra=min(r[i],(a-p).length*.49,(b-p).length*.49);A=p+(a-p).normalized()*ra;B=p+(b-p).normalized()*ra
        if out:
            L=out[-1];k=int((A-L).length/paso);out+=[L.lerp(A,(j+1)/(k+1)) for j in range(k)]
        out+=[A*(1-t)**2+p*2*t*(1-t)+B*t*t for t in [j/seg for j in range(seg+1)]]
    L=out[-1];k=int((out[0]-L).length/paso);out+=[L.lerp(out[0],(j+1)/(k+1)) for j in range(k)]
    return [(q.x,q.y) for q in out]
rect=lambda u,v,w,h,r,g=0:gira(rp([(u-w/2,v-h/2),(u+w/2,v-h/2),(u+w/2,v+h/2),(u-w/2,v+h/2)],r),u,v,g)
def gira(p,u,v,g):c,s=math.cos(g),math.sin(g);return [(u+(x-u)*c-(y-v)*s,v+(x-u)*s+(y-v)*c) for x,y in p]
oval=lambda u,v,a,b,n=28:[(u+a*math.cos(i*2*math.pi/n),v+b*math.sin(i*2*math.pi/n)) for i in range(n)]
def parche(vista,pts,mt,d=.012,bola=0,K=5,borde=True):
    """calcomanía o botón inflado que sigue la curva de la lámina"""
    if sum(pts[i-1][0]*pts[i][1]-pts[i][0]*pts[i-1][1] for i in range(len(pts)))<0:pts=pts[::-1]
    tam=max(max(p[i] for p in pts)-min(p[i] for p in pts) for i in(0,1));K=min(K,2 if tam<.2 else 3 if tam<.45 else 4 if tam<1 else 6)
    n=len(pts);cu,cv=sum(p[0] for p in pts)/n,sum(p[1] for p in pts)/n;vs=[P(vista,cu,cv,d+bola)];fs=[]
    ks=[(i+1)/K for i in range(K)]
    if bola or borde:ks=ks[:-1]+[.95,1]
    for s in ks:vs+=[P(vista,cu+(p[0]-cu)*s,cv+(p[1]-cv)*s,d*(1 if s<1 else .8)+bola*math.sqrt(max(0,1-s*s))) for p in pts]
    if borde:vs+=[P(vista,*p,-.02) for p in pts];ks=ks+[1]
    for i in range(n):fs.append((0,1+i,1+(i+1)%n))
    for r in range(len(ks)-1):
        for i in range(n):a,b=1+r*n+i,1+r*n+(i+1)%n;fs.append((a,a+n,b+n,b))
    return malla('p_'+mt,vs,fs,mt)
def rotulo(k,vista,u,v,alto,d=.016,g=0,ancho=None,mt='Rotulos'):
    r=RO.get(k,dict(u0=0,u1=1,v0=0,v1=1));w=ancho or alto*r['asp'];N,M=(10,3) if alto>.1 else (12,1);vs=[];uv=[]
    for j in range(M+1):
        for i in range(N+1):
            x,y=(i/N-.5)*w,(j/M-.5)*alto;vs.append(P(vista,u+x*math.cos(g)-y*math.sin(g),v+x*math.sin(g)+y*math.cos(g),d));uv.append((r['u0']+(r['u1']-r['u0'])*i/N,r['v0']+(r['v1']-r['v0'])*j/M))
    return malla('r_'+k,vs,[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(M) for i in range(N)],mt,uv)
def tubo(pts,r,mt,n=8,cierra=False):
    pts=[V(p) for p in pts];vs=[];fs=[];L=len(pts);up=None
    for i,p in enumerate(pts):
        t=(pts[min(i+1,L-1)]-pts[max(i-1,0)]).normalized();a=(up if up else (V((0,0,1)) if abs(t.z)<.9 else V((1,0,0))));a=(a-t*a.dot(t)).normalized();up=a;b=t.cross(a)
        vs+=[p+(a*math.cos(k*2*math.pi/n)+b*math.sin(k*2*math.pi/n))*r for k in range(n)]
    for i in range(L-1):
        for k in range(n):fs.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    for e,s in((0,-1),(L-1,1)):
        t=(pts[1]-pts[0]).normalized() if e==0 else (pts[-1]-pts[-2]).normalized();vs.append(pts[e]+t*s*r*.7);c=len(vs)-1
        fs+=[(c,e*n+(k+1)%n,e*n+k) if s<0 else (c,e*n+k,e*n+(k+1)%n) for k in range(n)]
    return malla('t_'+mt,vs,fs,mt)
def bola(c,r,mt,n=3,N=14,rot=None):
    vs=[];fs=[];M=N//2;p=lambda q:sg(q)*abs(q)**(2/n)
    for j in range(M+1):
        f=-math.pi/2+math.pi*j/M
        for i in range(N):
            t=2*math.pi*i/N;q=V((r[0]*p(math.cos(f))*p(math.cos(t)),r[1]*p(math.cos(f))*p(math.sin(t)),r[2]*p(math.sin(f))))
            if rot:q.rotate(rot)
            vs.append(V(c)+q)
    for j in range(M):
        for i in range(N):a,b=j*N+i,j*N+(i+1)%N;fs.append((a,b,b+N,a+N))
    return malla('b_'+mt,vs,fs,mt)
def torno(perfil,x0,k,mt,n=40):
    """perfil (x,r) girado alrededor del eje X"""
    vs=[V((x0+k*x,r*math.cos(i*2*math.pi/n),r*math.sin(i*2*math.pi/n))) for x,r in perfil for i in range(n)]
    fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(perfil)-1) for i in range(n)]
    if k<0:fs=[f[::-1] for f in fs]
    return malla('w_'+mt,vs,fs,mt)
def cinta(t0,t1,z0,z1,d,mt,N=28,M=6):
    """defensa que rodea la carrocería entre dos ángulos"""
    vs=[]
    for j in range(M+1):
        s=j/M*2-1;z=(z0+z1)/2+(z1-z0)/2*math.sin(s*math.pi/2)
        for i in range(N+1):
            q=i/N*2-1;th=t0+(t1-t0)*i/N;e=d*(1-abs(s)**5)**.5*(1-abs(q)**14)**.5-.01;p=anillo(z,th);n=(anillo(z,th+.01)-anillo(z,th-.01)).cross(V((0,0,1))).normalized();vs.append(V((p.x,p.y,z))+n*e)
    return malla('c_'+mt,vs,[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(M) for i in range(N)],mt)
# ---------- carrocería ----------
n=56;vs=[];zs=[Z0+(ZT-Z0)*i/14 for i in range(15)];R=[(z,1,z) for z in zs]+[(ZT,math.cos(p)**(2/ME),ZT+HT*math.sin(p)**(2/ME)) for p in [i/9*math.pi/2 for i in range(1,9)]]
for z,s,h in R:
    for i in range(n):p=anillo(z,2*math.pi*i/n,s);p.z=h;vs.append(p)
fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(R)-1) for i in range(n)]
c=len(vs);vs+=[V((0,(fr(ZT)+at(ZT))/2,ZT+HT)),V((0,0,Z0))];fs+=[((len(R)-1)*n+i,(len(R)-1)*n+(i+1)%n,c) for i in range(n)]+[((i+1)%n,i,c+1) for i in range(n)]
malla('Carroceria',vs,fs,'Pintura')
# ---------- ruedas ----------
RY,RR,YF,YT=.335,.335,-.735,.715;ruedas=[]
for vis,k in(('der',-1),('izq',1)):
    for nom,y in(('F',YF),('T',YT)):
        g=partes;partes=[]
        torno([(-.24,.0),(-.24,.2),(-.235,.26),(-.215,.3),(-.18,.323),(-.13,.333),(-.05,.335),(0,.33),(.04,.316),(.07,.29),(.085,.255),(.08,.225),(.05,.205)],0,k,'Llanta')
        torno([(.045,.212),(.075,.2),(.06,.17),(.035,.15),(.06,.1),(.095,.075),(.105,.04),(.105,0)],0,k,'Rin')
        for i in range(5):a=i*2*math.pi/5;bola((k*.052,.125*math.cos(a),.125*math.sin(a)),(.012,.02,.02),'Defensa',2,6)
        ruedas.append(('Rueda_'+nom+('D' if k<0 else 'I'),partes,(k*.80,y,RR)));partes=g
        A=[(k*(y+.405*math.cos(a)),RR+.405*math.sin(a)) for a in [math.pi*(-.08+1.16*i/22) for i in range(23)]]
        parche(vis,[(u,max(v,.215)) for u,v in A],'Marco',.006)
        fuera=lambda u:(k*u-y)*sg(y)>0
        tubo([P(vis,u,v,.012) for u,v in A if v>(.43 if fuera(u) else .22)],.034,'Pintura',7)
# ---------- costados ----------
for vis,k in(('der',-1),('izq',1)):
    s=lambda pts:[(k*y,z) for y,z in pts]
    parche(vis,s(rp([(-1.2,.80),(1.17,.80),(1.17,1.03),(-1.13,1.03)],.05)),'Banda',.008,K=6)
    VN=[[(-.93,1.12),(-.50,1.12),(-.50,1.62),(-.72,1.62)],[(-.40,1.12),(.26,1.12),(.26,1.62),(-.40,1.62)],[(.36,1.12),(1.02,1.12),(.98,1.62),(.36,1.62)]]
    for i,q in enumerate(VN):
        o=rp(q,.1);cu,cv=sum(p[0] for p in o)/len(o),sum(p[1] for p in o)/len(o);parche(vis,s(o),'Marco',.012)
        a,b2=.9,.88;parche(vis,s([(cu+(y-cu)*a,cv+(z-cv)*b2) for y,z in o]),'Vidrio',.018)
        if i:rotulo('l%d'%i,vis,k*cu,cv-.005,.40,.024,ancho=.46)
        else:
            for w,dx in((.05,-.02),(.022,.05)):parche(vis,gira(rp([(k*cu+dx-w/2,1.23),(k*cu+dx+w/2,1.23),(k*cu+dx+w/2,1.5),(k*cu+dx-w/2,1.5)],.02),k*cu,cv,-.45),'Brillo',.022,borde=False)
    rotulo('colectivo_b',vis,k*.50,.915,.185,mt='TextoBanda');rotulo('ruta',vis,k*-.02,.67,.17,ancho=.4945,mt='Ruta')
    # puertas
    for y in(-.45,.31):
        if vis=='izq' and y>0:continue
        tubo([P(vis,k*y,(.3 if y>0 else .7)+i*(.14 if y>0 else .1),0) for i in range(10)],.007,'Linea',4)
    parche(vis,rect(k*-.60,.915,.13,.05,.024),'Marco',.02,.012)
    if vis=='der':
        parche(vis,rect(k*-.33,.915,.13,.05,.024),'Marco',.02,.012);parche(vis,rect(k*.72,1.062,.74,.022,.01),'Marco',.016)
        parche(vis,rect(k*.06,.44,.25,.085,.042,.4),'Curita',.012,.006);parche(vis,rect(k*.06,.44,.085,.08,.012,.4),'Curita2',.02,.004)
    else:parche(vis,rect(k*0.02,.45,.13,.13,.035),'Linea',.006)
    # espejos como orejitas
    e=P(vis,k*-.95,1.14,0);tubo([e,e+V((k*.09,-.03,.02)),e+V((k*.15,-.05,.06))],.022,'Marco');bola(e+V((k*.17,-.05,.13)),(.05,.045,.115),'Marco',2.8);bola(e+V((k*.17,-.012,.13)),(.038,.012,.095),'Brillo',2.8,14)
# ---------- frente: carita ----------
parche('fre',rp([(-.665,1.1),(.665,1.1),(.575,1.68),(-.575,1.68)],.13),'Marco',.012,K=8);parche('fre',rp([(-.625,1.135),(.625,1.135),(.54,1.645),(-.54,1.645)],.11),'Vidrio',.019,K=8)
for x,w in((.27,.075),(.375,.03)):parche('fre',rp([(x-.1,1.2),(x-.1+w,1.2),(x+.06+w,1.47),(x+.06,1.47)],.025),'Brillo',.024,borde=False)
rotulo('centro','fre',-.02,1.555,.125,.028)
for k in(-1,1):
    tubo([P('fre',k*(.12+.36*i/8),1.125+.10*math.sin(i/8*2.2),.035) for i in range(9)],.017,'Marco')
    parche('fre',oval(k*.405,.765,.178,.198),'Marco',.012);parche('fre',oval(k*.405,.765,.158,.178),'Faro',.02,.03)
    parche('fre',oval(k*.392,.765  ,.122,.150),'Pupila',.044,.012);parche('fre',oval(k*.392+.04,.826,.046,.052,16),'Chispa',.062,.006,3);parche('fre',oval(k*.392-.045,.705,.022,.024,12),'Chispa',.06,.004,3)
    parche('fre',oval(k*.53,.525,.085,.042,20),'Chapa',.012,.012)
    parche('fre',oval(k*.31,.36,.055,.035,18),'Naranja',.052,.012)
sm=[(-.15,.70),(.15,.70)]+[(.15*math.cos(a),.70-.125*math.sin(a)) for a in [math.pi*i/14 for i in range(1,14)]]
parche('fre',rp([(-.155,.72),(.155,.72)],.01)[:0] or sm,'Pupila',.016);parche('fre',oval(0,.625,.075,.035,18),'Lengua',.022,.006,3)
parche('fre',rect(0,.683,.20,.034,.016),'Chispa',.022,K=3)
cinta(-math.pi+.30,-.30,.215,.46,.06,'Defensa')
parche('fre',rect(0,.35,.27,.15,.02),'Marco',.056);rotulo('placa','fre',0,.35,.125,.062)
# ---------- atrás ----------
cinta(.30,math.pi-.30,.215,.46,.06,'Defensa')
parche('atr',rp([(-.61,1.13),(.61,1.13),(.565,1.63),(-.565,1.63)],.1),'Marco',.012,K=7);parche('atr',rp([(-.57,1.165),(.57,1.165),(.53,1.595),(-.53,1.595)],.08),'Vidrio',.018,K=7)
rotulo('l1','atr',-.27,1.38,.37,.025,ancho=.42);rotulo('l2','atr',.27,1.38,.37,.025,ancho=.42)
rotulo('colectivo_n','atr',0,.985,.17);rotulo('cuidado','atr',0,.545,.078)
parche('atr',rect(0,.845,.5,.05,.024),'Marco',.016,.01);parche('atr',rect(0,.715,.27,.155,.02),'Marco',.012);rotulo('placa','atr',0,.715,.125,.018)
parche('atr',rect(0,1.71,.2,.04,.02),'Calavera',.014,.012)
for k in(-1,1):
    parche('atr',rect(k*.625,.80,.15,.42,.07),'Calavera',.02,.03);parche('atr',rect(k*.625,.71,.09,.07,.03),'Naranja',.046,.01);parche('atr',rect(k*.625,.90,.06,.12,.03),'Chapa',.046,.006)
# techo
parche('techo',rect(0,.62,.42,.36,.07),'Linea',.012,.012);parche('techo',rect(0,.62,.34,.28,.05),'Pintura',.024,.012)
rotulo('numero','techo',0,-.05,.80,.012,ancho=1.1636,mt='Numero')
# ---------- unir y exportar ----------
def une(n,ps,o=(0,0,0)):
    bpy.ops.object.select_all(action='DESELECT')
    for p in ps:p.select_set(True)
    bpy.context.view_layer.objects.active=ps[0];bpy.ops.object.join();q=bpy.context.object;q.name=q.data.name=n;q.location=o;return q
cuerpo=une('Cuerpo',partes);W=[une(*r) for r in ruedas];raiz=bpy.data.objects.new('Combi',None);bpy.context.collection.objects.link(raiz)
for o in[cuerpo]+W:o.parent=raiz
print('TRIS',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in[cuerpo]+W),'DIM',cuerpo.dimensions[:])
bpy.ops.object.select_all(action='DESELECT')
for o in[raiz,cuerpo]+W:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=AQ+'/combi.glb',use_selection=True,export_yup=True,export_apply=True)
# ---------- versión ligera para el juego: ../../combi-modelo.js ----------
def para_juego(meta=.42):
    import base64,struct
    ESP={'Banda':'banda','TextoBanda':'texto','Rotulos':'rotulos','Numero':'numero','Ruta':'ruta','Vidrio':'brillo','Pupila':'brillo','Faro':'brillo','Brillo':'brillo','Chispa':'brillo'}
    b64=lambda b:base64.b64encode(b).decode();tot=0;PZ=[]
    pal=[m.name for m in bpy.data.materials if m.name in MT]
    for o in [cuerpo]+W:
        q=o.copy();q.data=o.data.copy();bpy.context.collection.objects.link(q);md=q.modifiers.new('d','DECIMATE');md.ratio=meta
        # los rótulos no se simplifican
        vg=q.vertex_groups.new(name='s');nd={v for p in q.data.polygons if ESP.get(q.data.materials[p.material_index].name) in('texto','rotulos','numero','ruta') for v in p.vertices};vg.add([v.index for v in q.data.vertices if v.index not in nd],1,'REPLACE');md.vertex_group='s';md.vertex_group_factor=10
        ev=q.evaluated_get(bpy.context.evaluated_depsgraph_get());me=ev.to_mesh();me.calc_loop_triangles();uv=me.uv_layers[0].data;G={}
        for t in me.loop_triangles:
            mn=me.materials[t.material_index].name;g=G.setdefault(ESP.get(mn,'fijo'),({},[]))
            for l in t.loops:
                v=me.vertices[me.loops[l].vertex_index];n=v.normal;k=(v.index,pal.index(mn),round(uv[l].uv[0],5),round(uv[l].uv[1],5))
                if k not in g[0]:g[0][k]=(len(g[0]),v.co.copy(),n.copy())
                g[1].append(g[0][k][0])
        L=o.location;pz=dict(n=o.name,p=[round(L.x,4),round(L.z,4),round(-L.y,4)],g=[])
        for gn,(V_,I) in G.items():
            assert len(V_)<65536;P_=b'';N_=b'';C_=b'';U_=b''
            for (vi,c,u,v),(_,co,n) in V_.items():
                P_+=struct.pack('<3h',*[round(x*12000) for x in(co.x,co.z,-co.y)]);N_+=struct.pack('<3b',*[round(x*127) for x in(n.x,n.z,-n.y)]);C_+=struct.pack('B',c);U_+=struct.pack('<2H',round(min(max(u,0),1)*65535),round(min(max(v,0),1)*65535))
            d=dict(m=gn,p=b64(P_),n=b64(N_),i=b64(struct.pack('<%dH'%len(I),*I)));tot+=len(I)//3
            if gn in('fijo','brillo'):d['c']=b64(C_)
            if gn in('texto','rotulos','numero','ruta'):d['u']=b64(U_)
            pz['g'].append(d)
        PZ.append(pz);ev.to_mesh_clear();bpy.data.objects.remove(q)
    img=lambda n:'data:image/png;base64,'+b64(open(AQ+'/texturas/'+n,'rb').read())
    J=dict(paleta=[HEX.get(n,'#ffffff') for n in pal],piezas=PZ,rotulos=img('rotulos.png'),digitos=img('digitos.png'))
    open(AQ+'/../../combi-modelo.js','w').write('/* Generado por modelos/combi/combi.py. No editar a mano. */\nconst COMBI='+json.dumps(J,separators=(',',':'))+';\n');print('JUEGO tris',tot)
para_juego()
# ---------- estudio ----------
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE_NEXT';sc.eevee.taa_render_samples=64;sc.eevee.use_raytracing=True;sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;q=w.node_tree;FON='#bfe6df';bg=q.nodes['Background'];bg.inputs[0].default_value=lin('#f4fbff');bg.inputs[1].default_value=.6
b2=q.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=lin(FON);lp=q.nodes.new('ShaderNodeLightPath');mx=q.nodes.new('ShaderNodeMixShader')
q.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);q.links.new(bg.outputs[0],mx.inputs[1]);q.links.new(b2.outputs[0],mx.inputs[2]);q.links.new(mx.outputs[0],q.nodes['World Output'].inputs[0])
piso=bpy.data.meshes.new('Piso');piso.from_pydata([(-20,-20,0),(20,-20,0),(20,20,0),(-20,20,0)],[],[(0,1,2,3)]);mp=mat('Piso',FON,1);piso.materials.append(mp);bpy.context.collection.objects.link(bpy.data.objects.new('Piso',piso))
q=mp.node_tree;gr=q.nodes.new('ShaderNodeNewGeometry');ln=q.nodes.new('ShaderNodeVectorMath');ln.operation='LENGTH';mr=q.nodes.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHSTEP';mr.inputs['From Min'].default_value=1.2;mr.inputs['From Max'].default_value=3.6;mr.inputs['To Min'].default_value=1;mr.inputs['To Max'].default_value=0
q.links.new(gr.outputs['Position'],ln.inputs[0]);q.links.new(ln.outputs['Value'],mr.inputs['Value']);q.links.new(mr.outputs[0],q.nodes['Principled BSDF'].inputs['Alpha']);mp.surface_render_method='BLENDED'
luces=bpy.data.objects.new('Luces',None);bpy.context.collection.objects.link(luces)
def luz(p,e,t,c):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=t;l.color=lin(c)[:3];o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(V((0,0,.8))-V(p)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);o.parent=luces
luz((-4,-4,6),330,3,'#fff8ee');luz((5,-3,3),110,4,'#ffe3ea');luz((1,6,4),190,4,'#e3f0ff')
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(cam);sc.camera=cam
def toma(p,m=(0,0,.92),f=70,orto=0):
    cam.location=p;cam.rotation_euler=(V(m)-V(p)).to_track_quat('-Z','Y').to_euler();cd.lens=f;cd.type='ORTHO' if orto else 'PERSP';cd.ortho_scale=orto or 1
sc.render.resolution_x=1200;sc.render.resolution_y=1000
if modo=='fotos':
    for n,p,g,o in(('frente',(-5.2,-6.6,3.1),0,0),('atras',(-5.6,6.4,2.9),180,0),('lado',(-9,-.0,1.5),30,0),('cara',(0,-9,1.5),0,0),('juego',(-6,-6,8),0,3.9)):
        luces.rotation_euler=(0,0,math.radians(-g));toma(p,orto=o);sc.render.filepath=AQ+f'/fotos/{n}.png';bpy.ops.render.render(write_still=True)
toma((-5.2,-6.6,3.1))
if modo=='giro':
    sc.eevee.taa_render_samples=24;sc.render.resolution_x=900;sc.render.resolution_y=760;sc.frame_end=96;sc.render.fps=24
    for f,a in((1,0),(97,2*math.pi)):raiz.rotation_euler=(0,0,a);raiz.keyframe_insert('rotation_euler',frame=f)
    for c in raiz.animation_data.action.fcurves:
        for k in c.keyframe_points:k.interpolation='LINEAR'
    sc.render.image_settings.file_format='FFMPEG';sc.render.ffmpeg.format='MPEG4';sc.render.ffmpeg.codec='H264';sc.render.ffmpeg.constant_rate_factor='HIGH';sc.render.filepath=AQ+'/fotos/giro.mp4';bpy.ops.render.render(animation=True)
else:
    luces.rotation_euler=(0,0,0);bpy.ops.file.pack_all();bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=AQ+'/combi.blend')
