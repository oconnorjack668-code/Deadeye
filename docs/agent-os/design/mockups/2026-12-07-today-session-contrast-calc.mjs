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
console.log('--- DARK');
const bgs={'page zinc-950':[9,9,11],'card zinc-900':[24,24,27],'Today card (orange wash, worst)':[27,13,10],'button zinc-800':[39,39,42],'avatar zinc-700':[63,63,71]};
for(const [bn,bg] of Object.entries(bgs)) for(const t of ['zinc-300','zinc-400','zinc-500','white','orange-300','emerald-300','emerald-400','violet-400']) show(`${t} on ${bn}`,D[t],bg,t==='violet-400'?3:4.5);
show('white on orange-600 (Start)',D.white,D['orange-600'],4.5);
show('orange-600 border/ring on zinc-900 (selected tile, 3:1)',D['orange-600'],[24,24,27],3);
show('zinc-500/70 border on Today card (control 3:1)',[0.7*139+0.3*27,0.7*139+0.3*13,0.7*148+0.3*10].map(Math.round),[27,13,10],3);
show('zinc-500/70 border on zinc-900 (control 3:1)',[0.7*139+0.3*24,0.7*139+0.3*24,0.7*148+0.3*27].map(Math.round),[24,24,27],3);
show('orange-600 route/spot on court zinc-900 (graphic 3:1)',D['orange-600'],[24,24,27],3);
show('white player on court zinc-900 (graphic 3:1)',D.white,[24,24,27],3);
show('amber-400 ball on court zinc-900 (graphic 3:1)',D['amber-400'],[24,24,27],3);
show('zinc-500 dashed route on court (graphic 3:1)',D['zinc-500'],[24,24,27],3);
show('zinc-300 number on spot zinc-800 (spot marker)',D['zinc-300'],D['zinc-800'],4.5);
show('white number on current spot orange-600',D.white,D['orange-600'],4.5);
console.log('--- LIGHT vars found', Object.keys(L).length);
const pick=k=>L[k]?toRgb(L[k]):null;
const lb={'page (zinc-100)':pick('zinc-100'),'card (zinc-900)':pick('zinc-900'),'zinc-950':pick('zinc-950'),'zinc-800':pick('zinc-800')};
console.log(Object.fromEntries(Object.entries(lb).map(([k,v])=>[k,v&&v.join(',')])));
const tx=['zinc-300','zinc-400','zinc-500','orange-300','emerald-300','emerald-400','violet-400','white'];
for(const [bn,bg] of Object.entries(lb)) if(bg) for(const t of tx) if(pick(t)) show(`${t} on ${bn}`,pick(t),bg,t==='violet-400'?3:4.5);
