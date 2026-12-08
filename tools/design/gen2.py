# Front-view design variants at 4 heads (style B). Each variant is a dict of parts.
import math,re
SIMPLE=True
PROP=dict(heads=4.1,neck=.12,torso=1.0,hip=.42,sh=.6,aw=.16,arm=1.28,w0=.23,w1=.165,fist=.92,lw=2.9)
from gen import grad,shade,lite,P,E,L,OUT
def flower(x,y,r,col,center='#ffe08a',sw=1.2):
    s=''
    for i in range(5):
        a=-math.pi/2+i*2*math.pi/5;s+=f'<circle cx="{x+math.cos(a)*r*.6:.1f}" cy="{y+math.sin(a)*r*.6:.1f}" r="{r*.5:.1f}" fill="{col}" stroke="{OUT}" stroke-width="{sw}"/>'
    return s+f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*.28:.1f}" fill="{center}"/>'
def draw(v,uid):
    X=150;foot=505;top=62;Q=PROP;heads=Q['heads'];u=(foot-top)/heads;lw=Q['lw']
    hr=u*.98*.5;hR=u*.5;hy=top+u*.5
    neckTop=top+u;torsoTop=neckTop+u*Q['neck'];torsoBot=torsoTop+u*Q['torso'];hipBot=torsoBot+u*Q['hip']
    k=v.get('build',1);sh=u*Q['sh']*k;wa=sh*.6;hp=sh*.72;aw=u*Q['aw']*k;arm=u*Q['arm']
    g=[];defs=[];back=[];front=[]
    cols={'m':v['main'],'m2':v['main2'],'a':v['acc'],'s':v['skin'],'h':v['hair'],'mt':v.get('metal','#cfd8e3'),'w':v.get('wrap',lite(v['main'],.45))}
    for n,c in cols.items(): defs.append(grad(f'{uid}{n}',c,lite(c,.28),shade(c,.72)))
    defs.append(f'<radialGradient id="{uid}iris" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="{lite(v["eye"],.55)}"/><stop offset=".55" stop-color="{v["eye"]}"/><stop offset="1" stop-color="{shade(v["eye"],.4)}"/></radialGradient>')
    F=lambda n:f'url(#{uid}{n})'
    legTop=hipBot-u*.17;fy=hy+hR*.12;hs=v.get('hair_style','short')
    # ===== back layer
    b=v.get('back')
    if b in('scarf','scarf_long'):
        L2=1.0 if b=='scarf' else 1.6;c=F('a')
        g.append(P(f'M{X+hr*.5},{neckTop+u*.08} C{X+sh*1.6},{neckTop+u*.4} {X+sh*1.9},{torsoBot} {X+sh*2.2},{torsoBot+u*.6*L2} L{X+sh*1.8},{torsoBot+u*.75*L2} C{X+sh*1.4},{torsoBot} {X+sh*1.1},{neckTop+u*.6} {X+hr*.2},{neckTop+u*.3}Z',c,lw))
        g.append(P(f'M{X-hr*.3},{neckTop+u*.1} C{X-sh*1.4},{neckTop+u*.5} {X-sh*1.7},{torsoBot-u*.1} {X-sh*2.0},{torsoBot+u*.3*L2} L{X-sh*1.7},{torsoBot+u*.45*L2} C{X-sh*1.3},{torsoBot-u*.2} {X-sh*.9},{neckTop+u*.6} {X-hr*.1},{neckTop+u*.35}Z',c,lw))
    if b=='feather':
        for sg in (1,-1):
            for i in range(5):
                a=.15+i*.17;x0=X+sg*sh*.6;y0=torsoTop+u*.05
                x1=X+sg*(sh*1.2+i*u*.16);y1=torsoTop+u*(.35+i*.22)
                g.append(P(f'M{x0},{y0} Q{x1+sg*u*.25},{y1-u*.3} {x1+sg*u*.12},{y1+u*.25} Q{x1-sg*u*.05},{y1+u*.05} {x0},{y0+u*.12}Z',shade(v['acc'],1-i*.06) if i%2 else v['acc'],lw*.8))
    if b=='mino':
        g.append(P(f'M{X-sh*1.05},{torsoTop+u*.05} L{X-sh*1.55},{torsoBot+u*.15} L{X+sh*1.55},{torsoBot+u*.15} L{X+sh*1.05},{torsoTop+u*.05}Z','#b99a5a',lw))
    if b=='band':
        by=top+u*.38
        g.append(P(f'M{X+hr*.6},{by} C{X+hr*1.7},{by+u*.1} {X+hr*2.2},{by+u*.5} {X+hr*2.6},{by+u*.4} L{X+hr*2.5},{by+u*.6} C{X+hr*2.0},{by+u*.7} {X+hr*1.5},{by+u*.4} {X+hr*.6},{by+u*.15}Z',F('a'),lw))
        g.append(P(f'M{X+hr*.6},{by+u*.05} C{X+hr*1.5},{by+u*.4} {X+hr*1.8},{by+u*.9} {X+hr*2.1},{by+u*1.05} L{X+hr*1.9},{by+u*1.15} C{X+hr*1.5},{by+u*.95} {X+hr*1.2},{by+u*.55} {X+hr*.5},{by+u*.2}Z',F('a'),lw))
    # hair behind body
    if hs=='pony':
        py=top+u*.08
        g.append(P(f'M{X+hr*.2},{py} C{X+hr*2.1},{py-u*.15} {X+hr*2.0},{py+u*1.4} {X+hr*1.25},{py+u*2.4} C{X+hr*1.6},{py+u*1.5} {X+hr*1.1},{py+u*.5} {X-hr*.1},{py+u*.15}Z',F('h'),lw))
    if hs=='twin':
        for sg in (1,-1):
            x0=X+sg*hr*.85;y0=hy-hR*.55
            g.append(P(f'M{x0},{y0} C{x0+sg*hr*1.4},{y0-hR*.2} {x0+sg*hr*1.5},{y0+u*1.1} {x0+sg*hr*.55},{y0+u*1.75} Q{x0+sg*hr*1.05},{y0+u*1.35} {x0+sg*hr*.8},{y0+u*.9} C{x0+sg*hr*.7},{y0+u*.5} {x0+sg*hr*.2},{y0+u*.3} {x0-sg*hr*.1},{y0+hR*.2}Z',F('h'),lw))
    if hs in('hime','long'):
        L3=1.55 if hs=='hime' else 1.35
        g.append(P(f'M{X-hr*1.08},{hy-hR*.2} Q{X-hr*1.25},{hy+u*L3*.6} {X-hr*1.05},{hy+u*L3} L{X+hr*1.05},{hy+u*L3} Q{X+hr*1.25},{hy+u*L3*.6} {X+hr*1.08},{hy-hR*.2}Z' if hs=='hime' else
                   f'M{X-hr*1.08},{hy-hR*.2} Q{X-hr*1.35},{hy+u*.8} {X-hr*1.0},{hy+u*L3} Q{X-hr*.6},{hy+u*(L3-.12)} {X-hr*.3},{hy+u*L3} Q{X},{hy+u*(L3-.15)} {X+hr*.3},{hy+u*L3} Q{X+hr*.6},{hy+u*(L3-.12)} {X+hr*1.0},{hy+u*L3} Q{X+hr*1.35},{hy+u*.8} {X+hr*1.08},{hy-hR*.2}Z',F('h'),lw))
    if hs=='odango':
        for sg in (1,-1):
            x0=X+sg*hr*.75;y0=hy-hR*.2
            g.append(P(f'M{x0},{y0} C{x0+sg*hr*.9},{y0+u*.2} {x0+sg*hr*.75},{y0+u*.9} {x0+sg*hr*.35},{y0+u*1.15} Q{x0+sg*hr*.55},{y0+u*.7} {x0+sg*hr*.2},{y0+u*.4}Z',F('h'),lw))
    if hs=='side':
        x0=X-hr*.9;y0=hy-hR*.35
        g.append(P(f'M{x0},{y0} C{x0-hr*1.3},{y0} {x0-hr*1.4},{y0+u*1.0} {x0-hr*.7},{y0+u*1.6} Q{x0-hr*.95},{y0+u*1.1} {x0-hr*.55},{y0+u*.6} C{x0-hr*.3},{y0+u*.35} {x0},{y0+u*.25} {x0+hr*.15},{y0+hR*.25}Z',F('h'),lw))
    if v.get('obi_bow'):
        oy=torsoBot-u*.12
        for sg in (1,-1): g.append(P(f'M{X},{oy} Q{X+sg*sh*1.6},{oy-u*.55} {X+sg*sh*1.75},{oy+u*.05} Q{X+sg*sh*1.5},{oy+u*.35} {X},{oy+u*.05}Z',F('a'),lw))
        for sg in (1,-1): g.append(P(f'M{X+sg*u*.1},{oy+u*.05} L{X+sg*sh*1.2},{oy+u*.95} L{X+sg*sh*.85},{oy+u*1.0} L{X},{oy+u*.1}Z',F('a'),lw*.9))
    wp=v.get('weapon')
    if wp=='ninjato':
        g.append(f'<g transform="rotate(-55 {X} {torsoTop+u*.75})">{P(f"M{X-u*.07},{torsoTop-u*.95} h{u*.14} v{u*2.2} h{-u*.14}Z",v.get("saya","#241c2c"),lw)}{P(f"M{X-u*.16},{torsoTop-u*.2} h{u*.32} v{u*.07} h{-u*.32}Z",F("mt"),lw)}{P(f"M{X-u*.055},{torsoTop-u*.62} h{u*.11} v{u*.42} h{-u*.11}Z",v["acc"],lw*.8)}</g>')
    if wp=='kodachi':
        for sg in (1,-1):
            g.append(f'<g transform="rotate({sg*62} {X} {torsoBot})">{P(f"M{X-u*.05},{torsoBot-u*1.0} h{u*.1} v{u*1.45} h{-u*.1}Z",v.get("saya","#241c2c"),lw*.9)}{P(f"M{X-u*.045},{torsoBot-u*1.15} h{u*.09} v{u*.3} h{-u*.09}Z",v["acc"],lw*.8)}</g>')
    # ===== legs
    lg=v.get('legs','wrap')
    for sg in (1,-1):
        lx=X+sg*hp*.5;w0=u*Q['w0']*k;w1=u*Q['w1']*k;kn=legTop+(foot-legTop)*.48;an=foot-u*.16
        pants=F('m2') if v.get('pants','m2')=='m2' else F(v['pants'])
        g.append(P(f'M{lx-w0},{legTop} L{lx+w0*.9},{legTop} L{lx+w1*1.05},{kn} L{lx+w1*.8},{an} L{lx-w1*.8},{an} L{lx-w1*1.1},{kn}Z',pants,lw))
        if lg=='wrap':
            g.append(P(f'M{lx-w1*1.02},{kn+u*.05} L{lx+w1*.98},{kn+u*.05} L{lx+w1*.82},{an} L{lx-w1*.82},{an}Z',F('w'),lw*.9))
            for i in range(1,4):
                yy=kn+u*.05+(an-kn-u*.05)*i/4;g.append(L(f'M{lx-w1*.9},{yy} L{lx+w1*.9},{yy-u*.06}',shade(v.get('wrap',v['main']),.65),lw*.55))
        elif lg=='socks':
            g.append(P(f'M{lx-w1*1.05},{kn-u*.1} L{lx+w1*1.0},{kn-u*.1} L{lx+w1*.82},{an} L{lx-w1*.82},{an}Z',F('w'),lw*.9))
            g.append(L(f'M{lx-w1*1.05},{kn+u*.0} L{lx+w1*1.0},{kn+u*.0}',v['acc'],lw*1.3))
        fw=w1*1.4;g.append(P(f'M{lx-fw},{foot} Q{lx-fw},{an-u*.02} {lx},{an-u*.02} Q{lx+fw},{an-u*.02} {lx+fw},{foot}Z',v.get('shoe','#2a2530'),lw))
        if v.get('zori'): g.append(P(f'M{lx-fw*1.05},{foot} h{fw*2.1} v{u*.05} h{-fw*2.1}Z','#c9a46a',lw*.7)); g.append(L(f'M{lx},{an+u*.02} L{lx-fw*.5},{foot-u*.04} M{lx},{an+u*.02} L{lx+fw*.5},{foot-u*.04}',v['acc'],lw*.9))
    # ===== torso
    g.append(P(f'M{X-wa*1.05},{torsoBot} L{X-sh*.95},{torsoTop+u*.12} Q{X},{torsoTop-u*.06} {X+sh*.95},{torsoTop+u*.12} L{X+wa*1.05},{torsoBot}Z',F('m'),lw))
    sk=v.get('skirt','jacket');flare={'jacket':1.12,'pleat':1.35,'hakama':1.5}[sk];hb=hipBot+(u*.12 if sk=='hakama' else 0)
    g.append(P(f'M{X-wa*1.05},{torsoBot-u*.05} L{X-hp*flare},{hb} Q{X},{hb+u*.08} {X+hp*flare},{hb} L{X+wa*1.05},{torsoBot-u*.05}Z',F(v.get('skirt_col','m2')),lw))
    if sk in('pleat','hakama'):
        for i in (-2,-1,0,1,2): g.append(L(f'M{X+i*wa*.35},{torsoBot+u*.05} L{X+i*hp*.5*flare/1.35},{hb-u*.03}',shade(v.get('skirt_hex',v['main2']),.7),lw*.6))
    if v.get('skirt_trim'): g.append(L(f'M{X-hp*flare*.97},{hb-u*.04} Q{X},{hb+u*.04} {X+hp*flare*.97},{hb-u*.04}',v['skirt_trim'],lw*1.4))
    # collar / lapels
    g.append(P(f'M{X-sh*.55},{torsoTop+u*.05} L{X+wa*.15},{torsoBot-u*.1} L{X+wa*.35},{torsoBot-u*.1} L{X-sh*.3},{torsoTop+u*.05}Z',v.get('collar',lite(v['main'],.6)),lw*.8))
    g.append(P(f'M{X+sh*.55},{torsoTop+u*.05} L{X-wa*.15},{torsoBot-u*.25} L{X-wa*.4},{torsoBot-u*.25} L{X+sh*.3},{torsoTop+u*.05}Z',v.get('collar',lite(v['main'],.6)),lw*.8))
    # pattern
    if v.get('sakura'):
        for (dx,dy,r) in [(-.55,.35,.09),(.5,.6,.08),(-.2,.85,.07),(.65,1.25,.08),(-.7,1.35,.07),(.1,1.45,.06)]:
            yy=torsoTop+u*dy
            if yy<hb-u*.05: g.append(flower(X+sh*dx,yy,u*r,v['sakura'],'#ffe08a',1))
    if v.get('dots'):
        for (dx,dy) in [(-.6,.3),(.4,.42),(-.15,.7),(.62,.85),(-.55,1.05),(.15,1.3),(-.35,1.45),(.5,1.5)]:
            yy=torsoTop+u*dy
            if yy<hb-u*.06: g.append(E(X+sh*dx,yy,u*.05,u*.05,v['dots'],lw*.4))
    # belt / obi
    bh=u*v.get('obi_h',.16)
    g.append(P(f'M{X-wa*1.1},{torsoBot-bh} L{X+wa*1.1},{torsoBot-bh} L{X+wa*1.12},{torsoBot+u*.02} L{X-wa*1.12},{torsoBot+u*.02}Z',F(v.get('belt','a')) if v.get('belt','a') in cols else v['belt'],lw))
    if v.get('obi_cord'): g.append(L(f'M{X-wa*1.1},{torsoBot-bh*.5} L{X+wa*1.1},{torsoBot-bh*.5}',v['obi_cord'],lw*.9)); g.append(E(X,torsoBot-bh*.5,u*.07,u*.06,v['obi_cord'],lw*.7))
    if v.get('bells'):
        for dx in (-.35,.35): g.append(L(f'M{X+wa*dx},{torsoBot} L{X+wa*dx},{torsoBot+u*.18}',v['obi_cord'] if v.get('obi_cord') else v['acc'],lw*.6)); g.append(E(X+wa*dx,torsoBot+u*.22,u*.06,u*.06,'#f5c542',lw*.7))
    if v.get('bandolier'):
        g.append(P(f'M{X-sh*.9},{torsoTop+u*.15} L{X+wa*1.0},{torsoBot-bh} L{X+wa*1.05},{torsoBot-bh-u*.18} L{X-sh*.75},{torsoTop+u*.02}Z','#6b4a2c',lw*.8))
        for i in range(4):
            t=.2+i*.2;px=X-sh*.85+(wa*1.0+sh*.85)*t;py=torsoTop+u*.12+(torsoBot-bh-torsoTop-u*.12)*t
            if v['bandolier']=='bomb': g.append(E(px,py,u*.08,u*.08,'#2a2530',lw*.7)); g.append(L(f'M{px+u*.04},{py-u*.07} q{u*.05},{-u*.07} {u*.1},{-u*.04}','#e0862a',lw*.6))
            else: g.append(P(f'M{px-u*.07},{py-u*.1} h{u*.14} v{u*.16} h{-u*.14}Z','#8a5f36',lw*.6))
    if b=='mino':
        n=11;pts=[]
        for i in range(n+1):
            t=i/n;xx=X-sh*1.25+sh*2.5*t;yy=torsoTop+u*.75+math.sin(t*math.pi)*u*.12+(u*.1 if i%2 else 0);pts.append(f'{xx:.1f},{yy:.1f}')
        g.append(P(f'M{X-sh*.6},{torsoTop-u*.02} Q{X},{torsoTop-u*.12} {X+sh*.6},{torsoTop-u*.02} L{X+sh*1.25},{torsoTop+u*.75} L'+' L'.join(reversed(pts))+'Z','#c9ac6a',lw))
        for i in range(1,n): t=i/n;xx=X-sh*1.15+sh*2.3*t;g.append(L(f'M{X+(xx-X)*.45},{torsoTop+u*.05} L{xx},{torsoTop+u*.72}','#9c8048',lw*.5))
    if b=='fur':
        g.append(P(f'M{X-sh*1.15},{torsoTop+u*.35} Q{X},{torsoTop+u*.6} {X+sh*1.15},{torsoTop+u*.35} Q{X+sh*1.0},{torsoTop-u*.1} {X},{torsoTop-u*.12} Q{X-sh*1.0},{torsoTop-u*.1} {X-sh*1.15},{torsoTop+u*.35}Z','#b9aa98',lw))
        for i in range(9): t=i/8;g.append(E(X-sh*1.1+sh*2.2*t,torsoTop+u*(.36+math.sin(t*math.pi)*.2),u*.07,u*.06,'#d8ccbd',lw*.5))
    # ===== arms
    sl=v.get('sleeve','normal')
    for sg in (1,-1):
        ax=X+sg*sh*.88;ay=torsoTop+u*.1
        if v.get('hawk') and sg==1:
            el=(ax+sg*aw*1.4,ay+arm*.45);ha=(ax+sg*aw*.4,ay+arm*.1)
            g.append(P(f'M{ax-aw},{ay} L{ax+aw},{ay} L{el[0]+aw*.7},{el[1]} L{el[0]-aw*.7},{el[1]}Z',F('m'),lw))
            g.append(P(f'M{el[0]-aw*.9},{el[1]+aw*.2} L{el[0]+aw*.6},{el[1]+aw*.7} L{ha[0]+aw*1.1},{ha[1]} L{ha[0]-aw*.4},{ha[1]-aw*.5}Z','#7a4a26',lw))
            g.append(E(ha[0]+aw*.3,ha[1]-aw*.1,aw*.75,aw*.7,'#7a4a26',lw))
            hx,hy2=ha[0]+aw*.3,ha[1]-aw*.8;hs2=u*.72;hc=v.get('hawk_col','#7b5434')
            g.append(P(f'M{hx-hs2*.45},{hy2} Q{hx-hs2*.5},{hy2-hs2*.9} {hx},{hy2-hs2*1.0} Q{hx+hs2*.5},{hy2-hs2*.9} {hx+hs2*.45},{hy2} Q{hx},{hy2+hs2*.3} {hx-hs2*.45},{hy2}Z',hc,lw))
            g.append(P(f'M{hx-hs2*.25},{hy2-hs2*.75} Q{hx},{hy2-hs2*1.45} {hx+hs2*.25},{hy2-hs2*.75}Z',v.get('hawk_head','#efe7d6'),lw))
            g.append(P(f'M{hx-hs2*.05},{hy2-hs2*1.0} l{hs2*.1},0 l{-hs2*.05},{hs2*.15}Z','#f2b33a',lw*.7))
            g.append(E(hx-hs2*.1,hy2-hs2*1.12,hs2*.045,hs2*.055,'#1a1410',0))
            for s2 in (1,-1): g.append(P(f'M{hx+s2*hs2*.45},{hy2-hs2*.5} Q{hx+s2*hs2*.75},{hy2-hs2*.1} {hx+s2*hs2*.5},{hy2+hs2*.1}Z',shade(hc,.75),lw*.8))
            continue
        hx=ax+sg*aw*1.0;hyy=ay+arm
        if sl=='furisode':
            g.append(P(f'M{ax-aw*1.05},{ay} Q{ax},{ay-aw*.7} {ax+aw*1.05},{ay} L{ax+sg*aw*1.6},{ay+arm*.75} L{ax+sg*aw*1.4},{ay+arm*1.15} Q{ax},{ay+arm*1.25} {ax-sg*aw*1.0},{ay+arm*.95}Z' if sg>0 else
                       f'M{ax+aw*1.05},{ay} Q{ax},{ay-aw*.7} {ax-aw*1.05},{ay} L{ax+sg*aw*1.6},{ay+arm*.75} L{ax+sg*aw*1.4},{ay+arm*1.15} Q{ax},{ay+arm*1.25} {ax-sg*aw*1.0},{ay+arm*.95}Z',F('m'),lw))
            g.append(L(f'M{ax+sg*aw*1.45},{ay+arm*1.1} Q{ax},{ay+arm*1.2} {ax-sg*aw*.95},{ay+arm*.92}',v['acc'],lw*1.3))
            if v.get('sakura'): g.append(flower(ax+sg*aw*.4,ay+arm*.85,u*.08,v['sakura'],'#ffe08a',1))
            g.append(E(hx-sg*aw*.2,ay+arm*.88,aw*.6,aw*.68,F('s'),lw))
            continue
        g.append(P(f'M{ax-aw},{ay} Q{ax},{ay-aw*.7} {ax+aw},{ay} L{hx+aw*.75},{hyy-aw*.3} L{hx-aw*.75},{hyy-aw*.3}Z',F('m'),lw))
        gy=ay+arm*.55
        g.append(P(f'M{ax+(hx-ax)*.55-aw*.95},{gy} L{ax+(hx-ax)*.55+aw*.95},{gy} L{hx+aw*.85},{hyy-aw*.35} L{hx-aw*.85},{hyy-aw*.35}Z',F(v.get('guard','mt')) if v.get('guard','mt') in cols else v['guard'],lw*.9))
        g.append(E(hx,hyy+aw*.2,aw*Q['fist'],aw*Q['fist']*1.03,F('s') if v.get('bare_hands') else v.get('glove','#2a2530'),lw))
    if wp=='kama':
        hx=X-sh*.88-aw;hyy=torsoTop+u*.1+arm
        g.append(f'<g transform="rotate(25 {hx} {hyy})">'+P(f'M{hx-u*.05},{hyy-u*.95} h{u*.1} v{u*1.1} h{-u*.1}Z','#7a5230',lw)+P(f'M{hx},{hyy-u*.95} C{hx-u*.55},{hyy-u*1.15} {hx-u*.75},{hyy-u*.75} {hx-u*.7},{hyy-u*.55} C{hx-u*.5},{hyy-u*.8} {hx-u*.25},{hyy-u*.85} {hx},{hyy-u*.82}Z',F('mt'),lw)+'</g>')
        g.append(L(f'M{hx},{hyy+u*.1} q{u*.4},{u*.3} {u*.25},{u*.7} q{-u*.1},{u*.3} {u*.3},{u*.5}','#8a9098',lw*1.2,'stroke-dasharray="4 3"'))
    if wp=='fan':
        hx=X-sh*.88-aw;hyy=torsoTop+u*.1+arm
        pts=' '.join(f'{hx+math.cos(a)*u*.75:.1f},{hyy-u*.1+math.sin(a)*u*.75:.1f}' for a in [math.radians(d) for d in range(200,341,20)])
        g.append(P(f'M{hx},{hyy-u*.1} L{pts.replace(" "," L")}Z',v['acc'],lw))
        for d in range(200,341,20): a=math.radians(d);g.append(L(f'M{hx},{hyy-u*.1} L{hx+math.cos(a)*u*.75:.1f},{hyy-u*.1+math.sin(a)*u*.75:.1f}','#2a2530',lw*.5))
        g.append(flower(hx,hyy-u*.55,u*.1,'#ffffff','#ff4f8b',1))
    if wp=='kunai':
        hx=X-sh*.88-aw;hyy=torsoTop+u*.1+arm
        g.append(f'<g transform="rotate(-20 {hx} {hyy})">'+P(f'M{hx},{hyy-u*.75} L{hx+u*.09},{hyy-u*.3} L{hx-u*.09},{hyy-u*.3}Z',F('mt'),lw)+P(f'M{hx-u*.035},{hyy-u*.3} h{u*.07} v{u*.3} h{-u*.07}Z','#2a2530',lw*.8)+E(hx,hyy+u*.04,u*.05,u*.05,'none',lw)+'</g>')
    # ===== neck + head
    g.append(P(f'M{X-hr*.3},{neckTop-u*.15} L{X+hr*.3},{neckTop-u*.15} L{X+hr*.34},{torsoTop+u*.08} L{X-hr*.34},{torsoTop+u*.08}Z',F('s') if v.get('face','mask')!='mask' else F('m'),lw))
    if b in('scarf','scarf_long'):
        g.append(P(f'M{X-hr*.95},{neckTop-u*.02} Q{X},{neckTop+u*.32} {X+hr*.95},{neckTop-u*.02} L{X+hr*1.0},{neckTop+u*.16} Q{X},{neckTop+u*.5} {X-hr*1.0},{neckTop+u*.16}Z',F('a'),lw))
    hw_=v.get('headwear','none')
    if hw_ in('hood','hoodcat'):
        g.append(E(X,hy,hr*1.1,hR*1.06,F('m'),lw))
        for sg in (1,-1):
            if hw_=='hood' and not v.get('male'): g.append(P(f'M{X+sg*hr*.55},{hy-hR*.85} Q{X+sg*hr*1.15},{hy-hR*1.55} {X+sg*hr*1.05},{hy-hR*.55}Z',F('m'),lw))
            elif hw_=='hood' and sg==1: g.append(P(f'M{X+hr*.7},{hy-hR*.3} Q{X+hr*1.6},{hy-hR*.1} {X+hr*1.75},{hy+hR*.5} L{X+hr*1.5},{hy+hR*.55} Q{X+hr*1.3},{hy+hR*.1} {X+hr*.75},{hy}Z',F('m'),lw*.9))
            elif hw_=='hoodcat':
                g.append(P(f'M{X+sg*hr*.25},{hy-hR*.95} L{X+sg*hr*.85},{hy-hR*1.55} L{X+sg*hr*1.0},{hy-hR*.55}Z',F('m'),lw))
                g.append(P(f'M{X+sg*hr*.48},{hy-hR*.95} L{X+sg*hr*.82},{hy-hR*1.3} L{X+sg*hr*.88},{hy-hR*.8}Z',v['acc'],lw*.6))
    elif hw_=='hoodbunny':
        for sg in (1,-1):
            g.append(P(f'M{X+sg*hr*.2},{hy-hR*.8} Q{X+sg*hr*.15},{hy-hR*2.4} {X+sg*hr*.6},{hy-hR*2.5} Q{X+sg*hr*.95},{hy-hR*2.1} {X+sg*hr*.75},{hy-hR*.75}Z',F('m'),lw))
            g.append(P(f'M{X+sg*hr*.35},{hy-hR*.95} Q{X+sg*hr*.35},{hy-hR*2.1} {X+sg*hr*.58},{hy-hR*2.25} Q{X+sg*hr*.72},{hy-hR*1.9} {X+sg*hr*.6},{hy-hR*.95}Z',v['acc'],lw*.6))
        g.append(E(X,hy,hr*1.1,hR*1.06,F('m'),lw))
    elif hw_!='bandana':
        g.append(E(X,hy-hR*.04,hr*1.06,hR*1.04,F('h'),lw))
    else:
        g.append(E(X,hy-hR*.04,hr*1.06,hR*1.04,F('h'),lw))
    # face
    male=v.get('male',False)
    if male: g.append(P(f'M{X-hr*.86},{fy+hR*.05} A{hr*.86},{hR*.86} 0 0 1 {X+hr*.86},{fy+hR*.05} L{X+hr*.82},{fy+hR*.55} Q{X+hr*.7},{fy+hR*.9} {X},{fy+hR*.92} Q{X-hr*.7},{fy+hR*.9} {X-hr*.82},{fy+hR*.55}Z',F('s'),lw))
    else: g.append(E(X,fy,hr*.86,hR*.84,F('s'),lw))
    ey=fy+hR*.03;ex=hr*.37;cute=v.get('cute',False)
    if SIMPLE:
        for sg in (1,-1):
            cx=X+sg*hr*.34
            if male:
                ey2=ey+hR*.02
                g.append(E(cx,ey2,hr*.085,hR*.075,'#1b1418',0))
                g.append(E(cx-sg*hr*.025,ey2-hR*.03,hr*.025,hR*.022,'#ffffff',0))
                bc=v.get('brow',shade(v['hair'],.7)) if v.get('face')!='mask' or True else OUT
                g.append(P(f'M{cx-sg*hr*.2},{ey2-hR*.07} L{cx+sg*hr*.2},{ey2-hR*.2} L{cx+sg*hr*.22},{ey2-hR*.12} L{cx-sg*hr*.18},{ey2-hR*.01}Z',v.get('brow',shade(v['hair'],.55)),lw*.5))
            else:
                g.append(E(cx,ey,hr*.075,hR*.115,'#1b1418',0))
                g.append(E(cx-sg*hr*.022,ey-hR*.045,hr*.026,hR*.03,'#ffffff',0))
                g.append(L(f'M{cx+sg*hr*.06},{ey-hR*.1} l{sg*hr*.07},{-hR*.05} M{cx+sg*hr*.075},{ey-hR*.04} l{sg*hr*.075},{-hR*.02}',OUT,lw*.55))
                g.append(L(f'M{cx-sg*hr*.1},{ey-hR*.23} Q{cx},{ey-hR*.28} {cx+sg*hr*.12},{ey-hR*.22}',shade(v['hair'],.8),lw*.65))
        if male and v.get('face','mask') not in('mask','oni'): g.append(L(f'M{X+hr*.02},{ey+hR*.12} l{-hr*.05},{hR*.16} l{hr*.06},0',shade(v['skin'],.7),lw*.5))
    for sg in (() if SIMPLE else (1,-1)):
        if male:
            cx=X+sg*ex;rx,ry=hr*.17,hR*.12
            g.append(P(f'M{cx-sg*rx*1.05},{ey-ry*.3} Q{cx},{ey-ry*1.5} {cx+sg*rx*1.2},{ey-ry*1.0} Q{cx+sg*rx*.6},{ey+ry*1.1} {cx-sg*rx*1.05},{ey-ry*.3}Z','#ffffff',lw*.5))
            g.append(E(cx+sg*rx*.05,ey-ry*.15,rx*.5,ry*.95,F('iris'),0))
            g.append(E(cx+sg*rx*.05,ey-ry*.1,rx*.22,ry*.5,'#120c14',0))
            g.append(E(cx-sg*rx*.15,ey-ry*.55,rx*.16,ry*.2,'#ffffff',0))
            g.append(L(f'M{cx-sg*rx*1.15},{ey-ry*.25} Q{cx},{ey-ry*1.65} {cx+sg*rx*1.3},{ey-ry*1.05}',OUT,lw*1.45))
            g.append(L(f'M{cx-sg*rx*.2},{ey+ry*.75} L{cx+sg*rx*.9},{ey+ry*.2}',OUT,lw*.5))
            by=ey-ry*2.6
            g.append(L(f'M{cx-sg*rx*1.0},{by+hR*.07} L{cx+sg*rx*1.15},{by-hR*.03}',v.get('brow',shade(v['hair'],.75)),lw*1.4))
            continue
        cx=X+sg*ex;rx,ry=hr*(.19 if cute else .16),hR*(.27 if cute else .21)
        g.append(E(cx,ey,rx,ry,'#ffffff',lw*.55))
        g.append(E(cx,ey+ry*.12,rx*.84,ry*.86,F('iris'),0))
        g.append(E(cx,ey+ry*.22,rx*.4,ry*.42,'#140c16',0))
        g.append(E(cx-rx*.3,ey-ry*.32,rx*.34,ry*.24,'#ffffff',0))
        g.append(E(cx+rx*.3,ey+ry*.4,rx*.16,ry*.11,'#ffffff',0))
        if cute: g.append(E(cx,ey+ry*.55,rx*.5,ry*.12,'#ffffff',0,'opacity=".35"'))
        g.append(L(f'M{cx-rx*1.18},{ey-ry*.5} Q{cx},{ey-ry*1.38} {cx+rx*1.18},{ey-ry*.5}',OUT,lw*(1.6 if cute else 1.35)))
        if cute: g.append(L(f'M{cx+sg*rx*1.05},{ey-ry*.55} l{sg*rx*.35},{-ry*.3}',OUT,lw*.9))
        by=ey-ry*1.75
        if v.get('face','mask') in('mask','oni') and not cute: g.append(L(f'M{cx-sg*rx*.9},{by+hR*.02} L{cx+sg*rx*.9},{by-hR*.03}',v.get('brow',shade(v['hair'],.8)),lw*.85))
        else: g.append(L(f'M{cx-sg*rx*.85},{by-hR*.03} Q{cx},{by-hR*.07} {cx+sg*rx*.85},{by+hR*.01}',v.get('brow',shade(v['hair'],.8)),lw*.8))
    if not male:
        for sg in (1,-1): g.append(E(X+sg*ex*1.18,ey+hR*.28,hr*.1,hR*.04,'#ff8fa3',0,'opacity=".35"'))
    face=v.get('face','mask')
    if face=='mask' or face=='oni':
        my=ey+hR*.27;mc=v.get('mask_col',v['main2'])
        g.append(P(f'M{X-hr*.88},{my} Q{X},{my-hR*.12} {X+hr*.88},{my} Q{X+hr*.8},{fy+hR*.85} {X},{fy+hR*.9} Q{X-hr*.8},{fy+hR*.85} {X-hr*.88},{my}Z',mc,lw))
        if face=='oni':
            g.append(L(f'M{X-hr*.45},{my+hR*.32} Q{X},{my+hR*.45} {X+hr*.45},{my+hR*.32}','#ffffff',lw*1.2))
            for sg in (1,-1): g.append(P(f'M{X+sg*hr*.3},{my+hR*.33} l{sg*hr*.06},{hR*.15} l{sg*hr*.06},{-hR*.13}Z','#ffffff',lw*.5))
        else: g.append(L(f'M{X-hr*.2},{my+hR*.25} Q{X},{my+hR*.3} {X+hr*.2},{my+hR*.25}',lite(mc,.3),lw*.6))
    else:
        m=v.get('mouth','smile')
        if m=='smirk': g.append(L(f'M{X-hr*.12},{fy+hR*.52} Q{X+hr*.02},{fy+hR*.56} {X+hr*.16},{fy+hR*.46}','#7a3a3a',lw*.8))
        elif m=='grin': g.append(P(f'M{X-hr*.16},{fy+hR*.47} Q{X},{fy+hR*.62} {X+hr*.18},{fy+hR*.44} Q{X},{fy+hR*.5} {X-hr*.16},{fy+hR*.47}Z','#ffffff',lw*.7))
        elif m=='open': g.append(P(f'M{X-hr*.12},{fy+hR*.45} Q{X},{fy+hR*.68} {X+hr*.12},{fy+hR*.45}Z','#c4485e',lw*.7))
        elif m=='cat': g.append(L(f'M{X-hr*.14},{fy+hR*.47} q{hr*.07},{hR*.08} {hr*.14},0 q{hr*.07},{hR*.08} {hr*.14},0','#7a2a3a',lw*.8))
        else: g.append(L(f'M{X-hr*.09},{fy+hR*.5} Q{X},{fy+hR*.58} {X+hr*.09},{fy+hR*.5}','#9a3a4a',lw*.8))
    # front hair / headwear
    if hw_=='hood':
        g.append(P(f'M{X-hr*1.08},{fy+hR*.1} Q{X-hr*1.1},{hy-hR*1.08} {X},{hy-hR*1.08} Q{X+hr*1.1},{hy-hR*1.08} {X+hr*1.08},{fy+hR*.1} L{X+hr*.88},{fy+hR*.05} Q{X+hr*.85},{ey-hR*.42} {X},{ey-hR*.45} Q{X-hr*.85},{ey-hR*.42} {X-hr*.88},{fy+hR*.05}Z',F('m'),lw))
        g.append(P(f'M{X-hr*.35},{ey-hR*.5} L{X+hr*.35},{ey-hR*.5} L{X+hr*.3},{ey-hR*.38} L{X-hr*.3},{ey-hR*.38}Z',v.get('crest',v['acc']),lw*.7))
    elif hw_=='hoodcat':
        g.append(P(f'M{X-hr*1.08},{fy+hR*.3} Q{X-hr*1.1},{hy-hR*1.08} {X},{hy-hR*1.08} Q{X+hr*1.1},{hy-hR*1.08} {X+hr*1.08},{fy+hR*.3} L{X+hr*.9},{fy+hR*.2} Q{X+hr*.85},{ey-hR*.5} {X+hr*.3},{ey-hR*.52} L{X},{ey-hR*.36} L{X-hr*.3},{ey-hR*.52} Q{X-hr*.85},{ey-hR*.5} {X-hr*.9},{fy+hR*.2}Z',F('h'),lw))
        g.append(P(f'M{X-hr*1.1},{fy-hR*.05} Q{X-hr*1.12},{hy-hR*1.1} {X},{hy-hR*1.1} Q{X+hr*1.12},{hy-hR*1.1} {X+hr*1.1},{fy-hR*.05} L{X+hr*.95},{ey-hR*.45} Q{X},{ey-hR*.95} {X-hr*.95},{ey-hR*.45}Z',F('m'),lw))
        g.append(E(X,hy-hR*1.12,hr*.14,hR*.12,v['acc'],lw*.8))
    elif hw_=='hoodbunny':
        g.append(P(f'M{X-hr*1.05},{fy+hR*.35} Q{X-hr*1.15},{hy-hR*1.1} {X},{hy-hR*1.08} Q{X+hr*1.15},{hy-hR*1.1} {X+hr*1.05},{fy+hR*.35} L{X+hr*.9},{fy+hR*.2} Q{X+hr*.75},{ey-hR*.55} {X+hr*.2},{ey-hR*.5} L{X},{ey-hR*.3} L{X-hr*.15},{ey-hR*.52} Q{X-hr*.75},{ey-hR*.55} {X-hr*.9},{fy+hR*.2}Z',F('h'),lw))
        g.append(P(f'M{X-hr*1.1},{fy+hR*.1} Q{X-hr*1.12},{hy-hR*1.1} {X},{hy-hR*1.1} Q{X+hr*1.12},{hy-hR*1.1} {X+hr*1.1},{fy+hR*.1} L{X+hr*.96},{ey-hR*.4} Q{X},{ey-hR*.92} {X-hr*.96},{ey-hR*.4}Z',F('m'),lw))
        for dx in (-.55,.55): g.append(E(X+hr*dx,hy-hR*.82,hr*.11,hR*.09,v['acc'],lw*.6))
    elif hw_=='kasa':
        g.append(P(f'M{X-hr*.98},{fy+hR*.2} Q{X-hr*1.05},{ey-hR*.75} {X},{ey-hR*.7} Q{X+hr*1.05},{ey-hR*.75} {X+hr*.98},{fy+hR*.2} L{X+hr*.88},{fy} Q{X+hr*.6},{ey-hR*.45} {X},{ey-hR*.42} Q{X-hr*.6},{ey-hR*.45} {X-hr*.88},{fy}Z',F('h'),lw))
        ky=ey-hR*.72;kw=hr*2.35
        g.append(P(f'M{X-kw},{ky+hR*.1} L{X},{ky-hR*.75} L{X+kw},{ky+hR*.1} Q{X},{ky+hR*.32} {X-kw},{ky+hR*.1}Z','#d9b96e',lw))
        for i in range(-3,4): g.append(L(f'M{X},{ky-hR*.7} L{X+i*kw*.3},{ky+hR*.12}','#b0914f',lw*.5))
        g.append(P(f'M{X+kw*.35},{ky-hR*.35} Q{X+kw*.7},{ky-hR*1.0} {X+kw*.55},{ky-hR*.25}Z','#f6f1e4',lw*.7))
    elif hw_=='furhood':
        g.append(P(f'M{X-hr*1.15},{fy+hR*.45} Q{X-hr*1.25},{hy-hR*1.2} {X},{hy-hR*1.2} Q{X+hr*1.25},{hy-hR*1.2} {X+hr*1.15},{fy+hR*.45} L{X+hr*.92},{fy+hR*.2} Q{X+hr*.85},{ey-hR*.55} {X},{ey-hR*.58} Q{X-hr*.85},{ey-hR*.55} {X-hr*.92},{fy+hR*.2}Z','#8a7a68',lw))
        for sg in (1,-1): g.append(P(f'M{X+sg*hr*.45},{hy-hR*1.0} L{X+sg*hr*.95},{hy-hR*1.6} L{X+sg*hr*1.05},{hy-hR*.75}Z','#8a7a68',lw))
        for i in range(11):
            a=math.pi*(1.0-i/10);g.append(E(X+math.cos(a)*hr*.9,ey-hR*.45-math.sin(a)*hR*.25+(hR*.6 if i in(0,10) else 0)*0,hr*.12,hR*.1,'#e2d8ca',lw*.45))
    else:
        bs=v.get('bangs','swept')
        if bs=='blunt':
            g.append(P(f'M{X-hr*1.06},{fy+hR*.55} Q{X-hr*1.15},{hy-hR*1.1} {X},{hy-hR*1.08} Q{X+hr*1.15},{hy-hR*1.1} {X+hr*1.06},{fy+hR*.55} L{X+hr*.88},{fy+hR*.5} L{X+hr*.86},{ey-hR*.48} L{X-hr*.86},{ey-hR*.48} L{X-hr*.88},{fy+hR*.5}Z',F('h'),lw))
            for dx in (-.45,0,.45): g.append(L(f'M{X+hr*dx},{ey-hR*.5} l{hr*.05},{-hR*.3}',shade(v['hair'],.6),lw*.5))
        elif bs=='spiky':
            sp=[];n=9
            for i in range(n+1):
                t=i/n;a=math.pi*(1.05-t*1.1);r=hr*(1.15 if i%2==0 else 1.45);sp.append(f'{X+math.cos(a)*r:.1f},{hy-hR*.15-math.sin(a)*r*hR/hr:.1f}')
            g.append(P(f'M{X-hr*1.0},{fy} L'+' L'.join(sp)+f' L{X+hr*1.0},{fy} Q{X},{ey-hR*.55} {X-hr*1.0},{fy}Z',F('h'),lw))
        else:
            g.append(P(f'M{X-hr*1.05},{fy+hR*.35} Q{X-hr*1.15},{hy-hR*1.1} {X},{hy-hR*1.08} Q{X+hr*1.15},{hy-hR*1.1} {X+hr*1.05},{fy+hR*.35} L{X+hr*.9},{fy+hR*.2} Q{X+hr*.75},{ey-hR*.55} {X+hr*.2},{ey-hR*.5} L{X},{ey-hR*.3} L{X-hr*.15},{ey-hR*.52} Q{X-hr*.75},{ey-hR*.55} {X-hr*.9},{fy+hR*.2}Z',F('h'),lw))
        if hs in('hime','pony','twin','side','long'):
            for sg in (1,-1): g.append(P(f'M{X+sg*hr*.95},{fy} Q{X+sg*hr*1.08},{fy+hR*.7} {X+sg*hr*.86},{fy+hR*1.1} L{X+sg*hr*.78},{fy+hR*.3}Z',F('h'),lw*.9))
        if hw_=='bandana':
            g.append(P(f'M{X-hr*1.1},{ey-hR*.45} Q{X-hr*1.1},{hy-hR*1.12} {X},{hy-hR*1.12} Q{X+hr*1.1},{hy-hR*1.12} {X+hr*1.1},{ey-hR*.45} Q{X},{ey-hR*.7} {X-hr*1.1},{ey-hR*.45}Z',F('a'),lw))
            for dx,dy in ((-.5,-.8),(.3,-.95),(.65,-.6)): g.append(E(X+hr*dx,hy+hR*dy,hr*.07,hR*.06,'#ffffff',0))
        if hw_=='goggle':
            gy=ey-hR*.62
            g.append(P(f'M{X-hr*1.08},{gy-hR*.08} L{X+hr*1.08},{gy-hR*.08} L{X+hr*1.08},{gy+hR*.1} L{X-hr*1.08},{gy+hR*.1}Z',F('a'),lw))
            for sg in (1,-1): g.append(E(X+sg*hr*.42,gy-hR*.02,hr*.28,hR*.2,'#9fe0ff',lw)); g.append(E(X+sg*hr*.42-hr*.08,gy-hR*.08,hr*.08,hR*.05,'#ffffff',0))
    if hs=='odango':
        for sg in (1,-1): g.append(E(X+sg*hr*.78,hy-hR*.9,hr*.36,hR*.34,F('h'),lw)); g.append(L(f'M{X+sg*hr*.6},{hy-hR*1.0} q{sg*hr*.2},{-hR*.15} {sg*hr*.38},0',lite(v['hair'],.3),lw*.6))
    # head accessories
    for acc in v.get('acc_list',[]):
        if acc=='ribbon':
            ry=hy-hR*.95;rx0=X+hr*.45;rc=v.get('ribbon',v['acc'])
            for sg in (1,-1): g.append(P(f'M{rx0},{ry} Q{rx0+sg*hr*.8},{ry-hR*.65} {rx0+sg*hr*.95},{ry-hR*.05} Q{rx0+sg*hr*.6},{ry+hR*.1} {rx0},{ry}Z',rc,lw))
            g.append(E(rx0,ry,hr*.14,hR*.12,lite(rc,.4),lw))
        if acc=='twinribbons':
            rc=v.get('ribbon',v['acc'])
            for sg in (1,-1):
                rx0=X+sg*hr*.9;ry=hy-hR*.6
                for s2 in (1,-1): g.append(P(f'M{rx0},{ry} Q{rx0+s2*hr*.45},{ry-hR*.4} {rx0+s2*hr*.55},{ry} Q{rx0+s2*hr*.35},{ry+hR*.12} {rx0},{ry}Z',rc,lw*.85))
                g.append(E(rx0,ry,hr*.09,hR*.08,lite(rc,.4),lw*.8))
        if acc=='kanzashi':
            kx=X-hr*.7;ky=hy-hR*.75;kc=v.get('kanzashi','#ff8fb3')
            g.append(flower(kx,ky,hr*.2,kc,'#ffe08a',1.4)); g.append(flower(kx+hr*.28,ky+hR*.12,hr*.13,lite(kc,.4),'#ffe08a',1.1))
            for i in range(3): g.append(L(f'M{kx+hr*(.05+i*.08)},{ky+hR*.12} l0,{hR*(.35+i*.08)}','#d9a520',lw*.45)); g.append(E(kx+hr*(.05+i*.08),ky+hR*(.5+i*.08),hr*.035,hR*.035,kc,lw*.4))
        if acc=='foxmask':
            mx=X+hr*.85;my=hy-hR*.55;s=hr*.5
            g.append(f'<g transform="rotate(18 {mx} {my})">'+P(f'M{mx-s},{my-s*.3} L{mx-s*.75},{my-s*1.15} L{mx-s*.25},{my-s*.55} L{mx+s*.25},{my-s*.55} L{mx+s*.75},{my-s*1.15} L{mx+s},{my-s*.3} Q{mx+s*.7},{my+s*.9} {mx},{my+s*1.05} Q{mx-s*.7},{my+s*.9} {mx-s},{my-s*.3}Z','#fbf7f0',lw)
                     +L(f'M{mx-s*.62},{my-s*.05} q{s*.25},{-s*.2} {s*.42},0 M{mx+s*.2},{my-s*.05} q{s*.25},{-s*.2} {s*.42},0','#e0412f',lw*.9)
                     +P(f'M{mx-s*.62},{my-s*.95} L{mx-s*.5},{my-s*.6} L{mx-s*.72},{my-s*.5}Z','#e0412f',0)+P(f'M{mx+s*.62},{my-s*.95} L{mx+s*.5},{my-s*.6} L{mx+s*.72},{my-s*.5}Z','#e0412f',0)
                     +E(mx,my+s*.75,s*.12,s*.08,'#2a2530',0)+'</g>')
        if acc=='tengu':
            mx=X+hr*.85;my=hy-hR*.55;s=hr*.45
            g.append(f'<g transform="rotate(15 {mx} {my})">'+E(mx,my,s,s*1.05,'#d8342c',lw)+P(f'M{mx-s*.12},{my} L{mx+s*.12},{my} L{mx},{my+s*1.1}Z','#b8251f',lw*.8)
                     +L(f'M{mx-s*.6},{my-s*.35} l{s*.35},{s*.12} M{mx+s*.6},{my-s*.35} l{-s*.35},{s*.12}','#2a2530',lw*.9)+L(f'M{mx-s*.7},{my-s*.6} l{s*.4},{s*.05} M{mx+s*.7},{my-s*.6} l{-s*.4},{s*.05}','#ffffff',lw*1.2)+'</g>')
        if acc=='bells_hair':
            for sg in (1,-1): g.append(E(X+sg*hr*.92,hy-hR*.35,hr*.09,hR*.09,'#f5c542',lw*.7))
    svg=f'<svg viewBox="0 0 300 520" width="100%" role="img" aria-label="{v["label"]}"><defs>{"".join(defs)}</defs><ellipse cx="150" cy="508" rx="95" ry="9" fill="#000" opacity=".12"/>{"".join(g)}</svg>'
    return re.sub(r'(\d+\.\d)\d+',r'\1',svg)
