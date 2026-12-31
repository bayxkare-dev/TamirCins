import sys,functools,http.server,threading,base64
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--use-gl=angle','--no-sandbox'])
    for a in sys.argv[1:]:
        g=b.new_page();g.on('pageerror',lambda e:print('ERR',e.stack[:400]))
        ep,_,f=a.partition(':');u=f'ep={ep}' if f else f'n={ep}'
        g.goto(f'http://127.0.0.1:{srv.server_port}/engine/sanat.html?{u}');g.wait_for_function('window.ready===true',timeout=60000)
        for x in (f or '0').split(','):
            open(f"ham/{'ep'+ep+'-'+x if f else ep}.png",'wb').write(base64.b64decode(g.evaluate(f'al({x})').split(',')[1]))
        g.close()
