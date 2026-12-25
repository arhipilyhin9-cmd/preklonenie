(()=>{'use strict';
/* цена участка: только цены из товаров группы, ничего не додумываем */
const rub=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽';
const calc=(c,{s,f,u})=>{
  const S=c.sites.find(x=>x.id===s)||c.sites[0],F=c.forms.find(x=>x.id===f)||c.forms[0],none=!F.p,low=!none&&F.h<=c.ust.h,rows=[];
  if(S.p)rows.push(['Площадка '+S.n+', гранитная плитка на бетоне',S.p,S.t+' 60 на 60 см, чёрный габбро-диабаз, бетон с арматурой, торцы облицованы']);
  if(!none)rows.push(['Памятник '+(/^[А-Я] \d/.test(F.n)?F.n:F.n[0].toLowerCase()+F.n.slice(1))+', '+F.r,F.p,'стела, тумба под ней, каменный цветник, портрет, имя и даты, доставка']);
  if(low&&u)rows.push(['Установка памятника',c.ust.p,'']);
  const sum=rows.reduce((a,r)=>a+r[1],0);
  return{S,F,none,low,rows,sum,text:'Расчёт участка с сайта:\n'+rows.map(r=>r[0]+': '+rub(r[1])).join('\n')+(none?'\nБез памятника':low?(u?'':'\nБез установки'):'\nУстановку посчитать отдельно')+'\nВместе: '+rub(sum)}
};

/* Гравировка на фото камня. Буквы ложатся в плоскость грани, отражение под ними гаснет, как на снятой полировке. */
(function(){
'use strict';
var VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
var FS=[
'precision highp float;',
'uniform sampler2D uA,uB;uniform mat3 uM;uniform vec4 uBox;uniform float uT,uH,uZ;uniform vec3 uC;uniform vec2 uS;',
'float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
'void main(){',
' vec3 q=uM*vec3(gl_FragCoord.x,uH-gl_FragCoord.y,1.);vec2 p=q.xy/q.z;vec2 k=uBox.zw-uBox.xy;vec2 t=(p-uBox.xy)/k;',
' if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)discard;',
' float g1=n(p*560.),g2=n(p*560.+41.),g3=n(p*250.+9.),g4=n(p*70.+3.);',
' vec2 j=(vec2(g1,g2)-.5)*.0005/k;',
' vec4 a=texture2D(uA,t+j),b=texture2D(uB,t+j);',
' float th=g1*.45+g3*.35+h(floor(p*640.))*.2;vec4 m=mix(a,b,smoothstep(th-.12,th+.12,uT*1.24-.12));',

' float e=(g2-.5)*.10+(g3-.5)*.05;',
' float c1=smoothstep(.22,.74,m.r+e),c2=smoothstep(.22,.74,m.g+e);',
' float d=.0021;float up=texture2D(uB,t+j-vec2(0.,d)/k).r,dn=texture2D(uB,t+j+vec2(0.,d)/k).r;',
' float sh=c1*clamp(1.-up,0.,1.),li=c1*clamp(1.-dn,0.,1.);',

' float gr=.90+.11*g1+.07*(g3-.5)+.06*(g4-.5);float sp=h(floor(p*430.));gr*=sp>.95?.86:1.;',
' vec3 col=uC*gr*mix(uS.x,uS.y,clamp(p.y/uZ,0.,1.));col*=1.-.34*sh;col*=1.+.10*li;',
' float tone=m.b*(.74+.5*g1);',
' float al=max(max(c1*.96,c2*.66),min(tone,1.)*.92);',
' gl_FragColor=vec4(min(col,1.)*al,al);}'].join('\n');

function inv(m){var a=m[0],b=m[1],c=m[2],d=m[3],e=m[4],f=m[5],g=m[6],h=m[7],i=m[8],A=e*i-f*h,B=c*h-b*i,C=b*f-c*e,D=f*g-d*i,E=a*i-c*g,F=c*d-a*f,G=d*h-e*g,H=b*g-a*h,I=a*e-b*d,z=a*A+b*D+c*G;return[A/z,B/z,C/z,D/z,E/z,F/z,G/z,H/z,I/z]}
function mul(a,b){var r=[];for(var i=0;i<3;i++)for(var j=0;j<3;j++)r[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];return r}

function kv(q){var x0=q[0][0],y0=q[0][1],x1=q[1][0],y1=q[1][1],x2=q[2][0],y2=q[2][1],x3=q[3][0],y3=q[3][1],dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,z=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/z,h=(dx1*sy-sx*dy1)/z;return[x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h,1]}

var KREST=new Path2D('M26 2h8v14h12v7H34v13h22v8H34v24l14 8v8L34 78v24h-8V74l-14-8v-8l14 8V44H4v-8h22V23H14v-7h12z');

/* раскладка надписи, единицы - доли ширины камня */
function sloi(cx,d,ob,sh){

  var R=[],W=ob.w,mer=function(t,s,f){cx.font=(sh.w||400)+' '+100+'px '+(f||sh.f);return cx.measureText(t).width/100*s};
  var vlez=function(t,s){var w=mer(t,s);return w>W?s*W/w:s};
  var k=sh.k||1,s1=.1*k*ob.m,s2=.074*k*ob.m,s3=.043*ob.m,L=[];
  if(d.a){var s=vlez(d.a,s1),p=[d.a];if(s<s1*.56&&/[- ]/.test(d.a)){p=d.a.replace(/-/g,'-\u0001').split(/[\u0001 ]/);s=Math.min.apply(0,p.map(function(t){return vlez(t,s1*.8)}))}p.forEach(function(t){L.push({t:t,s:s,z:d.pa})})}
  var bc=[];
  if(d.b||d.c){var one=(d.b+' '+d.c).trim(),so=vlez(one,s2);if(ob.odna&&so>=s2*.8)bc=[one];else bc=[d.b,d.c].filter(Boolean);
    var parts=[];bc.forEach(function(t){if(vlez(t,s2)<s2*.6&&/[- ]/.test(t)){var w=t.split(' '),h=Math.ceil(w.length/2);parts.push(w.slice(0,h).join(' '),w.slice(h).join(' '))}else parts.push(t)});
    var sb=Math.min.apply(0,parts.filter(Boolean).map(function(t){return vlez(t,s2)}));parts.filter(Boolean).forEach(function(t,i){L.push({t:t,s:sb,z:(bc.length>1&&i?d.pc:d.pb)})})}
  if(d.g){var fd=sh.fd||sh.f,wd=mer(d.g,s3,fd),sd=wd>W?s3*W/wd:s3;L.push({t:d.g,s:sd,z:d.pg,f:fd,d:1})}
  if(d.e){var fe='Pero',we=mer(d.e,s3*1.16,fe),se=we>W?s3*1.16*W/we:s3*1.16;L.push({t:d.e,s:se,f:fe,d:1})}

  var H=0;L.forEach(function(l,i){l.h=l.s*(l.d?1.0:1.0);l.g=i?(l.d?l.s*1.15:l.s*.17):0;H+=l.h+l.g});
  var kz=Math.min(1,ob.h/H),y=ob.y+(ob.niz?(ob.h-H*kz):Math.max(0,(ob.h-H*kz)*(ob.c==null?.5:ob.c)));
  L.forEach(function(l){y+=l.g*kz;R.push({t:l.t,s:l.s*kz,x:ob.x+W/2,y:y+l.h*kz*.80,z:l.z,f:l.f||sh.f});y+=l.h*kz});
  R.niz=y;return R}

function Grav(cv,opt){
  var gl=opt&&opt.flat?null:cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});this.cv=cv;this.gl=gl;this.t=1;this.tx=[null,null];this.cur=0;
  if(!gl){this.c2=cv.getContext('2d');return}
  var S=function(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};
  var P=gl.createProgram();gl.attachShader(P,S(gl.VERTEX_SHADER,VS));gl.attachShader(P,S(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  this.u={};['uA','uB','uM','uBox','uT','uH','uZ','uC','uS'].forEach(function(n){this.u[n]=gl.getUniformLocation(P,n)},this);
  for(var i=0;i<2;i++){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));this.tx[i]=t}
  this.mk=[document.createElement('canvas'),document.createElement('canvas')];
}
/* k: камень {q:[4 угла в долях кадра], z:высота/ширина, box:[x0,y0,x1,y1], ob, cvet, svet}; r: прямоугольник кадра в пикселях холста */
Grav.prototype.set=function(k,r){this.k=k;this.r=r;var F=kv(k.q),sc=[1/r.w,0,-r.x/r.w,0,1/r.h,-r.y/r.h,0,0,1],un=[1,0,0,0,k.z,0,0,0,1];this.M=mul(un,mul(inv(F),sc));this.F=mul([r.w,0,r.x,0,r.h,r.y,0,0,1],mul(F,[1,0,0,0,1/k.z,0,0,0,1]))};
Grav.prototype.px=function(x,y){var m=this.F,z=m[6]*x+m[7]*y+m[8];return[(m[0]*x+m[1]*y+m[2])/z,(m[3]*x+m[4]*y+m[5])/z]};
Grav.prototype.mask=function(c,d,sh){var k=this.k,b=k.box,a=this.px(b[0],b[1]),e=this.px(b[2],b[1]),w=Math.min(2048,Math.max(256,Math.round(Math.hypot(e[0]-a[0],e[1]-a[1])*1.0))),u=w/(b[2]-b[0]);
  c.width=w;c.height=Math.round(u*(b[3]-b[1]));var x=c.getContext('2d');x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='lighter';x.textAlign='center';x.textBaseline='alphabetic';
  var ob=Object.assign({m:1},k.ob),X=function(v){return(v-b[0])*u},Y=function(v){return(v-b[1])*u};

  var hk0=(k.kr||.19)*ob.m,ph0=(k.po||.40)*ob.m,ht=sloi(x,d,Object.assign({},ob,{h:9,c:0}),sh).niz-ob.y,vs=ht+(d.krest?hk0*1.12:0)+(d.portret?ph0*1.08:0),um=Math.min(1,ob.h/vs);ob.m*=um;
  if(d.krest){var hk=hk0*um,s=hk*u/104;x.save();x.translate(X(ob.x+ob.w/2)-30*s,Y(ob.y));x.scale(s,s);x.fillStyle='#f00';x.fill(KREST);x.restore();ob.y+=hk*1.12;ob.h-=hk*1.12}
  if(d.portret){var ph=ph0*um,pw=ph*.76,cx=X(ob.x+ob.w/2),cy=Y(ob.y+ph/2);x.strokeStyle='#f00';x.lineWidth=.0042*u;x.beginPath();x.ellipse(cx,cy,pw/2*u,ph/2*u,0,0,7);x.stroke();x.font='400 '+.125*ph*u+'px Pryamoy';x.fillStyle='#900';x.fillText('портрет',cx,cy+.035*ph*u);ob.y+=ph*1.08;ob.h-=ph*1.08}
  if(d.cvety&&d.imC&&k.fl){var cw=k.fl[2];x.drawImage(d.imC,X(k.fl[0]),Y(k.fl[1]),cw*u,cw*u*d.imC.height/d.imC.width)}
  if(d.vid&&d.imV&&k.vi){var vw=k.vi[2];x.drawImage(d.imV,X(k.vi[0]),Y(k.vi[1]),vw*u,vw*u*d.imV.height/d.imV.width)}
  var L=sloi(x,d,ob,sh);L.forEach(function(l){x.font=(sh.w||400)+' '+(l.s*u)+'px '+l.f;x.fillStyle=l.z?'#0f0':'#f00';x.fillText(l.t,X(l.x),Y(l.y))});this.L=L;return c};
Grav.prototype.draw=function(d,sh,go){var gl=this.gl,me=this;if(!gl)return this.d2(d,sh);
  var i=this.cur^1,c=this.mask(this.mk[i],d,sh);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.tx[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);var old=this.cur;this.cur=i;
  cancelAnimationFrame(this.raf);if(!go){this.pic(old,i,1);return}
  var t0=0,f=function(t){t0=t0||t;var x=Math.min(1,(t-t0)/go);me.pic(old,i,x);if(x<1)me.raf=requestAnimationFrame(f)};this.raf=requestAnimationFrame(f)};
Grav.prototype.pic=function(a,b,t){var gl=this.gl,u=this.u,k=this.k,m=this.M;gl.viewport(0,0,this.cv.width,this.cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);

  var B=k.box,p=[this.px(B[0],B[1]),this.px(B[2],B[1]),this.px(B[2],B[3]),this.px(B[0],B[3])],xs=p.map(function(q){return q[0]}),ys=p.map(function(q){return q[1]}),x0=Math.max(0,Math.floor(Math.min.apply(0,xs))),x1=Math.min(this.cv.width,Math.ceil(Math.max.apply(0,xs))),y0=Math.max(0,Math.floor(Math.min.apply(0,ys))),y1=Math.min(this.cv.height,Math.ceil(Math.max.apply(0,ys)));
  gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,this.cv.height-y1,Math.max(0,x1-x0),Math.max(0,y1-y0));
  gl.uniform1i(u.uA,a);gl.uniform1i(u.uB,b);gl.uniform1f(u.uT,t);gl.uniform1f(u.uH,this.cv.height);gl.uniform1f(u.uZ,k.z);gl.uniform4f(u.uBox,B[0],B[1],B[2],B[3]);gl.uniformMatrix3fv(u.uM,false,[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]]);gl.uniform3fv(u.uC,k.cvet||[.80,.835,.85]);gl.uniform2fv(u.uS,k.svet||[1.04,.86]);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST)};

