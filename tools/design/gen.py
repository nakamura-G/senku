# Character design concept generator: front-view SVG illustrations, 3 styles x 4 characters.
import math
OUT='#211a24'
CH={
 'iga': dict(name='伊賀流',main='#1f2a44',main2='#2d3c5e',acc='#e0412f',acc2='#ff7a52',skin='#f6d2b8',hair='#1a1622',eye='#c0392b',metal='#cfd8e3',
             head='hood',weapon='ninjato',back='scarf',tag='赤い襟巻きの正統派。頭巾の結び目が耳のように跳ねる'),
 'koga':dict(name='甲賀流',main='#4f5a2e',main2='#68763d',acc='#f0a830',acc2='#ffd27a',skin='#eec3a0',hair='#3b2a1e',eye='#d38b1c',metal='#b9c0c7',
             head='goggle',weapon='kama',back='band',tag='ゴーグルと鉢巻、道具だらけの職人肌。鎖鎌を肩に'),
 'kuno':dict(name='くノ一',main='#3a2550',main2='#563775',acc='#ff4f8b',acc2='#ffa3c3',skin='#fbdcc8',hair='#241a33',eye='#d63a7a',metal='#e3e7ec',
             head='pony',weapon='kodachi',back='ribbon',tag='大きなリボンの高い結い髪。二刀の小太刀で舞うように戦う'),
 'taka':dict(name='鷹匠',main='#36513a',main2='#4c6f50',acc='#c8862e',acc2='#f1c27a',skin='#efc9a6',hair='#2c2420',eye='#3d8a5a',metal='#c9ced3',
             head='kasa',weapon='hawk',back='mino',tag='笠と蓑の山の忍び。籠手に相棒の鷹を乗せる'),
}
def grad(id,c1,c2,c3=None):
    s=f'<linearGradient id="{id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{c2}"/><stop offset=".55" stop-color="{c1}"/>'
    s+=f'<stop offset="1" stop-color="{c3 or shade(c1,.7)}"/></linearGradient>'
    return s
def shade(h,f):
    h=h.lstrip('#');r,g,b=int(h[0:2],16),int(h[2:4],16),int(h[4:6],16)
    return '#%02x%02x%02x'%(int(r*f),int(g*f),int(b*f))
def lite(h,f):
    h=h.lstrip('#');r,g,b=int(h[0:2],16),int(h[2:4],16),int(h[4:6],16)
    return '#%02x%02x%02x'%(int(r+(255-r)*f),int(g+(255-g)*f),int(b+(255-b)*f))
def P(d,fill,sw=3,extra=''): return f'<path d="{d}" fill="{fill}" stroke="{OUT}" stroke-width="{sw}" stroke-linejoin="round" {extra}/>'
def E(cx,cy,rx,ry,fill,sw=3,extra=''): return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" stroke="{OUT}" stroke-width="{sw}" {extra}/>'
def L(d,col=OUT,sw=2.5,extra=''): return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'

