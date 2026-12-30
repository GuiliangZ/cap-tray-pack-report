"use strict";
const $ = id => document.getElementById(id);
const T = window.TRAY;
const nice = x => Number(x).toFixed(1);
const pad = x => String(x).padStart(2, '0');
const linkForSim = (seed, i) => 'sim/seed-'+pad(seed)+'-'+pad(i)+'-'+(i?'after':'start')+'.png';
const buttons = (box,labels,action,active=0) => {
  box.replaceChildren(...labels.map((text,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.innerHTML=text;
    b.setAttribute('aria-pressed',String(i===active));
    b.onclick=()=>action(i);
    return b;
  }));
};
const mark = (box,i) => Array.from(box.children).forEach((b,j)=> b.setAttribute('aria-pressed',String(i===j)));
const clips = [
 {id:'paired',title:'14 盒空盘实测',short:'14 盒实测',no:'E5',stamp:'12.29　16:18',poster:1,focus:7,jumps:[0,2,4,5,6,7,8],
 intro:'开局空盘，黄线内 14 盒。左爪抓住 S2，右爪抓住 C4。',desc:'相对最近一次测量，里程计前后变化 1.55 mm，超过 1.50 mm 保护值，双爪保夹停止。已装 0 盒。',tip:'原始时间从这次录包开始算。此前还有约 22 秒的自动盘点。'},
 {id:'recovered',title:'S2 放回空位',short:'原位放回',no:'E2',stamp:'12.29　15:45',poster:2,focus:5,jumps:[0,1,4,5,6],
 intro:'S2 已在原空位上方，先抬起 10.01 mm 卸力，测量本次悬空基线。',desc:'沿原路重新探到桌面。卸力后实测支撑为 0.405 N，松爪后确认盒子留在原位。',tip:'这段动作是把 S2 放回桌面。第 7 章另有松爪后的腕部照片。'},
 {id:'both',title:'双臂从空盘起步',short:'双臂取放',no:'B',stamp:'12.28　17:38',poster:0,focus:7,jumps:[0,3,7,13,16,18],
 intro:'桌面平放 13 盒。先看两只手从各自一侧接近，再看纸盒越过托盘低边。',desc:'第 91.6 秒后直接跳到第 575.9 秒的结束照。13 盒都入盘，但 3 盒仍列为待整理。',tip:'松爪后再看一眼。S2 和 T6 的后仰没有消除。'},
 {id:'four',title:'首轮放入 4 盒',short:'四盒起步',no:'A1',stamp:'12.28　16:08',poster:15,focus:14,jumps:[0,3,5,10,14,17],
 intro:'从空盘开始，目标为 F1、T1、T7 和 S5。画面在胸前和两只手腕间切换。',desc:'本轮登记 4 盒。后续分轮装到 12 盒，其中 C4 曾由人扶正。',tip:'检查每一列都能自己站稳，后续轮次单独计数。'},
 {id:'single',title:'短厚盒单盒补排',short:'单盒补排',no:'R6',stamp:'12.29　13:11',poster:4,focus:8,jumps:[0,3,4,7,8,11],
 intro:'托盘里已有常规盒。观察短厚盒离开桌面后，夹爪怎样改变抓点。',desc:'记录跨度 91.8 秒，页面本轮显示 1/1。此前的盘内库存没有逐只复看。',tip:'一只短厚盒放好后，仍需检查它是否顶到原有纸盒。'},
 {id:'front',title:'前排中部补 2 盒',short:'前排补位',no:'R14',stamp:'12.29　14:18',poster:9,focus:16,jumps:[0,3,6,11,16,17],
 intro:'起始已有 8 个短厚盒位置。左右手各处理 1 盒，填入前排中部。',desc:'累计登记 10 只短厚盒。第 140.1 秒的结束照可见两只盒子朝向仍偏。',tip:'先核对两只中间盒是否与低挡板平行，再判断是否排齐。'}
];
const guides = ['先核对桌面和空盘。彩色为目标盒，灰色为本轮不取的物品。','左右配对取盒，先在托盘两端建立第一列。','先处理 T9，给随后下探 S5 的夹爪留出空间。','利用后排位置继续排列。观察前后间隙是否变化。','最后一对同时进盘，四轮累计 8 盒。','先单独放入 T3，开始第三列。','在桌上把 S5 立直，再送到它的位置。','补上 S2，复核 11 盒的间距、姿态和松爪结果。'];
const kv = (label,value)=>'<div class="kv"><span>'+label+'</span><b>'+value+'</b></div>';
const dialog=$('zoom');
if(dialog){
  document.addEventListener('click',e=>{
    const a=e.target.closest('a.zoom');
    if(!a || e.ctrlKey || e.metaKey || e.button || e.shiftKey || !dialog.showModal)return;
    e.preventDefault();
    const alt=a.querySelector('img')?.alt || a.dataset.alt || a.textContent.trim();
    $('zoomed').src=a.href;$('zoomed').alt=alt;
    $('imageLabel').textContent=alt;$('saveImage').href=a.href;
    if(!dialog.open)dialog.showModal();
  });
  $('closeImage').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=()=>{$('zoomed').removeAttribute('src')};
}

