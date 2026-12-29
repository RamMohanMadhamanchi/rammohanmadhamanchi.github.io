# frames -> packs the page loads. Missing frames borrow the nearest one, so this can run mid-render.
import json,os,io,base64,sys; from PIL import Image
P='pub/film'; e64=lambda b:base64.b64encode(b).decode()
def enc(fp,size=None,q=80):
    im=Image.open(fp).convert('RGB'); im=im.resize(size,Image.LANCZOS) if size and im.size!=size else im; b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=4); return b.getvalue()
def near(fs,i): return min(fs,key=lambda j:abs(j-i))
film=json.loads(open('site/film.js').read().split('=',1)[1].strip().rstrip(';')); n=film['shots']; N=sum(n.values()); E=N-n['e']; S=9
order=list(range(S,S+12))+[E-1]
for st in (12,6,3,1): order+=[i for i in range(S,N,st) if i not in order]
order=list(dict.fromkeys(order))
NAMES=[c+f'{i:03d}' for c in 'abcde' for i in range(n[c])]; fresh=0
def frame(k,i):
    global fresh; f=f'out/{"wf" if k=="w" else "tf"}/{NAMES[i]}.png'
    if os.path.exists(f): fresh+=1; return enc(f)
    return open(f'site/{k}/{i:03d}.webp','rb').read()
M=len(order); cut=[0,24]+[24+(M-24)*k//5 for k in range(1,6)]
for k in 'wt':
    for c in range(6): json.dump([[i,e64(frame(k,i))] for i in order[cut[c]:cut[c+1]]],open(f'{P}/{k}{c}.json','w'),separators=(',',':'))
    L=[f'out/lf/{k}{j}.png' if os.path.exists(f'out/lf/{k}{j}.png') else f'out/lights/{k}{j}.png' for j in range(4)]; have=[f for f in L if os.path.exists(f)] 
    for j in range(4): open(f'{P}/{k}-light{j}.webp','wb').write(enc(L[j] if L[j] in have else f'out/{"wide" if k=="w" else "tall"}/a00{2*j+1}.png'))
    hi=f'out/lf/{k}4.png'; open(f'{P}/{k}-light4.webp','wb').write(enc(hi,None,86) if os.path.exists(hi) else open(f'site/{k}/009.webp','rb').read())
    d={'w':'out/rw2','t':'out/rt7'}[k]; fs=sorted(int(f[:3]) for f in os.listdir(d) if f.endswith('.png')); at=json.load(open({'w':'dw.json','t':'dt.json'}[k])); full={'w':'out/rwf/049.png','t':'out/rtf/049.png'}[k]
    F=[enc(full,None,86) if i==49 and os.path.exists(full) else enc(f'{d}/{near(fs,i):03d}.png') for i in range(50)]
    json.dump(dict(at=at,f=[e64(b) for b in F[:24]]),open(f'{P}/r{k}-a.json','w'),separators=(',',':')); json.dump(dict(f=[e64(b) for b in F[24:]]),open(f'{P}/r{k}-b.json','w'),separators=(',',':'))
    print(k,'arm frames',len(fs),'final still',os.path.exists(full),'lights',len(have))
    film.setdefault('load',{})[k]=[os.path.getsize(f'{P}/{k}-light{j}.webp') for j in range(5)]+[os.path.getsize(f'{P}/{k}{c}.json') for c in (0,1)]
print('refined frames',fresh); open('pub/film.js','w').write('export const film='+json.dumps(film,separators=(',',':'))+';\n')