Grav.prototype.d2=function(d,sh){var x=this.c2,c=document.createElement('canvas'),b=this.k.box;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.cv.width,this.cv.height);var ob=Object.assign({m:1},this.k.ob),L=sloi(x,d,ob,sh),me=this;x.textAlign='center';L.forEach(function(l){var o=me.px(l.x,l.y),r=me.px(l.x+.1,l.y),v=me.px(l.x,l.y+.1);x.setTransform((r[0]-o[0])/.1/1000,(r[1]-o[1])/.1/1000,(v[0]-o[0])/.1/1000,(v[1]-o[1])/.1/1000,o[0],o[1]);x.font=(sh.w||400)+' '+l.s*1000+'px '+l.f;x.fillStyle=(me.dark?'rgba(26,28,28,':'rgba(204,212,209,')+(l.z?'.55)':'.92)');x.fillText(l.t,0,0)});this.L=L};
window.Grav=Grav;
})();

const D={"sites":[{"id":"n","n":"Без площадки","p":0,"k":"Без площадки"},{"id":"s","n":"1,2 на 0,6 м","p":50000,"vk":14983081,"w":"1,2 м","d":"0,6 м","t":"2 плитки","k":"1,2×0,6 м"},{"id":"m","n":"1,2 на 1,8 м","p":100000,"vk":14982944,"w":"1,2 м","d":"1,8 м","t":"6 плиток","k":"1,2×1,8 м"},{"id":"l","n":"1,8 на 2,4 м","p":200000,"vk":14982949,"w":"1,8 м","d":"2,4 м","t":"12 плиток","k":"1,8×2,4 м"}],"forms":[{"id":"v33","n":"В 33","b":"В 33","r":"120×60×7 см","h":120,"p":71600,"vk":10891444},{"id":"ps","n":"Прямой, серый гранит","b":"Серый","r":"100×50×5 см","h":100,"p":29600,"vk":10901002},{"id":"pr","n":"Прямой, чёрный гранит","b":"Чёрный","r":"100×50×5 см","h":100,"p":48600,"vk":10900995},{"id":"v8","n":"В 8","b":"В 8","r":"100×50×5 см","h":100,"p":52600,"vk":10889850},{"id":"v16","n":"В 16","b":"В 16","r":"100×50×5 см","h":100,"p":57800,"vk":10891255},{"id":"v21","n":"В 21","b":"В 21","r":"100×50×5 см","h":100,"p":57800,"vk":10891293},{"id":"v38","n":"В 38","b":"В 38","r":"110×50×7 см","h":110,"p":62700,"vk":10891502},{"id":"v52","n":"В 52","b":"В 52","r":"110×50×7 см","h":110,"p":64400,"vk":10891606},{"id":"none","n":"Без памятника","b":"Без памятника","p":0}],"ust":{"p":9000,"h":100,"vk":1574090},"start":{"s":"m","f":"v33"},"do":[{"id":"d1","t":"Участок под деревьями","l":["залили бетонное основание с арматурой","уложили керамогранит","поставили памятник с цветником и новую скамейку","покрасили ограду"]},{"id":"d2","t":"Большой участок в лесу","l":["залили бетонное основание с арматурой","оставили два места на будущее","уложили керамогранит","поставили памятник с цветником"]},{"id":"d3","t":"Семейный участок","l":["спилили дерево","убрали старую ограду, стол и скамейку","сняли два прежних памятника","залили основание и уложили керамогранит","поставили семейный памятник с цветниками"]}],"geo":{"pc":{"q":{"nv33":[[0.71071,0.17538],[0.80484,0.18036],[0.80268,0.63623],[0.71081,0.62155]],"nps":[[0.71089,0.25512],[0.80823,0.26213],[0.80624,0.6638],[0.71097,0.64798]],"npr":[[0.71089,0.25512],[0.80823,0.26213],[0.80624,0.6638],[0.71097,0.64798]],"nv8":[[0.71089,0.25512],[0.80823,0.26213],[0.80624,0.6638],[0.71097,0.64798]],"nv16":[[0.71089,0.25512],[0.80823,0.26213],[0.80624,0.6638],[0.71097,0.64798]],"nv21":[[0.71089,0.25512],[0.80823,0.26213],[0.80624,0.6638],[0.71097,0.64798]],"nv38":[[0.70981,0.21537],[0.80751,0.22148],[0.80534,0.66502],[0.70993,0.64915]],"nv52":[[0.71014,0.21523],[0.80779,0.22133],[0.80562,0.66464],[0.71025,0.64878]],"pv33":[[0.71069,0.10608],[0.80518,0.10951],[0.803,0.56875],[0.7108,0.55548]],"pps":[[0.71087,0.18667],[0.80857,0.19211],[0.80657,0.59673],[0.71096,0.58235]],"ppr":[[0.71087,0.18667],[0.80857,0.19211],[0.80657,0.59673],[0.71096,0.58235]],"pv8":[[0.71087,0.18667],[0.80857,0.19211],[0.80657,0.59673],[0.71096,0.58235]],"pv16":[[0.71087,0.18667],[0.80857,0.19211],[0.80657,0.59673],[0.71096,0.58235]],"pv21":[[0.71087,0.18667],[0.80857,0.19211],[0.80657,0.59673],[0.71096,0.58235]],"pv38":[[0.70979,0.1465],[0.80785,0.15102],[0.80567,0.59784],[0.70991,0.58341]],"pv52":[[0.71012,0.1464],[0.80814,0.15091],[0.80595,0.59749],[0.71023,0.58308]],"lv33":[[0.71115,0.10958],[0.79568,0.11265],[0.79373,0.52355],[0.71124,0.51168]],"lps":[[0.71131,0.18169],[0.79872,0.18655],[0.79693,0.54858],[0.71138,0.53572]],"lpr":[[0.71131,0.18169],[0.79872,0.18655],[0.79693,0.54858],[0.71138,0.53572]],"lv8":[[0.71131,0.18169],[0.79872,0.18655],[0.79693,0.54858],[0.71138,0.53572]],"lv16":[[0.71131,0.18169],[0.79872,0.18655],[0.79693,0.54858],[0.71138,0.53572]],"lv21":[[0.71131,0.18169],[0.79872,0.18655],[0.79693,0.54858],[0.71138,0.53572]],"lv38":[[0.71034,0.14575],[0.79808,0.14979],[0.79612,0.54958],[0.71044,0.53667]],"lv52":[[0.71064,0.14566],[0.79834,0.14969],[0.79637,0.54927],[0.71074,0.53637]]},"s":{"d":"M571.0 827.3L812.1 874.3M571.0 819.1L571.0 835.5M812.1 866.1L812.1 882.5M870.4 783.0L904.9 723.4M867.7 776.8L873.2 789.2M902.2 717.2L907.7 729.6","w":[69.16,85.08],"dp":[88.77,75.32]},"sn":{"d":"M620.0 742.7L862.1 788.0M620.0 734.5L620.0 750.9M862.1 779.8L862.1 796.2M870.4 783.0L904.9 723.4M867.7 776.8L873.2 789.2M902.2 717.2L907.7 729.6","w":[74.1,76.53],"dp":[88.77,75.32]},"m":{"d":"M507.3 863.8L782.6 925.1M507.3 855.6L507.3 872.0M782.6 916.9L782.6 933.4M791.0 920.2L906.9 719.9M788.2 914.0L793.7 926.3M904.2 713.7L909.7 726.1","w":[64.5,89.45],"dp":[84.9,82]},"l":{"d":"M404.7 846.2L798.9 943.7M404.7 838.0L404.7 854.4M798.9 935.5L798.9 951.9M808.0 937.4L940.8 668.4M805.0 931.7L810.9 943.1M937.8 662.7L943.8 674.1","w":[60.18,89.5],"dp":[87.44,80.29]}},"mb":{"q":{"nv33":[[0.52449,0.25409],[0.64535,0.25959],[0.64214,0.63106],[0.52464,0.61776]],"nps":[[0.52472,0.31905],[0.64961,0.32625],[0.64667,0.65325],[0.52485,0.63898]],"npr":[[0.52472,0.31905],[0.64961,0.32625],[0.64667,0.65325],[0.52485,0.63898]],"nv8":[[0.52472,0.31905],[0.64961,0.32625],[0.64667,0.65325],[0.52485,0.63898]],"nv16":[[0.52472,0.31905],[0.64961,0.32625],[0.64667,0.65325],[0.52485,0.63898]],"nv21":[[0.52472,0.31905],[0.64961,0.32625],[0.64667,0.65325],[0.52485,0.63898]],"nv38":[[0.52333,0.28666],[0.64873,0.29314],[0.64551,0.65436],[0.52351,0.64004]],"nv52":[[0.52376,0.28651],[0.6491,0.29298],[0.64587,0.65401],[0.52393,0.63971]],"pv33":[[0.52447,0.19736],[0.64585,0.20161],[0.64261,0.57626],[0.52462,0.56408]],"pps":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"ppr":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"pv8":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"pv16":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"pv21":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"pv38":[[0.52331,0.23033],[0.64924,0.23551],[0.646,0.59982],[0.52348,0.58665]],"pv52":[[0.52373,0.23021],[0.64961,0.23539],[0.64636,0.5995],[0.5239,0.58635]],"lv33":[[0.52447,0.19736],[0.64585,0.20161],[0.64261,0.57626],[0.52462,0.56408]],"lps":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"lpr":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"lv8":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"lv16":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"lv21":[[0.5247,0.26308],[0.65013,0.26901],[0.64716,0.5988],[0.52483,0.58568]],"lv38":[[0.52331,0.23033],[0.64924,0.23551],[0.646,0.59982],[0.52348,0.58665]],"lv52":[[0.52373,0.23021],[0.64961,0.23539],[0.64636,0.5995],[0.5239,0.58635]]},"s":{"d":"M345.8 799.1L653.9 841.1M345.8 788.5L345.8 809.8M653.9 830.5L653.9 851.8M732.8 757.7L777.0 704.5M727.0 750.0L738.7 765.4M771.2 696.8L782.9 712.1","w":[49.99,82.01],"dp":[75.49,73.11]},"sn":{"d":"M408.6 723.5L717.9 764.0M408.6 712.8L408.6 734.1M717.9 753.3L717.9 774.6M732.8 757.7L777.0 704.5M727.0 750.0L738.7 765.4M771.2 696.8L782.9 712.1","w":[56.33,74.37],"dp":[75.49,73.11]},"m":{"d":"M264.9 831.7L616.3 886.4M264.9 821.0L264.9 842.3M616.3 875.8L616.3 897.0M631.2 880.2L779.6 701.4M625.4 872.5L637.1 887.8M773.8 693.7L785.5 709.1","w":[44.06,85.9],"dp":[70.54,79.08]},"l":{"d":"M87.4 887.7L649.5 984.7M87.4 877.0L87.4 898.3M649.5 974.1L649.5 995.4M665.6 977.0L855.7 708.8M659.3 969.9L671.9 984.1M849.4 701.7L862.1 715.9","w":[36.85,93.62],"dp":[76.07,84.29]}}},"fire":{"pc":{"l-v33":{"l":49.167,"t":45.712,"w":34.722,"h":23.905,"pw":750,"ph":262},"l-o":{"l":49.167,"t":42.701,"w":35.046,"h":31.022,"pw":757,"ph":340},"s-v33":{"l":45.926,"t":49.544,"w":39.352,"h":50.456,"pw":850,"ph":553},"n-ps":{"l":48.704,"t":48.723,"w":36.852,"h":51.277,"pw":796,"ph":562},"m-v33":{"l":46.019,"t":49.544,"w":39.259,"h":34.854,"pw":848,"ph":382},"m-o":{"l":46.019,"t":46.168,"w":39.583,"h":38.23,"pw":855,"ph":419},"m-ps":{"l":45.926,"t":41.971,"w":39.676,"h":42.427,"pw":857,"ph":465},"s-ps":{"l":45.833,"t":42.153,"w":40.417,"h":57.847,"pw":873,"ph":634},"s-o":{"l":45.88,"t":46.168,"w":40.37,"h":53.832,"pw":872,"ph":590},"n-o":{"l":48.75,"t":52.737,"w":36.806,"h":47.263,"pw":795,"ph":518},"l-ps":{"l":49.167,"t":38.96,"w":35.046,"h":35.949,"pw":757,"ph":394},"n-v33":{"l":48.75,"t":56.113,"w":36.481,"h":43.887,"pw":788,"ph":481}},"mb":{"n-v33":{"l":23.675,"t":57.527,"w":47.35,"h":41.613,"pw":554,"ph":387},"s-v33":{"l":20,"t":52.366,"w":51.111,"h":47.634,"pw":598,"ph":443},"l-ps":{"l":21.282,"t":44.946,"w":50.256,"h":33.118,"pw":588,"ph":308},"s-ps":{"l":19.915,"t":45.269,"w":51.88,"h":54.731,"pw":607,"ph":509},"m-ps":{"l":20.085,"t":45.054,"w":51.453,"h":35.914,"pw":602,"ph":334},"m-v33":{"l":20.171,"t":52.366,"w":50.94,"h":28.602,"pw":596,"ph":266},"l-v33":{"l":21.282,"t":52.366,"w":49.829,"h":21.075,"pw":583,"ph":196},"l-o":{"l":21.282,"t":49.785,"w":50.256,"h":23.548,"pw":588,"ph":219},"n-ps":{"l":23.675,"t":50.43,"w":47.778,"h":48.602,"pw":559,"ph":452},"n-o":{"l":23.675,"t":53.763,"w":47.692,"h":45.269,"pw":558,"ph":421},"s-o":{"l":20.085,"t":49.785,"w":51.795,"h":50.215,"pw":606,"ph":467},"m-o":{"l":20.171,"t":49.785,"w":51.368,"h":31.183,"pw":601,"ph":290}}},"vk":"https://vk.me/club165057862"},$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;root.classList.remove('nojs');

