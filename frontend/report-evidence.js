export const maxPhotoBytes=5*1024*1024
export const formats=['image/jpeg','image/png','image/webp']
export const hasPoint=r=>Number.isFinite(r?.lat)&&Number.isFinite(r?.lng)&&Math.abs(r.lat)<=90&&Math.abs(r.lng)<=180
export const photoData=value=>typeof value==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)&&value.length<maxPhotoBytes*4/3+40
export async function photoFrom(file){
  if(!file||!formats.includes(file.type)||file.size>maxPhotoBytes)throw new Error('Choisis une photo JPG, PNG ou WebP de 5 Mo maximum.')
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file), img=new Image()
    img.onload=()=>{
      try{
        const factor=Math.min(1,1000/Math.max(img.width,img.height)),c=document.createElement('canvas')
        c.width=Math.max(1,Math.round(img.width*factor));c.height=Math.max(1,Math.round(img.height*factor))
        const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
        resolve(c.toDataURL('image/jpeg',.72))
      }catch{reject(new Error('Impossible de lire cette image.'))}finally{URL.revokeObjectURL(url)}
    }
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Impossible de lire cette image.'))};img.src=url
  })
}
export function photoBlob(value){
  if(!photoData(value))throw Error('La photo n’est pas prête à être envoyée.')
  return new Blob([Uint8Array.from(atob(value.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/jpeg'})
}
