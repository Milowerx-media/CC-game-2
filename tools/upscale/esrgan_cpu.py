import ncnn,numpy as np,sys,time
from PIL import Image
a,b,m=sys.argv[1:4]
n=ncnn.Net();n.opt.use_vulkan_compute=False;n.opt.num_threads=2;n.load_param(f'models/{m}.param');n.load_model(f'models/{m}.bin')
im=np.asarray(Image.open(a).convert('RGB')).astype(np.float32)/255;h,w=im.shape[:2];S=4;T=200;P=12;out=np.zeros((h*S,w*S,3),np.float32);t=time.time()
pad=np.pad(im,((P,P),(P,P),(0,0)),'reflect')
for y in range(0,h,T):
    for x in range(0,w,T):
        H=min(T,h-y);W=min(T,w-x);p=pad[y:y+H+2*P,x:x+W+2*P].transpose(2,0,1).copy();e=n.create_extractor();e.input('data',ncnn.Mat(p).clone());_,o=e.extract('output');o=np.array(o).transpose(1,2,0)
        out[y*S:(y+H)*S,x*S:(x+W)*S]=o[P*S:(P+H)*S,P*S:(P+W)*S]
    print(y,round(time.time()-t),flush=True)
Image.fromarray((out.clip(0,1)*255).round().astype(np.uint8)).save(b)
