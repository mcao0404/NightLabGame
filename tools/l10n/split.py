import re,sys,json
# split: python3 split.py split full.html slim.html blobs.json ; join: python3 split.py join slim.html blobs.json full.html
if sys.argv[1]=='split':
    s=open(sys.argv[2],encoding='utf-8').read();blobs=[]
    def f(m):
        blobs.append(m.group(0));return '@@B64_%d@@'%(len(blobs)-1)
    t=re.sub(r'[A-Za-z0-9+/=]{400,}',f,s)
    open(sys.argv[3],'w',encoding='utf-8').write(t);json.dump(blobs,open(sys.argv[4],'w'));print(len(blobs),len(t))
else:
    t=open(sys.argv[2],encoding='utf-8').read();blobs=json.load(open(sys.argv[3]))
    s=re.sub(r'@@B64_(\d+)@@',lambda m:blobs[int(m.group(1))],t)
    open(sys.argv[4],'w',encoding='utf-8').write(s);print(len(s))
