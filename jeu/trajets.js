// Les trajets : le plus court sur une grille, puis tendu et arrondi comme une vraie promenade.
import * as T from './lib/three.module.min.js';
import {sol,pente,surPont} from './monde.js';

const PAS=.4,NX=440,NZ=490,N=NX*NZ,X0=-88,Z0=-99,DIAG=Math.SQRT2;
const cx=i=>X0+(i%NX+.5)*PAS,cz=i=>Z0+((i/NX|0)+.5)*PAS;
const VOISINS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];

export function trajets(obstacles){
  // cases ouvertes : ni eau, ni pente raide, ni obstacle
  const ouvert=new Uint8Array(N);
  for(let i=0;i<N;i++){const x=cx(i),z=cz(i);ouvert[i]=surPont(x,z)||(sol(x,z)>.10&&pente(x,z)<.8)?1:0}
  for(const[a,b,r]of obstacles){const q=r+.22,n=Math.ceil(q/PAS),i0=Math.floor((a-X0)/PAS),j0=Math.floor((b-Z0)/PAS);
    for(let v=-n;v<=n;v++)for(let u=-n;u<=n;u++){const i=i0+u,y=j0+v;if(i<0||y<0||i>=NX||y>=NZ)continue;const k=y*NX+i;if(Math.hypot(cx(k)-a,cz(k)-b)<q)ouvert[k]=0}}
  // passe d'une case à sa voisine, sans couper un coin fermé ; -1 si c'est impossible
  const voisin=(i,[dx,dz])=>{const a=i%NX+dx,j=i+dx+dz*NX;if(a<0||a>=NX||j<0||j>=N||!ouvert[j])return-1;return dx&&dz&&(!ouvert[i+dx]||!ouvert[i+dz*NX])?-1:j};
  // îlots : deux cases communiquent si elles portent le même numéro ; les poches minuscules sont fermées
  const ilot=new Int32Array(N),pile=new Int32Array(N);let num=0;
  for(let s=0;s<N;s++){if(!ouvert[s]||ilot[s])continue;let n=0;pile[n++]=s;ilot[s]=++num;for(let q=0;q<n;q++)for(const d of VOISINS){const j=voisin(pile[q],d);if(j>=0&&!ilot[j]){ilot[j]=num;pile[n++]=j}}
    if(n<120)for(let q=0;q<n;q++)ouvert[pile[q]]=ilot[pile[q]]=0}

  // un passage que le jeu ferme ou rouvre en cours de partie (des ronces, par exemple)
  function barre(x,z,r,oui){const n=Math.ceil(r/PAS),i0=Math.floor((x-X0)/PAS),j0=Math.floor((z-Z0)/PAS);for(let v=-n;v<=n;v++)for(let u=-n;u<=n;u++){const k=(j0+v)*NX+i0+u;if(ilot[k]&&Math.hypot(cx(k)-x,cz(k)-z)<r)ouvert[k]=oui?0:1}}
  const praticable=(x,z)=>{const i=Math.floor((x-X0)/PAS),y=Math.floor((z-Z0)/PAS);return i>=0&&y>=0&&i<NX&&y<NZ&&!!ouvert[y*NX+i]};
  const droit=(a,b)=>{const n=Math.ceil(a.distanceTo(b)/.12);for(let i=1;i<n;i++)if(!praticable(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true};
  // la case ouverte la plus proche, au besoin dans un îlot donné : on cherche en carrés de plus en plus grands
  const proche=(x,z,dans)=>{const a=Math.floor((x-X0)/PAS),b=Math.floor((z-Z0)/PAS);let m=1e9,c=-1;
    const vois=(i,j)=>{if(i<0||j<0||i>=NX||j>=NZ)return;const k=j*NX+i;if(!ouvert[k]||(dans&&ilot[k]!==dans))return;const d=Math.hypot(cx(k)-x,cz(k)-z);if(d<m){m=d;c=k}};
    for(let r=0;r<NZ&&(r-1)*PAS<m;r++){if(!r){vois(a,b);continue}for(let u=-r;u<=r;u++){vois(a+u,b-r);vois(a+u,b+r)}for(let v=1-r;v<r;v++){vois(a-r,b+v);vois(a+r,b+v)}}
    return c};

  // A* : cout, d'où l'on vient, et le numéro du dernier calcul qui a touché la case (rien à effacer entre deux trajets)
  const cout=new Float32Array(N),de=new Int32Array(N),vu=new Int32Array(N),clos=new Int32Array(N);let tour=0;
  function cases(s,b){
    tour++;const bx=b%NX,bz=b/NX|0,vise=i=>{const u=Math.abs(i%NX-bx),v=Math.abs((i/NX|0)-bz);return Math.max(u,v)+(DIAG-1)*Math.min(u,v)};
    const K=[],V=[],monte=(k,v)=>{let i=K.length;K.push(k);V.push(v);while(i){const p=i-1>>1;if(V[p]<=v)break;K[i]=K[p];V[i]=V[p];i=p}K[i]=k;V[i]=v};
    const tire=()=>{const r=K[0],k=K.pop(),v=V.pop(),n=K.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&V[c+1]<V[c])c++;if(V[c]>=v)break;K[i]=K[c];V[i]=V[c];i=c}K[i]=k;V[i]=v}return r};
    cout[s]=0;de[s]=-1;vu[s]=tour;monte(s,vise(s));
    while(K.length){const i=tire();if(i===b)break;if(clos[i]===tour)continue;clos[i]=tour;
      for(let q=0;q<8;q++){const j=voisin(i,VOISINS[q]);if(j<0||clos[j]===tour)continue;const d=cout[i]+(q>3?DIAG:1);if(vu[j]!==tour||d<cout[j]-1e-4){vu[j]=tour;cout[j]=d;de[j]=i;monte(j,d+vise(j)*1.001)}}}
    const l=[];for(let i=b;i>=0;i=de[i])l.push(new T.Vector2(cx(i),cz(i)));return l.reverse()}

  // tend le fil : on garde seulement les coins qu'il faut contourner
  function tend(a,l){const r=[];while(l.length){let k=0,p=1;while(k+p<l.length&&droit(a,l[k+p])){k+=p;p*=2}while(p>1){p>>=1;if(k+p<l.length&&droit(a,l[k+p]))k+=p}a=l[k];r.push(a);l.splice(0,k+1)}return r}
  // arrondit chaque coin, sans mordre sur un obstacle
  function arrondis(P){const r=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],c=P[i+1];if(!c){r.push(b);break}
      const u=a.clone().sub(b),v=c.clone().sub(b),lu=u.length(),lv=v.length();if(lu<.05||lv<.05){r.push(b);continue}
      let d=Math.min(1.5,lu*.5,lv*.5),q=null;for(let e=0;e<4&&!q;e++,d*=.55){const A=b.clone().addScaledVector(u,d/lu),C=b.clone().addScaledVector(v,d/lv);q=[];for(let k=0;k<=8;k++){const t=k/8;q.push(new T.Vector2((1-t)**2*A.x+2*t*(1-t)*b.x+t*t*C.x,(1-t)**2*A.y+2*t*(1-t)*b.y+t*t*C.y))}if(!q.every(p=>praticable(p.x,p.y)))q=null}
      r.push(...(q||[b]))}return r}

  // de (x, z) vers (tx, tz), ou au plus près. cap : direction de l'élan quand elle marche déjà
  function chemin(x,z,tx,tz,cap=null){
    const a=new T.Vector2(x,z),t=new T.Vector2(tx,tz);let l;
    if(praticable(tx,tz)&&praticable(x,z)&&droit(a,t))l=[t];
    else{const s=proche(x,z,0),b=proche(tx,tz,ilot[s]);l=cases(s,b);if(b===proche(tx,tz,0)&&praticable(tx,tz))l.push(t);l=tend(a,l);
      for(let i=0;i<l.length-1;)if(droit(i?l[i-1]:a,l[i+1]))l.splice(i,1);else i++}
    if(l.length>1&&l[0].distanceTo(a)<.05)l.shift();
    if(cap!==null&&l.length){const d=l[0].clone().sub(a),m=d.length(),e=new T.Vector2(Math.sin(cap),Math.cos(cap)),k=Math.min(1.1,m*.4),p=a.clone().addScaledVector(e,k),an=d.dot(e)/(m||1);
      if(m>.8&&an>-.35&&an<.985&&praticable(p.x,p.y)&&droit(a,p)&&droit(p,l[0]))l.unshift(p)}
    return arrondis([a,...l])}
  return{chemin,praticable,barre}}
