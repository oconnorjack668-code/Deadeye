// Contrast of the D13 live session bar, measured from the app's own theme values (src/app/theme.css). Run: node 2026-12-07-live-session-bar-contrast-calc.mjs
import fs from 'node:fs';
const css = fs.readFileSync(new URL('../../../../src/app/theme.css', import.meta.url),'utf8');
const start = css.indexOf(':root[data-theme="light"] {');
const light = css.slice(start, css.indexOf('}', start));
function vars(block){ const o={}; for(const m of block.matchAll(/--color-([a-z]+-?\d*|white|black):\s*([^;]+);/g)) o[m[1]]=m[2].trim(); return o; }
const L = vars(light);
const dark = {
 'zinc-300':'oklch(87.1% 0.006 286.286)','zinc-400':'oklch(70.5% 0.015 286.067)','zinc-500':'#8b8b94','white':'#fff',
 'orange-300':'oklch(83.7% 0.128 66.29)','orange-400':'oklch(75% 0.183 55.934)','emerald-300':'oklch(84.5% 0.143 164.978)','emerald-400':'oklch(76.5% 0.177 163.223)',
 'red-400':'oklch(70.4% 0.191 22.216)','violet-400':'oklch(70.2% 0.183 293.541)','amber-400':'oklch(82.8% 0.189 84.429)','zinc-200':'oklch(92% 0.004 286.32)','zinc-100':'oklch(96.7% 0.001 286.375)',
 'orange-600':'oklch(55.3% 0.195 38.402)','zinc-700':'oklch(37% 0.013 285.805)','zinc-800':'oklch(27.4% 0.006 286.033)','zinc-900':'oklch(21% 0.006 285.885)','zinc-950':'oklch(14.1% 0.005 285.823)'};
function toRgb(c){
  c=c.trim();
  if(c.startsWith('#')){ const h=c.length===4?c.slice(1).split('').map(x=>x+x).join(''):c.slice(1); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); }
  let m=c.match(/oklch\(([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+|none)/);
  if(m){ let l=parseFloat(m[1]); if(m[2]) l/=100; const C=parseFloat(m[3]); const h=m[4]==='none'?0:parseFloat(m[4])*Math.PI/180;
    const a=C*Math.cos(h), b=C*Math.sin(h);
    const l_=l+0.3963377774*a+0.2158037573*b, m_=l-0.1055613458*a-0.0638541728*b, s_=l-0.0894841775*a-1.2914855480*b;
    const L3=l_**3,M3=m_**3,S3=s_**3;
    const r=4.0767416621*L3-3.3077115913*M3+0.2309699292*S3, g=-1.2684380046*L3+2.6097574011*M3-0.3413193965*S3, bb=-0.0041960863*L3-0.7034186147*M3+1.7076147010*S3;
    const gam=x=>{x=Math.min(Math.max(x,0),1);return Math.round(255*(x<=0.0031308?12.92*x:1.055*x**(1/2.4)-0.055));};
    return [gam(r),gam(g),gam(bb)]; }
  throw new Error('unparsed '+c);
}
const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4;};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return ((Math.max(x,y)+0.05)/(Math.min(x,y)+0.05));};
const show=(name,fg,bg,need)=>{const r=ratio(fg,bg);console.log((r>=need?'pass ':'FAIL ')+r.toFixed(2).padStart(5)+' (need '+need+') '+name);};
const D=Object.fromEntries(Object.entries(dark).map(([k,v])=>[k,toRgb(v)]));

const mix=(a,b,t)=>a.map((v,i)=>Math.round(t*v+(1-t)*b[i]));
function run(name,T,bgPage,bgBar,accent600,orange400,orange500){
  console.log('--- '+name);
  show('line 2 text zinc-300 on bar',T['zinc-300'],bgBar,4.5);
  show('title/timer white-ish on bar',T.white,bgBar,4.5);
  show('rest time orange-400 on bar',orange400,bgBar,4.5);
  show('chip text zinc-200 on chip zinc-800',T['zinc-200'],T['zinc-800'],4.5);
  show('chevron zinc-400 on bar (graphic 3:1)',T['zinc-400'],bgBar,3);
  show('bar border zinc-500/70 on page (control 3:1)',mix(T['zinc-500'],bgPage,0.7),bgPage,3);
  show('bar border zinc-500/70 vs bar fill (3:1)',mix(T['zinc-500'],bgPage,0.7),bgBar,3);
  show('orange segment on bar (graphic 3:1)',accent600,bgBar,3);
  show('done segment zinc-200 on bar (graphic 3:1)',T['zinc-200'],bgBar,3);
  show('todo segment zinc-500 on bar (graphic 3:1)',T['zinc-500'],bgBar,3);
  show('live dot orange-600 on bar (graphic 3:1)',accent600,bgBar,3);
  show('ring arc orange-400 on bar (graphic 3:1)',orange400,bgBar,3);
  show('white on Keep going orange-600',[255,255,255],accent600,4.5);
  show('zinc-200 on Finish outline (bar fill)',T['zinc-200'],bgBar,4.5);
}
function lv(block){const o={};for(const m of block.matchAll(/--color-([a-z]+-?\d*|white|black):\s*([^;]+);/g))o[m[1]]=m[2].trim();return o;}
const rootBlock=css.slice(css.indexOf(':root {'),css.indexOf('}',css.indexOf(':root {')));
const Dv=lv(rootBlock);
dark['zinc-600']='oklch(44.2% 0.017 285.786)';const pickD=k=>toRgb(dark[k]);
const TD=Object.fromEntries(['zinc-200','zinc-300','zinc-400','zinc-500','zinc-600','zinc-800','white'].map(k=>[k,k==='white'?[255,255,255]:pickD(k)]));
run('DARK',TD,toRgb(dark['zinc-950']),toRgb(dark['zinc-900']),toRgb(dark['orange-600']),toRgb(dark['orange-400']),toRgb('oklch(70.5% 0.213 47.604)'));
const pk=k=>toRgb(L[k]);
const TL=Object.fromEntries(['zinc-200','zinc-300','zinc-400','zinc-500','zinc-600','zinc-800'].map(k=>[k,pk(k)]));TL.white=[24,24,27];
run('LIGHT',TL,pk('zinc-950'),pk('zinc-900'),toRgb(dark['orange-600']),pk('orange-400'),toRgb('oklch(70.5% 0.213 47.604)'));
