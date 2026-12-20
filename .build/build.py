# Builds the offline (installable) version from ../index.html into site/
import re,os,shutil,hashlib,json
H=os.path.dirname(os.path.abspath(__file__));SRC=os.path.join(H,'..','index.html');OUT=os.path.join(H,'site')
s=open(SRC).read()
def r(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
r('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&display=swap" rel="stylesheet">',
  '''<link rel="stylesheet" href="fonts/fonts.css">
<link rel="manifest" href="manifest.json">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="مطبخي">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<script>'''+open(os.path.join(H,'shim.js')).read()+'</script>')
r('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&display=swap">\n','')
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
r("<title>برنامج طبخ</title>","<title>مطبخي</title>")
r("$('mode').textContent='أكلاتك محفوظة في حسابك وتظهر لك على أي جهاز.';","$('mode').textContent='وصفاتك محفوظة على هذا الجهاز وتعمل بدون إنترنت. احفظ «نسخة احتياطية» بين حين وآخر.';")
r("if(mode!=='db'||!myId)return toast('الإرسال يحتاج","if(window.__OFFLINE||mode!=='db'||!myId)return toast('الإرسال يحتاج")
os.makedirs(OUT,exist_ok=True)
open(os.path.join(OUT,'index.html'),'w').write(s)
if os.path.exists(os.path.join(OUT,'img')):shutil.rmtree(os.path.join(OUT,'img'))
shutil.copytree(os.path.join(H,'..','img'),os.path.join(OUT,'img'))
files=['./','index.html','manifest.json']
for d in ['img','fonts','icons']:
    for f in sorted(os.listdir(os.path.join(OUT,d))):files.append(d+'/'+f)
ver=hashlib.md5(''.join(open(os.path.join(OUT,f),'rb').read().hex()[:0]+f for f in files[1:]).encode()+s.encode()).hexdigest()[:10]
open(os.path.join(OUT,'sw.js'),'w').write(open(os.path.join(H,'sw.template.js')).read().replace('__VER__',ver).replace('__FILES__',json.dumps(files)))
open(os.path.join(OUT,'.nojekyll'),'w').write('')
print('built',ver,len(files),'files')
