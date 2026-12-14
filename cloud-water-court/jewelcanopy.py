"""A jade canopy for the entrance terrace. Right-handed, Z up, in metres.
The wind-shaped scaffold is drawn explicitly; every leaf grows on a tapering twig.
Only the supplied mesh builder is touched.
"""
from math import cos, sin, pi, sqrt
from random import Random

def add(a, b):
    return (a[0]+b[0], a[1]+b[1], a[2]+b[2])

def mul(a, k):
    return (a[0]*k, a[1]*k, a[2]*k)

def sub(a, b):
    return (a[0]-b[0], a[1]-b[1], a[2]-b[2])

def norm(a):
    return mul(a, 1/max(1e-10, sqrt(sum(q*q for q in a))))

def cross(a, b):
    x,y,z = a
    u,v,w = b
    return (y*w-z*v, z*u-x*w, x*v-y*u)

def mix(a,b,t):
    return add(a,mul(sub(b,a),t))

def sample(path, t):
    n=len(path)-1
    k=min(n-1,max(0,int(t)))
    t=min(1.,max(0.,t-k))
    a,b,c,d=path[max(0,k-1)],path[k],path[k+1],path[min(n,k+2)]
    return tuple(q+.5*t*((r-p)+t*((2*p-5*q+4*r-s)+t*(3*(q-r)+s-p))) for p,q,r,s in zip(a,b,c,d))

