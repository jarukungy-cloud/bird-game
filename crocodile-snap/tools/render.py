"""Original toy geometry. Run: blender -b -t 4 -P tools/render.py"""
import bpy, math
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'assets'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,c,rough=.32):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;return m
green=mat('Jade toy',(0.09,.47,.13));lime=mat('Lime muzzle',(.28,.65,.12));red=mat('Coral gums',(.66,.055,.075));dark=mat('Mouth',(.09,.009,.018),.6);pink=mat('Tongue',(.39,.035,.09));cream=mat('Ivory',(.96,.94,.78),.25);black=mat('Pupil',(.012,.026,.017),.2);yellow=mat('Eye',(.94,.71,.13))
def ell(name,x,y,z,sx,sy,sz,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,location=(x,y,z));o=bpy.context.object;o.name=name;o.scale=(sx,sy,sz);o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def squircle(name,x,y,z,sx,sy,sz,m,n=3.4):
 # stacked rounded superellipse rings
 verts=[]; faces=[]; N=96; R=32
 for j in range(R+1):
  a=-math.pi/2+math.pi*j/R; c=max(.00001,math.cos(a))
  for i in range(N):
   t=2*math.pi*i/N
   f=lambda v: math.copysign(abs(v)**(2/n),v)
   verts.append((x+sx*c*f(math.cos(t)),y+sy*c*f(math.sin(t)),z+sz*math.sin(a)))
 for j in range(R):
  for i in range(N):faces.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m)
 for p in mesh.polygons:p.use_smooth=True
 return o
squircle('Outer head',0,0,0,3.83,4.85,.52,green)
squircle('Gums',0,-.12,.43,3.5,4.12,.38,red)
squircle('Mouth cavity',0,-.10,.73,2.85,3.46,.13,dark)
ell('Tongue',0,-2.45,.84,1.87,1.12,.14,pink)
squircle('Upper snout',0,3.77,.63,3.55,1.03,.55,lime)
squircle('Lower snout',0,-4.25,.37,3.45,.54,.43,green)
for side in [-1,1]:
 ell('Eye bump',side*2.55,4.15,.80,.77,.74,.56,green)
 ell('Eye',side*2.55,4.23,1.23,.47,.43,.17,yellow)
 ell('Pupil',side*2.52,4.19,1.38,.15,.26,.07,black)
 ell('Glint',side*2.56-.07,4.30,1.44,.07,.07,.035,cream)
 ell('Nostril',side*.85,3.91,1.14,.32,.12,.06,black)
 for i in range(3):ell('Scales',side*(3.52-.06*i),2.1-i*1.2,.36,.12,.18,.08,lime)
bpy.ops.object.camera_add(location=(0,0,19));cam=bpy.context.object;cam.rotation_euler=(0,0,0);cam.data.type='ORTHO';cam.data.ortho_scale=11.33;bpy.context.scene.camera=cam
def light(name,loc,power,size,color):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('Softbox',(-4,5,9),1000,7,(1,.93,.78));light('Fill',(4,-3,7),650,6,(.65,.85,1));light('Rim',(0,6,6),420,3,(.7,1,.62))
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=False;sc.render.resolution_x=600;sc.render.resolution_y=800;sc.render.resolution_percentage=100;sc.render.film_transparent=True;sc.world.color=(.13,.13,.13);sc.view_settings.view_transform='AgX';sc.render.image_settings.file_format='PNG';sc.render.filepath=str(root/'head.png');bpy.ops.render.render(write_still=True)
