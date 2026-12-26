import * as tf from '@tensorflow/tfjs'; import {setWasmPaths} from '@tensorflow/tfjs-backend-wasm'; import fs from 'fs';
setWasmPaths(process.cwd()+'/node_modules/@tensorflow/tfjs-backend-wasm/dist/'); await tf.setBackend('wasm'); await tf.ready(); console.log(tf.getBackend());
class MB extends tf.layers.Layer{constructor(c){super(c);this.beta=c.beta??0.2} call(x){return tf.mul(Array.isArray(x)?x[0]:x,this.beta)} static get className(){return 'MultiplyBeta'}}
class PS extends tf.layers.Layer{constructor(c){super(c);this.k=4} computeOutputShape(s){return [s[0],null,null,s[3]/16]} call(x){return tf.depthToSpace(Array.isArray(x)?x[0]:x,4,'NHWC')} static get className(){return 'PixelShuffle4x'}}
tf.serialization.registerClass(MB); tf.serialization.registerClass(PS);
const d='node_modules/@upscalerjs/esrgan-thick/models/x4/', j=JSON.parse(fs.readFileSync(d+'model.json')), ws=j.weightsManifest.flatMap(g=>g.weights), b=Buffer.concat(j.weightsManifest.flatMap(g=>g.paths).map(p=>fs.readFileSync(d+p)));
const m=await tf.loadLayersModel(tf.io.fromMemory({modelTopology:j.modelTopology,weightSpecs:ws,weightData:b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}));
const M=JSON.parse(fs.readFileSync('in/m.json')), only=process.argv.slice(2);
for(const n in M){ if(only.length&&!only.includes(n))continue; const [w,h]=M[n],t=Date.now(),x=tf.tensor(new Float32Array(fs.readFileSync(`in/${n}.rgb`)),[1,h,w,3]).div(255), y=m.predict(x), o=y.mul(255).clipByValue(0,255).round(); fs.writeFileSync(`in/${n}.out`,Uint8Array.from(o.dataSync())); console.log(n,o.shape,(Date.now()-t)/1000); tf.disposeVariables; [x,y,o].forEach(v=>v.dispose()); }
