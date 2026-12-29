# A hydraulic ram on an excavator arm, lit like the hinge. Generic model.
import os,sys; exec(open('scene.py').read()); 
for o in list(bpy.data.objects):
    if o.type!='CAMERA': bpy.data.objects.remove(o,do_unlink=True)
LID=bpy.data.objects.new('lid',None); C.objects.link(LID); AX=Vector((0,0,0))
paint=mat('paint',(.62,.23,.018),.34,0,bump=.10,scale=1.6,var=.10,coat=.5); chrome=mat('chrome',(.86,.87,.88),.045,1,var=.02,scale=5); iron=mat('iron',(.10,.105,.11),.42,.9,bump=.5,scale=5,var=.12); hose=mat('hose',(.012,.012,.013),.55,0,bump=.3,scale=12); RX=(pi/2,0,0)
def side(pts,y0,t,m,holes=(),bev=.06): return finish(extr(pts,t,'z',holes),'side',m,(0,y0,0),bev,3,False,RX)
def bolt(x,y,z,r=.2): # head faces the camera (-y)
    finish(extr([(r*math.cos(pi/3*i),r*math.sin(pi/3*i)) for i in range(6)],r*.75),'bolt',steel,(x,y,z),.025,2,False,RX); finish(extr(circ(r*1.35,40),.05),'washer',polish,(x,y,z),.012,2,False,RX)
# the arm: two plates with a boxed face, weld line and pin bosses
arm=[(-22,-5.2),(-10,-6.0),(8,-4.3),(19,-2.9),(20.4,-1.2),(19,.5),(4,1.0),(-9,1.6),(-22,2.2)]; side(arm,3.6,2.6,paint,(),.16)
inner=[(-20,-4.2),(-10,-4.9),(8,-3.4),(16,-2.4),(16,-.3),(4,.1),(-9,.6),(-20,1.1)]; side(inner,.98,.12,paint,(),.05)
for x,z in ((-15,-1.6),(-6.5,-2.1),(4,-1.6)): side(circ(.95,64,x,z),.88,.14,paint,(circ(.55,48,x,z),),.04); side(circ(.55,48,x,z),.95,.02,black,(),0)
# cylinder: along x, a little tilted, in front of the arm
CY=bpy.data.objects.new('cyl',None); C.objects.link(CY); CY.location=(-16,-1.7,1.4); CY.rotation_euler=(0,rad(4.5),0); ROD=bpy.data.objects.new('rod',None); C.objects.link(ROD); ROD.parent=CY
def on(o,p): l=o.location.copy(); o.parent=p; o.location=l; return o
B=1.62
on(finish(turn([(-1,1.2),(-.9,B),(12.6,B),(12.65,B+.02)]),'barrel',iron,(0,0,0)),CY)
for x in (1.2,1.6): on(finish(turn(cham(x,x+.16,B+.07,.03)),'ring',steel),CY)
on(finish(turn([(12.4,B),(12.42,2.02),(12.5,2.08),(13.6,2.08),(13.68,2.0),(13.7,1.5),(14.0,1.42),(14.05,1.2)]),'gland',satin),CY)
for i in range(10):
    a=2*pi*i/10+.2; h=finish(extr([(.21*math.cos(pi/3*k),.21*math.sin(pi/3*k)) for k in range(6)],.26,'x'),'gb',polish,(13.68,1.74*math.cos(a),1.74*math.sin(a)),.02,2); on(h,CY)
