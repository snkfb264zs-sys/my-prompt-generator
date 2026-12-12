import sharp from 'sharp';
import { protectedRoute } from '../lib/protected.js';
import { allowRequest } from '../lib/rate-limit.js';

export default protectedRoute(async (req,res)=>{
  if(req.method!=='POST'){
    return res.status(405).json({error:'Method not allowed'});
  }

  try {
    const {image,prompt}=req.body||{};

    if(typeof prompt!=='string'||!prompt.trim()||prompt.length>4000){
      return res.status(400).json({error:'Invalid prompt'});
    }

    if(typeof image!=='string'||image.length>2800000||
       !/^data:image\/(jpeg|png|webp);base64,/.test(image)){
      return res.status(400).json({error:'Invalid image'});
    }

    const account=process.env.CLOUDFLARE_ACCOUNT_ID;
    const token=process.env.CLOUDFLARE_API_TOKEN;

    if(!account||!token||process.env.VERCEL_ENV!=='production'){
      return res.status(503).json({error:'Engine unavailable'});
    }

    if(!(await allowRequest('image-edit',3,60))){
      return res.status(429).json({error:'Please wait one minute'});
    }

    const original=Buffer.from(image.split(',')[1],'base64');

    const resized=await sharp(original,{limitInputPixels:25000000})
      .rotate()
      .resize(480,480,{fit:'inside',withoutEnlargement:true})
      .jpeg({quality:95})
      .toBuffer();

    const form=new FormData();
    form.append('prompt',prompt.trim());
    form.append('width','1024');
    form.append('height','1024');
    form.append('input_image_0',
      new Blob([resized],{type:'image/jpeg'}),
      'reference.jpg'
    );

    const response=await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/black-forest-labs/flux-2-klein-4b`,
      {
        method:'POST',
        headers:{Authorization:`Bearer ${token}`},
        body:form
      }
    );

    const data=await response.json();

    if(!response.ok||!data.result?.image){
      return res.status(502).json({
        error:'Editing unavailable: HTTP '+response.status+
          ' — '+(data.errors?.map(e=>e.message).join('; ')||'Unknown provider error')
      });
    }

    return res.json({
      image:'data:image/jpeg;base64,'+data.result.image
    });

  }catch{
    return res.status(503).json({error:'Image editing failed'});
  }
});
