import sys,json
from playwright.sync_api import sync_playwright
URL=sys.argv[1];AX='/tmp/axe/node_modules/axe-core/axe.min.js'
RUN='''async()=>{const r=await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,help:v.help,ex:v.nodes.slice(0,2).map(n=>n.target.join(" ").slice(0,70)+" :: "+(n.any[0]?n.any[0].message:"").slice(0,90))}))}'''
res={};screens=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in('dark','light'):
        ctx=b.new_context(viewport={'width':390,'height':800},color_scheme=scheme);pg=ctx.new_page();pg.goto(URL);pg.wait_for_timeout(3600);pg.click('#welcome button');pg.wait_for_timeout(500);pg.add_script_tag(path=AX)
        def audit(tag):
            global screens;screens+=1;res[f'{scheme}/{tag}']=pg.evaluate(RUN)
        audit('main');pg.locator('#tabs button').nth(1).click();pg.wait_for_timeout(300);audit('captions');pg.locator('#tabs button').nth(0).click()
        pg.locator('button',has_text='Templates').filter(has_not_text='Text').last.click();pg.get_by_role('button',name='Quote card',exact=True).click();pg.wait_for_timeout(500)
        pg.evaluate('(()=>{const c=S.tracks.flatMap(t=>t.clips)[0];S.sel={clipId:c.id};buildTabs()})()')
        for i in range(pg.locator('#tabs button').count()):
            pg.locator('#tabs button').nth(i).click();pg.wait_for_timeout(250);audit(f'clip-tab{i}')
        for sel,tag in(('#btnProjects','projects'),('#btnExport','export')):
            pg.click(sel);pg.wait_for_timeout(300);audit(tag);pg.evaluate('document.querySelectorAll(".open").forEach(e=>e.classList.remove("open"))')
        pg.click('#btnMore');pg.click('#btnAbout');pg.wait_for_timeout(300);audit('about');ctx.close()
    b.close()
agg={}
for k,vs in res.items():
    for v in vs:
        a=agg.setdefault(v['id'],{'impact':v['impact'],'help':v['help'],'where':[],'n':0,'ex':v['ex']});a['where'].append(k);a['n']+=v['n']
print('screens audited',screens,'| rules violated',len(agg))
for i,a in sorted(agg.items(),key=lambda x:-x[1]['n']):print(' ',i,a['impact'],'nodes',a['n'],'|',a['help'][:55],'|',a['where'][:3]);print('     e.g.',a['ex'][0][:160])