on(finish(turn([(13.98,1.02),(14.0,1.16),(14.22,1.16),(14.24,1.0)]),'seal',rubber),CY)
rodl=on(finish(turn([(-3,.92),(19,.92),(19.02,.9)]),'rodbar',chrome),ROD)
on(finish(turn([(18.8,.92),(18.9,1.12),(19.7,1.12),(19.9,1.0)]),'collar',satin),ROD)
EX=21.6; e=finish(extr(circ(1.95,96,EX,0),1.9,'z',(circ(.98,64,EX,0),)),'eye',satin,(0,.95,0),.09,3,False,RX); on(e,ROD); on(finish(extr(circ(1.02,64,EX,0),2.3,'z',(circ(.80,64,EX,0),)),'bush',bronze,(0,1.15,0),.04,3,False,RX),ROD)
on(finish(extr(circ(.80,64,EX,0),2.7),'pin',polish,(0,1.35,0),.08,3,False,RX),ROD)
k=finish(extr(rr(1.5,.62,.2,6,EX,0),.16),'keeper',steel,(0,-1.36,0),.03,2,False,RX); on(k,ROD)
for dx in (-.45,.45): on(finish(extr([(EX+dx+.17*math.cos(pi/3*i),.17*math.sin(pi/3*i)) for i in range(6)],.16),'kb',polish,(0,-1.50,0),.02,2,False,RX),ROD)
# graduated ring on the eye: the same black dial the hinge has
on(finish(extr(circ(1.80,160,EX,0),.10,'z',(circ(1.33,128,EX,0),)),'dialring',mat('dialblk',(.012,.013,.014),.36,.2,bump=.05,scale=6),(0,-.93,0),.018,3,False,RX),ROD)
on(finish(extr(circ(1.335,160,EX,0),.16,'z',(circ(1.24,128,EX,0),)),'lip',polish,(0,-.93,0),.02,3,False,RX),ROD)
# hoses
def tube(pts,r,m,p=None):
    cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=8; sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=4; cu.resolution_u=24
    for q,c in zip(sp.points,pts): q.co=(*c,1)
    cu.materials.append(m); o=bpy.data.objects.new('h',cu); C.objects.link(o); o.parent=p; return o
for i,(x,zz) in enumerate(((11.2,0),(9.9,.0))):
    on(finish(extr([(.42*math.cos(pi/3*k),.42*math.sin(pi/3*k)) for k in range(6)],.7),'fit',polish,(x,-.35+i*.1,B-.1),.04,2),CY); on(finish(turn([(-.35,.30),(-.3,.36),(.3,.36),(.35,.30)]),'fit2',brass:=bronze,(x-.35,-.35+i*.1,B+.85),),CY)
    tube([(x-.3,-.35+i*.1,B+.85),(x-1.6,-.35+i*.1,B+.95),(x-4,-.2+i*.2,B+1.5+i*.2),(x-8,.2+i*.3,B+1.2),(x-13,.6+i*.3,B+.8),(x-20,1,B+.8)],.33,hose,CY)
finish(extr([(-120,-120),(120,-120),(120,120),(-120,120)],-.1),'floor',floor,(0,0,-9))
strip=area('strip',(0,-6,12),(0,0,0),3,16,1); rim=area('rim',(0,16,9),(0,0,0),50,3,1,(.86,.93,1)); low=area('low',(0,-14,-7),(0,0,0),40,3,1,(1,.93,.85)); top=area('top',(0,-2,22),(0,0,0),40,6,1)
cy_.max_bounces=6; cy_.glossy_bounces=4; cy_.adaptive_threshold=.05