def canopy(b):
    rng=Random(67850)
    rand=rng.uniform
    up=(0,0,1)
    front=norm((.23,-1,-.16))

    def strand(path, sides=7, steps=3, detail=.4, filaments=(), phase=0):
        """Parallel-transported frame avoids twisting the mesh at the elbows."""
        rows=(len(path)-1)*steps
        vs=[]; fs=[]
        axis=(0,-1,0)
        frame=[]
        for j in range(rows+1):
            t=j/steps
            p=sample(path,t)
            d=norm(sub(sample(path,t+.025),sample(path,t-.025)))
            if abs(sum(a*c for a,c in zip(d,axis)))>.993:
                axis=up if abs(d[2])<.96 else (1,0,0)
            v=norm(cross(d,axis))
            axis=norm(cross(v,d))
            spin=phase+.47*t+.4*sin(.82*t+phase)+.16*sin(t*1.41)
            r=max(.001,p[3])
            frame.append((p[:3],r,axis,v,spin))
            for k in range(sides):
                a=2*pi*k/sides
                s=a-spin
                mult=1+detail*(.104*cos(3*s)+.062*sin(5*s+phase)+.049*cos(7*s+.23*t))
                if sides>=10:
                    # Compression wood, a few deep valleys and one-sided swellings.
                    # These follow the grain for a time before fading under the surface.
                    grain=.63*sin(.76*t+phase)+.18*t
                    g=a-grain
                    mult+=detail*(.092*cos(2*g+.4*sin(t))+.083*sin(g+.68*t)
                        +.052*cos(6*g+.31*t)+.042*cos(9*g+.2*t))
                    if sides==26:
                        for arrest,duration,bearing,weight in (
                            (2.35,1.0,-.49,.25),(4.41,.72,1.87,.32),
                            (6.65,.56,-1.16,.37),(7.55,.74,.73,.28),
                            (9.8,.76,2.39,.31),(11.56,1.27,-.83,.28),
                            (13.7,.74,.93,.19),(16.02,.71,-.48,.27)):
                            axial=(t-arrest)/duration
                            mult+=weight/(1+axial**4+9*(1-cos(a-bearing-.28*axial)))
                h=add(mul(axis,cos(a)),mul(v,sin(a)))
                vs.append(add(p,mul(h,r*mult)))
                if j:
                    i=(j-1)*sides
                    h=i+k; l=i+(k+1)%sides
                    fs.append((h,l,l+sides,h+sides))
        # A closed, rounded taper. The base intersects its parent branch.
        vs.append(path[-1][:3]);top=len(vs)-1
        for k in range(sides):
            fs.append((rows*sides+k,rows*sides+(k+1)%sides,top))
        b.mesh('stem',vs,fs,smooth=True)
        for a,lo,hi,w in filaments:
            ribbon=[];edge=[]
            ilo=int(lo*rows);ihi=int(hi*rows)
            for j in range(ilo,ihi+1):
                o,r,u,v,tw=frame[j]
                f=(j-ilo)/max(1,ihi-ilo)
                angle=a+tw*.55+.151*sin(f*5+a)
                # Interpolate on the actual cross section instead of floating above it.
                k=(angle/(2*pi)%1)*sides
                i=int(k)
                p=mix(vs[j*sides+i],vs[j*sides+(i+1)%sides],k-i)
                normal=norm(sub(p,o))
                p=add(p,mul(normal,.003+.002*r))
                side=add(mul(u,-sin(angle)),mul(v,cos(angle)))
                thick=w*(.045+.955*sin(pi*f)**.72)*(.43+.57*r)
                ribbon.extend((add(p,mul(side,-thick)),add(p,mul(normal,thick*.42)),add(p,mul(side,thick))))
                if j>ilo:
                    base=(j-ilo-1)*3
                    edge.extend([(base+i,base+1+i,base+4+i,base+3+i) for i in [0,1]])
            b.mesh('silk',ribbon,edge,True)
        return frame

    def leaf(origin, direction, length, twist):
        """Three gemstone cross sections form a convex, rounded blade and midrib."""
        f=norm(direction)
        h=norm(cross(front,f))
        n=norm(cross(f,h))
        side=add(mul(h,cos(twist)),mul(n,sin(twist)))
        out=norm(cross(f,side))
        willow=direction[2]<-.13
        if willow:
            length*=1.28
        width=length*(rand(.158,.249) if willow else rand(.228,.32))
        bend=rand(-.07,.14)
        ridge=rand(.055,.106)*length
        vs=[origin];fs=[]
        for i,(t,m) in enumerate(((.21,.78),(.49,1.),(.79,.53 if willow else .712))):
            p=add(origin,mul(f,length*t))
            p=add(p,mul(out,length*(sin(t*pi)*bend-.054*t*t)))
            p=add(p,mul(side,.037*length*sin(t*pi)))
            vs.extend((add(p,mul(out,ridge*m)),add(p,mul(side,-m*width)),
                       add(p,mul(out,-ridge*.57*m)),add(p,mul(side,m*width))))
            if i:
                for j in range(4):
                    l=1+(i-1)*4+j; k=1+(i-1)*4+(j+1)%4
                    fs.append((l,k,k+4,l+4))
        vs.append(add(add(origin,mul(f,length)),mul(out,-.054*length)))
        for i in range(4):
            fs.extend([(0,1+(i+1)%4,1+i),(9+i,9+(i+1)%4,13)])
        b.mesh('leaves',vs,fs,True)
        if rng.random()<.37 and length>.153:
            vs2=[]
            for j,k in enumerate((0,1,5,9,13)):
                p=add(vs[k],mul(out,.0012))
                s=mul(side,length*[.002,.011,.014,.007,.002][j])
                vs2.extend([sub(p,s),add(p,s)])
            b.mesh('vein',vs2,[(i,i+2,i+3,i+1) for i in range(0,8,2)])

    def spray(root, vector, length, density=1.):
        """Alternating fans, with different foreshortening on each side."""
        d=norm(vector)
        crosswise=norm(cross(d,front))
        arc=rand(.07,.22)
        def center(t):
            return add(add(root,mul(d,length*t)),mul(up,length*arc*sin(t*pi)))
        p=[(*center(j/4),length*(.015-.012*j/4)) for j in range(5)]
        strand(p,4,1,0.)
        n=max(4,round(length*rand(9.2,12.4)*density))
        phase=rand(-.8,.8)
        for j in range(n):
            t=.13+.84*(j+rand(-.18,.18))/n
            factor=1 if j%2==1 else -1
            v=add(mul(d,rand(.18,.66)),mul(crosswise,factor*rand(.7,1.08)))
            v=add(v,mul(front,rand(-.66,.62)))
            v=add(v,mul(up,-.087-.266*t))
            L=rand(.142,.24)*(.92+.2*sin(pi*t))*(1-.23*t)
            leaf(sample(p,4*t)[:3],v,L,phase+rand(-1.03,1.03))
        leaf(center(1),d,rand(.121,.18),phase)

    def wand(p, radius=.043, weight=1.):
        n=len(p)-1
        widths=[radius*(1-i/n)**1.28+.0038 for i in range(n+1)]
        body=[(*pt,r) for pt,r in zip(p,widths)]
        strand(body,6 if radius>.049 else 5,3,.27)
        count=round(rand(4,6)*weight)
        for i in range(count):
            t=n*(.26+.7*(i+rand(.08,.73))/count)
            d=norm(sub(sample(body,t+.07),sample(body,t-.07)))
            side=norm(cross(d,front))
            reach=add(mul(d,.71),mul(side,(-1 if i%2 else 1)*rand(.56,1.14)))
            reach=add(reach,(rand(-.26,.26),rand(-.83,.83),rand(-.35,.14)))
            spray(sample(body,t)[:3],reach,rand(.39,.653),1.)
        spray(p[-1],add(sub(p[-1],p[-2]),(0,rand(-.16,.16),-.045)),rand(.35,.546),.91)

    # Radius follows the sap flow rather than each control interval.
    trunk=[
      (-.18,.17,-.08,.94),(.31,.12,.44,.864),(.56,.035,.91,.745),
      (.301,-.026,1.52,.617),(-.225,-.015,2.22,.503),(-.32,-.226,2.88,.622),
      (.077,-.238,3.445,.486),(.602,-.15,4.012,.402),(.63,-.068,4.599,.449),
      (.449,.085,5.092,.355),(.6,.102,5.575,.431),(1.141,-.045,5.939,.366),
      (1.77,-.177,6.18,.305),(2.365,-.165,6.189,.262),(3.068,-.07,6.41,.246),
      (3.761,.066,6.342,.221),(4.32,.062,6.563,.191),(4.771,-.004,7.035,.163),
      (5.33,-.146,7.446,.13),(5.83,-.153,7.637,.104),(6.435,-.187,7.581,.095),
      (7.055,-.195,7.5,.069),(7.53,-.347,7.685,.048),(8.232,-.23,7.613,.023),
      (8.793,-.07,7.54,.006)]
    main= strand(trunk,26,5,1.,[
      (-.73,.057,.21,.009),(.35,.0,.26,.005),(-1.27,.12,.415,.008),
      (-1.56,.137,.353,.004),(-2.69,.269,.529,.008),(-2.37,.28,.467,.004),
      (-3.24,.388,.681,.007),(-3.01,.447,.516,.004),(-5.81,.596,.873,.007),
      (-6.22,.77,.915,.0035),(.64,.56,.753,.004),(-.9,.723,.882,.0045)])
    # Long secondary cambium ribs meld into the trunk before peeling away.
    for j,(start,end,phase,speed) in enumerate(((0,78,-1.96,.116),(0,68,.82,-.102),(13,104,1.86,.078),(0,53,2.66,.096))):
        rib=[]
        for t in range(start,end+1,2):
            o,r,u,v,spin=main[t]
            a=phase+t*speed*.66+.45*sin(t*.132+j)+.139*cos(t*.289+j)
            f=(t-start)/(end-start)
            h=add(mul(u,cos(a)),mul(v,sin(a)))
            mul_r=(.48+.38*sin(pi*f)**.46) if start else (.75+.185*sin(pi*f*1.25))*(1-.28*f**4)
            p=add(o,mul(h,r*(mul_r+.067*sin(j+t*.221))))
            rib.append((*p,r*(.307-.219*f+.076*sin(pi*f*3+j)+.034*sin(5*pi*f))))
        strand(rib,9,2,.75,[(.37,.12,.58,.005),(-1.5,.41,.8,.005)],j*.94)
    # Exposed seams of secondary wood clamber asymmetrically over the lower bole.
    for j,(start,end,phase,curve) in enumerate(((2,32,.31,-1.27),(0,40,1.11,.86),
        (9,38,-1.6,1.27),(26,57,-.24,1.1),(33,65,-1.92,-1.17),
        (43,79,.35,.89),(49,95,-.927,-.99),(3,29,2.76,-1.84))):
        rib=[]
        for t in [*range(start,end,2),end]:
            o,r,u,v,spin=main[t]
            f=(t-start)/(end-start)
            a=phase+curve*f+.18*cos(t*.201+j)
            radial=add(mul(u,cos(a)),mul(v,sin(a)))
            swell=(sin(pi*f)**.63)
            center=add(o,mul(radial,r*(.63+.414*swell+.054*sin(t*.42))))
            rib.append((*center,r*(.041+.109*swell)*(.92+.23*cos(t*.348))))
        strand(rib,5,1,.61,phase=phase)
    for i in range(9):
        a=i*2.399
        dx,dy=cos(a),sin(a)
        length=1.46+.94*((i*7)%11)/10
        p=[(.45+.1*dx,.02+.08*dy,1.13,.23),
           (.17+dx*.51,.1+.47*dy,.577,.35),
           (.06+dx,.16+.86*dy,.24,.297),
           (length*.75*dx-.11*dy,length*.71*dy,.092,.133),
           (length*dx+.1*dy,length*dy,-.062,.038)]
        strand(p,8,3,.81,phase=a)

    crown=[trunk[9][:3]+(.323,),(.121,.185,5.69,.314),(.05,.217,6.271,.276),
           (.426,.368,6.913,.229),(1.054,.49,7.375,.205),(1.684,.572,7.573,.173),
           (2.165,.738,8.087,.14),(2.888,.89,8.193,.101),(3.442,1.1,8.607,.073),
           (4.195,1.071,8.638,.048),(4.85,1.,8.827,.025),(5.422,.925,8.734,.006)]
    strand(crown,14,5,.92,[(-.11,.063,.37,.008),(-2.3,.37,.82,.007)])
    upper=[crown[5][:3]+(.126,), (2.119,.352,7.558,.116),(2.705,.154,7.701,.093),
           (3.22,-.195,7.681,.084),(3.635,-.347,7.932,.072),
           (4.433,-.697,7.931,.045),(5.037,-1.053,8.168,.024),(5.661,-1.103,8.066,.009)]
    strand(upper,10,4,.82,[(-1.21,.33,.75,.006)])
    outback=[trunk[10][:3]+(.214,),(.093,-.46,5.847,.184),(-.688,-.75,6.065,.146),
             (-1.116,-1.273,6.575,.11),(-1.557,-1.68,6.97,.067),(-2.15,-1.655,7.19,.023)]
    strand(outback,10,4,.68)
    tail=[trunk[13][:3]+(.16,),(2.632,-.613,6.385,.12),(2.824,-.926,6.792,.091),
          (3.095,-1.34,6.976,.057),(3.443,-1.84,7.12,.044),(3.851,-2.03,7.059,.022)]
    strand(tail,10,4,.68)
    far=[trunk[7][:3]+(.16,),(.34,.77,4.655,.144),(.53,1.36,5.212,.098),
         (1.03,1.782,5.323,.076),(1.48,2.34,5.282,.035),(1.628,2.67,5.116,.01)]
    strand(far,10,4,.73)
    def limb(path,k,more,r=.039,d=1.):
        wand([sample(path,k)[:3]]+more,r,d)
    # A few pendent sprays break the under-edge; the lower half stays open.
    limb(far,4,[(1.962,2.43,5.585),(2.53,2.226,5.376),(2.871,1.96,5.134)],.035)
    limb(far,2.65,[(.545,2.12,5.37),(.157,2.545,5.8),(-.445,2.606,5.884)],.055)
    limb(far,5,[(1.789,2.85,4.974),(1.803,3.11,4.601)],.02,.59)
    limb(trunk,12,[(2.147,.063,5.919),(2.642,.168,5.983),(3.24,.286,5.675),(3.59,.256,5.615)],.073,1.17)
    limb(trunk,13.34,[(2.759,-.372,5.915),(2.868,-.656,5.348),(3.231,-.77,5.024),(3.243,-.828,4.741)],.049,.91)
    limb(trunk,11.2,[(1.482,-.46,6.155),(1.91,-.821,6.782),(2.368,-1.005,6.825)],.067,.88)
    limb(trunk,14.4,[(3.64,.4,6.815),(4.19,.737,6.886),(4.679,1.,7.016)],.064,1.15)
    limb(trunk,16.92,[(5.087,.22,6.947),(5.721,.34,6.76),(6.083,.332,6.831),(6.617,.485,6.594)],.067,1.14)
    limb(trunk,18.23,[(5.667,-.52,7.358),(5.989,-.863,7.061),(6.57,-1.16,6.965)],.045)
    limb(trunk,19.65,[(6.614,.046,7.925),(7.052,.415,8.048),(7.855,.494,7.994)],.047)
    limb(trunk,20.18,[(6.754,-.608,7.433),(7.118,-.921,7.262),(7.714,-1.21,7.105)],.037)
    limb(trunk,22.36,[(7.842,-.556,7.626),(8.311,-.72,7.942),(8.564,-.665,7.903)],.026,.8)
    for i in range(4):
        p=sample(trunk,22.38+.49*i)
        spray(p[:3],(.75,rand(-.46,.45),.08 if i%2 else -.45),rand(.345,.536),.94)
    limb(crown,2.21,[(-.24,.681,6.73),(-1.063,.836,7.323),(-1.458,.733,7.78)],.091)
    limb(crown,3.96,[(.665,.729,7.704),(.354,.8,8.303),(.213,.659,8.872)],.081,1.2)
    limb(crown,5.06,[(1.67,1.22,8.18),(1.528,1.836,8.51),(2.153,2.427,8.949)],.079,1.2)
    limb(crown,6.55,[(2.367,.513,8.678),(2.633,.187,9.071),(3.435,-.11,9.556)],.05,.9)
    limb(crown,8.15,[(3.936,1.89,8.823),(4.163,2.35,8.653),(4.712,2.638,8.383)],.045)
    limb(crown,11,[(5.956,.881,8.786),(6.481,.559,8.701),(6.975,.618,8.484)],.023,.79)
    limb(upper,3,[(3.328,-.542,7.93),(3.954,-.71,8.335),(4.434,-.66,8.395)],.041,.8)
    limb(upper,7,[(5.969,-1.324,8.26),(6.373,-1.327,8.397)],.025,.77)
    limb(outback,3,[(-.777,-1.442,6.973),(-.274,-1.584,7.26),(-.188,-1.737,7.658)],.048)
    limb(outback,5,[(-2.489,-1.53,7.574),(-2.771,-1.04,7.981)],.016,.73)
    limb(tail,5,[(4.251,-2.17,7.213),(4.804,-2.359,7.179)],.028)
    limb(tail,2,[(2.986,-1.444,6.646),(3.636,-1.91,6.451),(3.956,-2.027,6.228)],.033,.74)


    # The fine, pendent branchlets seen through the gaps above the lake.
    for path,t,delta,span in (
            (outback,2.2,(.63,-.44,-.57),.67),
            (outback,2.87,(.51,.33,.97),.55),
            (outback,4.2,(.92,.24,-.26),.76),
            (crown,2.77,(.96,.12,-.29),.79),
            (crown,4.55,(.26,-.78,-.58),.69),
            (crown,6.36,(.95,.11,-.61),.64),
            (crown,7.74,(.52,-.38,-.37),.58),
            (upper,3.88,(.4,-.31,-.82),.63),
            (upper,4.72,(.92,-.61,-.36),.66),
            (trunk,10.83,(.34,-.68,-.61),.52),
            (trunk,14.64,(.88,-.42,-.43),.55),
            (trunk,15.8,(.425,-.66,-.62),.68),
            (trunk,17.7,(.36,-.73,-.73),.65),
            (trunk,20.35,(.67,.37,-.77),.51)):
        origin=sample(path,t)[:3]
        base=add(origin,mul(delta,.58))
        elbow=add(base,(.054,-.067,.164))
        tip=add(origin,delta)
        strand([(*origin,.028),(*elbow,.018),(*tip,.009)],5,3,.2)
        spray(tip,(delta[0]*.74,delta[1]*.71,-.72),span,1.1)
        spray(elbow,(delta[0]+.16,delta[1]+.43,-.05),span*.86,.9)

