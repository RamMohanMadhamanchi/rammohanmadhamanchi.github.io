# A laptop and the hinge that opens it. Units are centimetres. X along the hinge, -Y towards the person, Z up.
import bpy, bmesh, math, json, sys, os
from mathutils import Vector, Matrix, Euler
pi=math.pi; rad=math.radians
AX=Vector((0,10.95,.80)); W=31.0; HX=10.2          # hinge line, laptop width, hinge offset
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
# ------------------------------------------------------------------ materials
def mat(name,col,rough=.3,metal=1.,aniso=0.,brush=None,bump=.0,scale=40.,emit=None,coat=0.,var=.08):
    m=bpy.data.materials.new(name); 
    if not m.node_tree: m.use_nodes=True
    n=m.node_tree.nodes; l=m.node_tree.links; b=next(x for x in n if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Anisotropic'].default_value=aniso; b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=(*emit[0],1); b.inputs['Emission Strength'].default_value=emit[1]
    if bump or var:
        tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); nz=n.new('ShaderNodeTexNoise'); mp.inputs['Scale'].default_value=brush or (1,1,1); nz.inputs['Scale'].default_value=scale; nz.inputs['Detail'].default_value=6
        l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],nz.inputs['Vector'])
        r=n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.3; r.inputs['From Max'].default_value=.7; r.inputs['To Min'].default_value=max(.03,rough-var); r.inputs['To Max'].default_value=rough+var; l.new(nz.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs['Roughness'])
        if bump: bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.004; l.new(nz.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
    return m
RING=(40,1,1); LONG=(.6,30,30)
shell=mat('shell',(.085,.09,.10),.36,1,bump=.12,scale=60,var=.03); shell2=mat('shell2',(.06,.064,.072),.42,1,bump=.1,scale=60,var=.03)
FINE=(150,1.6,1.6); steel=mat('steel',(.62,.63,.65),.19,1,.5,FINE,.09,5,var=.035); knurlm=mat('knurlm',(.60,.61,.63),.16,1,var=.012,scale=30); satin=mat('satin',(.42,.43,.45),.28,1,.4,FINE,.07,5,var=.03); polish=mat('polish',(.78,.79,.8),.07,1,var=.03,scale=8); black=mat('black',(.018,.019,.021),.36,.7,bump=.05,scale=160,var=.02); bronze=mat('bronze',(.72,.36,.15),.2,1,.4,FINE,.08,5,var=.035)
spring=mat('spring',(.55,.56,.58),.13,1,var=.05,scale=14); key=mat('key',(.012,.013,.015),.5,0,bump=.08,scale=90,var=.04); glass=mat('glass',(.004,.004,.005),.09,0,var=.0,coat=.5); legend=mat('legend',(.5,.52,.55),.5,0,var=0,emit=((.75,.85,1),0.)); tick=mat('tick',(.85,.86,.87),.5,0,var=0); floor=mat('floor',(.006,.0065,.0075),.24,0,var=.05,scale=.25); rubber=mat('rubber',(.01,.01,.01),.7,0,var=0)
scr=bpy.data.materials.new('screen'); scr.use_nodes=True; nt=scr.node_tree; nt.nodes.clear(); em=nt.nodes.new('ShaderNodeEmission'); gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.08; gl.inputs['Color'].default_value=(.045,.045,.05,1); ad=nt.nodes.new('ShaderNodeAddShader'); o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0],ad.inputs[0]); nt.links.new(gl.outputs[0],ad.inputs[1]); nt.links.new(ad.outputs[0],o.inputs[0]); em.inputs['Color'].default_value=(.90,.94,1,1); em.inputs['Strength'].default_value=0
# ------------------------------------------------------------------ geometry
LID=bpy.data.objects.new('lid',None); C.objects.link(LID); LID.location=AX
def finish(bm,name,m,loc=(0,0,0),bev=0.,seg=3,lid=False,rot=None,sharp=32):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    me.set_sharp_from_angle(angle=rad(sharp)); o=bpy.data.objects.new(name,me); C.objects.link(o)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=rad(35); b.harden_normals=True
    if lid: o.parent=LID; o.location=Vector(loc)-AX
    else: o.location=loc
    if rot: o.rotation_euler=rot
    return o
