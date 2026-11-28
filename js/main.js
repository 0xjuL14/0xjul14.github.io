// 0xjuL14://notes — lógica da página (carregar depois de notes.js)

// próximo id livre = maior id existente + 1 (evita ids repetidos)
let nextId=Math.max(...NOTES.map(n=>n.id))+1,curTag="all",curSearch="",modalNoteId=null;

// ── ADMIN MODE ───────────────────────────────────────────────────────────────
// Atalho: Ctrl+Shift+A. Para trocar a senha, gere o SHA-256 dela e cole em ADMIN_HASH.
// Nunca escreva a senha em texto aqui: este repositório é público.
// Obs.: o modo admin roda só no navegador; ele esconde botões, não protege dados.
const ADMIN_HASH = "2018f4ffdf70492f0144fbaa5f95a9e534cac5c3a1168550a90e93a95e1b221d";

async function sha256(str){
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}

async function enterAdmin(){
  const pwd = prompt("\u{1F510} senha admin:");
  if(!pwd) return;
  const hash = await sha256(pwd);
  if(hash === ADMIN_HASH){
    document.body.classList.add("admin-mode");
    toast("// modo admin ativado \u26a1");
  } else {
    toast("// senha incorreta");
  }
}

function exitAdmin(){
  document.body.classList.remove("admin-mode");
  toast("// modo admin desativado");
}

function syncAbout(){
  const dyn=document.querySelector(".about-text-dyn");
  if(dyn) dyn.textContent=ABOUT.text;
  document.getElementById("cvName").textContent="juh / 0xjuL14";
  document.getElementById("cvSummary").textContent=ABOUT.summary;
  document.getElementById("cvProfile").textContent=ABOUT.profile;
  document.getElementById("cvEmail").textContent=ABOUT.email;
  document.getElementById("cvGithub").textContent=ABOUT.github;
  document.getElementById("cvLinkedin").textContent=ABOUT.linkedin;
  document.getElementById("cvLocation").textContent=ABOUT.location;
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
  const n=NOTES.find(x=>x.id===id); modalNoteId=id;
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
function closeModal(){document.getElementById("modalBg").classList.remove("open");modalNoteId=null;}
function bgClose(e){if(e.target===document.getElementById("modalBg"))closeModal();}
function editFromModal(){const id=modalNoteId;closeModal();openEditor(id);}
function deleteFromModal(){if(!modalNoteId)return;if(!confirm("Excluir esta nota?"))return;NOTES=NOTES.filter(n=>n.id!==modalNoteId);closeModal();render();toast("// nota excluída");}

function openEditor(id){
  document.getElementById("editId").value=id||"";
  if(id){const n=NOTES.find(x=>x.id===id);document.getElementById("editorTitle").textContent="// EDITAR NOTA";document.getElementById("eTitle").value=n.title;document.getElementById("eTag").value=n.tag;document.getElementById("ePrev").value=n.prev;document.getElementById("eBody").value=n.body;}
  else{document.getElementById("editorTitle").textContent="// NOVA NOTA";document.getElementById("eTitle").value="";document.getElementById("eTag").value="cybersec";document.getElementById("ePrev").value="";document.getElementById("eBody").value="";}
  document.getElementById("editorBg").classList.add("open");
}
function openAboutEditor(){
  document.getElementById("editorTitle").textContent="// EDITAR ABOUT / CURRÍCULO";
  document.getElementById("editId").value="about";
  document.getElementById("eTitle").value=ABOUT.name;
  document.getElementById("eTag").value="cybersec";
  document.getElementById("ePrev").value=ABOUT.text;
  document.getElementById("eBody").value=[ABOUT.summary,ABOUT.profile,ABOUT.email,ABOUT.github,ABOUT.linkedin,ABOUT.location].join("\n");
  document.getElementById("editorBg").classList.add("open");
}
function closeEditor(){document.getElementById("editorBg").classList.remove("open");}
function editorBgClose(e){if(e.target===document.getElementById("editorBg"))closeEditor();}
// tags que usam a variante magenta (iguais às marcadas com .p na navegação)
const PU_TAGS=["linux","ctf","clang","aulas","cripto"];

function saveNote(){
  const title=document.getElementById("eTitle").value.trim(),tag=document.getElementById("eTag").value,prev=document.getElementById("ePrev").value.trim(),body=document.getElementById("eBody").value.trim();
  if(!title||!prev||!body){toast("// preencha todos os campos");return;}
  const idRaw=document.getElementById("editId").value,today=new Date().toISOString().slice(0,10);
  if(idRaw==="about"){const lines=body.split("\n").map(s=>s.trim()).filter(Boolean);ABOUT.name=title;ABOUT.text=prev;ABOUT.summary=lines[0]||ABOUT.summary;ABOUT.profile=lines[1]||ABOUT.profile;ABOUT.email=lines[2]||ABOUT.email;ABOUT.github=lines[3]||ABOUT.github;ABOUT.linkedin=lines[4]||ABOUT.linkedin;ABOUT.location=lines[5]||ABOUT.location;syncAbout();closeEditor();toast("// about atualizado");return;}
  if(idRaw){const idx=NOTES.findIndex(n=>n.id===parseInt(idRaw));NOTES[idx]={...NOTES[idx],title,tag,prev,body,date:today,pu:PU_TAGS.includes(tag)};toast("// nota atualizada");}
  else{NOTES.unshift({id:nextId++,tag,pu:PU_TAGS.includes(tag),title,date:today,prev,body});toast("// nota criada");}
  closeEditor();render();
}

function openCv(){document.getElementById("cvBg").classList.add("open");}
function closeCv(){document.getElementById("cvBg").classList.remove("open");}
function cvBgClose(e){if(e.target===document.getElementById("cvBg"))closeCv();}

function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}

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
  if(e.ctrlKey&&e.shiftKey&&e.key==="A"){e.preventDefault();enterAdmin();return;}
  if(e.key==="Escape"){if(document.getElementById("editorBg").classList.contains("open"))closeEditor();else if(document.getElementById("cvBg").classList.contains("open"))closeCv();else if(document.getElementById("modalBg").classList.contains("open"))closeModal();}
  if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();document.getElementById("searchInput").focus();}
});
