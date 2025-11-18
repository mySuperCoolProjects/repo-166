"use strict";

var maxx,maxy,lRef;

function dessinerArc (p0,p1,p2,p3, ctx) {
// dessine une courbe de Bézier entre p1 et p2
// la tangente en p1 est parallèle à p0-p2
// la tangente en p2 est parallèle à p1-p3

  var dx, dy,longueur,ltg,lctrl;
  var x1c,y1c; // coordonnées 1er point de contrôle
  var x2c,y2c; // coordonnées 2e point de contrôle

  var coeffDir=0.3; // coefficient pour calcul des points de contrôle

  longueur= Math.hypot(p2.x-p1.x, p2.y-p1.y);

  lctrl=longueur*coeffDir

  // calcul du 1er point de contrôle

  dx=p2.x-p0.x;
  dy=p2.y-p0.y;
  ltg=Math.hypot(dx,dy);
  x1c= p1.x + lctrl * dx/ltg;
  y1c= p1.y + lctrl * dy/ltg;

  // calcul du 2e point de contrôle

  dx=p1.x-p3.x;
  dy=p1.y-p3.y;
  ltg=Math.hypot(dx,dy);
  x2c= p2.x + lctrl * dx/ltg;
  y2c= p2.y + lctrl * dy/ltg;

  ctx.bezierCurveTo(x1c ,y1c,
                    x2c, y2c,
                    p2.x, p2.y);


} // function dessinerArc

function blob (listePoints, couleur, epaisseur, ctx) {
  // trace un blob d'après la liste de points.
  // 'couleur' et 'epaisseur' seront utilisés pour strokeStyle et lineWidth
  // la courbe est fermée en reliant le dernier point au premier

  var k,pt;
  var nbPts=listePoints.length;
  var k1,k2,k3;

  ctx.strokeStyle = couleur;
  ctx.lineWidth = epaisseur;
  ctx.beginPath();
  ctx.moveTo(listePoints[1].x,listePoints[1].y);
  k1=1;k2=2;k3=3;

  if (k3>= nbPts ) k3-=nbPts;

  for (k=0 ; k < nbPts ; k++ ) {

    dessinerArc (listePoints[k],                   // dessiner un segment de la courbe
                 listePoints[k1],
                 listePoints[k2],
                 listePoints[k3],
                 ctx);
    k1++; if (k1 >= nbPts) k1 -= nbPts;
    k2++; if (k2 >= nbPts) k2 -= nbPts;
    k3++; if (k3 >= nbPts) k3 -= nbPts;

  } // for k
  ctx.stroke();

} // function blob

function drAlea() {
  return 0.001+0.003*Math.random();
}

function dthAlea() {
  return 0.0006 + 0.0009*Math.random();
}

function signeAlea(){
  return (Math.random()>0.5) ? 1 : -1;
}

function dHue0Alea() {
  return 0.001 + 0.001*Math.random();
}
function dSatur0Alea() {
  return 0.001 + 0.001*Math.random();
}
function dLight0Alea() {
  return 0.001 + 0.001*Math.random();
}
function dTH0Alea() {
  return 0.0002 + 0.0003*Math.random();
}
function V0Alea() {
  return 0.21 + 0.3*Math.random();
}

var limdDIR0=0.003;
function dDIR0Alea() {
  return limdDIR0 *(Math.random()-0.5)*1.95;
}

function ddDIR0Alea() {
  return 0.00003 *(Math.random());
}


//------------------------------------------------------------------------------

// fonctions hslToRgb et rgbToHsl recopiées depuis StackOverflow :
/**
 * Converts an HSL color value to RGB. Conversion formula
 * adapted from http://en.wikipedia.org/wiki/HSL_color_space.
 * Assumes h, s, and l are contained in the set [0, 1] and
 * returns r, g, and b in the set [0, 255].
 *
 * @param   {number}  h       The hue
 * @param   {number}  s       The saturation
 * @param   {number}  l       The lightness
 * @return  {Array}           The RGB representation
 */