def extr(pts,h,axis='z',holes=()):   # extrude an outline (list of 2d points)
    bm=bmesh.new(); f=[bm.verts.new((x,y,0)) for x,y in pts]
    if holes:
        es=[bm.edges.new((f[i],f[(i+1)%len(f)])) for i in range(len(f))]
        for H in holes: g=[bm.verts.new((x,y,0)) for x,y in H]; es+=[bm.edges.new((g[i],g[(i+1)%len(g)])) for i in range(len(g))]
        fs=[x for x in bmesh.ops.triangle_fill(bm,edges=es,use_beauty=True)['geom'] if isinstance(x,bmesh.types.BMFace)]
        bmesh.ops.dissolve_limit(bm,angle_limit=.01,verts=bm.verts,edges=bm.edges) if False else None
    else: fs=[bm.faces.new(f)]
    r=bmesh.ops.extrude_face_region(bm,geom=fs); bmesh.ops.translate(bm,vec=(0,0,h),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)])
    if axis=='x': bmesh.ops.transform(bm,matrix=Matrix(((0,0,1,0),(1,0,0,0),(0,1,0,0),(0,0,0,1))),verts=bm.verts)   # outline in y,z ; length along x
    return bm
def rr(w,h,r,n=10,cx=0,cy=0):
    out=[]
    for qx,qy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1): a=rad(a0+90*i/n); out.append((cx+qx*(w/2-r)+r*math.cos(a),cy+qy*(h/2-r)+r*math.sin(a)))
    return out
