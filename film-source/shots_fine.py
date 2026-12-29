import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'scene_fine.py')).read())
from bpy_extras.object_utils import world_to_camera_view
key_l=area('key',(0,0,30),(0,0,0),8,34,1); rim=area('rim',(0,30,12),(0,8,0),44,3,1,(.86,.93,1)); edge=area('edge',(-30,0,14),(0,0,2),3,34,1,(1,.94,.86)); far=area('far',(-36,26,20),(0,0,1),26,20,1,(.88,.94,1)); strip=area('strip',(0,12,3),(0,11,1),.5,7,1)
sm=lambda t:(lambda t:t*t*(3-2*t))(max(0,min(1,t))); lerp=lambda a,b,t:a+(b-a)*t
def spline(K,t):   # smooth path through keys (t, values...)
    if t<=K[0][0]: return K[0][1:]
    for i in range(len(K)-1):
        if t<=K[i+1][0]:
            a,b=K[i],K[i+1]; p=K[max(0,i-1)]; n=K[min(len(K)-1,i+2)]; h=b[0]-a[0]; u=(t-a[0])/h; out=[]
            for c in range(1,len(a)):
                ma=(b[c]-p[c])/(b[0]-p[0]) if i>0 else 0; mb=(n[c]-a[c])/(n[0]-a[0]) if i+2<len(K) else 0
                out.append((2*u**3-3*u*u+1)*a[c]+(u**3-2*u*u+u)*h*ma+(-2*u**3+3*u*u)*b[c]+(u**3-u*u)*h*mb)
            return out
    return K[-1][1:]
