# Original sumi-e style backdrop: washi fiber, ink-wash ridges, mist, moon, plum branch, birds.
def backdrop(w=1400, h=640, dx=0.0, dy=0.0):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMax slice">
<defs>
<filter id="wash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="18"/><feGaussianBlur stdDeviation="1.6"/></filter>
<filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="fiber"><feTurbulence type="fractalNoise" baseFrequency=".9 .04" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .30  0 0 0 0 .22  0 0 0 .10 0"/></filter>
<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f2e9" stop-opacity="0"/><stop offset=".35" stop-color="#f6f2e9" stop-opacity=".6"/><stop offset=".55" stop-color="#f6f2e9" stop-opacity=".85"/><stop offset=".75" stop-color="#f6f2e9" stop-opacity=".5"/><stop offset="1" stop-color="#f6f2e9" stop-opacity="0"/></linearGradient>
<linearGradient id="r1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2e35" stop-opacity=".16"/><stop offset="1" stop-color="#2a2e35" stop-opacity="0"/></linearGradient>
<linearGradient id="r2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2e35" stop-opacity=".22"/><stop offset="1" stop-color="#2a2e35" stop-opacity=".02"/></linearGradient>
<linearGradient id="r3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2329" stop-opacity=".30"/><stop offset="1" stop-color="#1f2329" stop-opacity=".06"/></linearGradient>
</defs>
<rect width="100%" height="100%" fill="#f6f2e9"/>
<rect width="100%" height="100%" filter="url(#fiber)"/>
<g transform="translate({-dx*w} {dy*h})"><circle cx="{w*0.70}" cy="{h*0.30}" r="{h*0.13}" fill="none" stroke="#2a2e35" stroke-opacity=".10" stroke-width="2"/>
<circle cx="{w*0.70}" cy="{h*0.30}" r="{h*0.13}" fill="#2a2e35" fill-opacity=".03"/></g>
<g filter="url(#wash)">
<path d="M-60 {h*.62} C{w*.08} {h*.50} {w*.14} {h*.44} {w*.22} {h*.47} S{w*.36} {h*.36} {w*.44} {h*.42} S{w*.58} {h*.52} {w*.66} {h*.40} S{w*.82} {h*.30} {w*.90} {h*.41} S{w} {h*.46} {w} {h*.46} L{w+60} {h*.6} V{h+60} H-60Z" fill="url(#r1)"/>
<path d="M-60 {h*.74} C{w*.06} {h*.66} {w*.12} {h*.58} {w*.20} {h*.63} S{w*.30} {h*.70} {w*.38} {h*.60} S{w*.50} {h*.50} {w*.57} {h*.62} S{w*.70} {h*.72} {w*.80} {h*.60} S{w*.94} {h*.56} {w} {h*.66} L{w+60} {h*.6} V{h+60} H-60Z" fill="url(#r2)"/>
</g>
<rect x="-40" y="{h*.56}" width="{w+80}" height="{h*.26}" fill="url(#mist)" filter="url(#soft)"/>
<g filter="url(#wash)">
<path d="M-60 {h*.90} C{w*.10} {h*.80} {w*.18} {h*.76} {w*.27} {h*.84} S{w*.42} {h*.92} {w*.52} {h*.82} S{w*.70} {h*.74} {w*.78} {h*.86} S{w*.92} {h*.90} {w} {h*.80} L{w+60} {h*.6} V{h+60} H-60Z" fill="url(#r3)"/>
</g>
<g transform="translate({-dx*w} {dy*h})"><g fill="none" stroke="#2a2e35" stroke-opacity=".22" stroke-linecap="round">
<path d="M{w*.60} {h*.20} q7 -6 14 0 q7 -6 14 0" stroke-width="2"/>
<path d="M{w*.64} {h*.25} q5 -4 10 0 q5 -4 10 0" stroke-width="1.6"/>
<path d="M{w*.575} {h*.27} q4 -3 8 0 q4 -3 8 0" stroke-width="1.4"/>
</g>
<g stroke="#1f2329" stroke-linecap="round" fill="none" stroke-opacity=".28" filter="url(#wash)">
<path d="M{w} {h*.02} C{w*.93} {h*.05} {w*.88} {h*.10} {w*.83} {h*.09} S{w*.76} {h*.13} {w*.72} {h*.12}" stroke-width="9"/>
<path d="M{w*.88} {h*.07} C{w*.87} {h*.14} {w*.85} {h*.19} {w*.82} {h*.22}" stroke-width="5"/>
<path d="M{w*.80} {h*.105} C{w*.78} {h*.05} {w*.76} {h*.03} {w*.745} {h*.01}" stroke-width="4"/>
<path d="M{w*.75} {h*.12} C{w*.73} {h*.16} {w*.71} {h*.17} {w*.69} {h*.19}" stroke-width="3"/>
</g>
'''+''.join(blossom(x*w, y*h, r) for x,y,r in [(.835,.075,10),(.79,.13,8),(.82,.215,9),(.755,.035,7),(.70,.18,8),(.73,.11,6),(.86,.14,7),(.775,.165,5),(.905,.045,8)])+'</g></svg>'

def blossom(cx, cy, r):
    import math
    pet = ''.join(f'<circle cx="{cx+r*0.9*math.cos(a)}" cy="{cy+r*0.9*math.sin(a)}" r="{r*0.62}"/>' for a in [i*2*math.pi/5 - math.pi/2 for i in range(5)])
    return f'<g fill="#ffffff" fill-opacity=".55" stroke="#2a2e35" stroke-opacity=".30" stroke-width="1">{pet}</g><circle cx="{cx}" cy="{cy}" r="{r*0.28}" fill="#2a2e35" fill-opacity=".35"/>'

def scroll_panel(w=260, h=640):
    # vertical hanging-scroll painting for variant B
    s = backdrop(700, 1000)
    return s