circ=lambda r,n=96,cx=0,cy=0,a0=0:[(cx+r*math.cos(a0+2*pi*i/n),cy+r*math.sin(a0+2*pi*i/n)) for i in range(n)]
def turn(prof,n=128,groove=None):    # turned part along x: profile of (x, r)
    bm=bmesh.new(); R=[]
    for x,r in prof: R.append([bm.verts.new((x,(r+(groove(x,i/n) if groove else 0))*math.cos(2*pi*i/n),(r+(groove(x,i/n) if groove else 0))*math.sin(2*pi*i/n))) for i in range(n)])
    for a,b in zip(R,R[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bm.faces.new(R[0]); bm.faces.new(R[-1]); return bm
def cham(x0,x1,r,c=.02): return [(x0,r-c),(x0+c,r),(x1-c,r),(x1,r-c)]
def screw(x,y,z,r=.14,lid=False,up=1,m=None):   # torx head, sunk in a countersink
    star=[((r*.52+(.13*r if i%2==0 else -.05*r))*math.cos(pi*i/6),(r*.52+(.13*r if i%2==0 else -.05*r))*math.sin(pi*i/6)) for i in range(12)]
    a=finish(extr(circ(r,48),.05*up,holes=[star]),'screw',m or polish,(x,y,z-.012*up),.012,2,lid); finish(extr(circ(r*.8,24),-.02*up),'pit',black,(x,y,z),0,1,lid); return a
def boolean(o,cut): cut.hide_render=True; cut.hide_viewport=True; m=o.modifiers.new('c','BOOLEAN'); m.object=cut; m.operation='DIFFERENCE'; m.solver='EXACT'; o.modifiers.move(len(o.modifiers)-1,0)
def hinge(h):
    s=1 if h>0 else -1; X=lambda v:h+v; at=(h,AX.y,AX.z)
    P=lambda bm,n,m,lid=False,bev=0,seg=3:finish(bm,n,m,at,bev,seg,lid)
    P(turn([(-2.2,.10),(-2.15,.16),(1.62,.16),(1.64,.135),(2.12,.135),(2.18,.09)]),'shaft',polish,True)
    # fixed housing, knurled collar and degree marks
    P(turn(cham(-2.05,-1.35,.42,.03)),'house',satin); P(turn([(-1.33,.36),(-1.31,.41),(-1.05,.41),(-1.03,.36)],288,lambda x,t:(-.022 if int(t*288)%4<2 else 0) if -1.32<x<-1.04 else 0),'knurl',knurlm)
    P(turn(cham(-1.01,-.87,.42,.02)),'dial',black)
    for i in range(0,60): a=2*pi*i/60; L=.10 if i%5==0 else .055; bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Rotation(a,4,'X')@Matrix.Translation((-.87-L/2-.022,.4195,0))@Matrix.Diagonal((L,.004,.009,1))); P(bm,'tick',tick)
    foot=[(-.42,.0),(-.42,-.30),(-.30,-.42),(-1.9,-.42),(-1.9,-.02),(-.55,-.02)]; foot=[(.0,-.42),(-1.85,-.42),(-1.85,-.05),(-.62,-.05),(-.40,.12),(.0,.12)]; P(extr(foot,.66,'x'),'foot',satin,bev=.03).location=(h-2.03,AX.y,AX.z)
    # friction discs: fixed steel, turning bronze
    x=-.84
    for i in range(11):
        if i%2: n=[(r*math.cos(2*pi*k/144),r*math.sin(2*pi*k/144)) for k in range(144) for r in [.355-(.05 if k%24<5 else 0)]]; P(extr(n,.062,'x',[circ(.162,48)]),'disc',bronze,True,.008,2).location=Vector((h+x,AX.y,AX.z))-AX
        else: n=circ(.405,96)+[]; n=[(yy,zz) for yy,zz in n]; P(extr(n,.062,'x',[circ(.17,48)]),'disc',steel,False,.010,2).location=(h+x,AX.y,AX.z)
        x+=.082
    # spring, ground flat at both ends
    cu=bpy.data.curves.new('coil','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.043; cu.bevel_resolution=6; sp=cu.splines.new('POLY'); N=420; T=6.; sp.points.add(N-1)
    for i in range(N): t=i/(N-1); a=t*T*2*pi; q=min(1,max(0,(t*T-.8)/(T-1.6))); sp.points[i].co=(.13+.66*q,.285*math.cos(a),.285*math.sin(a),1)
    cu.materials.append(spring); so=bpy.data.objects.new('coil',cu); so.location=at; C.objects.link(so)
    P(turn(cham(.80,.87,.40,.012)),'washer',polish)
    # turning arm that carries the lid
    P(turn(cham(.89,1.50,.42,.03)),'barrel',satin,True); arm=[(0,.42),(-1.95,.42),(-1.95,.10),(-.60,.10),(-.40,-.08),(0,-.08)]; P(extr(arm,.57,'x'),'arm',satin,True,.03).location=Vector((h+.91,AX.y,AX.z))-AX
    # nut on a real thread
    hexa=[(.30*math.cos(pi/3*i+.3),.30*math.sin(pi/3*i+.3)) for i in range(6)]; P(extr(hexa,.2,'x',[circ(.13,48)]),'nut',polish,True,.02,3).location=Vector((h+1.58,AX.y,AX.z))-AX
    n=72; pit=.052; bm=bmesh.new(); rows=int((2.16-1.78)/pit*8); G=[]
    for j in range(rows+1): G.append([bm.verts.new((1.78+(j/8+i/n)*pit,(.128+.026*abs(((j/8)%1)*2-1))*math.cos(2*pi*i/n),(.128+.026*abs(((j/8)%1)*2-1))*math.sin(2*pi*i/n))) for i in range(n)])
    for j in range(rows):
        for i in range(n-1): bm.faces.new((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
        if j+8<=rows: bm.faces.new((G[j][n-1],G[j+8][0],G[min(j+9,rows)][0],G[j+1][n-1])) if j+9<=rows else None
    P(bm,'thread',steel,True)
    P(turn([(2.10,.10),(2.10,.15),(2.17,.15),(2.2,.11)]),'end',polish,True)
for h in (-HX,HX): hinge(h)
finish(turn(cham(-7.6,7.6,.33,.04)),'spine',shell2,AX)
for s in (-1,1): finish(turn(cham(-.12,.12,.40,.02)),'cap',steel,(s*7.68,AX.y,AX.z))
# ---------------- base
D0,D1=-10.75,10.42; cy=(D0+D1)/2; dp=D1-D0
base=finish(extr(rr(W,dp,1.1,14,0,cy),.56),'base',shell,(0,0,.22),.07,4)
KW,KH=27.6,10.6; ky=3.6; well=finish(extr(rr(KW,KH,.35,6,0,ky),.4),'well',black,(0,0,.70)); boolean(base,well); wf=finish(extr(rr(KW-.01,KH-.01,.35,6,0,ky),.01),'wellfloor',black,(0,0,.695))
pad=finish(extr(rr(12.4,7.2,.4,8,0,-6.25),.4),'padcut',black,(0,0,.74)); boolean(base,pad); finish(extr(rr(12.32,7.12,.38,8,0,-6.25),.045),'pad',shell2,(0,0,.733),.012,2)
rows=[("esc|f1|f2|f3|f4|f5|f6|f7|f8|f9|f10|f11|f12|del",[1]*14,.62),("`|1|2|3|4|5|6|7|8|9|0|-|=|back",[1]*13+[1.55],1),("tab|Q|W|E|R|T|Y|U|I|O|P|[|]|\\",[1.5]+[1]*12+[1.05],1),("caps|A|S|D|F|G|H|J|K|L|;|'|enter",[1.75]+[1]*11+[1.8],1),("shift|Z|X|C|V|B|N|M|,|.|/|shift",[2.25]+[1]*10+[2.3],1),("fn|ctrl|opt|cmd||cmd|opt|<|v|>",[1,1,1,1.25,5.6,1.25,1,.82,.82,.82],1)]
fnt=bpy.data.fonts.load(FONT) if (FONT:=os.environ.get('KEYFONT')) else None
g=.17; y=ky+KH/2-.2; un=(KH-.4-.0)/5.62; KEYS=[]
for lab,ws,hh in rows:
    labs=lab.split('|'); u=(KW-.4-g*(len(ws)-1))/sum(ws); x=-(KW-.4)/2; h=un*hh-g
    for t,w in zip(labs,ws):
        kw=u*w; finish(extr(rr(kw,h,.14,5),.11),'key',key,(x+kw/2,y-h/2,.70),.025,2)
        if t:
            tx=bpy.data.curves.new('t','FONT'); tx.body=t; tx.size=.52 if len(t)==1 else .30; tx.align_x='CENTER'; tx.align_y='CENTER'; tx.materials.append(legend); 
            if fnt: tx.font=fnt
            to=bpy.data.objects.new('t',tx); to.location=(x+kw/2,y-h/2,.812); C.objects.link(to)
        x+=kw+g
    y-=h+g
for sx in (-1,1):
    bm=bmesh.new()
    for i in range(5):
        for j in range(46): bmesh.ops.create_circle(bm,cap_ends=True,segments=10,radius=.042,matrix=Matrix.Translation((sx*(14.25+(i-2)*.2),ky-4.5+j*.2,.7815)))
    finish(bm,'grille',black)
    for fy in (-8.8,8.6): finish(extr(circ(.7,40),.22),'foot',rubber,(sx*13.3,fy,0),.05,2)
# ports on both sides
for sx in (-1,1):
    for k,(py,pw) in enumerate(((8.2,.9),(6.6,.9),(4.9,1.35))): finish(extr(rr(pw,.30,.14,6),.02,'x'),'port',black,(sx*15.5-.012,py,.5))
# small screws on the hinge feet and arms
for h in (-HX,HX):
    for dx in (-1.88,-1.53): screw(h+dx,AX.y-1.05 if dx<-1.7 else AX.y-1.05,AX.z-.05,.12)
    for dy in (-.95,-1.55): screw(h+1.195,AX.y+dy,AX.z+.42,.15,True)
# ---------------- lid
lcy=(D0+D1)/2; lid=finish(extr(rr(W,dp,1.1,14,0,lcy),.42),'lidshell',shell,(0,0,.80+.004),.09,4,True)
for h in (-HX,HX):
    c=finish(extr(rr(.66,1.8,.06,4,h+1.195,D1-.35),.6),'armcut',black,(0,0,.80+.33),0,1,True); boolean(lid,c); c2=finish(extr(rr(.72,2.0,.05,4,h-1.7,D1-.4),.5),'footcut',black,(0,0,AX.z-.06)); boolean(base,c2)
finish(extr(rr(W-.5,dp-.5,.9,12,0,lcy),.02),'glass',glass,(0,0,.788),.006,2,True)
SW,SH=28.8,18.0; scy=lcy+.55
so=finish(extr(rr(SW,SH,.35,8,0,scy),.002),'screen',scr,(0,0,.785),0,1,True)
finish(extr(circ(.07,20,0,scy-SH/2-.42),.002),'cam',shell2,(0,0,.786),0,1,True)
finish(extr([(-90,-90),(90,-90),(90,90),(-90,90)],-.1),'floor',floor)
CORN=[Vector((x,y,.785))-AX for x,y in ((-SW/2,scy+-SH/2),(SW/2,scy-SH/2),(SW/2,scy+SH/2),(-SW/2,scy+SH/2))]   # top-left, top-right, bottom-right, bottom-left once open
# ------------------------------------------------------------------ light
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.02,.022,.027,1); bg.inputs[1].default_value=.12
def area(name,loc,look,sx,sy,power,col=(1,1,1)):
    l=bpy.data.lights.new(name,'AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=power; l.color=col; o=bpy.data.objects.new(name,l); C.objects.link(o); aim(o,loc,look); o.visible_camera=False; return o
def aim(o,loc,look): o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
cd=bpy.data.cameras.new('cam'); cam=bpy.data.objects.new('cam',cd); C.objects.link(cam); S.camera=cam; cd.sensor_width=36; cd.dof.use_dof=True; cd.clip_start=.02; cd.clip_end=400
# ------------------------------------------------------------------ render settings
R=S.render; S.render.engine='CYCLES'; cy_=S.cycles; cy_.device='CPU'; cy_.use_adaptive_sampling=True; cy_.adaptive_threshold=.03; cy_.use_denoising=True; cy_.denoiser='OPENIMAGEDENOISE'; cy_.max_bounces=7; cy_.glossy_bounces=5; cy_.diffuse_bounces=2; cy_.caustics_reflective=False; cy_.caustics_refractive=False; cy_.sample_clamp_indirect=6
R.use_persistent_data=True; R.film_transparent=False; R.image_settings.file_format='PNG'; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'
