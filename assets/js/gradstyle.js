/* gradation chart restyle (visual only; no calculation touched) */
(function(){
  function pal(){var n=document.body.classList.contains('dark-mode');return n?{n:1,bg:'#161b26',txt:'#dbe6fa',sub:'#97a1b6',grid:'rgba(255,255,255,.07)',gridM:'rgba(255,255,255,.16)',ax:'#6b7690',line:'#8fb0e6',fill:'rgba(143,176,230,.16)',pt:'#8fb0e6',ptb:'#161b26',dv:'#e8ebf2',chip:'#2f4b75',chipT:'#fff',z1:'rgba(143,176,230,.05)',z2:'rgba(143,176,230,.11)',z3:'rgba(143,176,230,.19)'}
   :{n:0,bg:'#fcfcfd',txt:'#1f2430',sub:'#5b6475',grid:'rgba(47,75,117,.07)',gridM:'rgba(47,75,117,.18)',ax:'#4a5568',line:'#2f4b75',fill:'rgba(58,90,140,.13)',pt:'#2f4b75',ptb:'#fff',dv:'#1f2430',chip:'#2f4b75',chipT:'#fff',z1:'rgba(58,90,140,.04)',z2:'rgba(58,90,140,.09)',z3:'rgba(58,90,140,.16)'};}
  function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
  window.gradStyle=function(style){
    var ch=(typeof gradationChart!=='undefined'&&gradationChart&&gradationChart.data)?gradationChart:null; if(!ch)return;
    ch.$gs=style||'A';
    try{var old=Chart.registry.plugins.get('dValueLines');if(old)Chart.unregister(old);}catch(e){}
    if(!window.__gsReg){window.__gsReg=1;Chart.register({id:'gsBands',beforeDatasetsDraw:function(c){if(!c.$gs)return;gsBands(c)},afterDatasetsDraw:function(c){if(!c.$gs)return;gsDV(c)}});}
    var P=pal(),o=ch.options,d=ch.data.datasets;
    d[0].label='منحنى التدرج — Gradation curve';
    d[0].borderColor=P.line;d[0].backgroundColor=P.fill;d[0].fill=ch.$gs!=='C'?'origin':false;d[0].borderWidth=ch.$gs==='C'?2:3;d[0].tension=0.2;d[0].cubicInterpolationMode='monotone';
    d[0].pointRadius=ch.$gs==='C'?4:5;d[0].pointStyle=ch.$gs==='C'?'rect':'circle';d[0].pointBackgroundColor=P.pt;d[0].pointBorderColor=P.ptb;d[0].pointBorderWidth=2;
    for(var i=1;i<5;i++){d[i].borderColor='transparent';d[i].pointRadius=0;d[i].borderWidth=0;}
    var fm=function(s){return {size:s,family:'Cairo, Segoe UI, Arial, sans-serif'};};
    o.layout={padding:{top:ch.$gs==='B'?30:12,right:16,bottom:26,left:6}};
    o.scales.x.title={display:true,text:['قطر الحبيبة / فتحة المنخل (mm)','Particle size (mm) — log scale'],color:P.txt,font:Object.assign(fm(13),{weight:'600'}),padding:{top:14}};
    o.scales.y.title={display:true,text:'النسبة المارة % — Percent passing',color:P.txt,font:Object.assign(fm(13),{weight:'600'})};
    o.scales.x.min=0.001;o.scales.x.max=100;
    o.scales.x.ticks={color:P.sub,font:fm(11),maxRotation:0,callback:function(v){return [0.001,0.002,0.005,0.01,0.02,0.05,0.075,0.1,0.25,0.5,1,2,4.75,10,19,25,50,100].indexOf(v)>=0?(v===0.075?'0.075':v===4.75?'4.75':v):''}};
    o.scales.x.grid={color:function(c){var v=c.tick&&c.tick.value;return (v===0.075||v===4.75||v===1||v===0.01||v===0.1||v===10||v===100||v===0.001)?P.gridM:P.grid},lineWidth:1};
    o.scales.x.border={color:P.ax,width:1.5};
    o.scales.y.ticks={color:P.sub,font:fm(11),stepSize:10,callback:function(v){return v+'%'}};
    o.scales.y.grid={color:function(c){return c.tick.value%50===0?P.gridM:P.grid}};
    o.scales.y.border={color:P.ax,width:1.5};
    o.plugins.legend={display:false};
    o.plugins.tooltip={filter:function(i){return i.datasetIndex===0},backgroundColor:P.chip,titleColor:'#fff',bodyColor:'#fff',cornerRadius:8,padding:10,callbacks:{label:function(c){return 'Passing: '+c.parsed.y.toFixed(2)+'%'},title:function(c){return 'D = '+c[0].parsed.x.toFixed(4)+' mm'}}};
    ch.canvas.style.background=P.bg;ch.canvas.style.borderRadius='12px';
    ch.update('none');
  };
  function gsBands(c){var P=pal(),x=c.scales.x,y=c.scales.y,ctx=c.ctx,t=y.top,b=y.bottom,s=c.$gs;
    var xs=[x.left,x.getPixelForValue(0.075),x.getPixelForValue(4.75),x.right];
    ctx.save();
    if(s!=='C'){var cols=s==='B'?[P.z3,P.z2,P.z1]:[P.z2,P.z1,P.z2];for(var i=0;i<3;i++){ctx.fillStyle=cols[i];ctx.fillRect(xs[i],t,xs[i+1]-xs[i],b-t);}}
    ctx.strokeStyle=P.gridM;ctx.setLineDash([4,4]);ctx.lineWidth=1;[1,2].forEach(function(i){ctx.beginPath();ctx.moveTo(xs[i],t);ctx.lineTo(xs[i],b);ctx.stroke();});ctx.setLineDash([]);
    var names=[['دقائق','Fines'],['رمل','Sand'],['حصى','Gravel']];
    ctx.textAlign='center';ctx.fillStyle=P.sub;
    for(var j=0;j<3;j++){var cx=(xs[j]+xs[j+1])/2;
      if(s==='B'){var w=Math.min(110,xs[j+1]-xs[j]-8);rr(ctx,cx-w/2,t-24,w,20,10);ctx.fillStyle=P.chip;ctx.fill();ctx.fillStyle='#fff';ctx.font='700 11px Cairo,Arial';ctx.fillText(names[j][0]+' · '+names[j][1],cx,t-10);}
      else{ctx.fillStyle=P.sub;ctx.font='700 11px Cairo,Arial';ctx.fillText(names[j][0]+' · '+names[j][1],cx,t+16);}
    }
    ctx.restore();}
  function gsDV(c){var P=pal(),dv=(typeof results!=='undefined'&&results.dValues)||{},x=c.scales.x,y=c.scales.y,ctx=c.ctx,s=c.$gs;
    var it=[['D10',dv.D10,10],['D30',dv.D30,30],['D60',dv.D60,60]];
    ctx.save();
    it.forEach(function(r){var d=r[1];if(!d||d<=0||d<x.min||d>x.max)return;var cx=x.getPixelForValue(d),cy=y.getPixelForValue(r[2]),yb=y.getPixelForValue(0);
      ctx.setLineDash([6,4]);ctx.lineWidth=1.5;ctx.strokeStyle=P.dv;ctx.beginPath();ctx.moveTo(x.left,cy);ctx.lineTo(cx,cy);ctx.lineTo(cx,yb);ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(cx,cy,6,0,7);ctx.fillStyle=P.chip;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=P.ptb;ctx.stroke();
      ctx.font='700 10.5px Cairo,Arial';var t=r[0]+' = '+d.toFixed(3)+' mm',w=ctx.measureText(t).width+14;
      if(s==='C'){return;}
      rr(ctx,Math.min(cx-w/2,x.right-w),cy-26,w,19,5);ctx.fillStyle=P.chip;ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(t,Math.min(cx,x.right-w/2),cy-13);
      var yt=r[2]+'%';var yw=ctx.measureText(yt).width+10;rr(ctx,x.left+4,cy-9,yw,18,4);ctx.fillStyle=P.chip;ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='left';ctx.fillText(yt,x.left+9,cy+4);
    });
    if(s==='C'){var rows=it.filter(function(r){return r[1]}).map(function(r){return r[0]+'  '+r[1].toFixed(3)+' mm'});if(dv.Cu)rows.push('Cu  '+(+dv.Cu).toFixed(2));if(dv.Cc)rows.push('Cc  '+(+dv.Cc).toFixed(2));
      var bw=150,bh=14*rows.length+16,bx=x.right-bw-10,by=y.bottom-bh-10;rr(ctx,bx,by,bw,bh,8);ctx.fillStyle=P.bg;ctx.fill();ctx.strokeStyle=P.gridM;ctx.lineWidth=1;ctx.stroke();ctx.fillStyle=P.txt;ctx.font='600 11px Cairo,monospace';ctx.textAlign='left';rows.forEach(function(r,i){ctx.fillText(r,bx+10,by+18+i*14)});}
    ctx.restore();}
})();
(function(){
  function tick(){try{if(typeof gradationChart!=='undefined'&&gradationChart&&gradationChart.data&&!gradationChart.$gs){gradStyle('B');}}catch(e){}}
  setInterval(tick,700);
  try{new MutationObserver(function(){try{if(typeof gradationChart!=='undefined'&&gradationChart&&gradationChart.$gs){var s=gradationChart.$gs;gradStyle(s);}}catch(e){}}).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}
})();
