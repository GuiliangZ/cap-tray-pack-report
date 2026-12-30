"use strict";
const panels=[
 ['空盘','paired-01','14 盒空盘开局','12.29　16:18','28 号机盘点前，纸盒在托盘前分两排平放',''],
 ['左腕','paired-06','S2 · 接近红盒','原始 +33.3 s','左腕对准刚放回桌面的 S2',''],
 ['右腕','paired-07','C4 · 到达挡板处','原始 +45.2 s','右腕对准托盘低挡板，仍夹持紫盒 C4',''],
 ['续装后','finish-h','常规盒续装后','12.28　23:52','前一日续装后纸盒分列在托盘两头','portrait-night'],
 ['补前排','thick-front','短厚盒补排后','12.29　14:21','前排中间两盒存在转角','portrait-front']
];
function hero(i){
 const [,file,tag,time,alt,cls]=panels[i];
 $('heroLink').href=$('heroImage').src='photos/'+file+'.jpg';
 $('heroLink').setAttribute('aria-label','放大，'+alt);
 $('heroImage').alt=alt;$('heroImage').className=cls;
 $('heroTag').textContent='实拍 · '+tag;$('photoTime').textContent=time;
 mark($('heroTabs'),i);
}
buttons($('heroTabs'),panels.map(r=>r[0]),hero,0);
$('guides').onchange=e=>{document.body.classList.toggle('with-hints',e.target.checked)};
$('contents').onchange=e=>{if(e.target.value)location.hash=e.target.value;e.target.selectedIndex=0};
const anchors=[...document.querySelectorAll('#links a')], sections=anchors.map(a=>$(a.hash.slice(1)));
let current=-1;
function highlight(){
 const offset=document.querySelector('header').offsetHeight+60;
 let k=0;sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=offset) k=i});
 if(window.innerHeight+window.scrollY+15>=document.documentElement.scrollHeight)k=sections.length-1;
 if(k===current) return;
 current=k;
 anchors.forEach((a,i)=>i===k?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 const a=anchors[k],p=a.parentElement;
 const l=a.getBoundingClientRect().left-p.getBoundingClientRect().left;
 if(l<0 || l+a.offsetWidth>p.offsetWidth)p.scrollLeft+=l-p.offsetWidth/2+a.offsetWidth/2;
}
window.addEventListener('scroll',highlight,{passive:true});window.addEventListener('resize',highlight);highlight();
const v=$('movie');let clipNum=-1,visibleFrame=-1;
function cue(i){
 const c=clips[clipNum],rows=T.shots[c.id],j=Math.max(0,Math.min(rows.length-1,Math.floor(i)));
 if(visibleFrame===j)return;
 visibleFrame=j;
 const [name,s,label,camera]=rows[j];
 $('movieTime').textContent=camera+' · 原始 +'+nice(s)+' s';
 $('movieLabel').textContent=label;$('movieStill').href='photos/'+name;
 $('movieStill').dataset.alt=label+'，'+camera+'，第 '+nice(s)+' 秒';
 mark($('times'),c.jumps.indexOf(j));
}
function jump(j){
 v.pause();
 if(v.readyState>=1){v.currentTime=1.5*j+.03;cue(j)}
 else {v.addEventListener('loadedmetadata',()=>{v.currentTime=1.5*j+.03;cue(j)},{once:true});v.load()}
}
function video(i){
 const c=clips[i],rows=T.shots[c.id];
 v.pause();
 if(i!==clipNum && clipNum>=0){
   v.poster='photos/'+rows[0][0];v.src='media/'+c.id+'.mp4';v.querySelector('track').src='media/'+c.id+'.vtt';v.load();
 }else if(i===clipNum)v.currentTime=0;
 clipNum=i;visibleFrame=-1;
 mark($('library'),i);
 buttons($('times'),c.jumps.map(j=>'<span>'+nice(rows[j][1])+' s</span>'+rows[j][2]),idx=>jump(c.jumps[idx]));
 $('movieNote').innerHTML='<div class="smallhead">'+c.no+' · '+rows.length+' 帧<span>原始 '+nice(rows.at(-1)[1])+' s</span></div><p>'+c.desc+'</p><div class="note-actions"><a href="media/'+c.id+'.mp4" download>下载 MP4</a><a href="simple.html#case-'+c.id+'">逐帧查看</a></div>';
 cue(0);
}
buttons($('library'),clips.map(c=>'<img loading="lazy" src="photos/'+T.shots[c.id][c.poster][0]+'" alt=""><div><strong>'+c.title+'</strong><span>'+c.stamp+' · '+c.no+'</span></div>'),video);
v.ontimeupdate=()=>cue(v.currentTime/1.5);v.onseeked=v.ontimeupdate;video(0);
$('movieStill').addEventListener('click',()=>v.pause());
let seed=0,round=0,timer=0;
const scrub=$('scrubber');
function stop(){window.clearInterval(timer);timer=0;$('simPlay').textContent=round===7?'重播':'播放'}
function frame(i){
 round=i;scrub.value=i;
 const run=T.sim[seed], r=run.rounds[i-1];
 $('scene').src=$('simLink').href=linkForSim(seed,i);$('scene').alt='种子 '+seed+' · '+(i?'第 '+i+' 轮结束':'空盘开局')+' · 仿真俯视与侧视';
 $('simTitle').textContent='SP28 / SEED '+pad(seed);
 $('clock').textContent=i+' / 7';$('simGroup').textContent=i?'第 '+i+' 轮 · '+r.cells:'从空盘开始';
 $('simText').textContent=guides[i];
 $('simEvidence').innerHTML=kv('已入盘',(r?.placed||0)+' / 11 盒')+kv('本轮动作',nice(r?.t||0)+' s')+kv('累计滑移',nice(r?.slide||0)+' mm');
 mark($('simChoices'),i);mark($('seeds'),seed);
 if(i===7||!timer)stop();
}
function setSeed(i,focus=false){stop();seed=i;frame(round);if(focus)$('seeds').scrollIntoView({block:'start'})}
buttons($('seeds'),T.sim.map(r=>'种子 '+r.seed+' · '+nice(r.duration_s)+' s'),i=>setSeed(i));
buttons($('simChoices'),['开局','1','2','3','4','5','6','7'],i=>{stop();frame(i)});
document.querySelectorAll('.seed-jump').forEach(b=>b.onclick=()=>{setSeed(+b.dataset.seed,true);frame(7)});
scrub.oninput=()=>{stop();frame(+scrub.value)};
function simStart(){
 if(round===7)frame(0);
 timer=setInterval(()=>frame(round+1),1650/Number($('simRate').value));$('simPlay').textContent='暂停';
}
$('simPlay').onclick=()=>timer?stop():simStart();$('simRate').onchange=()=>{if(timer){stop();simStart()}};
$('simLink').onclick=stop;frame(0);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();v.pause()}});
function inspect(i){
 const q=T.checks[i];
 mark($('boxGrid'),i);
 $('boxInfo').innerHTML='<div class="smallhead">'+q.code+' · '+q.side+'侧复核<span class="tag pass">直立和朝向通过</span></div><div class="angle">'+nice(q.back)+'°<span>前后倾角</span></div>'+kv('距事件起点',nice(q.sec)+' 秒')+kv('朝向偏角',nice(q.face)+'°')+'<p class="caption">'+({F1:'开局已在盘内，续装时再次确认。',C4:'搬运时发生滑动，回桌重抓后再放入托盘。',T8:'在这 13 盒中，前后倾角绝对值最大。',T9:'在这 13 盒中，朝向偏角最大。'}[q.code]||'数值取自该盒最后一次贴紧后的检查。')+'</p>';
}
buttons($('boxGrid'),T.checks.map(r=>'<b>'+r.code+'</b><span>'+nice(r.back)+'°</span><i><em style="width:'+Math.min(100,Math.abs(r.back)*20)+'%"></em></i>'),inspect);inspect(12);
let filter='';
function ledger(){
 const group=$('version').value;
 const a=T.runs.filter(x=>(!filter||filter===x.state)&&(!group||x.group===group));
 $('logcaption').textContent='显示 '+a.length+' / '+T.runs.length+' 条 · 时间为机端开始时间，跨度按事件首尾计算。';
 $('logs').innerHTML=a.length?'<div class="table" tabindex="0" role="region" aria-label="现场记录"><table><thead><tr><th>轮次</th><th>时间</th><th>目标</th><th>跨度</th><th>阶段判读</th><th>现场与程序记录</th></tr></thead><tbody>'+a.map(r=>'<tr><th scope="row">'+(r.clip?'<button data-clip="'+r.clip+'" title="定位到该段回放">'+r.id+' ▶</button>':r.id)+'</th><td>'+r.at.replace(' ','<br>')+'</td><td>'+r.goal+'</td><td>'+nice(r.seconds)+' s</td><td><span class="tag '+(r.status==='stage_only'?'pass':r.status==='failed'?'warn':'')+'">'+r.state+'</span></td><td>'+r.comment+'<code>'+r.result+'</code></td></tr>').join('')+'</tbody></table></div>':'<p class="notice">这个组合没有记录。可切换盒型或查看全部结果。</p>';
 $('logs').querySelectorAll('button').forEach(b=>b.onclick=()=>{video(clips.findIndex(c=>c.id===b.dataset.clip));location.hash='videos';$('videos').scrollIntoView()});
}
$('version').onchange=ledger;
document.querySelectorAll('[data-kind]').forEach((b,i)=>b.onclick=()=>{filter=b.dataset.kind;mark(b.parentElement,i);ledger()});ledger();


if (location.hash === '#demo-tray') window.addEventListener('load',()=>{ if (location.hash === '#demo-tray' && scrollY<120) scrollTo(0,0) },{once:true});
