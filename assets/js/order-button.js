import{a as g,b as he,c as Oe,d as z}from"./chunks/chunk-4RX3TF4Z.js";var we=g(Oe(),1),V=g(he(),1);var t=g(he(),1),e=g(z(),1),C=-130,xe=50,Se=350,Pe=xe+46,j=89,Te=36.5,$e=24.5,J=-12,Fe=7.639,Ge=77.5,De=34.5,me=8,be=24;function c(n,r,i,d){let y=3*n,L=3*(i-n)-y,E=1-y-L,N=3*r,G=3*(d-r)-N,R=1-N-G,D=s=>((E*s+L)*s+y)*s,H=s=>((R*s+G)*s+N)*s,v=s=>(3*E*s+2*L)*s+y;return s=>{if(s<=0)return 0;if(s>=1)return 1;let a=s;for(let u=0;u<6;u++){let f=D(a)-s;if(Math.abs(f)<1e-5)return H(a);let M=v(a);if(Math.abs(M)<1e-6)break;a-=f/M}let x=0,A=1;a=s;for(let u=0;u<24;u++){let f=D(a);if(Math.abs(f-s)<1e-5)break;f<s?x=a:A=a,a=(x+A)/2}return H(a)}}var te=n=>n,I=c(0,0,.58,1),He=c(.24,.62,.3,1),_e=c(.5,0,.74,.52),ee=c(.22,1,.36,1),Be=c(.42,0,.72,1),Ue=c(.3,.85,.35,1),Ye=c(.45,0,.4,1),ze=c(.2,.72,.4,1),Ce=c(.5,0,.85,.6),b=class{constructor(r){this.t=1;this.d=0;this.e=te;this.v=this.a=this.b=r}to(r,i,d){this.a=this.v,this.b=r,this.d=i,this.e=d,this.t=i>0?0:1,this.t===1&&(this.v=r)}set(r){this.v=this.a=this.b=r,this.t=1}tick(r){return this.t>=1?!1:(this.t=Math.min(1,this.t+r/this.d),this.v=this.a+(this.b-this.a)*this.e(this.t),!0)}},ge=()=>typeof window<"u"?window.matchMedia("(prefers-reduced-motion: reduce)"):null,Ie=`
.dp-root{
  --dp-brand:#f2a93b; --dp-cream:#f6f1e7; --dp-lamp:#ffd08a;
  --dp-asphalt-1:#2c2723; --dp-asphalt-2:#191512;
  --dp-shell:#f4eee2; --dp-shell-lit:#fffdf8; --dp-glass:#2a2622; --dp-tyre:#17140f;
  --dp-slat-a:#cfc6b4; --dp-slat-b:#a99e8b;
  --dp-kraft:#c98a4b; --dp-mint:#5be9a8; --dp-forest-1:#14402f; --dp-forest-2:#0b2a1e;
  --dp-ease-out:cubic-bezier(.22,1,.36,1);
  --dp-font:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  position:relative; width:100%; max-width:356px;
  font-family:var(--dp-font);
}
.dp-cta{
  position:relative; display:grid; place-items:center;
  width:100%; height:62px; padding:0; border:0; border-radius:999px;
  overflow:hidden; isolation:isolate;
  font:inherit; color:var(--dp-cream); cursor:pointer;
  -webkit-tap-highlight-color:transparent;
  transition:transform 220ms var(--dp-ease-out);
}
.dp-cta::before,.dp-cta::after{ content:""; position:absolute; inset:0; z-index:0; border-radius:inherit; }
.dp-cta::before{
  background:linear-gradient(180deg,rgb(255 255 255 / .09),rgb(255 255 255 / 0) 42%),
    linear-gradient(180deg,var(--dp-asphalt-1),var(--dp-asphalt-2));
}
.dp-cta::after{
  background:linear-gradient(180deg,rgb(255 255 255 / .1),rgb(255 255 255 / 0) 44%),
    linear-gradient(180deg,var(--dp-forest-1),var(--dp-forest-2));
  opacity:0; transition:opacity 320ms var(--dp-ease-out);
}
@media (hover:hover){ .dp-cta:hover{ transform:translateY(-1px); } }
.dp-cta:active{ transform:translateY(0) scale(.988); }
.dp-cta:focus-visible{ outline:2px solid var(--dp-brand); outline-offset:3px; }
/* Busy is aria-disabled, not disabled: the button keeps focus while the van is out. */
.dp-cta[aria-disabled="true"]{ cursor:default; }
.dp-cta[aria-disabled="true"]:hover,.dp-cta[aria-disabled="true"]:active{ transform:none; }

.dp-labels{ position:relative; z-index:3; display:grid; grid-template-areas:"l"; place-items:center; }
/* visibility rides the fade so exactly one label is ever in the accessibility tree */
.dp-label{
  grid-area:l; display:flex; align-items:center; gap:9px;
  font-size:15px; font-weight:700; letter-spacing:-.005em; white-space:nowrap;
  transition:opacity 180ms linear, transform 320ms var(--dp-ease-out), visibility 180ms linear;
}
.dp-label--go{ opacity:1; visibility:visible; transform:none; }
.dp-label--done{ opacity:0; visibility:hidden; transform:translateY(9px); }
.dp-tick{
  width:19px; height:19px; flex:none; fill:none; stroke:var(--dp-mint);
  stroke-width:2.6; stroke-linecap:round; stroke-linejoin:round;
  stroke-dasharray:1; stroke-dashoffset:1;
  transition:stroke-dashoffset 420ms var(--dp-ease-out);
}

.dp-scene{ position:absolute; inset:0; z-index:1; opacity:0; transition:opacity 240ms linear; }
.dp-scene svg{ display:block; width:100%; height:100%; }

.dp-road-edge{ stroke:rgb(255 255 255 / .17); stroke-width:1; }
.dp-road-ticks{ stroke:rgb(255 255 255 / .1); stroke-width:1.6; stroke-linecap:round; }
.dp-pool-near{ stop-color:var(--dp-lamp); stop-opacity:.17; }
.dp-pool-far{ stop-color:var(--dp-lamp); stop-opacity:0; }

.dp-tyre{ fill:var(--dp-tyre); }
.dp-rim{ fill:var(--dp-shell); }
.dp-spokes{ stroke:var(--dp-tyre); stroke-width:1.1; stroke-linecap:round; fill:none; }
.dp-shell{ fill:var(--dp-shell); }
.dp-roof{ fill:var(--dp-shell-lit); }
.dp-stripe{ fill:var(--dp-brand); }
.dp-shade{ fill:rgb(23 20 15 / .12); }
.dp-glass{ fill:var(--dp-glass); }
.dp-seam{ stroke:rgb(23 20 15 / .22); stroke-width:.8; }
.dp-handle{ stroke:rgb(23 20 15 / .35); stroke-width:1.1; stroke-linecap:round; }
.dp-mirror{ stroke:var(--dp-glass); stroke-width:1.4; stroke-linecap:round; }
.dp-mark{ fill:#3a332c; font-family:var(--dp-font); font-size:5.4px; font-weight:800; letter-spacing:.5px; }
.dp-bay{ fill:#100d0b; }
.dp-bay-floor{ fill:#4a4038; }
.dp-bay-frame{ fill:none; stroke:rgb(23 20 15 / .3); stroke-width:1; }
.dp-slat{ fill:var(--dp-slat-a); }
.dp-slat-line,.dp-rail{ fill:var(--dp-slat-b); }

.dp-lamp{ fill:var(--dp-lamp); opacity:.34; transition:opacity 160ms linear; }
.dp-lamp--head{ opacity:.5; }
.dp-beam{ opacity:0; transition:opacity 260ms linear; }
.dp-beam-near{ stop-color:var(--dp-lamp); stop-opacity:.5; }
.dp-beam-far{ stop-color:var(--dp-lamp); stop-opacity:0; }
.dp-van.is-driving .dp-beam,.dp-van.is-driving .dp-lamp--head{ opacity:1; }
.dp-van.is-braking .dp-lamp--tail{ opacity:1; }

.dp-speed{ stroke:var(--dp-cream); stroke-width:1.4; stroke-linecap:round; opacity:0; transition:opacity 140ms linear; }
.dp-van.is-launching .dp-speed{ opacity:.5; transition-delay:90ms; }
.dp-dust{ fill:var(--dp-cream); opacity:0; }
.dp-van.is-launching .dp-dust{ animation:dp-dust 620ms var(--dp-ease-out) 40ms 1; }
@keyframes dp-dust{
  0%{ opacity:0; transform:translate(0,0) scale(.4); }
  22%{ opacity:.2; transform:translate(-3px,-1px) scale(.85); }
  100%{ opacity:0; transform:translate(-18px,-5px) scale(1.6); }
}

.dp-parcel-box{ fill:var(--dp-kraft); }
.dp-parcel-tape{ stroke:var(--dp-brand); stroke-width:1.5; }
.dp-parcel-label{ fill:var(--dp-shell); }

/* the phase table */
.dp-root[data-phase="running"] .dp-scene{ opacity:1; }
.dp-root[data-phase="running"] .dp-label--go,
.dp-root[data-phase="done"] .dp-label--go{ opacity:0; visibility:hidden; transform:translateY(-9px); }
.dp-root[data-phase="done"] .dp-cta::after{ opacity:1; }
.dp-root[data-phase="done"] .dp-label--done{ opacity:1; visibility:visible; transform:none; }
.dp-root[data-phase="done"] .dp-tick{ stroke-dashoffset:0; transition-delay:120ms; }

.dp-sr{ position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0; }

@media (max-width:420px){ .dp-cta{ height:58px; } .dp-label{ font-size:14px; } }
@media (forced-colors:active){ .dp-cta{ border:1px solid ButtonText; } }
/* No street, no van: a plain fade to the tick. */
@media (prefers-reduced-motion:reduce){
  .dp-scene{ display:none; }
  .dp-cta,.dp-cta:hover,.dp-cta:active{ transform:none; transition:none; }
  .dp-label,.dp-root[data-phase] .dp-label--go,.dp-root[data-phase] .dp-label--done{ transform:none; transition:opacity 300ms linear, visibility 300ms linear; }
  .dp-tick{ stroke-dashoffset:0; transition:none; }
}
`,ye="M4 34 L4 9 Q4 4 9 4 L80 4 L80 12 L97 12 L107 22 L112 22 Q117 22 117 28 L117 34 Z",Ve=[6,46,86,126,166,206,246,286];function ve({x:n,wheelRef:r}){return(0,e.jsx)("g",{transform:`translate(${n} 36.5)`,children:(0,e.jsxs)("g",{ref:r,children:[(0,e.jsx)("circle",{className:"dp-tyre",r:"7.5"}),(0,e.jsx)("circle",{className:"dp-rim",r:"4.2"}),(0,e.jsx)("path",{className:"dp-spokes",d:"M0 -4.2 L0 4.2 M-3.64 -2.1 L3.64 2.1 M-3.64 2.1 L3.64 -2.1"}),(0,e.jsx)("circle",{className:"dp-tyre",r:"1.5"})]})})}function ae({label:n="Order Now",doneLabel:r="Order Placed",doneMessage:i="Order placed. Arriving Thursday 14 August. Tracking has been sent to your email.",busyMessage:d="Placing your order\u2026",busyLabel:y="Placing your order",restartLabel:L="start a new order",onOrder:E,className:N="",ref:G}){let[R,D]=(0,t.useState)("idle"),[H,v]=(0,t.useState)(""),s=(0,t.useId)().replace(/[^a-zA-Z0-9_-]/g,""),a=l=>`dp${s}-${l}`,x=(0,t.useRef)(null),A=(0,t.useRef)(null),u=(0,t.useRef)(null),f=(0,t.useRef)(null),M=(0,t.useRef)(null),se=(0,t.useRef)(null),ne=(0,t.useRef)(null),ie=(0,t.useRef)(null),oe=(0,t.useRef)(null),O=(0,t.useRef)({doneMessage:i,busyMessage:d,onOrder:E});O.current={doneMessage:i,busyMessage:d,onOrder:E};let _=(0,t.useRef)(null);(0,t.useImperativeHandle)(G,()=>({reset:()=>_.current?.reset()}),[]),(0,t.useEffect)(()=>{let l=new b(C),S=new b(1),h=new b(0),P=new b(0),T=new b(j),w=new b(J),Ee=[l,S,h,P,T,w],B="idle",Z=!1,$=0,F=0,K=!0,Q=[],de=()=>{let o=l.v;x.current?.setAttribute("transform",`translate(${o.toFixed(2)} 3.5)`);let m=`rotate(${(o*Fe).toFixed(2)})`;se.current?.setAttribute("transform",m),ne.current?.setAttribute("transform",m),A.current?.setAttribute("transform",`translate(0 ${P.v.toFixed(3)})`),u.current?.setAttribute("transform",`rotate(${h.v.toFixed(3)} ${Ge} ${De})`);let p=S.v;f.current?.setAttribute("transform",`translate(0 ${me}) scale(1 ${p.toFixed(4)}) translate(0 ${-me})`),M.current?.setAttribute("transform",`translate(0 ${((p-1)*be).toFixed(3)})`),ie.current?.setAttribute("transform",`translate(${(T.v-o).toFixed(2)} ${w.v.toFixed(2)})`);let W=Z?Math.max(0,p*be-9):-40;oe.current?.setAttribute("y",(-7.5+W).toFixed(3))},le=o=>{let m=F?Math.min(64,o-F):16.7;F=o;let p=!1;for(let W of Ee)p=W.tick(m)||p;de(),p?$=requestAnimationFrame(le):($=0,F=0)},Ne=()=>{!$&&K&&(F=0,$=requestAnimationFrame(le))},k=(o,m=[])=>{let p=x.current;p&&(p.classList.remove(...m),p.classList.add(...o))},U=o=>{B=o,D(o)},X=()=>{Q.forEach(clearTimeout),Q=[]},Y=()=>{k([],["is-driving","is-braking","is-launching"]),Z=!1,l.set(C),S.set(1),h.set(0),P.set(0),T.set(j),w.set(J),de()},Re=[[80,()=>w.to(Te,300,Be)],[260,()=>{k(["is-driving"]),l.to(xe,880,He)}],[940,()=>k(["is-braking"])],[1140,()=>h.to(1.8,150,I)],[1300,()=>{k([],["is-driving","is-braking"]),h.to(0,360,ee)}],[1380,()=>S.to(0,300,Ue)],[1810,()=>{T.to(93,210,te),w.to(17.5,210,ze)}],[2020,()=>{T.to(Pe,160,te),w.to($e,160,Ce)}],[2180,()=>{Z=!0,P.to(1.5,90,I)}],[2270,()=>P.to(0,320,ee)],[2420,()=>S.to(1,280,Ye)],[2760,()=>h.to(-2,160,I)],[2920,()=>{k(["is-driving","is-launching"]),l.to(Se,760,_e),h.to(.5,340,ee)}],[3260,()=>h.to(0,300,I)],[3700,()=>{k([],["is-driving","is-launching"]),U("done"),v(O.current.doneMessage)}]],pe=()=>{X(),Y(),U("done"),v(O.current.doneMessage)},Ae=()=>{Y(),U("running"),v(O.current.busyMessage),Q=Re.map(([o,m])=>window.setTimeout(()=>{K&&(m(),Ne())},o))},ce=()=>{X(),Y(),U("idle"),v("")},Me=()=>{if(B!=="running"){if(B==="done"){ce();return}O.current.onOrder?.()!==!1&&(ge()?.matches?pe():Ae())}},ue=ge(),fe=o=>{o.matches&&B==="running"&&pe()};return ue?.addEventListener("change",fe),_.current={press:Me,reset:ce},Y(),()=>{K=!1,X(),cancelAnimationFrame($),ue?.removeEventListener("change",fe),_.current=null}},[]);let ke=(0,t.useCallback)(()=>_.current?.press(),[]),q=R==="running",Le=q?y:R==="done"?`${r} \u2014 ${L}`:void 0;return(0,e.jsxs)("div",{className:`dp-root ${N}`,"data-phase":R,children:[(0,e.jsx)("style",{children:Ie}),(0,e.jsxs)("button",{type:"button",className:"dp-cta","aria-label":Le,"aria-disabled":q||void 0,"aria-busy":q||void 0,onClick:ke,children:[(0,e.jsx)("span",{className:"dp-scene","aria-hidden":"true",children:(0,e.jsxs)("svg",{viewBox:"0 0 332 62",preserveAspectRatio:"xMidYMid slice",focusable:"false",children:[(0,e.jsxs)("defs",{children:[(0,e.jsx)("clipPath",{id:a("body"),clipPathUnits:"userSpaceOnUse",children:(0,e.jsx)("path",{d:ye})}),(0,e.jsxs)("pattern",{id:a("slats"),width:"4",height:"3.4",patternUnits:"userSpaceOnUse",children:[(0,e.jsx)("rect",{className:"dp-slat",width:"4",height:"3.4"}),(0,e.jsx)("rect",{className:"dp-slat-line",width:"4",height:"1.1",y:"2.3"})]}),(0,e.jsxs)("linearGradient",{id:a("beam"),x1:"0",y1:"0",x2:"1",y2:"0",children:[(0,e.jsx)("stop",{className:"dp-beam-near",offset:"0"}),(0,e.jsx)("stop",{className:"dp-beam-far",offset:"1"})]}),(0,e.jsxs)("radialGradient",{id:a("pool"),cx:".5",cy:"1",r:".72",children:[(0,e.jsx)("stop",{className:"dp-pool-near",offset:"0"}),(0,e.jsx)("stop",{className:"dp-pool-far",offset:"1"})]}),(0,e.jsx)("clipPath",{id:a("cut"),clipPathUnits:"userSpaceOnUse",children:(0,e.jsx)("rect",{ref:oe,x:"-20",y:"-47.5",width:"40",height:"60"})})]}),(0,e.jsxs)("g",{children:[(0,e.jsx)("ellipse",{cx:"128",cy:"47.5",rx:"86",ry:"15",fill:`url(#${a("pool")})`}),(0,e.jsx)("line",{className:"dp-road-edge",x1:"-20",y1:"47.5",x2:"352",y2:"47.5"}),(0,e.jsx)("g",{className:"dp-road-ticks",children:Ve.map(l=>(0,e.jsx)("line",{x1:l,y1:"53",x2:l+18,y2:"53"},l))})]}),(0,e.jsxs)("g",{ref:x,className:"dp-van",transform:`translate(${C} 3.5)`,children:[(0,e.jsxs)("g",{className:"dp-speed",children:[(0,e.jsx)("line",{x1:"-24",y1:"12",x2:"-6",y2:"12"}),(0,e.jsx)("line",{x1:"-30",y1:"21",x2:"-8",y2:"21"}),(0,e.jsx)("line",{x1:"-22",y1:"30",x2:"-5",y2:"30"})]}),(0,e.jsxs)("g",{className:"dp-dust",children:[(0,e.jsx)("circle",{cx:"10",cy:"41",r:"3.4"}),(0,e.jsx)("circle",{cx:"1",cy:"38",r:"2.6"}),(0,e.jsx)("circle",{cx:"-6",cy:"42",r:"2"})]}),(0,e.jsx)("g",{ref:A,children:(0,e.jsxs)("g",{ref:u,children:[(0,e.jsx)("path",{className:"dp-shell",d:ye}),(0,e.jsxs)("g",{clipPath:`url(#${a("body")})`,children:[(0,e.jsx)("rect",{className:"dp-stripe",x:"0",y:"26.5",width:"122",height:"4"}),(0,e.jsx)("rect",{className:"dp-shade",x:"0",y:"30.5",width:"122",height:"4"}),(0,e.jsx)("rect",{className:"dp-roof",x:"0",y:"4",width:"82",height:"2.6"})]}),(0,e.jsx)("rect",{className:"dp-bay",x:"30",y:"8",width:"32",height:"24",rx:"1.2"}),(0,e.jsx)("rect",{className:"dp-bay-floor",x:"30",y:"30.6",width:"32",height:"1.4"}),(0,e.jsx)("rect",{ref:f,x:"30",y:"8",width:"32",height:"24",fill:`url(#${a("slats")})`}),(0,e.jsx)("rect",{ref:M,className:"dp-rail",x:"29.4",y:"30",width:"33.2",height:"2.2",rx:"1.1"}),(0,e.jsx)("rect",{className:"dp-bay-frame",x:"29.4",y:"7.4",width:"33.2",height:"25.2",rx:"1.6"}),(0,e.jsx)("path",{className:"dp-glass",d:"M82.5 14 L89.4 14 L89.4 21 L82.5 21 Z"}),(0,e.jsx)("path",{className:"dp-glass",d:"M91 14 L96 14 L103.6 21 L91 21 Z"}),(0,e.jsx)("line",{className:"dp-seam",x1:"80.8",y1:"12.4",x2:"80.8",y2:"33"}),(0,e.jsx)("line",{className:"dp-handle",x1:"83.6",y1:"24.4",x2:"87.4",y2:"24.4"}),(0,e.jsx)("path",{className:"dp-mirror",d:"M96.6 12.6 L100.4 10.4"}),(0,e.jsx)("text",{className:"dp-mark",x:"7.5",y:"19.4",children:"DEPOT"}),(0,e.jsx)("rect",{className:"dp-lamp dp-lamp--tail",x:"4.4",y:"24",width:"2.6",height:"4.4",rx:"1.2"}),(0,e.jsx)("rect",{className:"dp-lamp dp-lamp--head",x:"113.6",y:"23.8",width:"3.4",height:"3.6",rx:"1.4"}),(0,e.jsx)("path",{className:"dp-beam",d:"M116 24 L155 16 L155 34 L116 29 Z",fill:`url(#${a("beam")})`})]})}),(0,e.jsx)(ve,{x:22,wheelRef:se}),(0,e.jsx)(ve,{x:99,wheelRef:ne}),(0,e.jsx)("g",{ref:ie,transform:`translate(${j-C} ${J})`,children:(0,e.jsxs)("g",{clipPath:`url(#${a("cut")})`,children:[(0,e.jsx)("rect",{className:"dp-parcel-box",x:"-7.5",y:"-7.5",width:"15",height:"15",rx:"1.4"}),(0,e.jsx)("path",{className:"dp-parcel-tape",d:"M-7.5 -1.4 L7.5 -1.4 M1.2 -7.5 L1.2 7.5"}),(0,e.jsx)("rect",{className:"dp-parcel-label",x:"-5.4",y:"-6",width:"5.2",height:"3.6",rx:".8"})]})})]})]})}),(0,e.jsxs)("span",{className:"dp-labels",children:[(0,e.jsx)("span",{className:"dp-label dp-label--go",children:n}),(0,e.jsxs)("span",{className:"dp-label dp-label--done",children:[(0,e.jsx)("svg",{className:"dp-tick",viewBox:"0 0 24 24","aria-hidden":"true",focusable:"false",children:(0,e.jsx)("path",{d:"M4.6 12.7 L9.6 17.6 L19.4 7.2",pathLength:1})}),r]})]})]}),(0,e.jsx)("p",{className:"dp-sr",role:"status","aria-live":"polite",children:H})]})}var re=g(z(),1);function qe({form:n,label:r}){let i=(0,V.useRef)(null);return(0,V.useEffect)(()=>{let d=()=>i.current?.reset();return n.addEventListener("ws:order-failed",d),()=>n.removeEventListener("ws:order-failed",d)},[n]),(0,re.jsx)(ae,{ref:i,label:r,doneLabel:"Anfrage gesendet",doneMessage:"",busyLabel:"Anfrage wird gesendet",busyMessage:"Deine Anfrage wird gesendet \u2026",restartLabel:"neue Anfrage starten",onOrder:()=>{let d=new CustomEvent("ws:order-check",{cancelable:!0});if(n.dispatchEvent(d),d.defaultPrevented)return!1;n.requestSubmit()}})}function Qe(n){let r=n;document.querySelectorAll("[data-order-button]").forEach(i=>{if(i.dataset.orderMounted)return;i.dataset.orderMounted="";let d=i.querySelector("button")?.textContent?.trim()||"Projekt anfragen";(0,we.createRoot)(i).render((0,re.jsx)(qe,{form:r,label:d}))})}export{Qe as mountOrderButton};
