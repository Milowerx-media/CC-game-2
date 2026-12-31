import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from loc import *; from init import I; from scipy.optimize import minimize
R=np.asarray(Image.open(G+'art-source/undersea/socrates_infirmary/REFERENCE_mikes_socrates.webp').convert('RGB')).astype(np.float32)
LR=(1001,354,74,85);N=400
def disc():
    k=N/2;M=np.float32([[LR[2]/k,0,LR[0]-LR[2]],[0,LR[3]/k,LR[1]-LR[3]]]);return cv2.warpAffine(R,M,(N,N),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
D=disc()
th=np.linspace(0,2*np.pi,72,endpoint=False)
def samp(g,e,k):
    x,y,a,b,t=e;u,v=a*k*np.cos(th),b*k*np.sin(th);c,s=np.cos(t),np.sin(t)
    return cv2.remap(g,np.float32(x+u*c-v*s)[None],np.float32(y+u*s+v*c)[None],cv2.INTER_LINEAR)[0]
def refine(z,e0):
    g=cv2.GaussianBlur(cv2.cvtColor(z,cv2.COLOR_RGB2GRAY),(0,0),1.2).astype(np.float32);e0=np.array([*e0,0.])
    S=np.array([3,3,2.5,2.5,.12])
    def f(p):
        e=e0+p*S;d=samp(g,e,1.09)-samp(g,e,.93);return -np.mean(np.clip(d,-20,60))+1.2*np.sum(p**2)
    best=min((minimize(f,np.array(s,float),method='Nelder-Mead',options=dict(maxiter=600)) for s in ([0]*5,[1,0,0,0,0],[-1,0,0,0,0],[0,1,0,0,0],[0,-1,0,0,0],[0,0,1,1,0],[0,0,-1,-1,0])),key=lambda r:r.fun)
    return e0+best.x*S,best.fun
def put(a,e,ss=4,grow=1.0,gain=1.0,skip=None):
    """a = RGB(A) uint8 picture, e = glass (x, y, half width, half height, tilt) in its pixels."""
    x,y,rx,ry,t=e;rx*=grow;ry*=grow;q=int(max(rx,ry)+4);X0,Y0=int(round(x))-q,int(round(y))-q;w=2*q
    X1,Y1=max(0,X0),max(0,Y0);X2,Y2=min(a.shape[1],X0+w),min(a.shape[0],Y0+w)
    c,s=np.cos(t),np.sin(t);k=N/2
    # picture pixel (supersampled) -> disc pixel
    A=np.array([[k/rx*c,k/rx*s],[-k/ry*s,k/ry*c]])/ss;o=np.array([k,k])-A@np.array([(x-X0+.5)*ss-.5,(y-Y0+.5)*ss-.5])
    M=np.float32(np.hstack([A,o[:,None]]));src=D;f=k/max(rx,ry)/ss
    if f>1: src=cv2.GaussianBlur(D,(0,0),f*.45)
    L=cv2.warpAffine(src,M,(w*ss,w*ss),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE);L=cv2.resize(L,(w,w),interpolation=cv2.INTER_AREA)
    yy,xx=np.mgrid[0:w*ss,0:w*ss];u=A[0,0]*xx+A[0,1]*yy+o[0]-k;v=A[1,0]*xx+A[1,1]*yy+o[1]-k;r=np.sqrt(u*u+v*v)/k
    m=cv2.resize((r<1).astype(np.float32),(w,w),interpolation=cv2.INTER_AREA);m=cv2.GaussianBlur(m,(0,0),max(.35,min(rx,ry)*.018));sh=cv2.resize(np.clip(1-np.clip((r-.8)/.2,0,1)**2*.45,0,1).astype(np.float32),(w,w),interpolation=cv2.INTER_AREA)[...,None]
    L=np.clip((L-60)*gain+60,0,255)*sh
    sl=(slice(Y1-Y0,Y2-Y0),slice(X1-X0,X2-X0));m=m[sl][...,None]
    if skip is not None: m=m*(1-skip[Y1:Y2,X1:X2,None])
    p=a[Y1:Y2,X1:X2,:3].astype(np.float32);a[Y1:Y2,X1:X2,:3]=(p*(1-m)+L[sl]*m).round().clip(0,255).astype(np.uint8)
def main():
    C=crops();out=[];Nn=30;E={}
    for i,c in enumerate(C):
        if i in I: E[i]=refine(c['z'],I[i])
    for q in range(0,len(C),Nn):
        S=np.zeros((5*336,6*324,3),np.uint8)
        for j in range(q,min(q+Nn,len(C))):
            z=C[j]['z'].copy()
            if j in E:
                e,f=E[j];put(z,e)
                pts=[(int(8*(e[0]+1.04*(e[2]*np.cos(t)*np.cos(e[4])-e[3]*np.sin(t)*np.sin(e[4])))),int(8*(e[1]+1.04*(e[2]*np.cos(t)*np.sin(e[4])+e[3]*np.sin(t)*np.cos(e[4]))))) for t in th]
            jj=j-q;Y,X=jj//6*336,jj%6*324;S[Y+16:Y+336,X:X+320]=z;cv2.putText(S,f"{j} {E[j][1] if j in E else 0:.0f}",(X+2,Y+12),0,.42,(255,255,0),1)
        Image.fromarray(S).save(f'/tmp/socrates/h{q//Nn}.png')
    json.dump({i:list(map(float,e[0])) for i,e in E.items()},open(''+os.path.dirname(os.path.abspath(__file__))+'/fit.json','w'))
    for i in E: print(i,np.round(E[i][0]-np.array([*I[i],0]),1)[:4],round(E[i][0][4],2),round(E[i][1]),end=' | ')
if __name__=='__main__': main()