function hslToRgb(h, s, l){
    var r, g, b;

    if(s == 0){
        r = g = b = l; // achromatic
    }else{
        var hue2rgb = function hue2rgb(p, q, t){
            if(t < 0) t += 1;
            if(t > 1) t -= 1;
            if(t < 1/6) return p + (q - p) * 6 * t;
            if(t < 1/2) return q;
            if(t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        }

        var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        var p = 2 * l - q;
        r = hue2rgb(p, q, h + 1/3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1/3);
    }

    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
} // function hslToRgb

//------------------------------------------------------------------------------
function toHex2(nombre) {
  var s=nombre.toString(16).toUpperCase();
  return (((s.length)<2) ?'0':'')+s;
}
function couleurEnHex(arRGB) {
  return '#'+toHex2(Math.round(arRGB[0]))+
             toHex2(Math.round(arRGB[1]))+
             toHex2(Math.round(arRGB[2]));
}
//------------------------------------------------------------------------------

window.onload=(function(){

var X0, Y0,TH0,Hue0,Satur0,Light0;
var dTH0,dHue0,dSatur0,dLight0;
/*
Dans cette variante, le déplacement de X0 Y0 ne se fait pas par un dX0 et dY0, mais
 par application d'une vitesse V0 dans une direction DIR0. La direction change
 elle aussi continument en fonction de dDir0 qui lui-même change continument.
*/

var V0,DIR0,dV0,dDIR0,ddDIR0;

  maxx=window.innerWidth;
  maxy=window.innerHeight;
  var canv = document.getElementById("myCanvas")
  canv.width = maxx;
  canv.height = maxy;
  lRef = Math.min(maxx,maxy);

  var ctx = canv.getContext("2d");

  var nbPts=5;
  var rMin=lRef/8;
  var rMax=lRef/3;

  var blobsRad=[]; // "blob radial"
  var limitesAngle=[];
 

// crée un "blob radial" dont les points sont en coordonnées polaires

  for (let k=0; k<= nbPts; k++) { // création brute
    limitesAngle[k]= 2*Math.PI * k/nbPts;

    let r=rMin + Math.random()*(rMax-rMin);
    let th= (k +Math.random())/nbPts * 2 * Math.PI;
    blobsRad[k]= {r:r, th:th,
                  dr: drAlea()*signeAlea() ,dth: dthAlea()*signeAlea()};
  } // for k
//console.log (blobsRad);

// initialise les variables "radiales"

  X0= maxx/2 + lRef/8 * (Math.random()-0.5);
  Y0= maxy/2 + lRef/8 * (Math.random()-0.5);
  DIR0=Math.PI*2*Math.random();
  dDIR0=dDIR0Alea();
  ddDIR0 = ddDIR0Alea() * signeAlea();
  V0=V0Alea();

  TH0 =Math.random() * 2 * Math.PI; dTH0=dTH0Alea()*signeAlea();
  Hue0=Math.random();dHue0=dHue0Alea()*signeAlea();

  Satur0=0.8+0.2*Math.random();dSatur0=dSatur0Alea()*signeAlea();
  Light0=0.4+0.2*Math.random();dLight0=dLight0Alea()*signeAlea();

  function animation () {

   var lst=[];
// transforme le 'blob radial' en blob cartésien

    for (let k=0; k< nbPts; k++) {
      lst[k]={x : X0 + blobsRad[k].r * Math.cos(blobsRad[k].th + TH0),
              y : Y0 + blobsRad[k].r * Math.sin(blobsRad[k].th + TH0)};
    } // for

    blob ( lst,couleurEnHex(hslToRgb(Hue0,Satur0,Light0)),2,ctx);

// on bouge maintenant
    X0 += V0*Math.cos(DIR0);
    if ((X0 <= rMin) && (Math.cos(DIR0)<0))
      { DIR0=Math.PI-DIR0; /*dDIR0 = -dDIR0;*/ }
    else if ((X0 >= maxx-rMin) && (Math.cos(DIR0)>0))
      { DIR0=Math.PI-DIR0; /*dDIR0 = -dDIR0;*/ }

    Y0 += V0*Math.sin(DIR0);
    if ((Y0 <= rMin) && (Math.sin(DIR0)<0))
      { DIR0=-DIR0; /* dDIR0 = -dDIR0; */ }
    else if ((Y0 >= maxy-rMin) && (Math.sin(DIR0)>0))
      { DIR0=-DIR0; /* dDIR0 = -dDIR0; */ }

    DIR0=DIR0+dDIR0;
/* réajustement 0-2 pi - pas utile à chaque tour ! */
    if (DIR0> (Math.PI*2)) DIR0-=Math.PI*2;
    else if (DIR0<0) DIR0+=Math.PI*2;

    dDIR0+=ddDIR0;
    if ((dDIR0 <=-limdDIR0) && (ddDIR0<0)) ddDIR0=ddDIR0Alea();
    else if ((dDIR0 >= limdDIR0) && (ddDIR0>0)) ddDIR0=-ddDIR0Alea();

    if (Math.random()<0.01) V0=V0Alea();

    TH0+=dTH0;
    if ((TH0 <=0) && (dTH0<0)) dTH0=dTH0Alea(); else if ((TH0 > Math.PI *2) && (dTH0>0)) dTH0=-dTH0Alea();

    Hue0+=dHue0;
    if (Hue0 <0 ) Hue0 +=1; else if (Hue0>=1) Hue0 -=1;
    if (Math.random()>0.999) dHue0=dHue0Alea()*signeAlea();

    Satur0+=dSatur0;
    if ((Satur0 <=0.9) && (dSatur0<0)) dSatur0=dSatur0Alea();
    else if ((Satur0 >= 1) && (dSatur0>0)) dSatur0=-dSatur0Alea();

    Light0+=dLight0;
    if ((Light0 <=0.6) && (dLight0<0)) dLight0=dLight0Alea();
    else if ((Light0 >= 0.7) && (dLight0>0)) dLight0=-dLight0Alea();

    for (let k=0; k< nbPts; k++) {
      blobsRad[k].r += blobsRad[k].dr;
      if ((blobsRad[k].r <= rMin) && (blobsRad[k].dr <0))
        blobsRad[k].dr=drAlea();
      else if ((blobsRad[k].r >= rMax) && (blobsRad[k].dr >0))
        blobsRad[k].dr=-drAlea();

      blobsRad[k].th += blobsRad[k].dth;
      if ((blobsRad[k].th <= limitesAngle[k]) && (blobsRad[k].dth <0))
        blobsRad[k].dth=dthAlea();
      else if ((blobsRad[k].th >= limitesAngle[k+1]) && (blobsRad[k].dth >0))
        blobsRad[k].dth=-dthAlea();

    } // for

  } // animation

  function anFrame(timestamp) {

    animation();
    animation();
    animation();
    window.requestAnimationFrame(anFrame);
    } // anFrame
    anFrame();
  })();
