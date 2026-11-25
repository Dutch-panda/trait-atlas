// A shaded contour illustration drawn from a continuous elevation field.
export function drawTerrain(canvas) {
  const width = 780, height = 590
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const peaks = [[.08,.2,.23,.3,.43],[.34,.47,.25,.33,.9],[.56,.40,.19,.29,.85],[.78,.17,.2,.27,.75],[.96,.65,.23,.25,.58],[.34,.94,.2,.22,.6]]
  const colors = ['#dce5c8','#d4dfbd','#cedab7','#c5d3ac','#b7caa0','#abc195','#9eb587','#91aa7b','#829f71','#739365','#66865e','#5b7e57','#52744f','#496b4a','#426548','#395d42','#34573d']
  const rgb=colors.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)))
  const pixels=ctx.createImageData(width,height)
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const x=i/width,y=j/height
    const u=x+.034*Math.sin(y*14+x*6)+.013*Math.cos(y*26-x*11),v=y+.038*Math.sin(x*15-y*4)+.011*Math.sin(x*31+y*13)
    let z=.02+.04*Math.sin(x*8+y*6)
    for(const [px,py,sx,sy,amp] of peaks)z+=amp*Math.exp(-(((u-px)/sx)**2+((v-py)/sy)**2))
    const level=Math.max(0,z*15),base=rgb[Math.min(rgb.length-1,Math.floor(level))],line=level%1<.052?-.10:0
    const grain=((Math.sin(i*91.13+j*24.01)*43758.5)%1)*2.7,idx=(j*width+i)*4
    for(let k=0;k<3;k++)pixels.data[idx+k]=base[k]*(1+line)+grain
    pixels.data[idx+3]=255
  }
  ctx.putImageData(pixels,0,0)
  ctx.strokeStyle='#294d3425';ctx.lineWidth=1
  for(let x=25;x<width;x+=86){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,height);ctx.stroke()}
  for(let y=32;y<height;y+=86){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke()}
  const route=new Path2D('M -10 510 C 70 520 44 409 130 415 S 184 317 249 323 S 318 381 375 302 S 395 221 478 229 S 520 156 602 150')
  ctx.strokeStyle='#fff1bb';ctx.lineWidth=4;ctx.setLineDash([9,7]);ctx.stroke(route);ctx.setLineDash([])
  for(const [x,y] of [[130,415],[249,323],[478,229],[602,150]]){ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fillStyle='#e2b574';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#334b36';ctx.stroke()}
  ctx.save();ctx.translate(709,75);ctx.fillStyle='#304d38';ctx.font='bold 17px monospace';ctx.textAlign='center';ctx.fillText('N',0,-29);ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(8,17);ctx.lineTo(0,9);ctx.lineTo(-8,17);ctx.closePath();ctx.fill();ctx.restore()
}
