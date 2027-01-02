"""Ücretsiz yerel resim üretimi: FLUX.2 klein 4B (Apache 2.0), CPU.
python resim.py <model_klasörü> <işler.json> <çıktı_klasörü>
işler.json: [{"ad":"01","istem":"...","tohum":1,"referans":["a.png"]}]  Var olan çıktılar atlanır."""
import sys,json,os,gc,time,torch
from PIL import Image
from diffusers import Flux2KleinPipeline
M,I,O=sys.argv[1:4]; os.makedirs(O,exist_ok=True); W,H=int(os.getenv('EN','720')),int(os.getenv('BOY','1280'))
J=[j for j in json.load(open(I)) if not os.path.exists(f"{O}/{j['ad']}.png")]; D=torch.bfloat16; t=time.time()
with torch.inference_mode():
    p=Flux2KleinPipeline.from_pretrained(M,transformer=None,vae=None,torch_dtype=D)
    E=[p.encode_prompt(prompt=j['istem'],device='cpu')[0] for j in J]
    print('metin',round(time.time()-t),flush=True); del p; gc.collect()
    p=Flux2KleinPipeline.from_pretrained(M,text_encoder=None,tokenizer=None,torch_dtype=D)
    for j,e in zip(J,E):
        t=time.time(); r=[Image.open(x).convert('RGB') for x in j.get('referans',[])] or None
        p(image=r,prompt_embeds=e,width=W,height=H,num_inference_steps=4,guidance_scale=1.0,generator=torch.Generator('cpu').manual_seed(j.get('tohum',1))).images[0].save(f"{O}/{j['ad']}.png")
        print(j['ad'],round(time.time()-t),'sn',flush=True)
