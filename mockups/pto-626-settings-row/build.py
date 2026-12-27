"""Build the settings row mockup: the live page (site/) with mk.css and mk.js added. Usage: build.py <out folder> [site folder]"""
import re,shutil,os,base64,sys
H=os.path.dirname(os.path.abspath(__file__)); out=os.path.abspath(sys.argv[1]); B=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else os.path.join(H,'../../site')
if os.path.exists(out): sys.exit(out+' exists: give a new folder')
s=open(B+'/index.html').read()
os.makedirs(out)
s=re.sub(r'<link rel="(?:icon|apple-touch-icon|canonical)"[^>]*>\n?','',s); s=re.sub(r'<meta (?:property="og:|name="twitter:)[^>]*>\n?','',s); s=re.sub(r'<script type="application/ld\+json">.*?</script>\n?','',s,flags=re.S)
s=re.sub(r'<link rel="preload"[^>]*fonts/[^>]*>\n?','',s)
s=re.sub(r'url\(/fonts/([^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(B+'/fonts/'+m[1],'rb').read()).decode()+')',s)
s=s.replace('"/jspdf.umd.min.js"','"jspdf.umd.min.js"').replace('const THEME_DIR = "/themes/"','const THEME_DIR = "themes/"').replace('THEME_DIR = "/themes/"','THEME_DIR = "themes/"')
s=re.sub(r'<title>[^<]*</title>','<title>PTO Maxxer: settings row mockup</title><meta name="robots" content="noindex"><meta name="claude:search" content="A working mockup of the PTO Maxxer planner with its settings row redrawn as three zones (Your PTO, Auto Maxxer, Your Plan), joined bars in place of pills, submenus that show their values, and breaks drawn as solid shapes. Basic and Advanced, light and dark, with Daylight and Pool as color themes.">',s,1)
i=s.rindex('</style>'); s=s[:i+8]+'\n<style id="mk-css">'+open(H+'/mk.css').read()+'</style>'+s[i+8:]
j=s.rindex('</script>'); s=s[:j+9]+'\n<script>'+open(H+'/mk.js').read()+'</script>'+s[j+9:]
open(out+'/index.html','w').write(s); shutil.copy(B+'/jspdf.umd.min.js',out); shutil.copytree(B+'/themes',out+'/themes'); print(len(s), re.findall(r'(?:src|href)="/[^"]*"',s)[:10])
