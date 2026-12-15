const dateEl=document.getElementById("date"),subjectEl=document.getElementById("subject");
const grid=document.getElementById("rollGrid"),search=document.getElementById("search"),message=document.getElementById("message");
const totalEl=document.getElementById("total"),presentEl=document.getElementById("present"),absentEl=document.getElementById("absent"),percentEl=document.getElementById("percent");
let absentSet=new Set();
const today=new Date();dateEl.value=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
function key(){return `attendance-MECHANICAL-${dateEl.value}`}
function load(){try{absentSet=new Set(JSON.parse(localStorage.getItem(key())||"[]"))}catch{absentSet=new Set()}render()}
function save(){localStorage.setItem(key(),JSON.stringify([...absentSet]))}
function render(){
 const q=search.value.trim().toUpperCase();grid.innerHTML="";
 MECH_ROLLS.filter(r=>r.includes(q)).forEach(r=>{
  const b=document.createElement("button");b.className="roll"+(absentSet.has(r)?" absent":"");
  b.innerHTML=`${r}<span class="badge">${absentSet.has(r)?"ABSENT":"PRESENT"}</span>`;
  b.onclick=()=>{absentSet.has(r)?absentSet.delete(r):absentSet.add(r);save();render()};
  grid.appendChild(b);
 });
 updateStats();updateMessage();
}
function updateStats(){const total=MECH_ROLLS.length,absent=absentSet.size,present=total-absent,pct=Math.round(present/total*100);totalEl.textContent=total;presentEl.textContent=present;absentEl.textContent=absent;percentEl.textContent=pct+"%"}
function niceDate(){if(!dateEl.value)return "";const [y,m,d]=dateEl.value.split("-");return `${d}-${m}-${y}`}
function updateMessage(){
 const absent=[...absentSet].sort((a,b)=>Number(a)-Number(b)),subject=subjectEl.value.trim()||"Class",present=MECH_ROLLS.length-absent.length,pct=Math.round(present/MECH_ROLLS.length*100);
 message.value=[niceDate(),`${subject} — Mechanical Engineering (II Year II Semester) absentees:`,absent.length?absent.join(", "):"Nil",`Present: ${present}/${MECH_ROLLS.length}`,`Percentage: ${pct}%`].join("\n");
}
document.getElementById("clearBtn").onclick=()=>{absentSet.clear();save();render()};
document.getElementById("allBtn").onclick=()=>{absentSet.clear();save();render()};
dateEl.onchange=load;subjectEl.oninput=updateMessage;search.oninput=render;
document.getElementById("copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText(message.value);toast("Message copied")}catch{message.select();document.execCommand("copy");toast("Message copied")}};
document.getElementById("shareBtn").onclick=async()=>{if(navigator.share){await navigator.share({text:message.value,title:"Mechanical Attendance"}).catch(()=>{})}else toast("Share is not supported here")};
function toast(t){const x=document.getElementById("toast");x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),1600)}
let deferred;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;document.getElementById("installBtn").hidden=false});
document.getElementById("installBtn").onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null}};
load();