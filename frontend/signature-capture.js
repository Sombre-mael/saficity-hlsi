// Convert the viewfinder's on-screen rectangle to the pixels of the projected photo.
export function framedCrop(frame, projection, image, focusX=.61, focusY=.77){
  if(!frame?.width||!frame?.height||!projection?.width||!projection?.height||!projection.layoutWidth||!projection.layoutHeight||!image?.width||!image?.height)return null
  const fill=Math.max(projection.layoutWidth/image.width,projection.layoutHeight/image.height)
  const sx=fill*projection.width/projection.layoutWidth,sy=fill*projection.height/projection.layoutHeight
  const x0=projection.left+(projection.width-image.width*sx)*focusX
  const y0=projection.top+(projection.height-image.height*sy)*focusY
  const x=(frame.left-x0)/sx,y=(frame.top-y0)/sy,w=frame.width/sx,h=frame.height/sy
  if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)return null
  return [x,y,w,h].map(value=>Number(value.toFixed(2)))
}