/* участок на обложке: картинка, имя на камне, сумма */
const st={s:D.start.s,f:D.start.f,u:true},zoom=$('#zoom'),cv=$('#gr'),fire=$('#fire'),nf=$('#nf'),ng=$('#ng'),mob=matchMedia('(max-width:1000px)');let close=false,pic=$('#pic'),run=0,G=null,shown='';
const cam=()=>mob.matches?'mb':'pc',WD={pc:[1440,2160],mb:[780,1170]},src=(s,f,w)=>`img/c-${cam()}-${s}-${f}-${w}.webp`,set2=(s,f)=>WD[cam()].map(w=>src(s,f,w)+' '+w+'w').join(', ');
const quad=()=>D.geo[cam()].q[(st.s==='n'||st.s==='l'?st.s:'p')+st.f];
/* поле надписи: доли ширины лицевой грани */
const OB={v33:{x:.07,w:.86,y:.42,h:1.2},pr:{x:.07,w:.86,y:.34,h:1.2},ps:{x:.07,w:.86,y:.34,h:1.2},v8:{x:.07,w:.86,y:.42,h:1.1},v16:{x:.07,w:.86,y:.5,h:1.05},v21:{x:.05,w:.82,y:.34,h:1.1},v38:{x:.13,w:.74,y:.44,h:.74,m:.84},v52:{x:.31,w:.65,y:.34,h:1.2,m:.86}};
const cap=t=>t.trim().replace(/\s+/g,' ').replace(/(^|[ -])([а-яёa-z])/g,(m,a,b)=>a+b.toUpperCase());
const words=()=>{const t=cap(nf.value),w=t.split(' '),g=ng.value.trim().replace(/\s*[-\u2013\u2014]\s*/,'\u00a0-\u00a0');return t||g?{a:t?w[0]:'',b:w[1]||'',c:w.slice(2).join(' '),g}:{a:'Фамилия',b:'Имя',c:'Отчество',g:'0000 - 0000',pa:1,pb:1,pc:1,pg:1}};
/* образец надписи рисуем простым холстом, настоящую гравировку (WebGL) включаем, только когда вписывают имя: её сборка тормозит слабый телефон */
const cw=$('#gw');let G2=null;
const grav=go=>{const r=D.forms.find(x=>x.id===st.f);if(!r.p){cv.style.opacity=cw.style.opacity=0;return}
  const t=words(),demo=!!t.pa,c=demo?cw:cv;
  try{const w=zoom.clientWidth,h=zoom.clientHeight,d=close?Math.min(2600/w,Math.min(devicePixelRatio||1,3)*1.5):Math.min(1800/w,Math.min(devicePixelRatio||1,2.5)),W=Math.round(w*d),H=Math.round(h*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    const E=demo?(G2||(G2=new Grav(c,{flat:1}))):(G||(G=new Grav(c))),f=st.f==='v33'?{w:.48,h:1.125}:{w:.5,h:r.h/100},z=f.h/f.w,o=OB[st.f];
    E.set({q:quad(),z,box:[0,0,1,z],ob:{c:.42,...o,m:2.15*(o.m||1)},cvet:st.f==='ps'?[.10,.11,.11]:[.80,.83,.82],svet:[1.05,.9]},{x:0,y:0,w:W,h:H});E.dark=st.f==='ps';E.draw(t,{f:'Pryamoy',w:400},calm?0:go);cv.style.opacity=demo?0:1;cw.style.opacity=demo?1:0}catch{c.style.display='none'}};
const dims=()=>{const g=D.geo[cam()][st.s==='s'&&st.f==='none'?'sn':st.s],S=D.sites.find(x=>x.id===st.s);$('#dimp').setAttribute('d',g?g.d:'');for(const[k,id]of[['w','#dw'],['d','#dd']]){const e=$(id);e.hidden=!g;if(g){e.textContent=S[k];const q=g[k==='w'?'w':'dp'];e.style.left=q[0]+'%';e.style.top=q[1]+'%'}}};
const flame=()=>{const n=st.s+'-'+(st.f==='v33'||st.f==='ps'?st.f:'o'),f=D.fire[cam()][n],on=st.f!=='none'&&!!f;fire.hidden=!on;if(!on)return;const i=$('img',fire),u=`img/hf-${cam()}-${n}.webp`;fire.style.cssText=`left:${f.l}%;top:${f.t}%;width:${f.w}%;height:${f.h}%`;if(!i.src.endsWith(u)){i.width=f.pw;i.height=f.ph;i.src=u}};
const li=x=>{const l=document.createElement('li'),a=document.createElement('div'),b=document.createElement('b'),c=document.createElement('span'),e=document.createElement('em');b.textContent=x[0].replace(', гранитная плитка на бетоне','');c.textContent=x[2];e.textContent=typeof x[1]==='number'?rub(x[1]):x[1];a.append(b,c);l.append(a,e);return l};
const note=r=>r.none?'только площадка':r.low?(st.u?'с установкой':'без установки'):'установка отдельно';
const draw=()=>{const r=calc(D,st);
  $$('[data-s]').forEach(b=>{const on=b.dataset.s===st.s;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});$$('[data-f]').forEach(b=>{const on=b.dataset.f===st.f;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});
  $('#chk').hidden=!r.low;$('#fn').classList.toggle('off',r.none);nf.disabled=ng.disabled=r.none;
  $('#rows').replaceChildren(...r.rows.map(li),...(!r.low&&!r.none?[li(['Установка памятника','отдельно','памятник выше метра, считаем по месту'])]:[]));
  for(const q of['#sum','#sum2','#sts'])$(q).textContent=rub(r.sum);$('#sumn').textContent=note(r);$('#send').textContent=r.S.p?'Спросить про участок':'Спросить про памятник';$('#stt').textContent=[r.S.p?r.S.k:'',r.none?'':r.F.b].filter(Boolean).join(' + ');
  const key=cam()+st.s+st.f;if(key===shown)return;shown=key;const id=++run,im=new Image;im.id='pic';im.sizes=Math.ceil(zoom.clientWidth)+'px';im.srcset=set2(st.s,st.f);im.alt=r.none?'Гранитная площадка '+r.S.n+' без памятника':'Памятник '+r.F.n+(r.S.p?' на гранитной площадке '+r.S.n:', без площадки');cv.style.opacity=cw.style.opacity=0;
  const set=()=>{if(id!==run)return;const old=pic.closest('picture')||pic;im.style.opacity=0;old.after(im);pic=im;dims();flame();im.offsetWidth;im.style.opacity=1;view();grav(0);setTimeout(()=>{old.remove()},480)};
  im.decode?im.decode().then(set,set):(im.onload=im.onerror=set)};
const first=()=>{shown=cam()+st.s+st.f;dims();flame();view();$('#stt').textContent='1,2×1,8 м + В 33';$('#sts').textContent=$('#sum').textContent;(document.fonts?document.fonts.load('40px Pryamoy','Фамилия'):Promise.resolve()).then(()=>setTimeout(()=>grav(0),120))};
let tm=0;const typed=()=>{clearTimeout(tm);tm=setTimeout(()=>grav(380),70)};nf.addEventListener('input',typed);ng.addEventListener('input',typed);
/* пишут имя - камень ближе */
const Z={mb:{n:[1.18,.5,.84],s:[1.12,.52,.9],m:[1.08,.53,.95],l:[1,0,0]},pc:{n:[1.08,.8,.86],s:[1.04,.8,.9],m:[1,0,0],l:[1,0,0]}};
const view=()=>{const q=close&&quad(),lim=(v,k)=>Math.min(0,Math.max(100-100*k,v));let k,x,y;if(q){const cx=(q[0][0]+q[1][0])/2,cy=(q[0][1]+q[2][1])/2-.04;k=mob.matches?2.1:1.4;x=mob.matches?lim(50-cx*100*k,k):cx*100*(1-k);y=lim((mob.matches?56:50)-cy*100*k,k)}else{const z=Z[cam()][st.s];k=z[0];x=z[1]*100*(1-k);y=z[2]*100*(1-k)}zoom.style.transform=`translate(${x.toFixed(2)}%,${y.toFixed(2)}%) scale(${k})`};
const near=on=>{close=on;view();grav(0)};
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{G=null;grav(0)});
let nt=0;$('#fn').addEventListener('focusin',()=>{clearTimeout(nt);near(true)});$('#fn').addEventListener('focusout',()=>{nt=setTimeout(()=>near(false),250)});
for(const e of[nf,ng])e.addEventListener('keydown',v=>{if(v.key==='Enter'){v.preventDefault();e===nf?ng.focus():e.blur()}});
pic.complete?first():pic.addEventListener('load',first,{once:true});
let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(shown.slice(0,2)!==cam())draw();else grav(0);view()},160)});
$$('[role=radiogroup]').forEach(g=>g.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;const b=$$('[role=radio]',g),i=b.indexOf(document.activeElement);if(i<0)return;e.preventDefault();const n=b[(i+d+b.length)%b.length];n.focus();n.click()}));
$('#ust').addEventListener('change',e=>{st.u=e.target.checked;draw()});
/* соседние варианты грузим, когда страница уже открылась */
addEventListener('load',()=>setTimeout(()=>{const w=WD[cam()][zoom.clientWidth*Math.min(devicePixelRatio||1,3)>WD[cam()][0]?1:0];for(const s of['l','s'])(new Image).src=src(s,st.f,w);for(const f of['v8','pr','v52'])(new Image).src=src(st.s,f,w)},900));
/* строка снизу на телефоне: появляется после обложки, прячется, когда рядом своя кнопка */
if('IntersectionObserver'in window){const bar=$('#stroka'),on=new Set,o=new IntersectionObserver(e=>{e.forEach(x=>x.isIntersecting?on.add(x.target):on.delete(x.target));const h=on.size>0;bar.classList.toggle('on',!h);bar.setAttribute('aria-hidden',h);$('a',bar).tabIndex=h?-1:0});[$('#sborka'),...$$('main .btn,.end')].forEach(x=>o.observe(x))}

