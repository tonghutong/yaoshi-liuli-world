"""Indigo court • original seven-bay hall, model units in metres.
The column axes and roof outline are parameters for this imagined building.
The entry threshold faces negative Y. The platform stands on Z = 0.
"""



def hall(b):
    box, rod, lathe, mesh, path = b.box, b.rod, b.lathe, b.mesh, b.path
    # A small palette is shared by the dougong, frame, and carved ridge ends.
    R, T, K, J, B = "roof", "tile", "ink", "jade", "beam"
    P, V, G, S, I = "pillar", "red", "gold", "stone", "ice"
    W, L = "window", "light"
    WIDE, DEEP, SPINE = 12., 7., 5.35
    RUN = WIDE-SPINE
    EAVE = 6.14
    COL = (-9.15,-6.85,-4.11,-1.37,1.37,4.11,6.85,9.15)
    ROW = (-4.54,-2.27,0.,2.27,4.54)

    def zh(x, y):
        # Smoothly rising eaves in both directions. The crease of a hip
        # occurs where the two inward distances give the same rise.
        u, v = abs(x)/WIDE, abs(y)/DEEP
        t = min(1.,max(0.,min((1.-u)*WIDE/RUN,1.-v)))
        return (EAVE+4.16*t*(.435+.565*t)+1.06*u**5*v**3+.17*u**10
                +.152*min(1.,abs(x)/SPINE)**6*t**7)

    def band(mat, p, q):
        verts = [a for pair in zip(p,q) for a in pair]
        mesh(mat,verts,[(j,j+2,j+3,j+1) for j in range(0,len(verts)-2,2)])

    def prism(mat, poly, d):
        n = len(poly)
        # Triangulate the two concave ends before passing to the builder.
        uv=[(y,z) if d[0] else (x,z) for x,y,z in poly]
        sign=1. if (d[0] or -d[1])>0 else -1.
        def turn(i,j,k):
            x,y=uv[i]
            a,b=uv[j]
            c,e=uv[k]
            return sign*((a-x)*(e-y)-(c-x)*(b-y))
        loop=list(range(n))
        faces=[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)]
        while len(loop)>2:
            for ii,j in enumerate(loop):
                i,k=loop[ii-1],loop[(ii+1)%len(loop)]
                if turn(i,j,k)<1e-9:
                    continue
                if any(min(turn(i,j,h),turn(j,k,h),turn(k,i,h))>=-1e-9
                       for h in loop if h not in (i,j,k)):
                    continue
                faces.extend(((i,k,j),(n+i,n+j,n+k)))
                loop.pop(ii)
                break
            else:
                raise ValueError("Invalid arm profile")
        mesh(mat,poly+[(x+d[0],y+d[1],z+d[2]) for x,y,z in poly],faces)

    # The plinth includes a setback reveal so the upper course floats over
    # a dark line. Only the bevels catch the warm colour.
    for z,w,d,h,mat in [(.095,21.6,11.45,.19,S),(.24,21.42,11.28,.1,P),
                        (.45,21.12,11.05,.32,S),(.632,21.25,11.20,.045,G),
                        (.702,21.48,11.32,.096,S),(.777,21.57,11.42,.054,I),
                        (.811,21.32,11.17,.015,B)]:
        box(mat,(0,0,z),(w,d,h))
    for j in range(-9,10):
        box(J,(j*1.10,-5.53,.427),(.052,.065,.36))
    for side in [-1,1]:
        for j in range(5):
            y=side*(5.69+.205+j*.353)
            z=.805-.16*j
            box(S,(0,y,z/2),(7.05,.376,z))
            box(I,(0,y+side*.161,z-.019),(7.12,.085,.04))
        for lr in [-1,1]:
            x=lr*3.485
            a=(x,side*5.62,.929)
            c=(x,side*7.51,.113)
            rod(I,a,c,.11,8)
            rod(G,(x,side*5.62,1.041),(x,side*7.51,.225),.014,5)
            for j in range(2):
                xx=lr*(4.02+j*3.23)
                box(P,(xx+lr*1.492,side*5.43,1.20),(2.92,.103,.097))
                box(S,(xx+lr*1.492,side*5.43,.914),(2.92,.113,.097))
                for k in range(1,9):
                    box(J,(xx+lr*k*.333,side*5.43,1.056),(.047,.074,.244))
            for j in range(3):
                xx=lr*(3.90+j*3.19)
                lathe(S,xx,side*5.43,[(.122,.8),(.092,1.135),(.127,1.175),(.104,1.27),(.014,1.409)],8)

    def face(lim, sign, broad):
        # Local coordinates along the facade, outwards and up.
        def xyz(a,d,z):
            return (a,sign*d,z) if broad else (sign*d,a,z)
        def beam(mat,a,d,z,w,thick,height):
            dims=(w,thick,height) if broad else (thick,w,height)
            box(mat,xyz(a,d,z),dims)
        def brace(mat,a,d,z,width,depth,ht):
            # Ends of each bracket arm are stepped, then chamfered.
            points=((-1.,1.),(-1.,.47),(-.73,.43),(-.57,0.),(.57,0.),
                    (.73,.43),(1.,.47),(1.,1.))
            poly=[xyz(a+x*width*.5,d-depth/2,z+ht*y) for x,y in points]
            if (sign>0)==broad: poly.reverse()
            prism(mat,poly,xyz(0,depth,0))
        def bracket(a,z,full):
            # A block and two transverse arms on the post, with paired
            # bearing blocks at each tip of the lower arm.
            beam(G,a,lim,z+.042,.426,.454,.069)
            beam(B,a,lim,z+.155,.56,.577,.167)
            brace(V,a,lim,z+.23,1.23,.195,.204)
            for hand in [-1,1]:
                beam(J,a+hand*.481,lim,z+.496,.204,.244,.13)
            brace(B,a,lim,z+.547,1.99,.218,.21)
            beam(P,a,lim+.338,z+.369,.197,1.09,.269)
            beam(G,a,lim+.853,z+.341,.203,.056,.105)
            brace(B,a,lim+.752,z+.479,1.15,.193,.221)
            if not full:
                beam(S,a,lim+.736,z+.762,.31,.224,.136)
                return
            for hand in [-1,1]:
                beam(J,a+hand*.451,lim+.751,z+.746,.164,.264,.17)
            brace(V,a,lim+.753,z+.811,1.94,.229,.167)
            beam(P,a,lim+.859,z+.947,.215,1.388,.248)
            brace(B,a,lim+1.37,z+1.012,1.23,.181,.211)
            rod(J,xyz(a,lim+.208,z+.791),xyz(a,lim+1.659,z+.624),.128,4)
            beam(G,a,lim+1.646,z+.624,.167,.091,.167)
            beam(S,a,lim+1.554,z+1.155,.298,.402,.238)
        cols=COL if broad else ROW
        length=cols[-1]
        for n,a in enumerate(cols):
            # Corner posts belong to both facades, and are built only once.
            if broad or abs(a)<length-.01:
                x,y,_=xyz(a,lim,0)
                lathe(S,x,y,[(.318,.805),(.322,.878),(.234,.927),(.249,1.024),(.175,1.047)],12)
                lathe(V,x,y,[(.21,1.042),(.218,1.72),(.201,3.86),(.176,4.41)],14)
                for h,r in [(1.055,.225),(4.097,.204)]:
                    lathe(G,x,y,[(r,h),(r,h+.06)],12)
                lathe(P,x,y,[(.197,4.178),(.282,4.348),(.282,4.464)],10)
            bracket(a,4.44,True)
            if n:
                bracket((a+cols[n-1])/2,4.687,False)
        for offs,z,height,depth,extra,mat in [(0,4.321,.232,.35,.27,P),
                 (.19,4.421,.047,.048,.35,G),(.17,4.578,.136,.105,.098,B),
                 (.235,4.634,.041,.025,.048,J),(.01,5.265,.22,.33,.51,P),
                 (.775,5.492,.17,.344,.87,B),(1.403,5.735,.184,.31,1.319,V),
                 (1.469,5.855,.096,.265,1.542,G),(1.742,5.938,.192,.62,1.713,P)]:
            beam(mat,0,lim+offs,z,2*(length+extra),depth,height)
        inner=lim-(1.07 if broad else .14)
        if not broad:
            cols=(-3.47,-1.735,0.,1.735,3.47)
            length=cols[-1]
        for n in range(len(cols)-1):
            a1,a2=cols[n:n+2]
            a=(a1+a2)*.5
            w=a2-a1
            # Recessed screens. The middle bay opens on to a second, much
            # dimmer screen beyond. Very little lit area is left uncovered.
            openbay=broad and n==3 and sign<0
            lightbay=broad and (sign<0 or n==3)
            if openbay:
                for hand in [-1,1]:
                    beam(V,a+hand*(w/2-.273),inner,2.309,.488,.139,2.954)
                    beam(G,a+hand*(w/2-.503),inner+.079,2.305,.04,.03,2.886)
                    beam(W,a+hand*.749,inner-.117,2.283,.066,.042,2.848)
                beam(P,a,inner,3.971,w,.14,.45)
                beam(B,a,inner-.20,1.314,w+.06,.5,.438)
            else:
                beam(P,a,inner,2.56,w+.012,.173,3.36)
                beam(B,a,inner+.112,1.397,w-.15,.076,.811)
                beam(K,a,inner+.115,2.796,w-.15,.043,1.863)
                for hand in [-1,1]:
                    c=a+hand*w*.23
                    panel=w*.424
                    # Jade louvres near the sides; thin amber silk elsewhere.
                    beam(W if lightbay else B,c,inner+.148,2.779,panel,.037,1.69)
                    for j in range(-3,4):
                        beam(P,c+j*panel/7,inner+.185,2.779,
                             .093 if abs(a)<6 else .075,.042,1.70)
                    for level in (2.005,2.329,3.224,3.546):
                        beam(J if level in (2.005,3.546) else B,c,inner+.20,level,
                             panel+.02,.067,.054)
                    if lightbay:
                        shape=[xyz(c+u*panel*.287,inner+.239,2.774+v*.416)
                               for u,v in ((0,-1),(1,0),(0,1),(-1,0),(0,-1))]
                        path(G,shape,.029,4)
                        beam(J,c,inner+.211,1.468,panel*.81,.07,.477)
                beam(G,a,inner+.189,2.79,.038,.068,1.742)
            for level,height,mat in ((.898,.139,S),(1.893,.091,V),(3.673,.104,P),
                                     (3.813,.054,G),(4.183,.145,B)):
                if level==1.893 and openbay:continue
                beam(mat,a,inner+.163,level,w,.138,height)
            beam(J,a1,inner+.115,2.481,.137,.211,3.343)
            for j in range(-3,4):
                beam(G if j in [-3,3] else J,a+j*w/7,inner+.174,4.014,.039,.081,.293)
        beam(J,length,inner+.115,2.481,.137,.22,3.343)
    box(K,(0,0,5.066),(18.21,8.875,1.544))
    for side in (-1,1):
        face(4.54,side,True)
        face(9.15,side,False)
    # An inner row of posts makes the view through the doorway deep.
    for s in (-1,1):
        for a in (-4.11,-1.37,1.37,4.11):
            rod(P,(a,s*1.89,.83),(a,s*1.89,4.37),.173,10)
    # Four hipped planes. Eave and ridge lines never overlap except at the
    # hips. Cylindrical tile ridges run straight up the slope from the edge.
    def panel(broad,sign):
        r=WIDE if broad else DEEP
        d=DEEP if broad else WIDE
        run=DEEP if broad else RUN
        def loc(u,v,dz=0.):
            x,y=(u,sign*v) if broad else (sign*v,u)
            return (x,y,zh(x,y)+dz)
        flip=(sign>0)==broad
        def row(t,dz=0.,count=28):
            span=(r-(RUN if broad else DEEP)*t)
            return [loc(span*(2*j/count-1.),d-t*run,dz) for j in range(count+1)]
        last=row(0.)
        for j in range(1,13):
            new=row(j/12.)
            if j==12 and not broad:
                apex=new[0]
                fs=[(k,k+1,len(last)) for k in range(len(last)-1)]
                mesh(R,last+[apex],[f[::-1] if flip else f for f in fs])
            else:
                band(R,new,last) if flip else band(R,last,new)
            last=new
        for lo,hi,mat in ((-.413,-.307,P),(-.307,-.268,G),(-.268,-.16,B),(-.16,-.098,V),
                          (-.098,-.036,J),(-.036,.0,T)):
            aa,bb=row(0.,lo),row(0.,hi)
            band(mat,bb,aa) if flip else band(mat,aa,bb)
        # Swept soffit under each overhang.
        for mat,first,second in [(K,row(0.,-.412),row(.33,-1.277)),(B,row(.33,-1.279),row(.46,-1.497))]:
            band(mat,first,second) if flip else band(mat,second,first)
        count=100 if broad else 58
        for j in range(count):
            a=r*(2*(j+.5)/count-1.)
            t=min(1.,(r-abs(a))/(RUN if broad else DEEP))
            slices=max(2,round(12*t))
            verts=[]
            fs=[]
            for k in range(slices+1):
                v=d-run*t*k/slices
                verts.extend((loc(a-.066,v,.005),loc(a,v,.086),loc(a+.066,v,.005)))
                if k:
                    for f in (3*k-3,3*k-2):
                        q=(f,f+1,f+4,f+3)
                        fs.append(q[::-1] if flip else q)
            mesh(T,verts,fs,True)
            rod(J if j%4 else G,loc(a,d-.038,.009),loc(a,d+.068,.014),.071,6)
            if j%2==0 and t>.04:
                f=min(t,.255)
                rod(V,loc(a,d-.066,-.352),loc(a,d-run*f,-.382-2.68*f),.071,5)
    for sign in (-1,1):
        panel(True,sign)
        panel(False,sign)
    # The four raised hip caps and the long horizontal ridge.
    for sx in (-1,1):
        for sy in (-1,1):
            ridge=[]
            for j in range(22):
                t=j/21
                x,y=sx*(WIDE-t*RUN),sy*DEEP*(1.-t)
                ridge.append((x,y,zh(x,y)+.085+.171*(1.-t)**12))
            path(B,ridge,.176,7)
            path(G,[(x,y,z+.15) for x,y,z in ridge],.046,5)
            x,y,z=ridge[0]
            path(G,[(x-.15*sx,y-.15*sy,z),(x,y,z+.101),
                    (x+.163*sx,y+.151*sy,z+.346)],.064,6)
            # Small wind-bells beneath the lifted corners.
            x,y,z=x-.157*sx,y-.132*sy,zh(x,y)-.42
            rod(G,(x,y,z-.28),(x,y,z),.026,6)
            lathe(G,x,y,[(.162,z-.554),(.167,z-.516),(.111,z-.468),(.095,z-.323),
                          (.036,z-.271),(.014,z-.23)],10)
            rod(L,(x,y,z-.666),(x,y,z-.53),.022,6)
    ridge=[(i*.227,0,zh(i*.227,0)+.141) for i in range(-24,25)]
    path(B,ridge,.226,8)
    for sign in (-1,1):
        path(G,[(x,.202*sign,z+.061) for x,y,z in ridge],.045,5)
    path(J,[(x,y,z+.189) for x,y,z in ridge],.077,7)
    # Paired chiwen: a curved, stepped silhouette with a gilded inner curl.
    for s in [-1,1]:
        x=s*SPINE
        z=zh(x,0)+.057
        curve=[(-1.06,.034),(-.89,.281),(-.593,.381),(-.42,.777),(-.251,1.021),
               (.02,1.205),(.404,1.389),(.878,1.508),(.558,1.24),(.365,.961),
               (.278,.608),(.314,.356),(.492,.14),(.488,-.004)]
        prism(B,[(x+s*u,-.166,z+w) for u,w in curve[::s]],(0,.332,0))
        for side in [-1,1]:
            path(G,[(x+s*u,.162*side,z+w) for u,w in curve],.035,5)
            path(J,[(x+s*u,.186*side,z+w) for u,w in
                    ((-.588,.208),(-.28,.461),(-.167,.747),(.057,.974),(.404,1.233))],.046,5)
            for j in range(4):
                rod(G,(x+s*(-.175+j*.046),.197*side,z+.186+j*.148),
                    (x+s*(.194+j*.006),.197*side,z+.316+j*.161),.028,5)
            rod(G,(x-.673*s,.181*side,z+.164),(x-.673*s,.24*side,z+.164),.064,8)

