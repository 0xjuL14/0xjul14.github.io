// 0xjuL14://notes — lógica da página (carregar depois de notes.js)

let curTag="all",curSearch="";


function syncAbout(){
  const dyn=document.querySelector(".about-text-dyn");
  if(dyn) dyn.textContent=ABOUT.text;
}

function render(){
  const g=document.getElementById("grid"),em=document.getElementById("empty");
  const list=NOTES.filter(n=>{
    const tOk=curTag==="all"||n.tag===curTag;
    const q=curSearch.toLowerCase();
    const sOk=!q||n.title.toLowerCase().includes(q)||n.prev.toLowerCase().includes(q)||n.tag.includes(q);
    return tOk&&sOk;
  });
  g.innerHTML=list.map(n=>{
    const isLong=n.body&&n.body.length>800;
    const words=n.body?n.body.replace(/<[^>]+>/g,"").split(/\s+/).length:0;
    const mins=Math.max(1,Math.ceil(words/200));
    return `<div class="card${n.pu?" pu":""}${isLong?" long":""}" onclick="openNote(${n.id})">
      <div class="c-tag">// ${n.tag.toUpperCase()}</div>
      <div class="c-title">${n.title}</div>
      <div class="c-prev">${n.prev}</div>
      <div class="c-meta">${n.date}${isLong?` · ~${mins} min de leitura`:' · enter para ler'}</div>
    </div>`;
  }).join("");
  em.style.display=list.length?"none":"block";
  document.getElementById("stL").textContent=`> online | ${list.length} nota${list.length!==1?"s":""} exibida${list.length!==1?"s":""}`;
}

function setTag(t,btn){curTag=t;document.querySelectorAll(".tag-btn").forEach(b=>b.classList.remove("active"));btn.classList.add("active");render();}
function doSearch(v){curSearch=v;render();}

function openNote(id){
  const n=NOTES.find(x=>x.id===id);
  document.getElementById("mTag").textContent=`// ${n.tag.toUpperCase()} · ${n.date}`;
  document.getElementById("mTitle").textContent=n.title;
  document.getElementById("mBody").innerHTML=n.body;
  const words=n.body?n.body.replace(/<[^>]+>/g,"").split(/\s+/).length:0;
  const mins=Math.max(1,Math.ceil(words/200));
  document.getElementById("mMeta").textContent=`nota #${String(n.id).padStart(3,"0")} · ${n.date} · ~${mins} min · 0xjul14://notes`;
  const box=document.getElementById("modalBox");
  if(n.body&&n.body.length>800) box.classList.add("wide"); else box.classList.remove("wide");
  document.getElementById("modalBg").classList.add("open");
}
function closeModal(){document.getElementById("modalBg").classList.remove("open");}
function bgClose(e){if(e.target===document.getElementById("modalBg"))closeModal();}
function tick(){document.getElementById("stR").textContent=new Date().toLocaleTimeString("pt-BR")+" · BRT · v2.7.0";}
setInterval(tick,1000);tick();

const cv=document.getElementById("matrix"),cx=cv.getContext("2d");
let W,H,drops;
function initM(){W=cv.width=document.getElementById("app").offsetWidth;H=cv.height=Math.max(document.getElementById("app").scrollHeight,window.innerHeight);drops=new Array(Math.floor(W/16)).fill(0).map(()=>Math.random()*50|0);}
const chars="01アイウカキクケコ#$%&><{}[]01";
function rain(){cx.fillStyle="rgba(11,11,11,0.05)";cx.fillRect(0,0,W,H);cx.font="13px Courier New";drops.forEach((y,i)=>{cx.fillStyle=Math.random()>.96?"#C200FB":"#39FF14";cx.fillText(chars[Math.random()*chars.length|0],i*16,y*16);if(y*16>H&&Math.random()>.975)drops[i]=0;drops[i]++;});}


initM();window.addEventListener("resize",initM);setInterval(rain,55);
render();syncAbout();

document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&document.getElementById("modalBg").classList.contains("open"))closeModal();
  if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();document.getElementById("searchInput").focus();}
});
