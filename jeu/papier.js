// Les boutons et les feuilles : du papier découpé à la main, cerné au crayon, parfois lavé d'une couleur.
import {alea} from './formes.js';

const PAPIER='#fbf6ec',MINE='#4a4250';
// le contour d'une feuille aux coins ronds, tracé d'une main qui tremble un peu : l, h sa taille ; r ses coins ; j le tremblement
function contour(l,h,m,r,j,q){const P=[],w=l-2*m,k=h-2*m,c=Math.min(r,w/2,k/2),co=[0,1,2,3].map(()=>c*(.82+.36*q())).map(v=>Math.min(v,w/2,k/2)),a=q()*9,b=q()*9;
  const pas=(x,y,i)=>P.push([x+j*(Math.sin(i*.9+a)+.5*Math.sin(i*2.3+b)),y+j*(Math.cos(i*1.1+b)+.5*Math.sin(i*1.9+a))]);let i=0;
  const cote=(x0,y0,x1,y1)=>{const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/16));for(let t=0;t<=n;t++)pas(x0+(x1-x0)*t/n,y0+(y1-y0)*t/n,i++)},coin=(x,y,c,d)=>{for(let t=1;t<4;t++){const e=d+t*Math.PI/8;pas(x+c*Math.cos(e),y+c*Math.sin(e),i++)}};
  const X=m+w,Y=m+k;cote(m+co[0],m,X-co[1],m);coin(X-co[1],m+co[1],co[1],-Math.PI/2);cote(X,m+co[1],X,Y-co[2]);coin(X-co[2],Y-co[2],co[2],0);cote(X-co[2],Y,m+co[3],Y);coin(m+co[3],Y-co[3],co[3],Math.PI/2);cote(m,Y-co[3],m,m+co[0]);coin(m+co[0],m+co[0],co[0],Math.PI);return P}
function trace(x,P){x.beginPath();P.forEach(([a,b],i)=>{const[c,d]=P[(i+1)%P.length];if(!i)x.moveTo((a+c)/2,(b+d)/2);else x.quadraticCurveTo(a,b,(a+c)/2,(b+d)/2)});const[a,b]=P[0],[c,d]=P[1%P.length];x.quadraticCurveTo(a,b,(a+c)/2,(b+d)/2);x.closePath()}
// lavis : une image peinte par la pâte du jeu, ou rien (le papier nu) ; rend une image de fond, au double de sa taille
export function etiquette(l,h,{lavis=null,graine=1,coins=.42,trait=2}={}){
  const e=2,toile=()=>{const c=document.createElement('canvas');c.width=l*e;c.height=h*e;const x=c.getContext('2d');x.scale(e,e);x.lineJoin=x.lineCap='round';return x},q=alea(graine*97+11),r=Math.min(l,h)*coins,x=toile(),P=contour(l,h,3.2,r,.55,q);
  x.fillStyle=PAPIER;trace(x,P);x.fill();
  if(lavis){const B=contour(l,h,5.2,r*.92,1.0,q);x.save();trace(x,B);x.clip();const k=Math.max(l/lavis.width,h/lavis.height)*1.02;x.drawImage(lavis,(l-lavis.width*k)*q(),(h-lavis.height*k)*q(),lavis.width*k,lavis.height*k);
    x.globalCompositeOperation='multiply';x.globalAlpha=.30;x.lineWidth=5;x.strokeStyle=lavis.bord;trace(x,B);x.stroke();x.restore()} // le pigment s'accumule au bord
  // la mine : deux passages, un peu mangés par le grain du papier
  const y=toile();y.strokeStyle=MINE;for(const[a,w]of[[.92,trait],[.45,trait*.7]]){y.globalAlpha=a;y.lineWidth=w;trace(y,contour(l,h,3.2,r,.75,q));y.stroke()}
  y.globalAlpha=1;y.globalCompositeOperation='destination-out';for(let i=0,n=(l+h)*2.4;i<n;i++){const[a,b]=P[q()*P.length|0],[c,d]=P[(P.findIndex(p=>p[0]===a&&p[1]===b)+1)%P.length],t=q();y.globalAlpha=.25+.5*q();y.beginPath();y.arc(a+(c-a)*t+(q()-.5)*3,b+(d-b)*t+(q()-.5)*3,.25+.55*q(),0,7);y.fill()}
  x.drawImage(y.canvas,0,0,l,h);return`url(${x.canvas.toDataURL()})`}