H=Vector((HX,AX.y,AX.z)); SHOTS=dict(a=20,b=18,c=18,d=84,e=22); OPEN=110
def setup(shot,u,tall=False):   # u from 0 to 1 inside the shot
    lens=50; f=4.; on=0.; th=0.
    for l in (key_l,rim,edge,strip,far): l.data.energy=0
    if shot=='a':   # light finds the metal
        c=H+Vector((-1.6+.5*u,3.1,1.25)); t=H+Vector((-1.25+.5*u,0,.02)); lens=92; f=2.6; x=lerp(-4.2,3.6,u); aim(strip,H+Vector((x,2.2,3.2)),H+Vector((x*.4,0,0))); strip.data.size=.7; strip.data.size_y=5; strip.data.energy=150*sm(u*5); aim(rim,H+Vector((0,-3,5)),H); rim.data.size=9; rim.data.size_y=.5; rim.data.energy=26*sm((u-.25)*2); foc=H+Vector((-1.1+.4*u,.38,.12))
    elif shot=='b': # discs and spring begin to turn
        th=lerp(0,26,sm(u)); c=H+Vector((1.9-.5*u,2.1,1.55)); t=H+Vector((.12-.12*u,0,.0)); lens=78; f=2.8; aim(strip,H+Vector((-2.5+1.2*u,2.6,3.4)),H); strip.data.size=1.2; strip.data.size_y=5; strip.data.energy=150; aim(rim,H+Vector((1.5,-3.5,4)),H); rim.data.size=8; rim.data.size_y=.7; rim.data.energy=70; aim(edge,H+Vector((5,3,.6)),H); edge.data.size=1; edge.data.size_y=3; edge.data.energy=40; foc=H+Vector((.15,.33,.2))
    elif shot=='c': # nut and thread
        th=lerp(20,58,u); c=H+Vector((3.9,1.5-.3*u,.75+.35*u)); t=H+Vector((1.55,-.05,.08)); lens=74; f=2.8; aim(strip,H+Vector((3.4,-1.0+1.4*u,3.6)),H+Vector((1.6,0,0))); strip.data.size=1; strip.data.size_y=5; strip.data.energy=130; aim(edge,H+Vector((4.8,4,-.1)),H+Vector((1.5,0,0))); edge.data.size=1.2; edge.data.size_y=3; edge.data.energy=60; aim(rim,H+Vector((-1,-3,4.5)),H); rim.data.size=8; rim.data.size_y=.6; rim.data.energy=60; foc=H+Vector((1.85,.12,.1))
    else:
        k=dict(d=u,e=1.)[shot]; th=lerp(40,OPEN,sm(k/.74)); k2=k
        P=[(0,14.6,14.6,2.5, 10.3,10.95,.9,62),(.16,17.5,17.5,4.0,9.6,10.9,1.3,56),(.40,33,19,10,5.0,10.0,4.2,44),(.62,37,-22,17,1.2,6.6,7.4,42),(.83,14,-46,18,.2,7.0,8.4,42),(1.0,0,-50,17.5,0,7.6,7.9,42)]
        v=spline(P,k2); c=Vector(v[:3]); t=Vector(v[3:6]); lens=v[6]; f=lerp(4,9,sm(k*3)); on=sm((k-.46)/.15)
        g=sm((k-.05)/.4); aim(strip,H+Vector((1.5,2.4,4)),H); strip.data.size=1; strip.data.size_y=6; strip.data.energy=120*(1-g)
        aim(key_l,(-4,6,34),(0,2,0)); key_l.data.size=10; key_l.data.size_y=40; key_l.data.energy=lerp(500,6500,g)
        aim(rim,(0,40,16),(0,8,4)); rim.data.size=60; rim.data.size_y=3; rim.data.energy=lerp(1500,7500,g); aim(edge,(36,6,9),(6,4,3)); edge.data.size=2.2; edge.data.size_y=30; edge.data.energy=lerp(300,3200,g)*(1+1.6*sm((k-.3)/.12)*(1-sm((k-.58)/.12)))
        fz=sm((k-.3)/.25); aim(far,(-37,lerp(6,-12,fz),lerp(13,20,fz)),(2,-3,1)); far.data.energy=10000*fz*(1-.55*sm((k-.75)/.25)); rim.data.energy*=1-.45*fz
        foc=H.lerp(Vector((0,9,7)),sm(k*2.2))
        if shot=='e': # straight on, into the screen
            a=rad(OPEN); n=Vector((0,-math.sin(a),-math.cos(a))); m=Matrix.Rotation(-a,4,'X'); mid=AX+m@((CORN[0]+CORN[2])/2); e=u*u*(3-2*u); near=SW*.5/(18/42)*.94; p1=mid+n*near; c0=c.copy(); t0=t.copy(); e2=sm(u*1.15); c=c0.lerp(p1,e2); t=t0.lerp(mid,sm(u*1.5)); foc=mid
            for l in (key_l,rim,edge,far): l.data.energy*=1-.6*e
    if tall and shot in 'de':
        k=u if shot=='d' else 1; fa=lerp(1.,1.14,sm((k-.05)/.5)); fa=fa if shot=='d' else lerp(1.14,1.,sm(u*1.15)); c=t+(c-t)*fa
    LID.rotation_euler=(-rad(th),0,0); em.inputs['Strength'].default_value=on*1.35; bpy.data.materials['legend'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=on*.9
    cam.location=c; cam.rotation_euler=(t-c).to_track_quat('-Z','Y').to_euler(); cd.lens=lens; cd.sensor_fit='VERTICAL' if tall else 'HORIZONTAL'
    if tall: cd.sensor_height=36*.5625*(1.3 if shot in 'abc' else lerp(1.3,2.2,sm(u*2.5)) if shot=='d' else 2.2)
    d=cam.matrix_world; cd.dof.focus_distance=(foc-c).length; cd.dof.aperture_fstop=f*(.1 if shot in 'abc' else .12 if False else .1)
    return th,on
def corners():
    bpy.context.view_layer.update(); return [[round(v.x,5),round(1-v.y,5)] for v in (world_to_camera_view(S,cam,LID.matrix_world@p) for p in CORN)]
cy_.max_bounces=6; cy_.glossy_bounces=4; cy_.adaptive_threshold=.05
if __name__=='__main__':
    a=dict(x.split('=') for x in sys.argv[1:]); W0,H0=map(int,a.get('size','800x450').split('x')); R.resolution_x=W0; R.resolution_y=H0; cy_.samples=int(a.get('spp',24)); out=a['out']; os.makedirs(out,exist_ok=True); tall=H0>W0
    if 'threads' in a: R.threads_mode='FIXED'; R.threads=int(a['threads'])
    J={}
    for s in a['f'].split(','):   # e.g. a:0.5 or a:all or d:3/2 (every 2nd from 3)
        sh,q=s.split(':'); n=SHOTS[sh]; todo=[(None,float(q))] if '.' in q else [(i,i/(n-1)) for i in (range(n) if q=='all' else range(int(q.split('/')[0]),n,int(q.split('/')[1])))]
        for i,u in todo:
            if sh=='d' and i is not None and i>14: continue
            name=f"{sh}{i:03d}" if i is not None else f"{sh}{u:.2f}"; th,on=setup(sh,u,tall); J[name]=dict(on=round(on,3),c=corners()); fp=f'{out}/{name}.png'
            if 'meta' in a or os.path.exists(fp): continue
            R.filepath=fp; bpy.ops.render.render(write_still=True)
    if 'meta' in a: json.dump(J,open(a['meta'],'w'))
