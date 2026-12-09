from playwright.sync_api import sync_playwright
import sys,random,os
URL=sys.argv[1];W=int(sys.argv[2]);random.seed(int(sys.argv[3]))
BAD=('Export','Record','Camera','Import','Slideshow','Projects','⋯','Add sample','Stop','Close','Start','Delete project','Tap a file')
errs=[];steps=0;state_bad=[]
CHK='''()=>{const bad=[];for(const t of S.tracks)for(const c of t.clips){for(const k of["start","dur"])if(!isFinite(c[k]))bad.push(c.id+":"+k+"="+c[k]);if(c.dur<=0)bad.push(c.id+":dur<=0");if(c.start<0)bad.push(c.id+":start<0");if(c.in!==undefined&&!isFinite(c.in))bad.push(c.id+":in")}if(!isFinite(S.t))bad.push("S.t");return bad}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':W,'height':800},color_scheme=os.environ.get('SCHEME','dark'),has_touch=bool(os.environ.get('TOUCH')),is_mobile=bool(os.environ.get('TOUCH')));pg=ctx.new_page();cur=['load']
    dump=[]
    def onerr(e):
        errs.append((cur[0],str(e)[:150]))
        if not dump:
            try:dump.append(pg.evaluate('JSON.stringify({clips:S.tracks.flatMap(t=>t.clips.map(c=>[t.kind,c.kind,c.mediaId,(S.media[c.mediaId]||{}).type,(S.media[c.mediaId]&&S.media[c.mediaId].el&&S.media[c.mediaId].el.constructor.name)])),media:Object.entries(S.media).map(([k,m])=>[k,m.type,m.el&&m.el.constructor.name])})'))
            except Exception as ex:dump.append('dump failed '+str(ex)[:60])
    pg.on('pageerror',onerr)
    pg.goto(URL);pg.wait_for_timeout(3700);pg.click('#welcome button')
    pg.get_by_role('button',name='Add sample clip').click();pg.wait_for_timeout(8500)
    pg.evaluate('(()=>{const id=Object.keys(S.media)[0];addClipToTimeline(id);addClipToTimeline(id);const c=S.tracks.flatMap(t=>t.clips)[0];S.sel={clipId:c.id};buildTabs()})()')
    if os.environ.get('LANGSEL'):pg.evaluate('lg=>{const s=document.getElementById("lsel");s.value=lg;s.dispatchEvent(new Event("change",{bubbles:true}))}',os.environ['LANGSEL']);pg.wait_for_timeout(1200)
    keys=['s','m','l','Delete','Control+z','Control+Shift+z','ArrowLeft','ArrowRight','Space','Alt+ArrowRight','Alt+ArrowDown','Alt+ArrowUp','Alt+BracketRight','Alt+BracketLeft','Control+Alt+ArrowRight','Shift+ArrowRight']
    for i in range(int(os.environ.get('STEPS',260))):
        r=random.random();steps+=1
        try:
            if r<0.30:
                cur[0]=f'key#{i}';k=random.choice(keys)
                if k.startswith('Alt') or k.startswith('Control+Alt'):
                    pg.evaluate('(()=>{const e=document.querySelector(".clip[data-cid]");if(e)e.focus()})()')
                pg.keyboard.press(k)
            elif r<0.62:
                cur[0]=f'btn#{i}';els=pg.locator('#tabBody button:visible, #tabs button:visible, #transport button:visible, #tools button:visible')
                n=els.count()
                if n:
                    el=els.nth(random.randrange(n));t=(el.inner_text(timeout=300) or '').strip();cur[0]=f'btn#{i}:{t[:18]}'
                    if not any(x in t for x in BAD):el.click(timeout=700,force=True)
            elif r<0.88:
                cur[0]=f'slider#{i}';els=pg.locator('#tabBody input[type=range]:visible');n=els.count()
                if n:
                    el=els.nth(random.randrange(n));v=random.choice(['min','max','mid','rand'])
                    el.evaluate('(e,v)=>{const mn=+e.min||0,mx=+e.max||100;e.value=v==="min"?mn:v==="max"?mx:v==="mid"?(mn+mx)/2:mn+Math.random()*(mx-mn);e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}',v)
            else:
                cur[0]=f'tab#{i}';ts=pg.locator('#tabs button');n=ts.count()
                if n:ts.nth(random.randrange(n)).click(timeout=700)
            pg.evaluate('document.querySelectorAll(".mx.open,#pmod.open,#xmodal.open,#about.open,#morePop.open").forEach(e=>e.classList.remove("open"))')
            if i%10==0:
                bad=pg.evaluate(CHK)
                if bad:state_bad.append((cur[0],bad[:3]));pg.evaluate('(()=>{})()')
        except Exception as e:pass
    final=pg.evaluate(CHK)
    SIG='()=>JSON.stringify(S.tracks.map(t=>({k:t.kind,l:t.label,c:t.clips.map(c=>c)})))'
    pg.evaluate('saveProjectNow()');before=pg.evaluate(SIG);nb=pg.evaluate('S.tracks.reduce((a,t)=>a+t.clips.length,0)')
    pg.reload();pg.wait_for_timeout(5000);after=pg.evaluate(SIG);na=pg.evaluate('S.tracks.reduce((a,t)=>a+t.clips.length,0)')
    print('PERSIST clips before/after reload:',nb,na,'| identical:',before==after)
    if nb!=na:
        import json
        kb=[(c['kind'],c.get('mediaId'),c.get('name')) for t in json.loads(before) for c in t['c']];ka=[(c['kind'],c.get('mediaId'),c.get('name')) for t in json.loads(after) for c in t['c']]
        print('  lost:',[x for x in kb if x not in ka],'| media types before reload were saved as meta')
    if before!=after:
        import json
        B=json.loads(before);A=json.loads(after)
        for ti,(tb,ta) in enumerate(zip(B,A)):
            for cb,ca in zip(tb['c'],ta['c']):
                d={k:(cb.get(k),ca.get(k)) for k in set(cb)|set(ca) if cb.get(k)!=ca.get(k)}
                if d:print('  DIFF track',ti,'clip',cb.get('kind'),str(d)[:200]);break
    b.close()
seen={}
for t,m in errs:seen.setdefault(m,[]).append(t)
print('W',W,'steps',steps,'| distinct runtime errors',len(seen),'| bad-state snapshots',len(state_bad),'| final bad',final[:3])
for m,ts in list(seen.items())[:8]:print('  ERR',m,'| first at',ts[0],'x',len(ts))
for s in state_bad[:5]:print('  STATE',s)
print('DUMP',dump[:1])
