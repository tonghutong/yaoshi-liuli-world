"""A two-storey lapis tahoto for the court, centred on its own ground plane.

Original design. The square five-bay base, circular upper chamber and kamebara
are informed by the Kyoto University Museum's model of a daito, not a survey.
https://www.museum.kyoto-u.ac.jp/collection/materials/templeTower.html
"""
from math import cos, sin, pi, sqrt


def tower(b,layered=False):
    """Build in metres, positive Z up, entrance facing negative Y."""
    tau = 2*pi
    def point(a,x,r,z):
        return (x*cos(a)+r*sin(a),x*sin(a)-r*cos(a),z)

    def trim(a,m,x,r,z,w,d,h):
        b.box(m,point(a,x,r,z),(w,d,h),a)

    def panel(m,rows,reverse=False,smooth=False):
        n=len(rows[0])
        faces=[]
        for j in range(len(rows)-1):
            for i in range(n-1):
                k=j*n+i
                face=(k,k+1,k+n+1,k+n)
                faces.append(tuple(reversed(face)) if reverse else face)
        b.mesh(m,[v for row in rows for v in row],faces,smooth)

    def ring(m,r,z,h,lip=.0,n=40):
        b.lathe(m,0,0,[(r,z),(r+lip,z+.52*h),(r,z+h)],n)

    # Stacked cloister, narrow gilt mouldings and low wraparound veranda.
    for mat,w,z,h in [
        ('stone',12.24,.16,.32),('ink',11.90,.356,.072),
        ('stone',11.68,.565,.35),('beam',11.90,.80,.12),
        ('gold',11.98,.875,.03),('ink',12.05,.944,.108),
        ('jade',12.12,1.03,.064),('pillar',9.30,2.785,3.44),
        ('beam',10.50,4.59,.23),('ink',11.26,4.90,.39),
        ('pillar',11.98,5.22,.25)]:
        b.box(mat,(0,0,z),(w,w,h))
    for face in range(4):
        a=face*pi/2
        for i in range(6):
            trim(a,'stone',0,7.41-.289*i,.0885*(i+1),3.17,.335,.177*(i+1))
        for sign in (-1,1):
            x=sign*1.67
            b.rod('stone',point(a,x,7.54,.24),point(a,x,5.91,1.21),.145,6)
            # Four lateral spans leaving the centre of the stair open.
            for mat,z,d,h in [('red',1.28,.085,.075),('red',1.58,.105,.071),
                              ('gold',1.695,.12,.042)]:
                trim(a,mat,sign*3.782,5.87,z,4.24,d,h)
            for i in range(6):
                x=sign*(1.72+.83*i)
                trim(a,'pillar',x,5.87,1.398,.122,.122,.68)
                trim(a,'gold',x,5.87,1.767,.142,.142,.079)
                for j in range(1,4):
                    if i<5:
                        trim(a,'red',x+sign*j*.208,5.87,1.43,.041,.049,.32)
        # The five rooms have shoji-like light behind a blue grille.
        for i in range(-2,3):
            x=i*1.92
            trim(a,'red',x,4.67,2.77,1.81,.102,2.97)
            trim(a,'ink',x,4.734,2.735,1.65,.058,2.68)
            trim(a,'window' if abs(i)<2 else 'jade',x,4.773,2.98,1.472,.029,1.86)
            for j in range(-4,5):
                trim(a,'pillar',x+j*.183,4.807,2.98,.045 if j else .082,.055,1.965)
            for j in range(7):
                trim(a,'beam',x,4.817,2.052+j*.310,1.535,.057,.05)
            for sign in (-1,1):
                trim(a,'beam',x+sign*.40,4.792,1.663,.686,.071,.43)
                trim(a,'jade',x+sign*.40,4.831,1.663,.52,.036,.31)
            trim(a,'gold',x,4.84,2.008,1.55,.036,.038)
        for m,z,r,w,h in [('beam',1.22,4.82,9.93,.20),('red',4.06,4.84,9.94,.17),
                          ('gold',4.185,4.87,10.03,.036),('beam',4.31,4.85,10.16,.17),
                          ('red',4.60,5.36,11.04,.11),('jade',4.92,5.77,11.84,.11),
                          ('beam',5.225,6.06,12.42,.169)]:
            trim(a,m,0,r,z,w,.221,h)
        for i in range(5):
            x=(i-2.5)*1.92
            trim(a,'pillar',x,4.80,2.737,.322,.322,3.36)
            trim(a,'red',x,4.977,2.677,.145,.039,2.9)
            trim(a,'stone',x,4.80,1.19,.483,.483,.24)
            for z in [1.35,3.955,4.148]:
                trim(a,'gold',x,4.80,z,.355,.355,.056)
        for i in range(11):
            x=(i-5)*.96
            for j in range(3):
                # Each successive wooden arm extends beyond the lower tie beam.
                r=5.04+.39*j
                z=4.394+.306*j
                xx=x*r/4.88
                trim(a,'red' if j==1 else 'pillar',xx,r,z,.202,1.12,.142)
                trim(a,'jade',xx,r+.34,z+.143,.377+.12*j,.212,.145)
                trim(a,'gold',xx,r+.568,z,.164,.034,.095)

    def bell(cx,cy,top):
        b.rod('gold',(cx,cy,top-.238),(cx,cy,top),.017,5)
        b.lathe('gold',cx,cy,[(.121,top-.444),(.125,top-.421),(.079,top-.376),
                               (.065,top-.265),(.011,top-.217)],10)
        b.rod('light',(cx,cy,top-.58),(cx,cy,top-.429),.02,5)
        b.mesh('jade',[(cx-.056,cy,top-.565),(cx,cy,top-.72),
                       (cx+.056,cy,top-.565),(cx,cy,top-.51)],[(0,1,2,3)])

    def roof(outer,inner,spring,rise,upturn,tiles):
        # A separate bent surface for each slope. The edge undulates only
        # near the corners. Tile ribs meet the hip as the pitch increases.
        def position(a,u,t,zoff=0.,bump=0.):
            r=outer+(inner-outer)*t+bump
            z=spring+rise*(.24*t+.76*t**1.80)
            z+=upturn*u**4*(1.-t)**2.65
            return point(a,u*r,r,z+zoff)
        for i in range(4):
            a=i*pi/2
            U=[k/12 for k in range(-12,13)]
            T=[k/10 for k in range(11)]
            panel('roof',[[position(a,u,t) for u in U] for t in T],False,True)
            panel('ink',[[position(a,u,t,-.265) for u in U] for t in
                          [0.,.086,.18,.31,.52,.77,1.]],True,True)
            # Tiled cornice with narrow highlights visible from the courtyard.
            for m,z0,z1,proj in [('ink',-.272,-.219,.024),('jade',-.219,-.174,.041),
                                 ('beam',-.174,-.06,.035),('gold',-.06,-.03,.047),
                                 ('tile',-.03,.013,.03)]:
                panel(m,[[position(a,u,0,z,proj) for u in U] for z in (z0,z1)])
            for j in range(tiles):
                u=2*(j+.5)/tiles-1
                rows=[]
                for t in T:
                    k=.040/(outer*(1.-t)+inner*t+.012)
                    k=min(k,.87/tiles)
                    rows.append([position(a,u-k,t,.001),position(a,u,t,.052),
                                 position(a,u+k,t,.001)])
                panel('tile',rows,False,False)
                b.rod('beam',position(a,u,0,-.251,-.02),
                      position(a,u,.29,-.23),.055,4)
                b.rod('gold' if j%4==0 else 'jade',position(a,u,0,-.115,.027),
                      position(a,u,0,-.115,.066),.048,5)
            # A gilt cap rides the clay ridge. A short wind chime hangs below it.
            hip=[position(a,1,t,.05) for t in T]
            e=hip[0]
            corner=point(a,outer+.282,outer+.282,e[2]+.308)
            b.path('beam',[corner]+hip,.124,7)
            b.path('gold',[(x,y,z+.117) for x,y,z in [corner]+hip],.036,5)
            b.lathe('gold',corner[0],corner[1],[(.126,corner[2]-.07),(.143,corner[2]+.065),
                    (.084,corner[2]+.18),(.028,corner[2]+.35)],8)
            bell(e[0],e[1],e[2]-.247)

    b.box('ink',(0,0,5.48),(10.92,10.92,.36))
    b.box('ink',(0,0,6.246),(7.8,7.8,1.257))
    roof(7.48,2.37,5.68,2.42,.91,46)
    if layered:
        # Successive shrinking galleries re-use the same vertical rhythm.
        for level in range(1,5):
            w=4.06-.39*level
            floor=6.34+(level-1)*4.69
            b.box('ink',(0,0,floor+1.68),(2*w,2*w,3.98))
            b.box('jade',(0,0,floor+.35),(2*w+.64,2*w+.64,.13))
            b.box('beam',(0,0,floor+3.71),(2*w+.4,2*w+.4,.31))
            b.box('ink',(0,0,floor+4.01),(2*w+1.04,2*w+1.04,.27))
            for face in range(4):
                a=face*.5*pi
                for j in range(-2,3):
                    x=j*.385*w
                    trim(a,'window',x,w+.037,floor+2.27,w*.304,.058,2.3)
                    for k in range(-2,3):
                        trim(a,'pillar',x+.063*w*k,w+.09,floor+2.27,.046,.078,2.36)
                    for z in [1.13,2.96,3.38]:
                        trim(a,'gold',x,w+.127,floor+z,.343*w,.09,.054)
                for j in range(6):
                    x=(j-2.5)*.385*w
                    trim(a,'pillar',x,w+.19,floor+2.11,.203,.214,3.46)
                    for k in range(3):
                        trim(a,'beam',x*(1+.08*k),w+.35+.27*k,floor+3.31+.271*k,.184,1.17,.18)
                        trim(a,'jade',x*(1+.08*k),w+.92+.27*k,floor+3.383+.271*k,.414,.118,.105)
                    trim(a,'gold',x,w+.206,floor+2.97,.225,.23,.098)
                for j in range(-6,7):
                    trim(a,'stone',j*w*.17,w+.455,floor+.68,.081,.08,.73)
                for z in [.46,.991,3.54]:
                    trim(a,'gold',0,w+.46,floor+z,2*w+.94,.099,.067)
            roof(w+1.98,.23 if level==4 else w-1.08,floor+4.13,2.78 if level==4 else 1.41,.84,27)
        peak=floor+6.91
        for z,r in [(-.13,.55),(.03,.42),(.29,.32),(.47,.26)]:
            ring('gold',r,peak+z,.19,.06,16)
        b.rod('gold',(0,0,peak+.34),(0,0,peak+5.94),.099,8,.008)
        for i in range(9):
            ring('gold',.51-i*.032,peak+.76+.357*i,.12,.08,16)
        b.lathe('gold',0,0,[(.06,peak+3.94),(.207,peak+4.16),(.102,peak+4.28),(.07,peak+4.47)],12)
        b.lathe('light',0,0,[(.012,peak+4.27),(.103,peak+4.36),(.012,peak+4.61)],12)
        return
    # White porcelain kamebara rises through the lower roof.
    b.lathe('ice',0,0,[(3.92,6.73),(3.996,7.13),(3.94,7.58),(3.822,7.914),
                       (3.647,8.191),(3.39,8.461),(3.046,8.678),(2.736,8.75)],64)
    ring('gold',3.934,7.54,.048,.037,64)
    ring('ink',3.184,8.51,.24,.161)
    ring('beam',3.448,8.663,.165,.130)
    ring('gold',3.488,8.791,.088,.133)
    b.lathe('red',0,0,[(2.832,8.771),(2.832,11.703)],48)
    for m,z,r,h,l in [('pillar',8.865,2.978,.166,.08),('gold',9.04,2.99,.049,.024),
                      ('beam',10.917,2.99,.156,.11),('gold',11.085,3.014,.047,.041),
                      ('ink',11.16,3.076,.206,.126),('beam',11.43,3.418,.269,.135),
                      ('red',11.77,3.735,.155,.107),('pillar',12.13,4.275,.258,.161)]:
        ring(m,r,z,h,l,48)
    for i in range(16):
        a=tau*i/16
        b.rod('pillar',point(a,0,2.867,8.97),point(a,0,2.867,11.22),.148,10)
        for z in (9.12,10.852):
            b.rod('gold',point(a,0,2.867,z),point(a,0,2.867,z+.063),.166,10)
        p=a+pi/16
        trim(p,'pillar',0,2.855,10.004,.764,.099,1.544)
        trim(p,'window' if i%2==0 else 'jade',0,2.913,10.004,.604,.032,1.326)
        for x in (-.151,0,.151):
            trim(p,'beam',x,2.951,10.004,.036,.057,1.34)
        for z in (9.66,10.00,10.34):
            trim(p,'pillar',0,2.955,z,.606,.041,.041)
    # Radial brackets step out to support the square crown.
    for i in range(32):
        a=tau*i/32
        for j in range(4):
            r=3.12+.411*j
            z=11.247+.355*j
            trim(a,'red' if j%2 else 'beam',0,r,z,.194,1.05,.157)
            trim(a,'jade',0,r+.296,z+.161,.431,.245,.173)
            trim(a,'gold',0,r+.529,z,.183,.04,.101)
    b.box('ink',(0,0,12.52),(8.16,8.16,.246))
    b.box('ink',(0,0,12.87),(7.5,7.5,.55))
    roof(6.41,.39,12.875,3.825,1.074,38)
    # Sorin. Nine separate wheel rims, four slack chains, openwork flame,
    # a water vessel and a tapering jewel finish the silhouette.
    ring('ink',.71,16.527,.26,.155)
    ring('gold',.697,16.758,.16,.083)
    b.lathe('beam',0,0,[(.694,16.867),(.548,17.005),(.451,17.432),(.25,17.53)],24)
    b.rod('gold',(0,0,17.13),(0,0,22.98),.113,12,.017)
    for i in range(9):
        z=17.459+i*.343
        r=.744-.0427*i
        b.lathe('gold',0,0,[(.084,z-.087),(r*.90,z-.042),(r,z-.004),
                (r*.978,z+.055),(.069,z+.081)],24)
        b.rod('jade',(0,0,z+.11),(0,0,z+.214),.115-i*.005,8)
    for i in range(4):
        a=(i+.5)*pi/2
        pts=[]
        for j in range(11):
            t=j/10
            pts.append(point(a,0,.423+t*6.77,20.263-6.368*t-3.54*t*(1.-t)))
        b.path('gold',pts,.019,4)
        a=i*pi/2
        for k in [-1.,1.]:
            b.path('gold',[point(a,0,r,z) for r,z in
                           [(0.,20.348),(.244,20.675),(.183+k*.127,21.002),
                            (.117,21.334),(0.,21.595)]],.033,5)
    b.lathe('gold',0,0,[(.072,21.497),(.213,21.605),(.253,21.722),
                         (.148,21.905),(.108,22.050),(.183,22.122),(.086,22.201)],16)
    b.lathe('light',0,0,[(.087,22.193),(.144,22.33),(.114,22.456),(.026,22.611)],14)
    b.rod('gold',(0,0,22.541),(0,0,23.),.056,10,.003)