STY={ # proportions per style, in units of head height u
 'chibi': dict(heads=2.6, hw=1.08, neck=.05, torso=.62, hip=.28, sh=.5, arm=.78, aw=.18, w0=.25, w1=.2, eyes='big', lw=3.2),
 'mid':   dict(heads=4.1, hw=.98, neck=.12, torso=1.0, hip=.42, sh=.6, arm=1.28, aw=.16, w0=.23, w1=.165, eyes='mid', lw=2.9),
 'tall':  dict(heads=6.6, hw=.82, neck=.28, torso=1.75, hip=.68, sh=.86, arm=2.45, aw=.15, w0=.32, w1=.19, eyes='sharp', lw=2.4),
}
def char(key,sty,uid):
    c=CH[key];S=STY[sty];X=150;foot=505;top=62
    u=(foot-top)/S['heads'];lw=S['lw']
    hy=top+u*.5;hr=u*S['hw']*.5;hR=u*.5  # head center, half width, half height
    neckTop=top+u;torsoTop=neckTop+u*S['neck'];torsoBot=torsoTop+u*S['torso'];hipBot=torsoBot+u*S['hip']
    sh=u*S['sh']*(1.12 if key=='koga' else .86 if key=='kuno' else 1);wa=sh*(.72 if sty=='chibi' else .6);hp=sh*(.8 if sty=='chibi' else .72)
    g=[];defs=[]
    for nm,col in [('m',c['main']),('m2',c['main2']),('a',c['acc']),('s',c['skin']),('h',c['hair']),('mt',c['metal'])]:
        defs.append(grad(f'{uid}{nm}',col,lite(col,.25),shade(col,.72)))
    defs.append(f'<radialGradient id="{uid}iris" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="{lite(c["eye"],.45)}"/><stop offset=".6" stop-color="{c["eye"]}"/><stop offset="1" stop-color="{shade(c["eye"],.45)}"/></radialGradient>')
    F=lambda n:f'url(#{uid}{n})'
    legTop=hipBot-u*S['hip']*.4;legLen=foot-legTop
    # ---------- back layer
    if c['back']=='scarf':
        g.append(P(f'M{X+hr*.5},{neckTop+u*.08} C{X+sh*1.6},{neckTop+u*.4} {X+sh*1.9},{torsoBot} {X+sh*2.3},{torsoBot+u*.6} L{X+sh*1.9},{torsoBot+u*.75} C{X+sh*1.5},{torsoBot} {X+sh*1.1},{neckTop+u*.6} {X+hr*.2},{neckTop+u*.3}Z',F('a'),lw))
        g.append(P(f'M{X-hr*.3},{neckTop+u*.1} C{X-sh*1.4},{neckTop+u*.5} {X-sh*1.7},{torsoBot-u*.1} {X-sh*2.1},{torsoBot+u*.25} L{X-sh*1.8},{torsoBot+u*.4} C{X-sh*1.3},{torsoBot-u*.2} {X-sh*.9},{neckTop+u*.6} {X-hr*.1},{neckTop+u*.35}Z',F('a'),lw))
    if c['back']=='ribbon' or c['head']=='pony':
        py=top+u*.08
        g.append(P(f'M{X+hr*.2},{py} C{X+hr*2.1},{py-u*.15} {X+hr*2.0},{py+u*1.4} {X+hr*1.25},{py+u*2.6} C{X+hr*1.6},{py+u*1.5} {X+hr*1.1},{py+u*.5} {X-hr*.1},{py+u*.15}Z',F('h'),lw))
        g.append(L(f'M{X+hr*1.0},{py+u*.35} C{X+hr*1.5},{py+u*.9} {X+hr*1.5},{py+u*1.5} {X+hr*1.3},{py+u*2.0}',lite(c['hair'],.25),lw*.8))
    if c['back']=='band':
        by=top+u*.38
        g.append(P(f'M{X+hr*.6},{by} C{X+hr*1.7},{by+u*.1} {X+hr*2.2},{by+u*.5} {X+hr*2.6},{by+u*.4} L{X+hr*2.5},{by+u*.6} C{X+hr*2.0},{by+u*.7} {X+hr*1.5},{by+u*.4} {X+hr*.6},{by+u*.15}Z',F('a'),lw))
        g.append(P(f'M{X+hr*.6},{by+u*.05} C{X+hr*1.5},{by+u*.4} {X+hr*1.8},{by+u*.9} {X+hr*2.1},{by+u*1.05} L{X+hr*1.9},{by+u*1.15} C{X+hr*1.5},{by+u*.95} {X+hr*1.2},{by+u*.55} {X+hr*.5},{by+u*.2}Z',F('a'),lw))
    if c['weapon']=='ninjato':  # sword on back, handle over right shoulder (viewer's left)
        g.append(f'<g transform="rotate(-38 {X} {torsoTop+u*.6})">{P(f"M{X-u*.07},{torsoTop-u*.95} h{u*.14} v{u*2.4} h{-u*.14}Z",F("h"),lw)}{P(f"M{X-u*.16},{torsoTop-u*.2} h{u*.32} v{u*.07} h{-u*.32}Z",F("mt"),lw)}{P(f"M{X-u*.055},{torsoTop-u*.62} h{u*.11} v{u*.42} h{-u*.11}Z",c["acc"],lw*.8)}</g>')
    if c['weapon']=='kodachi':
        for sg in (1,-1):
            g.append(f'<g transform="rotate({sg*62} {X} {torsoBot})">{P(f"M{X-u*.05},{torsoBot-u*1.05} h{u*.1} v{u*1.5} h{-u*.1}Z",F("h"),lw*.9)}{P(f"M{X-u*.045},{torsoBot-u*1.2} h{u*.09} v{u*.32} h{-u*.09}Z",c["acc"],lw*.8)}</g>')
    if c['back']=='mino':
        g.append(P(f'M{X-sh*1.05},{torsoTop+u*.05} L{X-sh*1.55},{torsoBot+u*.15} L{X+sh*1.55},{torsoBot+u*.15} L{X+sh*1.05},{torsoTop+u*.05}Z','#b99a5a',lw))
    # ---------- legs
    for sg in (1,-1):
        lx=X+sg*hp*.5;w0=u*S['w0']*(1.1 if key=='koga' else 1);w1=u*S['w1']*(1.1 if key=='koga' else .92 if key=='kuno' else 1)
        kn=legTop+legLen*.48;an=foot-u*(.18 if sty!='chibi' else .16)
        g.append(P(f'M{lx-w0},{legTop} L{lx+w0*.9},{legTop} L{lx+w1*1.05},{kn} L{lx+w1*.8},{an} L{lx-w1*.8},{an} L{lx-w1*1.1},{kn}Z',F('m2'),lw))
        # leg wraps
        g.append(P(f'M{lx-w1*1.02},{kn+u*.05} L{lx+w1*.98},{kn+u*.05} L{lx+w1*.82},{an} L{lx-w1*.82},{an}Z',F('mt') if key=='iga' else lite(c['main'],.45) if key!='kuno' else F('h'),lw*.9))
        for i in range(1,4):
            yy=kn+u*.05+(an-kn-u*.05)*i/4;g.append(L(f'M{lx-w1*.9},{yy} L{lx+w1*.9},{yy-u*.06}',shade(c['main'],.6),lw*.6))
        # tabi
        fw=w1*1.25;g.append(P(f'M{lx-fw},{foot} Q{lx-fw},{an-u*.02} {lx},{an-u*.02} Q{lx+fw},{an-u*.02} {lx+fw},{foot}Z','#2a2530',lw))
        g.append(L(f'M{lx+sg*fw*.25},{foot-u*.02} L{lx+sg*fw*.25},{an+u*.05}','#4a4452',lw*.6))
    # ---------- torso
    g.append(P(f'M{X-wa*1.05},{torsoBot} L{X-sh*.95},{torsoTop+u*.12} Q{X},{torsoTop-u*.06} {X+sh*.95},{torsoTop+u*.12} L{X+wa*1.05},{torsoBot}Z',F('m'),lw))
    # hips / skirt of jacket
    flare=1.25 if key in ('kuno',) else 1.12
    g.append(P(f'M{X-wa*1.05},{torsoBot-u*.05} L{X-hp*flare},{hipBot} Q{X},{hipBot+u*.08} {X+hp*flare},{hipBot} L{X+wa*1.05},{torsoBot-u*.05}Z',F('m2'),lw))
    if key=='kuno':  # pleats
        for i in (-2,-1,0,1,2): g.append(L(f'M{X+i*wa*.35},{torsoBot+u*.05} L{X+i*hp*.45},{hipBot-u*.03}',shade(c['main2'],.7),lw*.6))
    # lapels
    g.append(P(f'M{X-sh*.55},{torsoTop+u*.05} L{X+wa*.15},{torsoBot-u*.1} L{X+wa*.35},{torsoBot-u*.1} L{X-sh*.3},{torsoTop+u*.05}Z',F('m2'),lw*.8))
    g.append(P(f'M{X+sh*.55},{torsoTop+u*.05} L{X-wa*.15},{torsoBot-u*.25} L{X-wa*.4},{torsoBot-u*.25} L{X+sh*.3},{torsoTop+u*.05}Z',lite(c['main'],.12),lw*.8))
    # belt / obi
    bh=u*(.26 if key=='kuno' else .16)
    g.append(P(f'M{X-wa*1.1},{torsoBot-bh} L{X+wa*1.1},{torsoBot-bh} L{X+wa*1.12},{torsoBot+u*.02} L{X-wa*1.12},{torsoBot+u*.02}Z',F('a') if key in('kuno','koga') else '#2a2530' if key=='iga' else '#6b4428',lw))
    if key=='kuno':
        g.append(L(f'M{X-wa*1.1},{torsoBot-bh*.5} L{X+wa*1.1},{torsoBot-bh*.5}',c['acc2'],lw*.8))
        g.append(E(X+wa*.6,torsoBot-bh*.5,u*.09,u*.09,c['acc2'],lw*.8))
    if key=='iga': g.append(P(f'M{X-u*.06},{torsoBot-bh} l{u*.12},0 l{-u*.02},{bh} l{-u*.08},0Z',c['acc'],lw*.7))
    if key=='koga':
        g.append(P(f'M{X-sh*.9},{torsoTop+u*.15} L{X+wa*1.0},{torsoBot-bh} L{X+wa*1.05},{torsoBot-bh-u*.18} L{X-sh*.75},{torsoTop+u*.02}Z','#6b4a2c',lw*.8))
        for i in range(4):
            t=.2+i*.2;px=X-sh*.85+(wa*1.0+sh*.85)*t;py=torsoTop+u*.12+(torsoBot-bh-torsoTop-u*.12)*t
            g.append(P(f'M{px-u*.07},{py-u*.1} h{u*.14} v{u*.16} h{-u*.14}Z','#8a5f36',lw*.6))
        for i in (-1,1): g.append(P(f'M{X+i*wa*.6-u*.09},{torsoBot} h{u*.18} v{u*.2} h{-u*.18}Z','#7a5230',lw*.7))
    if c['back']=='mino':  # front of straw cape over shoulders
        n=11;pts=[]
        for i in range(n+1):
            t=i/n;xx=X-sh*1.25+sh*2.5*t;yy=torsoTop+u*.75+math.sin(t*math.pi)*u*.12+(u*.1 if i%2 else 0);pts.append(f'{xx:.1f},{yy:.1f}')
        g.append(P(f'M{X-sh*.6},{torsoTop-u*.02} Q{X},{torsoTop-u*.12} {X+sh*.6},{torsoTop-u*.02} L{X+sh*1.25},{torsoTop+u*.75} L'+' L'.join(reversed(pts))+'Z','#c9ac6a',lw))
        for i in range(1,n): t=i/n;xx=X-sh*1.15+sh*2.3*t;g.append(L(f'M{X+(xx-X)*.45},{torsoTop+u*.05} L{xx},{torsoTop+u*.72}','#9c8048',lw*.5))
    # ---------- arms
    arm=u*S['arm'];aw=u*S['aw']*(1.12 if key=='koga' else .9 if key=='kuno' else 1)
    for sg in (1,-1):
        ax=X+sg*(sh*.92 if sty=='chibi' else sh*.88);ay=torsoTop+u*(.15 if sty=='chibi' else .1)
        if key=='taka' and sg==1: # raised forearm with hawk (viewer's right = character's left)
            el=(ax+sg*aw*1.4,ay+arm*.45);ha=(ax+sg*aw*.4,ay+arm*.1)
            g.append(P(f'M{ax-aw},{ay} L{ax+aw},{ay} L{el[0]+aw*.7},{el[1]} L{el[0]-aw*.7},{el[1]}Z',F('m'),lw))
            g.append(P(f'M{el[0]-aw*.9},{el[1]+aw*.2} L{el[0]+aw*.6},{el[1]+aw*.7} L{ha[0]+aw*1.1},{ha[1]} L{ha[0]-aw*.4},{ha[1]-aw*.5}Z','#7a4a26',lw))
            g.append(E(ha[0]+aw*.3,ha[1]-aw*.1,aw*.75,aw*.7,'#7a4a26',lw))
            hx,hy2=ha[0]+aw*.3,ha[1]-aw*.8;hs=u*(.55 if sty=='chibi' else .75)
            g.append(P(f'M{hx-hs*.45},{hy2} Q{hx-hs*.5},{hy2-hs*.9} {hx},{hy2-hs*1.0} Q{hx+hs*.5},{hy2-hs*.9} {hx+hs*.45},{hy2} Q{hx},{hy2+hs*.3} {hx-hs*.45},{hy2}Z','#7b5434',lw))
            g.append(P(f'M{hx-hs*.25},{hy2-hs*.75} Q{hx},{hy2-hs*1.45} {hx+hs*.25},{hy2-hs*.75}Z','#efe7d6',lw))
            g.append(P(f'M{hx-hs*.05},{hy2-hs*1.0} l{hs*.1},0 l{-hs*.05},{hs*.15}Z','#f2b33a',lw*.7))
            g.append(E(hx-hs*.1,hy2-hs*1.12,hs*.04,hs*.05,'#1a1410',0))
            g.append(P(f'M{hx-hs*.45},{hy2-hs*.5} Q{hx-hs*.75},{hy2-hs*.1} {hx-hs*.5},{hy2+hs*.1}Z','#5b3a22',lw*.8))
            g.append(P(f'M{hx+hs*.45},{hy2-hs*.5} Q{hx+hs*.75},{hy2-hs*.1} {hx+hs*.5},{hy2+hs*.1}Z','#5b3a22',lw*.8))
            continue
        hx=ax+sg*aw*(1.2 if sty=='chibi' else 1.0);hyy=ay+arm
        g.append(P(f'M{ax-aw},{ay} Q{ax},{ay-aw*.7} {ax+aw},{ay} L{hx+aw*.75},{hyy-aw*.3} L{hx-aw*.75},{hyy-aw*.3}Z',F('m'),lw))
        # forearm guard
        gy=ay+arm*.55
        g.append(P(f'M{ax+(hx-ax)*.55-aw*.95},{gy} L{ax+(hx-ax)*.55+aw*.95},{gy} L{hx+aw*.85},{hyy-aw*.35} L{hx-aw*.85},{hyy-aw*.35}Z',F('mt') if key=='iga' else '#6b4428' if key!='kuno' else F('a'),lw*.9))
        g.append(E(hx,hyy+aw*.15,aw*.72,aw*.8,F('s') if key=='kuno' else '#2a2530',lw))
    # weapon in hand
    if c['weapon']=='kama':
        hx=X-sh*.92-aw*.9;hyy=torsoTop+u*.15+arm
        g.append(f'<g transform="rotate(25 {hx} {hyy})">'+P(f'M{hx-u*.05},{hyy-u*.95} h{u*.1} v{u*1.1} h{-u*.1}Z','#7a5230',lw)+P(f'M{hx},{hyy-u*.95} C{hx-u*.55},{hyy-u*1.15} {hx-u*.75},{hyy-u*.75} {hx-u*.7},{hyy-u*.55} C{hx-u*.5},{hyy-u*.8} {hx-u*.25},{hyy-u*.85} {hx},{hyy-u*.82}Z',F('mt'),lw)+'</g>')
        cx0=hx;cy0=hyy
        g.append(L(f'M{cx0},{cy0+u*.1} q{u*.4},{u*.3} {u*.25},{u*.7} q{-u*.1},{u*.3} {u*.3},{u*.5}','#8a9098',lw*1.2,'stroke-dasharray="4 3"'))
    if c['weapon']=='ninjato' and sty!='chibi':
        pass
    # ---------- neck + head
    g.append(P(f'M{X-hr*.32},{neckTop-u*.15} L{X+hr*.32},{neckTop-u*.15} L{X+hr*.36},{torsoTop+u*.08} L{X-hr*.36},{torsoTop+u*.08}Z',F('s') if key=='kuno' else F('m'),lw))
    if c['back']=='scarf':
        g.append(P(f'M{X-hr*.95},{neckTop-u*.02} Q{X},{neckTop+u*.32} {X+hr*.95},{neckTop-u*.02} L{X+hr*1.0},{neckTop+u*.16} Q{X},{neckTop+u*.5} {X-hr*1.0},{neckTop+u*.16}Z',F('a'),lw))
    big=S['eyes']
    # hair behind / hood back
    if c['head']=='hood':
        g.append(E(X,hy,hr*1.1,hR*1.06,F('m'),lw))
        # knot "ears"
        for sg in (1,-1): g.append(P(f'M{X+sg*hr*.55},{hy-hR*.85} Q{X+sg*hr*1.15},{hy-hR*1.55} {X+sg*hr*1.05},{hy-hR*.55}Z',F('m'),lw))
    elif c['head']=='kasa':
        g.append(E(X,hy,hr*1.02,hR*1.0,F('h'),lw))
    else:
        g.append(E(X,hy-hR*.04,hr*1.06,hR*1.04,F('h'),lw))
    # face
    fy=hy+hR*.12
    g.append(E(X,fy,hr*.86,hR*.84,F('s'),lw))
    # eyes
    ey=fy+hR*(.05 if big=='big' else .02);ex=hr*(.38 if big=='big' else .36)
    for sg in (1,-1):
        cx=X+sg*ex
        if big=='big':
            rx,ry=hr*.17,hR*.25
        elif big=='mid':
            rx,ry=hr*.16,hR*.21
        else:
            rx,ry=hr*.15,hR*.1
        if big=='sharp':
            g.append(P(f'M{cx-rx*1.2},{ey+ry*.2} Q{cx},{ey-ry*1.6} {cx+rx*1.25},{ey-ry*.5 if sg<0 else ey+ry*.2} Q{cx},{ey+ry*1.3} {cx-rx*1.2},{ey+ry*.2}Z' if sg>0 else f'M{cx+rx*1.2},{ey+ry*.2} Q{cx},{ey-ry*1.6} {cx-rx*1.25},{ey-ry*.5} Q{cx},{ey+ry*1.3} {cx+rx*1.2},{ey+ry*.2}Z','#ffffff',lw*.6))
            g.append(E(cx,ey,rx*.5,ry*.9,F('iris'),0))
            g.append(E(cx,ey,rx*.2,ry*.5,'#120c14',0))
            g.append(L(f'M{cx-rx*1.3},{ey-ry*.3} Q{cx},{ey-ry*1.9} {cx+rx*1.3},{ey-ry*.7}' if sg<0 else f'M{cx+rx*1.3},{ey-ry*.3} Q{cx},{ey-ry*1.9} {cx-rx*1.3},{ey-ry*.7}',OUT,lw*1.3))
        else:
            g.append(E(cx,ey,rx,ry,'#ffffff',lw*.55))
            g.append(E(cx,ey+ry*.12,rx*.82,ry*.85,F('iris'),0))
            g.append(E(cx,ey+ry*.2,rx*.38,ry*.42,'#140c16',0))
            g.append(E(cx-rx*.32,ey-ry*.3,rx*.3,ry*.22,'#ffffff',0))
            g.append(E(cx+rx*.3,ey+ry*.38,rx*.14,ry*.1,'#ffffff',0))
            g.append(L(f'M{cx-rx*1.15},{ey-ry*.55} Q{cx},{ey-ry*1.35} {cx+rx*1.15},{ey-ry*.55}',OUT,lw*1.35))
        # brow
        by=ey-(ry*1.75 if big!='sharp' else ry*2.4)
        g.append(L(f'M{cx-sg*rx*.9},{by+hR*.02} L{cx+sg*rx*.9},{by-hR*(.04 if key!="kuno" else .0)}',c['hair'] if c['head']!='hood' else OUT,lw*.9))
    # cheeks
    if big!='sharp':
        for sg in (1,-1): g.append(E(X+sg*ex*1.15,ey+hR*.3,hr*.12,hR*.05,'#ff9aa8',0,'opacity=".55"'))
    # mask / mouth
    if key in ('iga','koga','taka'):
        my=ey+hR*(.32 if big=='big' else .24)
        mc=c['main2'] if key=='iga' else '#3b3a2a' if key=='koga' else '#4a3a2c'
        g.append(P(f'M{X-hr*.88},{my} Q{X},{my-hR*.12} {X+hr*.88},{my} Q{X+hr*.8},{fy+hR*.85} {X},{fy+hR*.9} Q{X-hr*.8},{fy+hR*.85} {X-hr*.88},{my}Z',mc,lw))
        g.append(L(f'M{X-hr*.2},{my+hR*.25} Q{X},{my+hR*.3} {X+hr*.2},{my+hR*.25}',lite(mc,.25),lw*.6))
    else:
        g.append(L(f'M{X-hr*.08},{fy+hR*.5} Q{X},{fy+hR*.57} {X+hr*.08},{fy+hR*.5}','#b04a5a',lw*.8))
    # headgear front
    if c['head']=='hood':
        g.append(P(f'M{X-hr*1.08},{fy+hR*.1} Q{X-hr*1.1},{hy-hR*1.08} {X},{hy-hR*1.08} Q{X+hr*1.1},{hy-hR*1.08} {X+hr*1.08},{fy+hR*.1} L{X+hr*.88},{fy+hR*.05} Q{X+hr*.85},{ey-hR*.42} {X},{ey-hR*.45} Q{X-hr*.85},{ey-hR*.42} {X-hr*.88},{fy+hR*.05}Z',F('m'),lw))
        g.append(P(f'M{X-hr*.35},{ey-hR*.5} L{X+hr*.35},{ey-hR*.5} L{X+hr*.3},{ey-hR*.38} L{X-hr*.3},{ey-hR*.38}Z',c['acc'],lw*.7))
    elif c['head']=='goggle':
        # spiky hair
        sp=[];n=9
        for i in range(n+1):
            t=i/n;a=math.pi*(1.05-t*1.1);r=hr*(1.15 if i%2==0 else 1.45)
            sp.append(f'{X+math.cos(a)*r:.1f},{hy-hR*.15-math.sin(a)*r*hR/hr:.1f}')
        g.append(P(f'M{X-hr*1.0},{fy} L'+' L'.join(sp)+f' L{X+hr*1.0},{fy} Q{X},{ey-hR*.55} {X-hr*1.0},{fy}Z',F('h'),lw))
        gy=ey-hR*.62
        g.append(P(f'M{X-hr*1.08},{gy-hR*.08} L{X+hr*1.08},{gy-hR*.08} L{X+hr*1.08},{gy+hR*.1} L{X-hr*1.08},{gy+hR*.1}Z',F('a'),lw))
        for sg in (1,-1): g.append(E(X+sg*hr*.42,gy-hR*.02,hr*.28,hR*.2,'#9fe0ff',lw,'')); g.append(E(X+sg*hr*.42-hr*.08,gy-hR*.08,hr*.08,hR*.05,'#ffffff',0))
    elif c['head']=='pony':
        g.append(P(f'M{X-hr*1.05},{fy+hR*.35} Q{X-hr*1.15},{hy-hR*1.1} {X},{hy-hR*1.08} Q{X+hr*1.15},{hy-hR*1.1} {X+hr*1.05},{fy+hR*.35} L{X+hr*.9},{fy+hR*.2} Q{X+hr*.75},{ey-hR*.55} {X+hr*.2},{ey-hR*.5} L{X},{ey-hR*.3} L{X-hr*.15},{ey-hR*.52} Q{X-hr*.75},{ey-hR*.55} {X-hr*.9},{fy+hR*.2}Z',F('h'),lw))
        for sg in (1,-1): g.append(P(f'M{X+sg*hr*.95},{fy} Q{X+sg*hr*1.08},{fy+hR*.6} {X+sg*hr*.82},{fy+hR*.95} L{X+sg*hr*.78},{fy+hR*.3}Z',F('h'),lw*.9))
        # big ribbon on top
        ry=hy-hR*.95;rx0=X+hr*.45
        g.append(P(f'M{rx0},{ry} Q{rx0+hr*.8},{ry-hR*.65} {rx0+hr*.95},{ry-hR*.05} Q{rx0+hr*.6},{ry+hR*.1} {rx0},{ry}Z',F('a'),lw))
        g.append(P(f'M{rx0},{ry} Q{rx0-hr*.75},{ry-hR*.7} {rx0-hr*.85},{ry-hR*.12} Q{rx0-hr*.5},{ry+hR*.08} {rx0},{ry}Z',F('a'),lw))
        g.append(E(rx0,ry,hr*.14,hR*.12,c['acc2'],lw))
        g.append(P(f'M{rx0},{ry} L{rx0+hr*.35},{ry+hR*.6} L{rx0+hr*.12},{ry+hR*.55}Z',c['acc'],lw*.8))
    elif c['head']=='kasa':
        g.append(P(f'M{X-hr*.98},{fy+hR*.2} Q{X-hr*1.05},{ey-hR*.75} {X},{ey-hR*.7} Q{X+hr*1.05},{ey-hR*.75} {X+hr*.98},{fy+hR*.2} L{X+hr*.88},{fy} Q{X+hr*.6},{ey-hR*.45} {X},{ey-hR*.42} Q{X-hr*.6},{ey-hR*.45} {X-hr*.88},{fy}Z',F('h'),lw))
        ky=ey-hR*.72;kw=hr*2.35
        g.append(P(f'M{X-kw},{ky+hR*.1} L{X},{ky-hR*.75} L{X+kw},{ky+hR*.1} Q{X},{ky+hR*.32} {X-kw},{ky+hR*.1}Z','#d9b96e',lw))
        for i in range(-3,4): g.append(L(f'M{X},{ky-hR*.7} L{X+i*kw*.3},{ky+hR*.12+abs(i)*-hR*.01}','#b0914f',lw*.5))
        g.append(L(f'M{X-hr*.85},{ky+hR*.25} Q{X},{fy+hR*1.15} {X+hr*.85},{ky+hR*.25}','#5a3a22',lw*.6))
        g.append(P(f'M{X+kw*.35},{ky-hR*.35} Q{X+kw*.7},{ky-hR*1.0} {X+kw*.55},{ky-hR*.25}Z','#f6f1e4',lw*.7))
    svg=f'<svg viewBox="0 0 300 520" width="100%" role="img" aria-label="{c["name"]}（{sty}）"><defs>{"".join(defs)}</defs><ellipse cx="150" cy="508" rx="95" ry="9" fill="#000" opacity=".12"/>{"".join(g)}</svg>'
    return svg

if False:
    import sys
    html='<html><body style="margin:0;background:#f3efe8;display:grid;grid-template-columns:repeat(4,300px);gap:10px">'
    for sty in ('chibi','mid','tall'):
        for k in CH: html+=f'<div>{char(k,sty,k+sty)}</div>'
    open('/tmp/cd/prev.html','w').write(html+'</body></html>')