from bpy_extras.object_utils import world_to_camera_view
sm=lambda t:(lambda t:t*t*(3-2*t))(max(0,min(1,t))); lerp=lambda a,b,t:a+(b-a)*t
NA,NB=24,26; REAR=1.95
def eye(): bpy.context.view_layer.update(); return ROD.matrix_world@Vector((EX,-.985,0))
def setup(i,tall):
    u=min(1,i/(NA-1)); s=sm(u); ROD.location=(-4.4+5.6*s,0,0); cam.data.shift_x=cam.data.shift_y=0; cd.lens=42; cd.sensor_width=36
    if tall: t=Vector((-.6+3*s,-.5,-3.2)); c=Vector((5+3*s,-24,2.8)); cd.sensor_fit='VERTICAL'; cd.sensor_height=36*1.02
    else: t=Vector((3.4+2.2*s,-.5,-1.9)); c=Vector((9.5+3.0*s,-24,3.2)); cd.sensor_fit='HORIZONTAL'
    q0=(t-c).to_track_quat('-Z','Y'); cam.location=c; cam.rotation_euler=q0.to_euler(); E=eye(); v=max(0,(i-(NA-1))/NB); g=sm(v)
    aim(strip,(-14+30*u,-7,11),(-10+26*u,0,1)); strip.data.energy=2600; aim(rim,(0,15,10),(2,0,1)); rim.data.energy=5200; aim(low,(6,-15,-8),(4,0,0)); low.data.energy=520; aim(top,(2,-3,20),(2,0,0)); top.data.energy=1500
    foc=ROD.matrix_world@Vector((17,-.9,0)); fs=.09
    if v>0:
        p0=world_to_camera_view(S,cam,E); r0=REAR*42/((36*1.02*9/16 if tall else 36)*(E-c).length); q1=(.5,1-.11) if tall else (-18/177.78,.5); r1=.60 if tall else 72.3/177.78
        r=math.exp(lerp(math.log(r0),math.log(r1),g)); dist=REAR*42/((36*1.02*9/16 if tall else 36)*r); d0=(c-E).normalized(); d=d0.lerp(Vector((0,-1,0)),sm(v*1.25)).normalized(); cam.location=E+d*dist
        qf=Vector((0,1,0)).to_track_quat('-Z','Y'); cam.rotation_euler=q0.slerp(qf,sm(v*1.25)).to_euler(); bpy.context.view_layer.update()
        p=world_to_camera_view(S,cam,E); want=(lerp(p0.x,q1[0],g),lerp(p0.y,q1[1],g)); asp=9/16
        cam.data.shift_x=(p.x-want[0])*(asp if tall else 1); cam.data.shift_y=(p.y-want[1])*(1 if tall else asp)
        foc=foc.lerp(E,sm(v*2.5)); fs=lerp(.09,.22,g); k=1-sm(v*1.15)
        # the arm falls into the dark, a long softbox rakes the ring
        strip.data.energy=lerp(0,2600,k); rim.data.energy=lerp(500,5200,k); low.data.energy=lerp(150,520,k); top.data.energy=lerp(200,1500,k)
        aim(kl,E+Vector(KL[0] if not tall else KL[1]),E); kl.data.energy=lerp(0,KE,1-k); aim(kr,E+Vector(KL[2]),E); kr.data.energy=lerp(0,KE*.35,1-k)
    else: kl.data.energy=kr.data.energy=0
    bpy.context.view_layer.update(); cd.dof.focus_distance=abs((cam.matrix_world.inverted()@foc).z); cd.dof.aperture_fstop=fs
def corners():
    bpy.context.view_layer.update(); E=eye(); a=REAR; return [round(x,5) for p in ((-a,a),(a,a),(a,-a),(-a,-a)) for v in (world_to_camera_view(S,cam,E+Vector((p[0],0,p[1]))),) for x in (v.x,1-v.y)]
kl=area('kl',(0,0,0),(0,0,1),7,3,1); kr=area('kr',(0,0,0),(0,0,1),5,1.2,1,(1,.8,.6)); KL=[(4.6,-9,5.2),(3.4,-9,-5),(5,-4,-6)]; KE=float(os.environ.get('KE',900))
dialc=bpy.data.collections.new('dialc')
for o in bpy.data.objects:
    if o.type=='MESH' and o.name.split('.')[0] in ('eye','dialring','lip','bush','pin','keeper','kb'): dialc.objects.link(o)
for l in (kl,kr): l.light_linking.receiver_collection=dialc
if __name__=='__main__':
    a=dict(x.split('=') for x in sys.argv[1:]); W0,H0=map(int,a['size'].split('x')); R.resolution_x=W0; R.resolution_y=H0; cy_.samples=int(a.get('spp',12)); tall=H0>W0; os.makedirs(a['out'],exist_ok=True)
    if 'threads' in a: R.threads_mode='FIXED'; R.threads=int(a['threads'])
    if 'meta' in a:
        J=[]
        for i in range(NA+NB): setup(i,tall); J.append(corners())
        json.dump(J,open(a['meta'],'w')); sys.exit()
    for i in (range(NA+NB) if a['f']=='all' else map(int,a['f'].split(','))):
        fp=f"{a['out']}/{i:03d}.png"
        if os.path.exists(fp): continue
        setup(i,tall); R.filepath=fp; bpy.ops.render.render(write_still=True)
