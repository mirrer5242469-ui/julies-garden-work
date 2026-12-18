const $=s=>document.querySelector(s);
const STORAGE="juliesGardenWork_v1";
let state=JSON.parse(localStorage.getItem(STORAGE)||'{"records":{},"notes":{},"actual":{},"paid":{}}');
let viewDate=new Date(); viewDate.setDate(1);
let selected=new Date(); let selectedKey=key(selected);
function save(){localStorage.setItem(STORAGE,JSON.stringify(state));render();}
function key(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function monthKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;}
function nextPayday(now=new Date()){const t=new Date(now.getFullYear(),now.getMonth(),now.getDate());const thisPay=new Date(t.getFullYear(),t.getMonth(),5);return t<thisPay?thisPay:new Date(t.getFullYear(),t.getMonth()+1,5);}
function daysToPay(){const n=new Date();n.setHours(0,0,0,0);return Math.round((nextPayday(n)-n)/86400000);}
function counts(prefix){const vals=Object.entries(state.records).filter(([k])=>k.startsWith(prefix)).map(x=>x[1]);return {work:vals.filter(v=>["오픈","미들","마감"].includes(v)).length,off:vals.filter(v=>v==="휴무").length,absent:vals.filter(v=>v==="결근").length,open:vals.filter(v=>v==="오픈").length,middle:vals.filter(v=>v==="미들").length,close:vals.filter(v=>v==="마감").length};}
function updatePay(){const p=nextPayday();const d=daysToPay();$("#countdown").textContent=`D-${d}`;$("#next-date").textContent=`${p.getFullYear()}년 ${p.getMonth()+1}월 5일`;}
function renderCalendar(){const y=viewDate.getFullYear(),m=viewDate.getMonth(),prefix=monthKey(viewDate);$("#month-title").textContent=`${y}년 ${m+1}월`;const first=new Date(y,m,1).getDay(),total=new Date(y,m+1,0).getDate();let html="";for(let i=0;i<first;i++)html+="<span></span>";for(let d=1;d<=total;d++){const k=key(new Date(y,m,d)),v=state.records[k]||"",sel=k===selectedKey;html+=`<button data-date="${k}" class="${sel?"selected":""} ${v?"has-record":""}"><span>${d}</span><span class="mark">${v||""}</span></button>`;}$("#calendar-grid").innerHTML=html;$("#calendar-grid").querySelectorAll("button[data-date]").forEach(b=>b.onclick=()=>{selectedKey=b.dataset.date;renderCalendar();renderEditor();});}
function renderEditor(){const [y,m,d]=selectedKey.split("-").map(Number);$("#selected-date").textContent=`${y}년 ${m}월 ${d}일`;$("#day-note").value=state.notes[selectedKey]||"";document.querySelectorAll(".shift[data-shift]").forEach(b=>b.classList.toggle("active",state.records[selectedKey]===b.dataset.shift));}
function renderStats(){const p=monthKey(new Date()),c=counts(p);$("#work-count").textContent=c.work+"일";$("#off-count").textContent=c.off+"일";$("#absent-count").textContent=c.absent+"일";}
function renderSalary(){const p=monthKey(viewDate),c=counts(p);$("#salary-month").textContent=`${viewDate.getFullYear()}년 ${viewDate.getMonth()+1}월 급여`;$("#actual-pay").value=state.actual[p]||"";$("#paid-check").checked=!!state.paid[p];const n=nextPayday();$("#salary-countdown").textContent=`D-${daysToPay()}`;$("#salary-next-date").textContent=`다음 지급일: ${n.getFullYear()}년 ${n.getMonth()+1}월 5일`;}
function renderHistory(){const months=[...new Set(Object.keys(state.records).map(k=>k.slice(0,7)))].sort().reverse();$("#history-list").innerHTML=months.length?months.map(p=>{const c=counts(p);return `<div class="history-item"><strong>${p.replace("-","년 ")}월</strong><p>출근 ${c.work}일 · 휴무 ${c.off}일 · 결근 ${c.absent}일</p><p>오픈 ${c.open} · 미들 ${c.middle} · 마감 ${c.close}</p><p>급여 세전 2,350,000원 · ${state.paid[p]?"입금 완료":"입금 미확인"}</p><p>실제 입금액: ${state.actual[p]?Number(state.actual[p]).toLocaleString()+"원":"미입력"}</p></div>`}).join(""):'<div class="empty">아직 기록이 없어. 달력에서 근무를 기록하면 월별로 자동 보관돼.</div>';}
function renderWidget(){const size=$("#widget-size").value,theme=$("#widget-theme").value;const n=nextPayday(),c=counts(monthKey(new Date()));const card=$("#widget-card");card.className=`widget-card ${size==="소형"?"small":size==="대형"?"large":""} ${theme==="minimal"?"minimal":""}`;card.innerHTML=`<div class="widget-top"><div><small>JULIE'S GARDEN</small><div style="font-weight:700;letter-spacing:1px">WORK LOG</div></div><span style="font-size:25px">✿</span></div><div><small>NEXT PAYDAY</small><br><strong>D-${daysToPay()}</strong><div><small>${n.getFullYear()}.${String(n.getMonth()+1).padStart(2,"0")}.05</small></div></div><div class="rule"></div><div class="widget-bottom"><div><div class="amount">235만원</div><small>세전 월급</small></div><div style="text-align:right"><div class="amount">${c.work}일</div><small>이번 달 출근</small></div></div>${size==="대형"?`<div class="rule"></div><small>오픈 ${c.open} · 미들 ${c.middle} · 마감 ${c.close}</small>`:""}`;}
function render(){updatePay();renderStats();renderCalendar();renderEditor();renderSalary();renderHistory();renderWidget();}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===b.dataset.tab));});
$("#prev").onclick=()=>{viewDate.setMonth(viewDate.getMonth()-1);render();};$("#next").onclick=()=>{viewDate.setMonth(viewDate.getMonth()+1);render();};
document.querySelectorAll(".shift[data-shift]").forEach(b=>b.onclick=()=>{state.records[selectedKey]=b.dataset.shift;save();});
$("#clear-record").onclick=()=>{delete state.records[selectedKey];save();};
$("#day-note").onchange=e=>{state.notes[selectedKey]=e.target.value;save();};
$("#actual-pay").onchange=e=>{const p=monthKey(viewDate);state.actual[p]=e.target.value.replace(/\D/g,"");save();};
$("#paid-check").onchange=e=>{state.paid[monthKey(viewDate)]=e.target.checked;save();};
$("#widget-size").onchange=renderWidget;$("#widget-theme").onchange=renderWidget;
const exportButton=$("#export-widget-data");
if(exportButton) exportButton.onclick=async()=>{
  const json=JSON.stringify(state,null,2);
  const file=new File([json],"julies-garden-work.json",{type:"application/json"});
  const blob=new Blob([json],{type:"application/json;charset=utf-8"});
  const originalLabel="위젯 데이터 내보내기";

  exportButton.disabled=true;
  exportButton.textContent="내보내기 준비 중...";

  try{
    if(navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
      await navigator.share({
        files:[file],
        title:"줄리의 정원 WORK 위젯 데이터"
      });
      exportButton.textContent="공유 메뉴에서 파일 저장을 선택해줘";
    }else{
      const url=URL.createObjectURL(blob);
      const opened=window.open(url,"_blank");

      if(opened){
        exportButton.textContent="새 화면에서 공유 버튼을 눌러 저장해줘";
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      }else{
        exportButton.textContent="브라우저가 파일 공유를 지원하지 않아.";
      }
    }
  }catch(error){
    if(error.name==="AbortError"){
      exportButton.textContent="저장이 취소됐어.";
    }else{
      exportButton.textContent="내보내기에 실패했어.";
      console.error(error);
    }
  }finally{
    exportButton.disabled=false;
    setTimeout(()=>{
      exportButton.textContent=originalLabel;
    },5000);
  }
};


if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();
