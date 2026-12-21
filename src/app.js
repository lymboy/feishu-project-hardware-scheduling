'use strict'
const $=id=>document.getElementById(id), sound=$('sound'), panel=$('panel'), page=$('page')
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let index=-1
const titleFor={story:'两位工程师各自验收，合装时发现电池突出，开始复核尺寸',wbs:'云雀 S1 分成设计依据 A、模组套件 B C D、整机交付 E F',arch:'客户端向服务端请求试排，服务端分别通过飞书项目 OpenAPI 读取工作项与计划表，通过第三方接口读取企业日历与资源',links:'FS 完成到开始，SS 开始到开始，FF 完成到完成，SF 开始到完成',hero:'硬件研发与飞书项目入门，从手持云台相机学会自动排期'}
const link=(k,anchor=false)=>'<a target="_blank" rel="noopener noreferrer" href="'+sources[k][1]+(anchor&&k==='A'?'#f61de8a2':'')+'">'+sources[k][0]+' ↗</a>'
function table(rows,mode=''){
 const [head,...body]=rows
 return '<table class="'+mode+'"><thead><tr>'+head.map(t=>'<th scope="col">'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map((x,i)=>!i?'<th scope="row">'+esc(x)+'</th>':'<td '+(mode==='bars'&&x!=='·'?'class="bar"':!mode&&head.length>2?'data-label="'+esc(head[i])+'"':'')+'>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
// 本地教学网络使用工作日号，全部为整日、不可拆分的 FS 任务。
function solve(battery,lag,due){
 const tasks=[['A',1,[]],['B',3,[['A',lag]]],['C',battery,[['A',0]]],['D',2,[['A',0]]],['E',2,[['B',0],['C',0],['D',0]]],['F',1,[['E',0]]]]
 const nodes=new Map(tasks.map(([id,d,p])=>[id,{id,d,p,left:p.length,next:[]}]))
 for(const n of nodes.values())for(const [id,w] of n.p)nodes.get(id).next.push([n,w])
 const order=[...nodes.values()].filter(n=>!n.left)
 for(const n of order){
  n.es=Math.max(1,...n.p.map(([id,w])=>nodes.get(id).ef+w+1))
  n.ef=n.es+n.d-1
  for(const [v] of n.next)if(--v.left===0)order.push(v)
 }
 if(order.length!==nodes.size)throw Error('存在循环依赖')
 for(const n of [...order].reverse()){
  n.lf=n.next.length?Math.min(...n.next.map(([v,w])=>v.ls-1-w)):due
  n.ls=n.lf-n.d+1
 }
 return [...nodes.values()]
}
function calculate(){
 const [c,w,d]=['battery','lag','due'].map(id=>Number($(id).value))
 const ns=solve(c,w,d), f=ns.at(-1).ef, days=[0,5,9,10,11,12,13,15,16,17,18,19]
 const why=ns.slice(1,4).filter(x=>x.ef===ns[4].es-1).map(x=>x.id).join('、')
 $('result').className='result'+(f>d?' bad':'')
 $('result').textContent='最早 6 月 '+days[f]+' 日交付（第 '+f+' 天） · '+(f>d?'超出 '+(f-d)+' 天':'距截止 '+(d-f)+' 天')+' · 联调要等 '+why+' 在第 '+(ns[4].es-1)+' 天完成'
 $('grid').innerHTML=table([['任务','最早起止','最晚起止','目标余量'],...ns.map(n=>[n.id,n.es+' ～ '+n.ef,n.ls+' ～ '+n.lf,n.ls-n.es])],'nums')
}
function lab(){
 const options=(id,label,values)=>'<label>'+label+' <select id="'+id+'">'+values.map(v=>'<option>'+v+'</option>').join('')+'</select></label>'
 return '<div class="calc"><div class="lab">'+options('battery','电池工期',[2,3,4,5])+options('lag','A→B 等待',[0,1,2])+options('due','截止日号',[7,6,8,9,10])+'<button id="reset">恢复初值</button></div><output id="result"></output><div id="grid"></div></div>'
}
function show(i){
 if(i<0||i>=course.length||i===index)return
 sound.pause();index=i
 const p=course[i],hero=i===0,img=titleFor[p.asset],src='images/'+p.asset+'.png'
 document.body.classList.toggle('hero',hero)
 $('chapter').textContent=p.chapter
 $('progress').max=course.length;$('progress').value=i+1
 $('counter').textContent=(i+1)+' / '+course.length
 $('prev').disabled=hero;$('next').disabled=i===course.length-1
 $('notice').textContent='';$('time').textContent='';$('seek').value=0
 sound.src='audio/'+p.id+'.m4a'
 const image=img?'<img src="'+src+'" alt="'+img+'">':''
 const grid=hero?'':p.asset==='lab'?lab():table(p.rows,p.asset==='bars'?'bars':'')
 const examples=(p.samples||[]).map(([t,v])=>'<details><summary>'+t+' · 虚构 JSON</summary><pre>'+esc(JSON.stringify(v,null,2))+'</pre></details>').join('')
 const visual=img?'<div class="split"><button class="picture" title="放大图示">'+image+'</button>'+grid+'</div>':grid
 const notes='<details id="notes"><summary>展开讲解与推导</summary><blockquote>'+esc(p.talk)+'</blockquote><p>'+esc(p.more)+'</p></details>'
 const badge=Number(p.id)>=34&&Number(p.id)<=52?'手册解读':'方法与案例'
 page.innerHTML=hero?'<article class="cover">'+image+'<div class="extra"><b>云雀 S1　·　虚构案例</b><p>按 → 翻页，M 打开目录。点「讲解」听本页，展开文字可静音阅读。</p>'+notes+'</div></article>':
 '<article><div class="byline"><b>'+badge+'</b><span>云雀 S1 · 教学假设</span></div><h1>'+esc(p.title)+'</h1><p class="lead">'+esc(p.lead)+'</p><div class="visual">'+visual+'</div>'+examples+'<div class="tags">原文 '+p.refs.map(k=>link(k,p.anchor)).join(' ')+'</div>'+notes+'</article>'
 if(p.asset==='lab'){
  page.querySelectorAll('select').forEach(s=>s.onchange=calculate)
  $('reset').onclick=()=>{page.querySelectorAll('select').forEach(s=>s.selectedIndex=0);calculate()}
  calculate()
 }
 if(img&&!hero)page.querySelector('.picture').onclick=()=>modal(p.title,image,true)
 page.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)d.scrollIntoView({block:'nearest'})})
 page.scrollTop=0;page.focus({preventScroll:true})
 document.title=p.title+' · 云雀 S1'
 if(location.hash!=='#'+(i+1))history.replaceState(null,'','#'+(i+1))
}
function modal(title,html,zoom=false){
 $('label').textContent=title;$('panelbody').innerHTML=html
 panel.classList.toggle('zoom',zoom);panel.showModal();panel.scrollTop=0
}
$('toc').onclick=()=>{
 modal('课程目录 · 选择一页',course.map((p,i)=>(course[i-1]?.chapter===p.chapter?'':'<h3>'+p.chapter+'</h3>')+'<button data-i="'+i+'" '+(i===index?'aria-current="page"':'')+'>'+String(i+1).padStart(2,'0')+'　'+esc(p.title)+'</button>').join(''))
 panel.querySelector('[aria-current]').scrollIntoView({block:'center'})
}
$('panelbody').onclick=e=>{if(e.target.dataset.i!=null){panel.close();show(+e.target.dataset.i)}}
$('refs').onclick=()=>modal('参考资料与阅读边界','<p>文字、讲解与试排均可离线使用。原文链接需联网。产品能力以所引页面及版本为准，案例并非企业实测。</p>'+Object.keys(sources).map(k=>link(k)).join(''))
$('close').onclick=()=>panel.close()
$('next').onclick=()=>show(index+1);$('prev').onclick=()=>show(index-1)
function play(){sound.play().catch(e=>{if(e.name!=='AbortError')$('notice').textContent='音频不可用，请展开讲解'})}
$('play').onclick=()=>sound.paused?play():sound.pause()
$('again').onclick=()=>{sound.currentTime=0;play()}
sound.onplay=()=>{$('play').textContent='Ⅱ 暂停'}
sound.onpause=sound.onended=()=>{$('play').textContent='▶ 讲解'}
function tick(){if(isFinite(sound.duration)){$('time').textContent=Math.floor(sound.currentTime)+' / '+Math.ceil(sound.duration)+' s';$('seek').value=100*sound.currentTime/sound.duration}}
sound.ontimeupdate=sound.onloadedmetadata=tick
$('seek').oninput=e=>{if(isFinite(sound.duration))sound.currentTime=sound.duration*e.target.value/100}
document.onkeydown=e=>{
 if(panel.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return
 const key=e.key.toLowerCase()
 if(['arrowright','pagedown','arrowleft','pageup','home','end'].includes(key)){
  e.preventDefault();show(key==='home'?0:key==='end'?course.length-1:index+(['arrowright','pagedown'].includes(key)?1:-1))
 }else if(key==='m')$('toc').click()
 else if(key==='p')$('play').click()
 else if(key==='n')$('notes').open=!$('notes').open
}
function route(){const i=Number(location.hash.slice(1))-1;show(course[i]?i:0)}
window.onhashchange=route;route()
// 切换媒体资源时，浏览器可能取消排队的 pause 事件。
sound.addEventListener('loadstart',()=>{if(sound.paused)$('play').textContent='▶ 讲解'})
