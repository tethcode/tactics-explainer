import {useEffect, useRef} from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {loadFont} from "@remotion/google-fonts/Montserrat";
const {fontFamily} = loadFont("normal", {weights: ["700", "900"], subsets: ["latin"]});

const DUR = 60;
const SKY = "#1f8fff", RED = "#d90404", WHITE = "#ffffff", GOLD = "#ffd60a";
const FONT = "'Montserrat', 'Inter', 'Helvetica Neue', Arial, sans-serif";

const NAMES = ["Ederson","Akanji","Dias","Stones","Aké","Rodri","B. Silva","De Bruyne","Gündoğan","Grealish","Haaland"];
const IN: [number,number][] = [[0,41],[18,22],[0,27],[-8,10],[-18,22],[8,12],[32,-12],[14,-10],[-14,-8],[-32,-12],[0,-32]];
const OUT: [number,number][] = [[0,43],[20,27],[7,29],[-7,29],[-20,27],[9,14],[24,11],[-8,-5],[-8,13],[-24,11],[7,-7]];
const OP: [number,number][] = [[0,-47],[-24,-38],[-8,-38],[8,-38],[24,-38],[-24,-25],[-8,-25],[8,-25],[24,-25],[-7,-13],[7,-13]];

const BK: (number|string)[][] = [
  [0,"p",0],[17,"p",0],[18.2,"p",2],[19.5,"p",3],[20.8,"p",5],[22.1,"p",7],
  [23.5,"p",6],[26,"p",6],[28,"x",0,2],[33.5,"x",24,10],[38,"x",24,10],
  [40,"p",5],[41.5,"p",7],[43,"p",10],[44.8,"x",1,-52],[60,"x",1,-52]
];
const bp = (k:(number|string)[], P:[number,number][]): [number,number] =>
  k[1] === "p" ? P[k[2] as number] : [k[2] as number, k[3] as number];

const RG: [number,number,number][] = [[3,7,16],[6,23,26],[3,29.5,37],[5,29.5,37],[7,29.5,37],[10,38,46]];

const SCRIPT: [number,number,string][] = [
  [0.5, 6.8, "Two shapes. One treble. Here's how Pep Guardiola did it."],
  [7.0, 15.8, "With the ball, a back four becomes a three-two-four-one. Stones steps into midfield beside Rodri."],
  [16.0, 25.8, "Overload the centre. Then play wide, isolate the winger, one on one."],
  [26.0, 37.8, "Without it, they drop into a four-four-two. Stones returns to defence. A number ten joins Haaland."],
  [38.0, 45.8, "Up front, Haaland scored thirty-six league goals. A Premier League record. And twelve in the Champions League."],
  [46.0, 54.8, "The result. Eighty-nine points. The FA Cup. And a one-nil win over Inter in the final."],
  [55.0, 59.8, "Which Pep system should we break down next? Comment below."]
];
const CH: {a:number;b:number;h:string}[] = [];
SCRIPT.forEach(([a,b,s])=>{
  const w = s.split(" "), n = Math.ceil(w.length/3), d = (b-a)/n;
  for(let k=0;k<n;k++){
    const c = w.slice(k*3,k*3+3); let m=0;
    c.forEach((x,j)=>{if(x.length>c[m].length)m=j});
    CH.push({a:a+k*d,b:a+(k+1)*d,h:c.map((x,j)=>j===m?`<mark>${x}</mark>`:x).join(" ")});
  }
});

const C = (x:number)=>Math.min(1,Math.max(0,x));
const E = (x:number)=>1-Math.pow(1-C(x),3);
const sm = (x:number)=>{x=C(x);return x*x*(3-2*x)};
const lerp = (a:number,b:number,k:number)=>a+(b-a)*k;