/* было и стало */
const sl=$('#sl'),rng=$('#rng'),pos=v=>{sl.style.setProperty('--x',v+'%');$('.tag.a').style.opacity=v<14?0:1;$('.tag.b').style.opacity=v>86?0:1};let cur=D.do[0],touched=false;
rng.addEventListener('input',()=>{touched=true;pos(rng.value)});
$$('#prs button').forEach((b,i)=>b.addEventListener('click',()=>{cur=D.do[i];$$('#prs button').forEach(x=>x.setAttribute('aria-pressed',x===b));for(const[id,k]of[['af','b'],['bf','a']]){const m=$('#'+id);m.srcset=`img/${cur.id}${k}-720.webp 720w, img/${cur.id}${k}-1180.webp 1180w`;m.src=`img/${cur.id}${k}-1180.webp`;m.alt=(k==='a'?'До работ: ':'После работ: ')+cur.t.toLowerCase()}
  $('#did').replaceChildren(...cur.l.map(t=>{const l=document.createElement('li');l.textContent=t;return l}));rng.value=50;pos(50)}));
if(!calm&&'IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;o.disconnect();const go=()=>{const t0=performance.now(),T=1700;const f=t=>{if(touched)return;const k=Math.min(1,(t-t0)/T),q=k<.5?2*k*k:1-(-2*k+2)**2/2;const v=88-q*42;pos(v);rng.value=v;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};const m=$('#bf');m.complete?go():m.addEventListener('load',go,{once:true})},{threshold:.45});o.observe(sl)}

/* каталог */
const rows=$$('#pamyatniki .row'),chips=$$('#chips button');const show=i=>{rows.forEach((r,k)=>r.hidden=k!==i);chips.forEach((c,k)=>c.setAttribute('aria-pressed',k===i))};chips.forEach((c,i)=>{c.addEventListener('click',()=>show(i));for(const e of['focus','click'])c.addEventListener(e,()=>c.scrollIntoView({block:'nearest',inline:'nearest',behavior:calm?'auto':'smooth'}))});show(0);

/* окна */
const open=d=>{if(d.open)return;const bar=innerWidth-root.clientWidth;d.showModal();root.style.overflowY='hidden';if(bar)document.body.style.paddingRight=bar+'px'};
$$('dialog').forEach(d=>{let out=false;const off=e=>{const r=d.getBoundingClientRect();return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};
  d.addEventListener('pointerdown',e=>{out=off(e)});d.addEventListener('close',()=>{if($('dialog[open]'))return;root.style.overflowY='';document.body.style.paddingRight=''});
  d.addEventListener('click',e=>{if(out&&off(e)||e.target.closest('[data-close]')||e.target.closest('a[href^="#"]'))d.close()})});
const menu=$('#menu'),ask=$('#ask'),askf=$('#askf'),msg=$('#msg'),askn=$('#askn'),note0=askn.textContent,modal=!!menu.showModal;if(!modal)$('.burger').style.display='none';
let topic='',failed=false;
const text=()=>{const v=k=>askf[k].value.trim().replace(/\s+/g,' '),w=v('who'),a=v('where'),t=v('tel');return['Здравствуйте!'+(w?' Меня зовут '+w+'.':''),topic,a?'Участок: '+a:'',t?'Мой телефон: '+t:''].filter(Boolean).join('\n')},plain=t=>t.replace(/\u00a0/g,' ');
/* копируем до открытия ВК: после window.open страница теряет фокус и браузер запрещает запись в буфер */
const copy=t=>{const a=document.createElement('textarea'),f=document.activeElement;a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';(ask.open?ask:document.body).append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();if(f)f.focus({preventScroll:true});return ok};
const order=(k,el)=>{topic=k==='calc'?calc(D,st).text+(nf.value.trim()&&!nf.disabled?'\nНа камне: '+cap(nf.value)+(ng.value.trim()?', '+words().g:''):''):k==='do'?'Хочу обсудить участок, понравилась работа "'+cur.t+'".':k==='far'?'Хочу узнать про памятник и благоустройство.':k==='plitka'?'Хочу узнать про плитку или щебень на участок.':k==='ograda'?'Хочу узнать про ограду, стол или скамейку.':'Интересует '+k[0].toLowerCase()+k.slice(1);if(!modal){copy(plain(text()));location.href=D.vk;return}failed=false;const im=el&&el.matches('.card')&&$('img',el),ap=$('#askp');ap.hidden=!im;if(im){$('img',ap).src=im.currentSrc||im.src;$('p',ap).textContent=el.closest('#venki')?'Лента с надписью бесплатно. Текст надписи напишите в чате.':'В цене стела, тумба, цветник, оформление и доставка. Установка отдельно.'}msg.textContent=text();askn.textContent=note0;askn.classList.remove('ok');if(menu.open)menu.close();open(ask);if(mouse)askf.who.focus()};
askf.addEventListener('input',()=>{msg.textContent=text()});
askf.addEventListener('submit',async e=>{e.preventDefault();const t=plain(text());let ok=copy(t);if(!ok)try{await navigator.clipboard.writeText(t);ok=true}catch{}
  askn.classList.add('ok');if(!ok&&!failed){failed=true;getSelection().selectAllChildren(msg);askn.textContent='Скопировать не вышло. Скопируйте выделенный текст сами и нажмите кнопку ещё раз, откроется чат ВК.';return}
  askn.textContent=ok?'Текст скопирован. Вставьте его в чат ВК и нажмите отправить.':'Вставьте текст в чат ВК и нажмите отправить.';const w=window.open(D.vk,'_blank');if(w)w.opener=null;else location.href=D.vk});
if(modal)$$('[data-order]').forEach(a=>a.setAttribute('aria-haspopup','dialog'));
document.addEventListener('click',e=>{const t=e.target,o=t.closest('[data-order]');if(o){e.preventDefault();return order(o.dataset.order,o)}if(t.closest('[data-open]'))return open(menu);
  const s=t.closest('[data-s]'),f=t.closest('[data-f]');if(s){st.s=s.dataset.s;if(st.s==='n'&&st.f==='none')st.f=D.start.f;draw()}if(f){st.f=f.dataset.f;if(st.f==='none'&&st.s==='n')st.s=D.start.s;draw();if(mob.matches)f.scrollIntoView({block:'nearest',inline:'center',behavior:calm?'auto':'smooth'})}});
})();
