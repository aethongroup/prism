from playwright.sync_api import sync_playwright
import sys,time,json
URL=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 390
SKIP=('Export','Record','Camera','Delete','Import','Slideshow','Clear','Reset','Sample','sample','Start','Stop','Close','Projects','⋯','Delete project','Tap a file')
errs=[];clicked=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':W,'height':800},permissions=['camera','microphone'],accept_downloads=True);pg=ctx.new_page()
    cur=['load']
    pg.on('pageerror',lambda e:errs.append((cur[0],'PAGEERR',str(e)[:140])))
    pg.on('console',lambda m:errs.append((cur[0],'console',m.text[:140])) if m.type=='error' else None)
    pg.on('requestfailed',lambda r:errs.append((cur[0],'reqfail',r.url[-60:])) if 'localhost' in r.url or r.url.startswith('file') else None)
    pg.goto(URL);pg.wait_for_timeout(3700);pg.click('#welcome button')
    pg.get_by_role('button',name='Add sample clip').click();pg.wait_for_timeout(8500)
    pg.evaluate('(()=>{const id=Object.keys(S.media)[0];addClipToTimeline(id);const c=S.tracks.flatMap(t=>t.clips)[0];S.sel={clipId:c.id};buildTabs()})()')
    pg.locator('button',has_text='Templates').filter(has_not_text='Text').count()
    def sweep(tag):
        global clicked
        n=pg.locator('#tabBody button, #tabBody input[type=checkbox], #tabBody select').count()
        for i in range(n):
            try:
                el=pg.locator('#tabBody button, #tabBody input[type=checkbox], #tabBody select').nth(i)
                t=(el.inner_text(timeout=300) or '').strip()
                if any(k in t for k in SKIP):continue
                cur[0]=f'{tag}:{t[:20] or i}'
                if el.evaluate('e=>e.tagName')=='SELECT':
                    opts=el.evaluate('e=>[...e.options].map(o=>o.value)')
                    for v in opts[:6]:el.select_option(v,timeout=500);pg.wait_for_timeout(60)
                else:el.click(timeout=800,force=True)
                clicked+=1;pg.wait_for_timeout(80)
                pg.evaluate('document.querySelectorAll(".mx.open,#pmod.open,#xmodal.open,#about.open").forEach(e=>e.classList.remove("open"))')
            except Exception as e:pass
            if pg.locator('#tabs button').count()==0:errs.append((cur[0],'DOM','tabs missing'));break
    for k in range(5):
        pg.evaluate('(()=>{let c=S.tracks.flatMap(t=>t.clips).find(c=>c.kind==="video");if(!c){addClipToTimeline(Object.keys(S.media)[0]);c=S.tracks.flatMap(t=>t.clips).find(c=>c.kind==="video")}if(c){S.sel={clipId:c.id};buildTabs()}})()')
        if pg.locator('#tabs button').count()<=k:continue
        nm=pg.locator('#tabs button').nth(k).inner_text()[:8]
        pg.locator('#tabs button').nth(k).click();pg.wait_for_timeout(200)
        sweep('tab'+str(k)+'-'+nm)
    # playback and seek
    cur[0]='play';pg.keyboard.press('Space');pg.wait_for_timeout(800);pg.keyboard.press('Space')
    b.close()
seen={}
for t,k,m in errs:seen.setdefault((k,m),[]).append(t)
print('buttons/selects exercised:',clicked,'| distinct errors:',len(seen))
for (k,m),ts in list(seen.items())[:14]:print(' ',k,'|',m,'| first at',ts[0],'x',len(ts))
