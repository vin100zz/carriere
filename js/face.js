// Le visage du joueur : sa peau, ses cheveux, et ce que l'âge y ajoute. Le masque dit quels pixels changer ; le maillot n'y perd rien.
const SKIN_BASE=[222,135,79],HAIR_BASE=[58,31,18];
export const SKINS=[[240,182,150],[222,135,79],[186,110,66],[134,78,48],[88,52,36]];
export const HAIRS=[[24,20,20],[58,31,18],[112,66,34],[196,150,84],[168,74,32]];
const GREY=[150,150,152];
const mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
let mask=null,outline=null;
const picture=async src=>{const img=new Image();img.src=src;await img.decode();return pixels(img).data};
// Le contour est le même sous tous les maillots : leurs images s'en passent, on le leur rend ici.
export async function loadMask(){[mask,outline]=await Promise.all(['img/visage.png','img/contour.png'].map(picture))}
const surface=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function pixels(img){const c=surface(img.naturalWidth,img.naturalHeight).getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0);return c.getImageData(0,0,img.naturalWidth,img.naturalHeight)}
// À seize ans, rien ; la barbe vient vers vingt-quatre ans, les tempes grisent après trente-deux.
export const traits=age=>({barbe:Math.max(0,Math.min(.62,(age-21)*.07)),gris:Math.max(0,Math.min(.75,(age-32)*.09))});
export function repaint(data,look,age){
 const {barbe,gris}=traits(age),skin=SKINS[look.peau],hair=mix(HAIRS[look.cheveux],GREY,gris),wool=mix(HAIRS[look.cheveux],GREY,Math.min(1,gris*1.3)).map(x=>x*.8),d=data.data;
 const tone=SKIN_BASE.map((b,i)=>skin[i]/b);
 for(let i=0;i<d.length;i+=4){d[i+3]=outline[i];if(!d[i+3])continue;const s=mask[i]/255,h=mask[i+1]/255,b=mask[i+2]/255*barbe;if(!s&&!h)continue;
  // Un cheveu mêlé de peau ou de fond n'est pas un cheveu clair : sa lumière est bornée, sinon un liseré cerne la coiffure.
  const light=Math.min((d[i]*.299+d[i+1]*.587+d[i+2]*.114)/37,2-Math.min(1,s*4));
  for(let c=0;c<3;c++){const x=d[i+c],asSkin=x*tone[c],asHair=hair[c]*Math.pow(light,.55);let v=x*(1-s-h>0?1-s-h:0)+asSkin*s+asHair*h;if(b)v+=(wool[c]*(.6+v/420)-v)*b;d[i+c]=v}}
 return data}
export async function dress(url,look,age){const img=new Image();img.src=url;await img.decode();const c=surface(img.naturalWidth,img.naturalHeight);c.getContext('2d').putImageData(repaint(pixels(img),look,age),0,0);
 return URL.createObjectURL(await new Promise(r=>c.toBlob(r,'image/webp',.9)))}