export const Tactics: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    const ctx = canvas.getContext("2d");
    if(!ctx) return;

    const W = 1080, H = 1920;
    const PAD_X = 64, PAD_Y = 250, PW = 952, PH = 1380;
    const mx = (x:number)=>(x+34)/68*PW + PAD_X;
    const mz = (z:number)=>(z+52.5)/105*PH + PAD_Y;

    ctx.fillStyle="#228241"; ctx.fillRect(0,0,W,H);
    for(let i=0;i<10;i++){
      ctx.fillStyle = i%2 ? "#1f773b" : "#258a46";
      ctx.fillRect(PAD_X, PAD_Y + i*(PH/10), PW, PH/10);
    }
    ctx.strokeStyle="#fff"; ctx.lineWidth=6;
    ctx.strokeRect(mx(-34), mz(-52.5), PW, PH);
    ctx.beginPath(); ctx.moveTo(mx(-34),mz(0)); ctx.lineTo(mx(34),mz(0)); ctx.stroke();
    ctx.beginPath(); ctx.arc(mx(0),mz(0),9/68*PW,0,Math.PI*2); ctx.stroke();
    ctx.strokeRect(mx(-20.15), mz(-52.5), 40.3/68*PW, 16.5/105*PH);
    ctx.strokeRect(mx(-9.15), mz(-52.5), 18.3/68*PW, 5.5/105*PH);
    ctx.strokeRect(mx(-20.15), mz(52.5-16.5), 40.3/68*PW, 16.5/105*PH);
    ctx.strokeRect(mx(-9.15), mz(52.5-5.5), 18.3/68*PW, 5.5/105*PH);

    const drawLabel = (text:string, px:number, py:number, isCity:boolean, highlight:boolean) => {
      const off = isCity ? 34 : -34;
      ctx.save();
      ctx.font=`900 24px ${FONT}`;
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.lineWidth=7; ctx.strokeStyle="rgba(0,0,0,0.85)";
      ctx.strokeText(text, px, py+off);
      ctx.fillStyle = highlight ? GOLD : "#fff";
      ctx.fillText(text, px, py+off);
      ctx.restore();
    };

    const drawPlayer = (x:number,z:number,isCity:boolean,label:string,highlight:boolean) => {
      const px=mx(x), py=mz(z), R=22;
      ctx.save();
      ctx.shadowColor="rgba(0,0,0,0.4)"; ctx.shadowBlur=10; ctx.shadowOffsetY=5;
      ctx.beginPath(); ctx.arc(px,py,R,0,Math.PI*2);
      ctx.fillStyle=isCity?SKY:RED; ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.arc(px,py,R,0,Math.PI*2);
      ctx.lineWidth=4.5; ctx.strokeStyle=highlight?GOLD:"#111"; ctx.stroke();
      ctx.beginPath(); ctx.arc(px,py,13,0,Math.PI*2);
      ctx.fillStyle=isCity?WHITE:"#111"; ctx.fill();
      ctx.beginPath(); ctx.arc(px,py,7.5,0,Math.PI*2);
      ctx.fillStyle=isCity?SKY:RED; ctx.fill();
      if(highlight){
        ctx.beginPath(); ctx.arc(px,py,32+Math.sin(t*6)*4,0,Math.PI*2);
        ctx.strokeStyle=GOLD; ctx.lineWidth=4; ctx.stroke();
      }
      if(label && t<46) drawLabel(label, px, py, isCity, highlight);
    };

    const b = t<7?1 : t<10.5?1-sm((t-7)/3.5) : t<26?0 : t<29.5?sm((t-26)/3.5) : t<38?1 : t<41.5?1-sm((t-38)/3.5) : 0;
    const P = IN.map((p,i)=>[lerp(p[0],OUT[i][0],b), lerp(p[1],OUT[i][1],b)]);

    OP.forEach((p,k)=>drawPlayer(p[0]+(k?((1-b)*-10):0), p[1]+26*b, false, "", false));

    let i=0; while(i<BK.length-2 && t>=BK[i+1][0]) i++;
    const a=BK[i], c=BK[i+1];
    const u=C((t-(a[0] as number))/((c[0] as number)-(a[0] as number)));
    const A=bp(a,P), B=bp(c,P);
    const bx=lerp(A[0],B[0],sm(u)), bz=lerp(A[1],B[1],sm(u));

    if(t>=17 && t<25.5){
      const pts:[number,number][]=[];
      for(let k=1;k<=6;k++) if((BK[k][0] as number)<=t) pts.push(bp(BK[k],P));
      pts.push([bx,bz]);
      if(pts.length>1){
        ctx.save(); ctx.strokeStyle="#111"; ctx.lineWidth=6; ctx.setLineDash([12,12]);
        ctx.beginPath(); ctx.moveTo(mx(pts[0][0]),mz(pts[0][1]));
        for(let k=1;k<pts.length;k++) ctx.lineTo(mx(pts[k][0]),mz(pts[k][1]));
        ctx.stroke(); ctx.restore();
      }
    }

    P.forEach((q,n)=>drawPlayer(q[0],q[1],true,NAMES[n],RG.some(r=>r[0]===n&&t>=r[1]&&t<r[2])));

    const bpx=mx(bx), bpy=mz(bz);
    ctx.save(); ctx.shadowColor="rgba(0,0,0,0.45)"; ctx.shadowBlur=8; ctx.shadowOffsetY=4;
    ctx.beginPath(); ctx.arc(bpx,bpy,16,0,Math.PI*2); ctx.fillStyle="#fff"; ctx.fill(); ctx.restore();
    ctx.lineWidth=4; ctx.strokeStyle="#111"; ctx.stroke();
  }, [t]);

  const activeCap = CH.find(x=>t>=x.a && t<x.b);
  const inRound = t>=6.5 && t<46;
  const badgeData = t<26
    ? ["WITH THE BALL","3-2-4-1","Stones steps up beside Rodri"]
    : t<38
    ? ["WITHOUT THE BALL","4-4-2","Stones drops back, ten joins Haaland"]
    : ["FINISHING","Haaland","Lone striker in the 3-2-4-1"];

  return (
    <AbsoluteFill style={{background:"#1e7a3e",fontFamily:FONT}}>
      <Audio src={staticFile("voice.mp3")} />
      <canvas ref={canvasRef} width={1080} height={1920} style={{position:"absolute",inset:0,width:"100%",height:"100%"}} />

      {/* Brand */}
      <div style={{position:"absolute",top:24,left:32,right:32,display:"flex",justifyContent:"space-between",alignItems:"center",zIndex:2,fontFamily:FONT}}>
        <div style={{background:"rgba(10,18,16,0.92)",borderLeft:"6px solid #1f8fff",padding:"8px 16px",borderRadius:8,fontWeight:900,fontSize:22,color:"#fff",letterSpacing:"0.04em"}}>
          THE FOOTBALL <span style={{color:"#1f8fff"}}>SPACE</span>
        </div>
        <div style={{fontSize:18,fontWeight:800,color:"#fff",background:"rgba(10,18,16,0.85)",padding:"6px 12px",borderRadius:6}}>
          @the.football.spac4
        </div>
      </div>

      {/* Title */}
      {t<6.5 && (
        <div style={{position:"absolute",top:"13%",left:"6%",right:"6%",textAlign:"center",background:"rgba(255,255,255,0.95)",border:"3px solid #111",padding:"24px 20px",borderRadius:12,opacity:1-C((t-5.5)/1),zIndex:3,fontFamily:FONT}}>
          <div style={{fontSize:62,fontWeight:900,lineHeight:1.05,color:"#111",letterSpacing:"-0.02em"}}>Two shapes.<br/><span style={{color:SKY}}>One treble.</span></div>
          <div style={{fontSize:24,fontWeight:700,color:"#333",marginTop:8}}>Guardiola's 2022-23 Man City — 2D Tactical Board</div>
        </div>
      )}

      {/* Badge */}
      {inRound && (
        <div style={{position:"absolute",left:32,top:92,background:"rgba(10,18,16,0.92)",borderLeft:`8px solid ${SKY}`,padding:"12px 20px",borderRadius:8,color:"#fff",maxWidth:"68%",zIndex:3,fontFamily:FONT}}>
          <div style={{fontSize:18,fontWeight:800,color:"#9fb3a6",letterSpacing:"0.08em"}}>{badgeData[0]}</div>
          <div style={{fontSize:52,fontWeight:900,lineHeight:1.05}}>{badgeData[1]}</div>
          <div style={{fontSize:20,fontWeight:700,color:"#cfe3f2"}}>{badgeData[2]}</div>
        </div>
      )}

      {/* Chips */}
      {t>=38.5 && t<46 && (
        <div style={{position:"absolute",right:32,top:"26%",background:"#111",color:"#fff",fontWeight:900,fontSize:28,padding:"10px 17px",borderRadius:8,borderLeft:"6px solid #1f8fff",zIndex:3,fontFamily:FONT}}>
          36 league goals
          <div style={{fontSize:18,fontWeight:700,color:"#cfe3f2"}}>A Premier League record</div>
        </div>
      )}
      {t>=41.5 && t<46 && (
        <div style={{position:"absolute",right:32,top:"42%",background:"#111",color:"#fff",fontWeight:900,fontSize:28,padding:"10px 17px",borderRadius:8,borderLeft:"6px solid #1f8fff",zIndex:3,fontFamily:FONT}}>
          12 Champions League goals
          <div style={{fontSize:18,fontWeight:700,color:"#cfe3f2"}}>Top scorer in the competition</div>
        </div>
      )}

      {/* Result cards */}
      {t>=46 && t<55 && (
        <div style={{position:"absolute",inset:0,background:"rgba(10,18,16,0.94)",padding:"6%",display:"flex",flexDirection:"column",justifyContent:"center",gap:22,color:"#fff",zIndex:5,fontFamily:FONT}}>
          {[
            {t0:46.3,a:"Premier League",b:"89 points",c:"Arsenal finished second on 84"},
            {t0:48.8,a:"FA Cup final",b:"2-1 v Man United",c:"Gündoğan scored both goals"},
            {t0:51.3,a:"Champions League final",b:"1-0 v Inter",c:"Rodri, 68th minute"}
          ].map((x,i)=>{
            const op=E((t-x.t0)/0.5);
            return (
              <div key={i} style={{background:"#14241c",borderLeft:`8px solid ${SKY}`,padding:"14px 22px",borderRadius:8,opacity:op,transform:`translateY(${(1-op)*18}px)`}}>
                <div style={{fontSize:20,fontWeight:800,color:"#9fb3a6"}}>{x.a}</div>
                <div style={{fontSize:46,fontWeight:900}}>{x.b}</div>
                <div style={{fontSize:20,fontWeight:700,color:"#cfe3f2"}}>{x.c}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Hardcoded 3-word chunk captions */}
      {activeCap && t<46 && (
        <div style={{position:"absolute",left:"4%",right:"4%",bottom:140,textAlign:"center",fontWeight:900,fontSize:54,lineHeight:1.15,color:"#111",textTransform:"uppercase",background:"rgba(255,255,255,0.95)",border:"3px solid #111",padding:"10px 14px",borderRadius:8,zIndex:4,fontFamily:FONT,letterSpacing:"0.02em"}}>
          <span dangerouslySetInnerHTML={{__html:activeCap.h}} />
          <style>{`mark{background:${SKY};color:#fff;padding:0 .15em}`}</style>
        </div>
      )}
    </AbsoluteFill>
  );
};import {useEffect, useRef} from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

const DUR = 60;
const SKY = "#1f8fff", RED = "#d90404", WHITE = "#ffffff", GOLD = "#ffd60a";

const NAMES = ["Ederson","Akanji","Dias","Stones","Aké","Rodri","B. Silva","De Bruyne","Gündoğan","Grealish","Haaland"];
const IN: [number,number][] = [[0,41],[18,22],[0,27],[-8,10],[-18,22],[8,12],[32,-12],[14,-10],[-14,-8],[-32,-12],[0,-32]];
const OUT: [number,number][] = [[0,43],[20,27],[7,29],[-7,29],[-20,27],[9,14],[24,11],[-8,-5],[-8,13],[-24,11],[7,-7]];
const OP: [number,number][] = [[0,-47],[-24,-38],[-8,-38],[8,-38],[24,-38],[-24,-25],[-8,-25],[8,-25],[24,-25],[-7,-13],[7,-13]];

const BK: (number|string)[][] = [
  [0,"p",0],[17,"p",0],[18.2,"p",2],[19.5,"p",3],[20.8,"p",5],[22.1,"p",7],
  [23.5,"p",6],[26,"p",6],[28,"x",0,2],[33.5,"x",24,10],[38,"x",24,10],
  [40,"p",5],[41.5,"p",7],[43,"p",10],[44.8,"x",1,-52],[60,"x",1,-52]
];
const bp = (k:(number|string)[], P:[number,number][]): [number,number] =>
  k[1] === "p" ? P[k[2] as number] : [k[2] as number, k[3] as number];

const RG: [number,number,number][] = [[3,7,16],[6,23,26],[3,29.5,37],[5,29.5,37],[7,29.5,37],[10,38,46]];

const SCRIPT: [number,number,string][] = [
  [0.5, 6.8, "Two shapes. One treble. Here's how Pep Guardiola did it."],
  [7.0, 15.8, "With the ball, a back four becomes a three-two-four-one. Stones steps into midfield beside Rodri."],
  [16.0, 25.8, "Overload the centre. Then play wide, isolate the winger, one on one."],
  [26.0, 37.8, "Without it, they drop into a four-four-two. Stones returns to defence. A number ten joins Haaland."],
  [38.0, 45.8, "Up front, Haaland scored thirty-six league goals. A Premier League record. And twelve in the Champions League."],
  [46.0, 54.8, "The result. Eighty-nine points. The FA Cup. And a one-nil win over Inter in the final."],
  [55.0, 59.8, "Which Pep system should we break down next? Comment below."]
];
const CH: {a:number;b:number;h:string}[] = [];
SCRIPT.forEach(([a,b,s])=>{
  const w = s.split(" "), n = Math.ceil(w.length/3), d = (b-a)/n;
  for(let k=0;k<n;k++){
    const c = w.slice(k*3,k*3+3); let m=0;
    c.forEach((x,j)=>{if(x.length>c[m].length)m=j});
    CH.push({a:a+k*d,b:a+(k+1)*d,h:c.map((x,j)=>j===m?`<mark>${x}</mark>`:x).join(" ")});
  }
});

const C = (x:number)=>Math.min(1,Math.max(0,x));
const E = (x:number)=>1-Math.pow(1-C(x),3);
const sm = (x:number)=>{x=C(x);return x*x*(3-2*x)};
const lerp = (a:number,b:number,k:number)=>a+(b-a)*k;

export const Tactics: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    const ctx = canvas.getContext("2d");
    if(!ctx) return;

    const W = 1080, H = 1920;
    const PAD_X = 64, PAD_Y = 250, PW = 952, PH = 1380;
    const mx = (x:number)=>(x+34)/68*PW + PAD_X;
    const mz = (z:number)=>(z+52.5)/105*PH + PAD_Y;

    ctx.fillStyle="#228241"; ctx.fillRect(0,0,W,H);
    for(let i=0;i<10;i++){
      ctx.fillStyle = i%2 ? "#1f773b" : "#258a46";
      ctx.fillRect(PAD_X, PAD_Y + i*(PH/10), PW, PH/10);
    }
    ctx.strokeStyle="#fff"; ctx.lineWidth=6;
    ctx.strokeRect(mx(-34), mz(-52.5), PW, PH);
    ctx.beginPath(); ctx.moveTo(mx(-34),mz(0)); ctx.lineTo(mx(34),mz(0)); ctx.stroke();
    ctx.beginPath(); ctx.arc(mx(0),mz(0),9/68*PW,0,Math.PI*2); ctx.stroke();
    ctx.strokeRect(mx(-20.15), mz(-52.5), 40.3/68*PW, 16.5/105*PH);
    ctx.strokeRect(mx(-9.15), mz(-52.5), 18.3/68*PW, 5.5/105*PH);
    ctx.strokeRect(mx(-20.15), mz(52.5-16.5), 40.3/68*PW, 16.5/105*PH);
    ctx.strokeRect(mx(-9.15), mz(52.5-5.5), 18.3/68*PW, 5.5/105*PH);

    const drawLabel = (text:string, px:number, py:number, isCity:boolean, highlight:boolean) => {
      const off = isCity ? 34 : -34;
      ctx.save();
      ctx.font="900 24px Montserrat, Arial, sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.lineWidth=7; ctx.strokeStyle="rgba(0,0,0,0.85)";
      ctx.strokeText(text, px, py+off);
      ctx.fillStyle = highlight ? GOLD : "#fff";
      ctx.fillText(text, px, py+off);
      ctx.restore();
    };

    const drawPlayer = (x:number,z:number,isCity:boolean,label:string,highlight:boolean) => {
      const px=mx(x), py=mz(z), R=22;
      ctx.save();
      ctx.shadowColor="rgba(0,0,0,0.4)"; ctx.shadowBlur=10; ctx.shadowOffsetY=5;
      ctx.beginPath(); ctx.arc(px,py,R,0,Math.PI*2);
      ctx.fillStyle=isCity?SKY:RED; ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.arc(px,py,R,0,Math.PI*2);
      ctx.lineWidth=4.5; ctx.strokeStyle=highlight?GOLD:"#111"; ctx.stroke();
      ctx.beginPath(); ctx.arc(px,py,13,0,Math.PI*2);
      ctx.fillStyle=isCity?WHITE:"#111"; ctx.fill();
      ctx.beginPath(); ctx.arc(px,py,7.5,0,Math.PI*2);
      ctx.fillStyle=isCity?SKY:RED; ctx.fill();
      if(highlight){
        ctx.beginPath(); ctx.arc(px,py,32+Math.sin(t*6)*4,0,Math.PI*2);
        ctx.strokeStyle=GOLD; ctx.lineWidth=4; ctx.stroke();
      }
      if(label && t<46) drawLabel(label, px, py, isCity, highlight);
    };

    const b = t<7?1 : t<10.5?1-sm((t-7)/3.5) : t<26?0 : t<29.5?sm((t-26)/3.5) : t<38?1 : t<41.5?1-sm((t-38)/3.5) : 0;
    const P = IN.map((p,i)=>[lerp(p[0],OUT[i][0],b), lerp(p[1],OUT[i][1],b)]);

    OP.forEach((p,k)=>drawPlayer(p[0]+(k?((1-b)*-10):0), p[1]+26*b, false, "", false));

    let i=0; while(i<BK.length-2 && t>=BK[i+1][0]) i++;
    const a=BK[i], c=BK[i+1];
    const u=C((t-(a[0] as number))/((c[0] as number)-(a[0] as number)));
    const A=bp(a,P), B=bp(c,P);
    const bx=lerp(A[0],B[0],sm(u)), bz=lerp(A[1],B[1],sm(u));

    if(t>=17 && t<25.5){
      const pts:[number,number][]=[];
      for(let k=1;k<=6;k++) if((BK[k][0] as number)<=t) pts.push(bp(BK[k],P));
      pts.push([bx,bz]);
      if(pts.length>1){
        ctx.save(); ctx.strokeStyle="#111"; ctx.lineWidth=6; ctx.setLineDash([12,12]);
        ctx.beginPath(); ctx.moveTo(mx(pts[0][0]),mz(pts[0][1]));
        for(let k=1;k<pts.length;k++) ctx.lineTo(mx(pts[k][0]),mz(pts[k][1]));
        ctx.stroke(); ctx.restore();
      }
    }

    P.forEach((q,n)=>drawPlayer(q[0],q[1],true,NAMES[n],RG.some(r=>r[0]===n&&t>=r[1]&&t<r[2])));

    const bpx=mx(bx), bpy=mz(bz);
    ctx.save(); ctx.shadowColor="rgba(0,0,0,0.45)"; ctx.shadowBlur=8; ctx.shadowOffsetY=4;
    ctx.beginPath(); ctx.arc(bpx,bpy,16,0,Math.PI*2); ctx.fillStyle="#fff"; ctx.fill(); ctx.restore();
    ctx.lineWidth=4; ctx.strokeStyle="#111"; ctx.stroke();
  }, [t]);

  const activeCap = CH.find(x=>t>=x.a && t<x.b);
  const inRound = t>=6.5 && t<46;
  const badgeData = t<26
    ? ["WITH THE BALL","3-2-4-1","Stones steps up beside Rodri"]
    : t<38
    ? ["WITHOUT THE BALL","4-4-2","Stones drops back, ten joins Haaland"]
    : ["FINISHING","Haaland","Lone striker in the 3-2-4-1"];

  return (
    <AbsoluteFill style={{background:"#1e7a3e",fontFamily:"Montserrat, Arial, sans-serif"}}>
      <Audio src={staticFile("voice.mp3")} />
      <canvas ref={canvasRef} width={1080} height={1920} style={{position:"absolute",inset:0,width:"100%",height:"100%"}} />

      {/* Brand */}
      <div style={{position:"absolute",top:24,left:32,right:32,display:"flex",justifyContent:"space-between",alignItems:"center",zIndex:2}}>
        <div style={{background:"rgba(10,18,16,0.92)",borderLeft:"6px solid #1f8fff",padding:"8px 16px",borderRadius:8,fontWeight:900,fontSize:22,color:"#fff"}}>
          THE FOOTBALL <span style={{color:"#1f8fff"}}>SPACE</span>
        </div>
        <div style={{fontSize:18,fontWeight:800,color:"#fff",background:"rgba(10,18,16,0.85)",padding:"6px 12px",borderRadius:6}}>
          @d_footballspace
        </div>
      </div>

      {/* Title */}
      {t<6.5 && (
        <div style={{position:"absolute",top:"13%",left:"6%",right:"6%",textAlign:"center",background:"rgba(255,255,255,0.95)",border:"3px solid #111",padding:"24px 20px",borderRadius:12,opacity:1-C((t-5.5)/1),zIndex:3}}>
          <div style={{fontSize:62,fontWeight:900,lineHeight:1.05,color:"#111"}}>Two shapes.<br/><span style={{color:SKY}}>One treble.</span></div>
          <div style={{fontSize:24,fontWeight:700,color:"#333",marginTop:8}}>Guardiola's 2022-23 Man City — 2D Tactical Board</div>
        </div>
      )}

      {/* Badge */}
      {inRound && (
        <div style={{position:"absolute",left:32,top:92,background:"rgba(10,18,16,0.92)",borderLeft:`8px solid ${SKY}`,padding:"12px 20px",borderRadius:8,color:"#fff",maxWidth:"68%",zIndex:3}}>
          <div style={{fontSize:18,fontWeight:800,color:"#9fb3a6"}}>{badgeData[0]}</div>
          <div style={{fontSize:52,fontWeight:900,lineHeight:1.05}}>{badgeData[1]}</div>
          <div style={{fontSize:20,fontWeight:700,color:"#cfe3f2"}}>{badgeData[2]}</div>
        </div>
      )}

      {/* Chips */}
      {t>=38.5 && t<46 && (
        <div style={{position:"absolute",right:32,top:"26%",background:"#111",color:"#fff",fontWeight:900,fontSize:28,padding:"10px 17px",borderRadius:8,borderLeft:"6px solid #1f8fff",zIndex:3}}>
          36 league goals
          <div style={{fontSize:18,fontWeight:700,color:"#cfe3f2"}}>A Premier League record</div>
        </div>
      )}
      {t>=41.5 && t<46 && (
        <div style={{position:"absolute",right:32,top:"42%",background:"#111",color:"#fff",fontWeight:900,fontSize:28,padding:"10px 17px",borderRadius:8,borderLeft:"6px solid #1f8fff",zIndex:3}}>
          12 Champions League goals
          <div style={{fontSize:18,fontWeight:700,color:"#cfe3f2"}}>Top scorer in the competition</div>
        </div>
      )}

      {/* Result cards */}
      {t>=46 && t<55 && (
        <div style={{position:"absolute",inset:0,background:"rgba(10,18,16,0.94)",padding:"6%",display:"flex",flexDirection:"column",justifyContent:"center",gap:22,color:"#fff",zIndex:5}}>
          {[
            {t0:46.3,a:"Premier League",b:"89 points",c:"Arsenal finished second on 84"},
            {t0:48.8,a:"FA Cup final",b:"2-1 v Man United",c:"Gündoğan scored both goals"},
            {t0:51.3,a:"Champions League final",b:"1-0 v Inter",c:"Rodri, 68th minute"}
          ].map((x,i)=>{
            const op=E((t-x.t0)/0.5);
            return (
              <div key={i} style={{background:"#14241c",borderLeft:`8px solid ${SKY}`,padding:"14px 22px",borderRadius:8,opacity:op,transform:`translateY(${(1-op)*18}px)`}}>
                <div style={{fontSize:20,fontWeight:800,color:"#9fb3a6"}}>{x.a}</div>
                <div style={{fontSize:46,fontWeight:900}}>{x.b}</div>
                <div style={{fontSize:20,fontWeight:700,color:"#cfe3f2"}}>{x.c}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Hardcoded 3-word chunk captions */}
      {activeCap && t<46 && (
        <div style={{position:"absolute",left:"4%",right:"4%",bottom:140,textAlign:"center",fontWeight:900,fontSize:54,lineHeight:1.15,color:"#111",textTransform:"uppercase",background:"rgba(255,255,255,0.95)",border:"3px solid #111",padding:"10px 14px",borderRadius:8,zIndex:4}}>
          <span dangerouslySetInnerHTML={{__html:activeCap.h}} />
          <style>{`mark{background:${SKY};color:#fff;padding:0 .15em}`}</style>
        </div>
      )}
    </AbsoluteFill>
  );
};
