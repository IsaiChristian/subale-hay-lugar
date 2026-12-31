# Imágenes de la pantalla de carga y los íconos. Blender -b combi.blend --python carga.py
# La franja verde es la barra: carga-vacia.webp abajo y carga-llena.webp encima, recortada según el avance.
import bpy,os,math,json
from mathutils import Vector as V
A=os.path.dirname(os.path.abspath(__file__));S=A+'/../../imagenes/';D=bpy.data;sc=bpy.context.scene
def lin(h):return [(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5))]+[1]
banda=D.materials['Banda'].node_tree.nodes['Principled BSDF'].inputs['Base Color'];cam=sc.camera;cd=cam.data;W=[o for o in D.objects if o.name.startswith('Rueda_')];C=D.objects['Cuerpo']
D.objects['Piso'].hide_render=True;sc.render.film_transparent=True;sc.eevee.taa_render_samples=64;sc.render.image_settings.file_format='WEBP';sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.quality=86
L=D.objects['Luces']
def toma(n,p,m,esc,rx,ry,fmt='WEBP'):
    cam.location=p;cam.rotation_euler=(V(m)-V(p)).to_track_quat('-Z','Y').to_euler();cd.type='ORTHO';cd.ortho_scale=esc;sc.render.resolution_x=rx;sc.render.resolution_y=ry;sc.render.image_settings.file_format=fmt;sc.render.filepath=S+n;bpy.ops.render.render(write_still=True)
L.rotation_euler=(0,0,math.radians(-30));m=(0,0,1.02);p=(-9,0,1.02)   # costado derecho: avanza hacia la derecha
for w in W:w.hide_render=True
for n,c in(('carga-llena.webp','#12936a'),('carga-vacia.webp','#d9d3cb')):banda.default_value=lin(c);toma(n,p,m,3.0,960,704)
banda.default_value=lin('#12936a');C.hide_render=True;W[0].hide_render=False;r=W[0];print('RUEDAS',[(w.name,w.location[:]) for w in W]);q=r.matrix_world.translation
toma('llanta.webp',(-9,q.y,q.z),(0,q.y,q.z),.70,224,224)
# ícono: carita de frente sobre rosa
C.hide_render=False
for w in W:w.hide_render=False
L.rotation_euler=(0,0,0);sc.render.film_transparent=True;toma('icono-base.png',(-4.2,-8,3.4),(0,-.1,.98),3.05,1024,1024,'PNG')
