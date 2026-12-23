// Marion, modelée en volumes mathématiques (champs de distance) et rendue à l'encre et à l'aquarelle.
// gcc -O3 -march=native -ffast-math -fopenmp marion.c -o marion -lm
// ./marion sortie.rgba L H px_par_unite azimut(deg) pose phase dossier_visages visage [incl]
// Repère : x = côté, y = devant Marion, z = haut. Semelles à z=0, sommet du crâne vers 13.2.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define PI 3.14159265f
typedef struct {float x,y,z;} V;
static inline V v(float x,float y,float z){V a={x,y,z};return a;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline float len(V a){return sqrtf(dot(a,a));}
static inline V nrm(V a){float l=len(a);return mul(a,1.f/(l+1e-9f));}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline V mix3(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline float smin(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
static inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
typedef struct {V o,X,Y,Z;} F;                       // repère local
static F frame(V o,float yaw,float pitch,float roll){ // pitch>0 : penche vers l'avant
  float cy=cosf(yaw),sy=sinf(yaw),cp=cosf(pitch),sp=sinf(pitch),cr=cosf(roll),sr=sinf(roll);
  V X=v(cy,sy,0),Y=v(-sy,cy,0),Z=v(0,0,1);
  V Y2=add(mul(Y,cp),mul(Z,-sp)),Z2=add(mul(Y,sp),mul(Z,cp));
  F f; f.o=o; f.Y=Y2; f.X=add(mul(X,cr),mul(Z2,-sr)); f.Z=add(mul(X,sr),mul(Z2,cr)); return f;}
static inline V in(const F*f,V p){p=sub(p,f->o);return v(dot(p,f->X),dot(p,f->Y),dot(p,f->Z));}
static inline V out(const F*f,V p){return add(f->o,add(mul(f->X,p.x),add(mul(f->Y,p.y),mul(f->Z,p.z))));}
static inline V dirout(const F*f,V p){return add(mul(f->X,p.x),add(mul(f->Y,p.y),mul(f->Z,p.z)));}
static inline float ell(V p,V r){V a=v(p.x/r.x,p.y/r.y,p.z/r.z),b=v(a.x/r.x,a.y/r.y,a.z/r.z);float k=len(a);return k*(k-1)/(len(b)+1e-6f);}
static inline float cone(V p,V a,V b,float r1,float r2){ // capsule à rayon variable
  V ba=sub(b,a),pa=sub(p,a);float h=cl(dot(pa,ba)/dot(ba,ba),0,1);return len(sub(pa,mul(ba,h)))-(r1+(r2-r1)*h);}
static inline float box(V p,V b,float r){V q=v(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);
  return len(v(fmaxf(q.x,0),fmaxf(q.y,0),fmaxf(q.z,0)))+fminf(fmaxf(q.x,fmaxf(q.y,q.z)),0)-r;}

enum {RIEN,PEAU,CHEV,RUBAN,HAUT,PANT,BOTTE,SANGLE,BOUCLE,SEMELLE,MANCHE,QUEUE};
// ---- squelette -----------------------------------------------------------
static F tete,torse,bassin,pied[2],mainF[2];
static V hanche[2],genou[2],cheville[2],epaule[2],coude[2],poignet[2],queue[17];
static float bRespire=0;

static V ik(V a,V b,float l1,float l2,V pole){V d=sub(b,a);float L=fminf(len(d),(l1+l2)*.9995f);d=nrm(d);
  float x=(l1*l1-l2*l2+L*L)/(2*L),h=sqrtf(fmaxf(l1*l1-x*x,0));V n=nrm(sub(pole,mul(d,dot(pole,d))));return add(a,add(mul(d,x),mul(n,h)));}

static void poser(const char*pose,float t){
  int marche=!strcmp(pose,"marche"),coucou=!strcmp(pose,"coucou");
  float w=2*PI*t, bob=0,sway=0,yB=0,yT=0,pT=.02f,rT=0,yH=0,pH=0,rH=0,lat=0;
  if(marche){ bob=-.10f-.13f*cosf(2*w-.5f); lat=.13f*sinf(w+.3f); yB=.16f*cosf(w); yT=-.17f*cosf(w); pT=.075f; rT=-.035f*sinf(w+.3f);
    yH=.03f*cosf(w); pH=-.01f+.03f*cosf(2*w-1.2f); rH=.035f*sinf(w); }
  else { float r=sinf(w); bob=.02f*r; bRespire=.035f*r; pH=.012f*sinf(w-.6f); rH=coucou?-.09f:.03f; lat=.05f; yH=coucou?.05f:0; }
  V pel=v(lat,0,3.95f+bob);
  bassin=frame(pel,yB,0,marche?.05f*sinf(w+.3f):0);
  torse=frame(add(pel,v(0,0,.55f)),yT,pT,rT);
  V cou=out(&torse,v(0,.04f,3.42f+bRespire));
  tete=frame(cou,yH,pH,rH);
  // jambes ---------------------------------------------------------------
  for(int i=0;i<2;i++){ float s=i?-1:1; hanche[i]=out(&bassin,v(.76f*s,0,-.10f));
    float y=0,z=0,tan_=0; float px=.74f*s;
    if(marche){ float ph=fmodf(t+(i?.5f:0),1.f),st=.60f,S=1.12f; px=.58f*s+lat*.25f;
      if(ph<st){ float q=ph/st; y=S*(1-2*q); 
        if(q<.16f) tan_=.38f*(1-ss(0,.16f,q)); else if(q>.55f) tan_=-.75f*powf((q-.55f)/.45f,1.5f); }
      else { float q=(ph-st)/(1-st),e=q-.16f*sinf(2*PI*q)/1.f*.5f; y=-S+2*S*e; z=.52f*sinf(PI*powf(q,.85f)); tan_=-.75f*(1-ss(0,.6f,q))+.38f*ss(.5f,1,q);} }
    else { y=i?.05f:-.02f; }
    // le pied pivote sur le talon (attaque) ou sur la pointe (poussée)
    float piv=tan_>0?-.32f:.78f, zc=.62f; float c=cosf(tan_),sn=sinf(tan_);
    float ry=-piv,rz=zc; V an=v(px,y+piv+ry*c-rz*sn, z+ry*sn+rz*c);
    cheville[i]=an; pied[i]=frame(an,(marche?-.08f:-.30f)*s,-tan_,0);
    genou[i]=ik(hanche[i],an,1.40f,1.86f,add(v(.12f*s,1,0),v(0,0,0))); }
  // bras -----------------------------------------------------------------
  for(int i=0;i<2;i++){ float s=i?-1:1; epaule[i]=out(&torse,v(1.20f*s,0,3.12f+bRespire));
    float a=.03f,o=.20f,b=.22f;                    // balancement, ouverture, coude
    if(marche){ float k=-cosf(w+(i?PI:0)-.15f); a=.50f*k+.02f; b=.40f+.22f*k; o=.17f; }
    V up=dirout(&torse,v(sinf(o)*s,sinf(a)*cosf(o),-cosf(a)*cosf(o)));
    V fo=dirout(&torse,v(sinf(o*.35f)*s,sinf(a+b),-cosf(a+b)));
    if(coucou&&i){ float k=.22f*sinf(2*w); up=nrm(v(-.85f,.20f,-.42f)); fo=nrm(v(-.34f-k,.26f,.95f)); }
    coude[i]=add(epaule[i],mul(up,1.42f)); poignet[i]=add(coude[i],mul(fo,1.30f));
    V Z=mul(fo,-1),Y=nrm(cross(Z,v(1,0,0))); if(Y.y<0)Y=mul(Y,-1); if(coucou&&i){V a=v(0,1,.1f); a=nrm(sub(a,mul(Z,dot(a,Z)))); Y=cross(Z,a);}
    F m; m.o=poignet[i]; m.Z=Z; m.Y=Y; m.X=cross(Y,Z); mainF[i]=m; }
  // queue de cheval : chaîne qui suit avec retard ------------------------
  V p=v(0,-1.42f,4.42f),d=nrm(v(0,-.62f,.95f)); float ang=0.f; 
  for(int k=0;k<17;k++){ queue[k]=out(&tete,p); float q=k/16.f;
    float th=1.50f-3.35f*powf(q,.50f); // direction dans le plan yz : monte, bascule, tombe
    float osc=marche?(.20f*q*cosf(2*w-1.0f-1.9f*q)):(.035f*q*sinf(w-1.5f*q)); 
    float cotes=marche?(.42f*q*sinf(w-.6f-1.7f*q)):(.05f*q*sinf(w-1.2f*q)+(coucou?.10f*q:0));
    if(q>.65f)th+=2.8f*(q-.65f); th+=osc;
    float st=.315f; p=add(p,mul(nrm(v(cotes,-cosf(th),sinf(th))),st)); }
  (void)d;(void)ang;(void)sway;
}

// ---- volumes ---------------------------------------------------------------
static inline float hash(float n){n=sinf(n)*43758.5453f;return n-floorf(n);}
// ligne d'implantation des cheveux : hauteur sous laquelle on voit la peau
static float implant(float az){ float a=fabsf(az);
  if(a>1.95f) return -2.35f-.22f*fabsf(sinf(az*4.5f));     // derrière : mèches jusqu'à la nuque
  float f=.98f-1.20f*powf(a/1.35f,1.15f);                    // devant : grand V inversé
  // mèches du front (centre, largeur, longueur)
  static const float M[6][4]={{-.40f,.34f,.10f,.40f},{-.10f,.26f,.09f,.86f},{.09f,.07f,.15f,.60f},{.27f,.08f,.26f,.92f},{.62f,.12f,.30f,.34f},{-.72f,.26f,.12f,.20f}};
  float m=0; for(int i=0;i<6;i++){ float q=az-M[i][0]; q=q<0?-q/M[i][1]:q/M[i][2]; if(q<1)m=fmaxf(m,M[i][3]*powf(1-q,.80f)); }
  f-=m;
  if(a>1.35f) f=-.22f-2.1f*ss(1.80f,1.98f,a); { float q=a-1.36f; q=q<0?-q/.20f:q/.12f; if(q<1)f-=.62f*powf(1-q,.8f); }
  return f; }

static float dTete(V q,int*id){ // q : repère tête, centre du crâne à z=2.75
  V c=sub(q,v(0,.06f,2.75f)); float r2=dot(c,c);
  float crane=ell(c,v(2.22f,2.16f,2.16f));
  float joue=ell(sub(c,v(0,.18f,-.84f)),v(2.00f,1.84f,1.30f)); joue=smin(joue,ell(sub(c,v(0,.62f,-1.62f)),v(.80f,.80f,.56f)),.7f);
  float vis=smin(crane,joue,.9f);
  vis=smin(vis,len(sub(c,v(0,2.12f,-1.10f)))-.10f,.34f);         // bout du nez
  float cou=cone(q,v(0,-.05f,-.75f),v(0,-.02f,.9f),.60f,.56f);
  float d=smin(vis,cou,.18f); 
  for(int i=0;i<2;i++){ float s=i?-1:1; V e=sub(c,v(2.22f*s,-.22f,-.46f)); 
    float bo=len(e); if(bo<1.2f){ V l=v(e.x*s*.85f+e.y*.45f, e.y*.88f-e.x*s*.42f, e.z); 
      float o=ell(l,v(.24f,.36f,.50f)); o=smax(o,-ell(sub(l,v(.17f,.05f,.04f)),v(.15f,.20f,.30f)),.08f); d=smin(d,o,.07f);} }
  *id=PEAU;
  // chevelure : coque autour du crâne, découpée par la ligne d'implantation
  float az=atan2f(c.x,c.y), a=fabsf(az);
  float ep=.17f;
  float co=ell(sub(c,v(0,-.05f,.02f)),v(2.22f+ep,2.20f+ep,2.17f+ep));
  float nu=ell(sub(c,v(0,-.62f,-.80f)),v(1.98f,1.68f,1.62f));     // masse derrière les oreilles
  co=smin(co,nu,.5f);
  // relief des mèches tirées vers l'élastique
  V pol=nrm(v(0,-.62f,.785f)); V n=mul(c,1/(sqrtf(r2)+1e-5f)); float cp=dot(n,pol); V e1=v(1,0,0),e2=cross(pol,e1); float ta=atan2f(dot(n,e1),dot(n,e2));
  float me=sinf(ta*13+1.7f*sinf(ta*3))*.5f+.5f; float fade=ss(.985f,.80f,cp);
  co-=.045f*(me-.5f)*fade;
  float cut=(implant(az)-c.z)*.52f; if(r2<.8f)cut=.5f;
  float h=smax(co,cut,.13f);
  if(a>1.0f&&a<2.0f){ V e=sub(c,v(copysignf(2.16f,c.x),-.16f,-.40f)); h=smax(h,-(ell(e,v(.75f,.36f,.50f))),.10f);} // dégage l'oreille
  if(h<d){d=h;*id=CHEV;}
  return d; }

static inline float RQ(float q){ return q<.35f?.40f+.50f*sinf(q/.35f*PI*.5f):.90f-.84f*powf((q-.35f)/.65f,1.6f); }
static float dQueue(V p,int*id){ float d=9;
  float best=9; int kb=0;                                        // tronc : rayon qui gonfle puis s'effile
  for(int k=0;k<16;k++){ float e=cone(p,queue[k],queue[k+1],RQ(k/16.f),RQ((k+1)/16.f)); d=smin(d,e,.12f); if(e<best){best=e;kb=k;} } (void)kb;
  V sd=tete.X; // mèches qui s'échappent : départ, écart latéral, écart arrière, longueur, rayon
  static const float M[5][5]={{9,.42f,-.25f,1.70f,.40f},{10,-.40f,-.30f,1.75f,.38f},{8,.10f,-.62f,1.75f,.42f},{12,.12f,.30f,1.25f,.34f},{12,-.15f,-.10f,1.55f,.34f}};
  for(int i=0;i<5;i++){ int k=M[i][0]; V dir=nrm(sub(queue[k+2],queue[k])),bk=nrm(cross(sd,dir)); 
    V a=add(queue[k],add(mul(sd,M[i][1]*.45f),mul(bk,M[i][2]*.45f))); V b=add(a,add(mul(dir,M[i][3]*.55f),add(mul(sd,M[i][1]*.55f),mul(bk,M[i][2]*.40f))));
    V c=add(b,add(mul(dir,M[i][3]*.45f),add(mul(sd,M[i][1]*.75f),mul(bk,M[i][2]*1.15f)))); 
    d=smin(d,smin(cone(p,a,b,M[i][4],M[i][4]*.62f),cone(p,b,c,M[i][4]*.62f,.035f),.05f),.09f); }
  V q;
  *id=QUEUE;
  // élastique rouge
  V ax=nrm(sub(queue[1],queue[0])),c=add(queue[0],mul(ax,.16f)); q=sub(p,c); float h=dot(q,ax),r=len(sub(q,mul(ax,h)));
  float rr=hypotf(fmaxf(r-.50f,0),fmaxf(fabsf(h)-.12f,0))-.13f; if(rr<d){d=rr;*id=RUBAN;}
  return d; }

static float dTorse(V p,int*id){ V q=in(&torse,p); // z : 0 bas du t-shirt .. 3.7 épaules
  float z=q.z,az=atan2f(q.x,q.y),h=cl(z/3.5f,0,1);
  float a=1.62f-.42f*powf(h,1.25f)+.05f*sinf(PI*h), b=1.17f-.27f*h+bRespire*h;
  float k=(1-h)*(1-h); float pl=.055f*sinf(az*7+z*1.1f)*k+.03f*sinf(az*11-z*2.f+1)*k; // plis vers le bas
  float d=(sqrtf(q.x*q.x/(a*a)+q.y*q.y/(b*b))-1)*b*.86f-pl;
  float bas=.05f+.10f*sinf(az*5+.6f)+.05f*sinf(az*9);                                 // ourlet qui ondule
  d=smax(d,(bas-z)*.9f,.30f);
  float ht=3.72f-.30f*fabsf(q.x)*.9f; d=smax(d,(z-ht)*.9f,.62f);
  // encolure
  float enc=ell(sub(q,v(0,.42f,3.92f)),v(.88f,1.05f,.98f)); d=smax(d,-enc,.05f);
  *id=HAUT;
  float pe=ell(sub(q,v(0,-.02f,2.75f)),v(1.02f,.78f,1.05f)); if(pe<d){d=pe;*id=PEAU;}
  return d; }

static float dBras(V p,int i,int*id){ 
  float d=cone(p,epaule[i],coude[i],.42f,.35f); d=smin(d,cone(p,coude[i],poignet[i],.36f,.27f),.10f);
  V q=in(&mainF[i],p); float s=i?-1:1;
  float m=ell(sub(q,v(0,0,-.36f)),v(.25f,.36f,.42f));
  for(int k=0;k<4;k++){ float y=(k-1.5f)*.155f,l=.40f+(k==0||k==3?-.10f:0); 
    m=smin(m,cone(q,v(0,y,-.62f),v(-.10f*s,y*1.08f,-.62f-l),.125f,.10f),.07f);}
  m=smin(m,cone(q,v(0,.22f,-.24f),v(-.08f*s,.56f,-.62f),.135f,.11f),.12f);
  d=smin(d,m,.14f); *id=PEAU;
  // manche : cône évasé, coupé net
  V ax=sub(coude[i],epaule[i]); float L=len(ax); ax=mul(ax,1/L); V r=sub(p,epaule[i]); float h=dot(r,ax),rr=len(sub(r,mul(ax,h)));
  float ma=h<0?len(sub(r,v(0,0,0)))-.56f:(rr-(.56f+.17f*cl(h/1.05f,0,1.2f)))*.94f; 
  ma=smax(ma,h-1.10f,.10f); float cr=smax(rr-.62f,.98f-h,.05f); ma=smax(ma,-cr,.04f);
  if(ma<d){d=ma;*id=MANCHE;} return d; }

static float dJambe(V p,int i,int*id){ 
  V a=hanche[i],g=genou[i],c=cheville[i]; float d=cone(p,a,g,.55f,.43f); d=smin(d,cone(p,g,mix3(g,c,.4f),.43f,.40f),.1f); *id=PEAU;
  // botte
  V ax=nrm(sub(g,c)); V ht=add(c,mul(ax,1.86f*.93f)); float b=cone(p,c,ht,.43f,.60f); b=smax(b,dot(sub(p,ht),ax),.10f);
  V q=in(&pied[i],p); 
  float f=cone(q,v(0,-.08f,-.14f),v(0,.98f,-.26f),.47f,.40f); f=smin(f,ell(sub(q,v(0,.62f,-.28f)),v(.47f,.86f,.38f)),.2f);
  b=smin(b,f,.34f); b=smax(b,-.62f-q.z,.10f);
  if(b<d){d=b;*id=q.z<-.50f?SEMELLE:BOTTE;}
  // sangle et boucle
  V cs=add(c,mul(ax,1.40f)); V r=sub(p,cs); float h=dot(r,ax),rr=len(sub(r,mul(ax,h)));
  float s=hypotf(fmaxf(fabsf(rr-.60f)-.03f,0),fmaxf(fabsf(h)-.17f,0))-.05f; if(s<d){d=s;*id=SANGLE;}
  V av=pied[i].Y; av=nrm(sub(av,mul(ax,dot(av,ax)))); V sd=cross(av,ax); V l=v(dot(r,sd),dot(r,av)-.68f,h);
  float o=box(l,v(.33f,.075f,.30f),.05f); o=smax(o,-box(l,v(.19f,.3f,.16f),.03f),.03f); o=fminf(o,box(sub(l,v(.09f,.03f,0)),v(.13f,.05f,.045f),.03f));
  if(o<d){d=o;*id=BOUCLE;} return d; }

static float dPant(V p,int*id){ V q=in(&bassin,p); *id=PANT;
  float d=ell(sub(q,v(0,0,.35f)),v(1.52f,1.12f,1.0f));
  for(int i=0;i<2;i++){ V a=hanche[i],g=genou[i]; V ax=nrm(sub(g,a)); V b=add(a,mul(ax,.92f)); V r=sub(p,a); float h=dot(r,ax); V rad=sub(r,mul(ax,h));
    float an=atan2f(dot(rad,bassin.X),dot(rad,bassin.Y));
    float l=cone(p,add(a,mul(ax,.05f)),b,.80f,.84f); 
    l-=.045f*sinf(an*8+i)*ss(.55f,1.25f,h);                          // fronces
    l=smax(l,h-1.32f-.03f*sinf(an*6),.26f);
    d=smin(d,l,i?.16f:.30f);} 
  return d; }

typedef struct{V c;float r;}B; static B bT,bQ,bC,bB[2],bJ[2],bP;
static B sph(V*p,int n,float m){V a=p[0],b=p[0];for(int i=1;i<n;i++){a=v(fminf(a.x,p[i].x),fminf(a.y,p[i].y),fminf(a.z,p[i].z));b=v(fmaxf(b.x,p[i].x),fmaxf(b.y,p[i].y),fmaxf(b.z,p[i].z));}
  B s;s.c=mul(add(a,b),.5f);s.r=0;for(int i=0;i<n;i++)s.r=fmaxf(s.r,len(sub(p[i],s.c)));s.r+=m;return s;}
static void bornes(void){ bT.c=out(&tete,v(0,0,2.3f));bT.r=3.25f; bQ=sph(queue,17,1.2f); bC.c=out(&torse,v(0,0,1.9f));bC.r=2.75f; bP.c=out(&bassin,v(0,0,-.2f));bP.r=2.6f;
  for(int i=0;i<2;i++){V a[4]={epaule[i],coude[i],poignet[i],out(&mainF[i],v(0,0,-.9f))};bB[i]=sph(a,4,.85f);V j[5]={hanche[i],genou[i],cheville[i],out(&pied[i],v(0,1.1f,-.3f)),out(&pied[i],v(0,-.4f,-.5f))};bJ[i]=sph(j,5,.75f);} }
static inline float carte(V p,int*id){ float d=1e9f;int k; *id=RIEN;
#define G(b,f) {float e=len(sub(p,b.c))-b.r; if(e<d){ if(e>.6f)d=fminf(d,e+.1f); else {float x=f; if(x<d){d=x;*id=k;}}}}
  G(bT,dTete(in(&tete,p),&k)) G(bC,dTorse(p,&k)) G(bP,dPant(p,&k)) G(bQ,dQueue(p,&k))
  for(int i=0;i<2;i++){G(bB[i],dBras(p,i,&k)) G(bJ[i],dJambe(p,i,&k))}
  return d; }

// ---- rendu --------------------------------------------------------------------
static unsigned char*VIS;
static V couleurs[]={{0,0,0},{.985f,.800f,.670f},{.520f,.270f,.140f},{.850f,.140f,.150f},{.400f,.660f,.330f},{.865f,.760f,.575f},{.800f,.175f,.140f},{.400f,.230f,.150f},{.960f,.760f,.300f},{.340f,.160f,.130f},{.400f,.660f,.330f},{.520f,.270f,.140f}};
static float bruit(V p){ // bruit de valeur 3D lissé
  float X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z),fx=p.x-X,fy=p.y-Y,fz=p.z-Z; fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz); float r=0;
  for(int i=0;i<8;i++){int a=i&1,b=i>>1&1,c=i>>2; r+=(a?fx:1-fx)*(b?fy:1-fy)*(c?fz:1-fz)*hash((X+a)*1.7f+(Y+b)*57.3f+(Z+c)*113.9f);} return r; }

int main(int n,char**A){
  int W=atoi(A[2]),H=atoi(A[3]); float px=atof(A[4]),az=atof(A[5])*PI/180; poser(A[6],atof(A[7])); bornes();
  char nom[600]; snprintf(nom,600,"%s/visage%s.raw",A[8],A[9]); VIS=malloc(2000*1080*4); FILE*f=fopen(nom,"rb"); if(!f||fread(VIS,1,2000*1080*4,f)!=2000*1080*4)return 2; fclose(f);
  float inc=(n>10?atof(A[10]):10)*PI/180;
  // caméra orthographique : az = direction vers laquelle Marion regarde (0 = vers nous)
  V fw=v(sinf(az)*cosf(inc),-cosf(az)*cosf(inc),-sinf(inc)), rt=v(-cosf(az),-sinf(az),0), up=cross(rt,fw); 
  V Lu=nrm(add(add(mul(rt,-.55f),mul(up,.62f)),mul(fw,-.62f)));         // lumière fixe : en haut à gauche de l'écran
  float *dep=malloc(4*W*H),*col=calloc(W*H*3,4); V*nor=calloc(W*H,sizeof(V)); unsigned char*ids=calloc(W*H,1); float*trait=calloc(W*H,4);
  V ctr=v(0,0,7.10f);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<H;j++){ for(int i=0;i<W;i++){ int o=j*W+i; dep[o]=1e3f;
    float sx=(i+.5f-W*.5f)/px,sy=(H*.5f-j-.5f)/px; V ro=add(add(ctr,add(mul(rt,sx),mul(up,sy))),mul(fw,-14)); float t=0;int id=0,ok=0;
    for(int k=0;k<110&&t<28;k++){ float d=carte(add(ro,mul(fw,t)),&id); if(d<.0035f&&id){ok=1;break;} t+=d*.80f; }
    if(!ok)continue; V p=add(ro,mul(fw,t)); int q; const float e=.012f; 
    V N=v(0,0,0); V E[4]={{1,-1,-1},{-1,-1,1},{-1,1,-1},{1,1,1}}; for(int k=0;k<4;k++)N=add(N,mul(E[k],carte(add(p,mul(E[k],e)),&q))); N=nrm(N);
    dep[o]=t;nor[o]=N;ids[o]=id;
    // lumière douce en deux tons, ombre portée, creux
    float so=1; for(float s=.10f;s<5&&so>.01f;){float d=carte(add(add(p,mul(N,.04f)),mul(Lu,s)),&q); so=fminf(so,.5f+7*d/s*.5f); if(d<.002f){so=0;break;} s+=cl(d,.06f,.6f);} so=cl(so,0,1);
    float ao=0,w=1; for(int k=1;k<=4;k++){float h=.16f*k; ao+=w*fmaxf(h-carte(add(p,mul(N,h)),&q),0); w*=.65f;} ao=cl(1-1.15f*ao,0,1);
    float nl=dot(N,Lu); float gr=bruit(mul(p,1.6f))-.5f+.5f*(bruit(mul(p,5.f))-.5f);
    if(id==PEAU)gr*=.35f; float li=ss(-.10f,.42f,nl+gr*.16f)*ss(.05f,.75f,so); if(id==PEAU&&len(sub(p,bT.c))<2.7f)li=.45f+.55f*li;
    V c=couleurs[id];
    if(id==PEAU){ V l=sub(in(&tete,p),v(0,.06f,2.75f)); 
      if(l.z>-2.35f&&l.z<1.19f&&l.y>-.3f&&len(l)<2.75f){ float u=(atan2f(l.x,l.y)*180/PI+100)*10,vv=(1.2f-l.z)*300; int U=u,Vv=vv; 
        if(U>=0&&U<1999&&Vv>=0&&Vv<1079){ float fx=u-U,fy=vv-Vv,B4[4]; for(int k=0;k<4;k++){ unsigned char*T=VIS+(Vv*2000+U)*4+k; B4[k]=((T[0]*(1-fx)+T[4]*fx)*(1-fy)+(T[8000]*(1-fx)+T[8004]*fx)*fy)/255; }
          if(fabsf(u-1000)<60&&vv>660&&vv<750){float g=ss(.50f,.75f,-dot(N,fw)); for(int k=0;k<4;k++)B4[k]*=g;} c=v(c.x*(1-B4[3])+B4[2],c.y*(1-B4[3])+B4[1],c.z*(1-B4[3])+B4[0]); } } if(fabsf(l.x)>1.85f&&l.y<.4f&&l.z<.2f)trait[o]=1; }
    if(id==CHEV||id==QUEUE){ V l=sub(in(&tete,p),v(0,.06f,2.75f)); V pol=nrm(v(0,-.62f,.785f)),nn=nrm(l); 
      float ta,lg=0; int surq=0; if(id==QUEUE){ surq=1; float dm=9; ta=0; for(int k=0;k<16;k++){ V ax=sub(queue[k+1],queue[k]),r=sub(p,queue[k]); float h=cl(dot(r,ax)/dot(ax,ax),0,1),e=len(sub(r,mul(ax,h))); if(e<dm){dm=e;lg=(k+h)*.5f; V t0=sub(queue[k+1],queue[k>0?k-1:0]),t1=sub(queue[k<15?k+2:16],queue[k]); V am=mix3(nrm(t0),nrm(t1),h); r=sub(p,mix3(queue[k],queue[k+1],h)); ta=atan2f(dot(r,tete.X),dot(r,nrm(cross(tete.X,am))));} } }
      else ta=atan2f(nn.x,dot(nn,cross(pol,v(1,0,0))));
      float ca=cosf(ta),sa=sinf(ta),pz=surq?lg*.30f+5:dot(nn,pol); if(surq){ca*=.7f;sa*=.7f;} float m=bruit(v(ca*6+9,sa*6+9,pz*.9f))-.5f+.7f*(bruit(v(ca*17+30,sa*17+30,pz*1.3f))-.5f); c=mul(c,1+(surq?.85f:.60f)*m); 
      V hv=nrm(add(Lu,mul(fw,-1))); float sp=ss(.86f,.99f,dot(N,hv)+.10f*m)*li; c=add(c,mul(v(.42f,.26f,.13f),sp*.75f)); }
    if(id==BOTTE){ V hv=nrm(add(Lu,mul(fw,-1))); c=add(c,mul(v(.5f,.32f,.24f),ss(.93f,.995f,dot(N,hv))*li*.7f)); }
    if(id==BOUCLE){ V hv=nrm(add(Lu,mul(fw,-1))); c=add(c,mul(v(.3f,.3f,.3f),ss(.8f,.98f,dot(N,hv)))); }
    if(id==PANT){ V l=in(&bassin,p); float a=fabsf(l.x); float t1=ss(.035f,.012f,a)*ss(-.65f,-.35f,l.z)*(l.y>0); 
      float u=(a-.95f)*.75f+(l.z-.25f)*.65f; float t2=ss(.04f,.012f,fabsf(u))*ss(.42f,.38f,fabsf((a-1.12f)*.65f-(l.z-.05f)*.75f))*(l.y>0); c=mul(c,1-.55f*fmaxf(t1,t2)); }
    V omb=id==PEAU?v(.80f,.60f,.62f):v(.56f,.50f,.66f);                      // ombre : on teinte, on ne noircit pas
    V k=mix3(omb,v(1.03f,1.01f,.97f),li); float a2=.55f+.45f*ao; k=v(k.x*a2,k.y*(a2*.97f+.0f),k.z*(a2*.98f+.02f));
    float rim=powf(1-fabsf(dot(N,fw)),3)*cl(dot(N,rt)*.8f+.2f,0,1); 
    c=v(c.x*k.x,c.y*k.y,c.z*k.z); c=mul(c,1+gr*.13f); c=add(c,mul(v(.20f,.17f,.26f),rim*.55f));
    col[o*3]=c.x;col[o*3+1]=c.y;col[o*3+2]=c.z; } }
  // ---- trait d'encre : silhouettes, changements de matière, plis --------------
  float*enc=calloc(W*H,4);
  #pragma omp parallel for
  for(int j=1;j<H-1;j++)for(int i=1;i<W-1;i++){ int o=j*W+i; float e=0; int D[4]={1,W,W+1,W-1};
    for(int k=0;k<4;k++){ int a=o-D[k],b=o+D[k]; if(!ids[a]&&!ids[b]&&!ids[o])continue;
      if((!ids[a])!=(!ids[b]))e=fmaxf(e,1.f);
      else { float dd=fabsf(dep[a]+dep[b]-2*dep[o])*px; float saut=fabsf(dep[a]-dep[b]);
        if(saut>.32f&&dd>5)e=fmaxf(e,.85f); else if(ids[a]!=ids[b]){ int peauch=(ids[a]==PEAU&&ids[b]==CHEV)||(ids[b]==PEAU&&ids[a]==CHEV); e=fmaxf(e,(ids[a]>=BOTTE&&ids[b]>=BOTTE)||(ids[a]==HAUT&&ids[b]==MANCHE)||(ids[b]==HAUT&&ids[a]==MANCHE)?.42f:peauch?.62f:.68f);} 
        else if(dot(nor[a],nor[b])<(trait[o]>0?.82f:ids[o]==CHEV||ids[o]==QUEUE?.45f:.68f)&&ids[o]!=BOUCLE&&ids[o]!=SANGLE)e=fmaxf(e,.40f);} }
    enc[o]=e; }
  // épaisseur variable, comme une plume
  float R=px*.044f; int r=ceilf(R*1.5f); float*ep=calloc(W*H,4);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){ float m=0; 
    for(int y=-r;y<=r;y++)for(int x=-r;x<=r;x++){int J=j+y,I=i+x; if(J<0||I<0||J>=H||I>=W)continue; float e=enc[J*W+I]; if(e<=0)continue; 
      float g=.80f+.45f*bruit(v(I/px*1.3f,J/px*1.3f,az*3)); float rr=R*e*g; float d=sqrtf(x*x+y*y); m=fmaxf(m,cl(rr-d+.5f,0,1)); }
    ep[j*W+i]=m; }
  unsigned char*O=malloc(W*H*4); V encre=v(.17f,.09f,.11f);
  for(int o=0;o<W*H;o++){ float a=ids[o]?1:0,e=ep[o]*.96f; V c=v(col[o*3],col[o*3+1],col[o*3+2]); float A2=e+a*(1-e); 
    V c2=add(mul(encre,e),mul(c,a*(1-e))); O[o*4]=255*cl(c2.x,0,1);O[o*4+1]=255*cl(c2.y,0,1);O[o*4+2]=255*cl(c2.z,0,1);O[o*4+3]=255*A2; } // prémultiplié
  f=fopen(A[1],"wb");fwrite(O,4,W*H,f);fclose(f);return 0; }
