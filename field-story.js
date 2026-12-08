const clamp=n=>Math.max(0,Math.min(1,n))
const smooth=n=>n*n*(3-2*n)
export function scrollChapter(position,marks){
  let index=0
  while(index<marks.length-2&&position>=marks[index+1]) index++
  const width=Math.max(1,marks[index+1]-marks[index])
  return index+clamp((position-marks[index])/width)
}
export function fieldFrame(progress){
  const x=Math.max(0,Math.min(3,progress))
  const ramp=(a,b)=>smooth(clamp((x-a)/(b-a)))
  return {chapter:Math.min(3,Math.floor(x+.5)),capture:ramp(.12,.84),map:ramp(.35,.88),
    pin:ramp(.52,.94),ticket:ramp(1.48,1.87),wipe:ramp(2.44,2.94),
    flash:Math.max(0,1-Math.abs(x-.26)*17)}
}
