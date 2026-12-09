from playwright.sync_api import sync_playwright
import sys,collections
URL=sys.argv[1];W=int(sys.argv[2]);LANGS=sys.argv[3].split(',')
JS='''()=>{const out=[];const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight*3};
for(const e of document.querySelectorAll("button,select,label,.muted,#tabs button,.row>div")){if(!vis(e))continue;const cs=getComputedStyle(e);
 if(e.scrollWidth>e.clientWidth+2&&(cs.overflowX==="hidden"||cs.textOverflow==="ellipsis"||cs.overflowX==="clip"))out.push(["clip",(e.id||e.textContent.trim()).slice(0,26),e.scrollWidth,e.clientWidth]);
 const r=e.getBoundingClientRect();if(r.right>innerWidth+1&&!e.closest("#timeline,#tl,.tlwrap,#transport,#tools,#tabs"))out.push(["offscreen",(e.id||e.textContent.trim()).slice(0,26),Math.round(r.right),innerWidth]);}
return [document.documentElement.scrollWidth>innerWidth+1,out]}'''
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':W,'height':800});pg=ctx.new_page()
    pg.goto(URL);pg.wait_for_timeout(3700);pg.click('#welcome button');pg.wait_for_timeout(300)
    pg.locator('button',has_text='Templates').filter(has_not_text='Text').last.click();pg.locator('#tabBody button').nth(5).click();pg.wait_for_timeout(300)
    pg.evaluate('(()=>{const c=S.tracks.flatMap(t=>t.clips)[0];if(c){S.sel={clipId:c.id};buildTabs()}})()')

    for lg in LANGS:
        pg.evaluate('lg=>{const s=document.getElementById("lsel");s.value=lg;s.dispatchEvent(new Event("change",{bubbles:true}))}',lg);pg.wait_for_timeout(900);res=[]
        for k in range(pg.locator('#tabs button').count()):
            pg.locator('#tabs button').nth(k).click();pg.wait_for_timeout(150);r=pg.evaluate(JS);res.append(r)
        ov=any(r[0] for r in res);items=collections.OrderedDict()
        for r in res:
            for it in r[1]:items[(it[0],it[1])]=it
        print(f'{lg:4s} page-overflow:{ov} issues:{len(items)}',[f'{a[0]}:{a[1]}({a[2]}/{a[3]})' for a in list(items.values())[:4]])
    b.close()
