(() => {
'use strict';
const el=id=>document.getElementById(id);
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(id,size=18)=>CognifyArt.icon(id,size);
const profileKey='cognify.round1.v1', studioKey='clevimo.studio.v1';
function read(key){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
const account=read(profileKey), data=read(studioKey);
const gender=account.user?.gender==='male'?'male':'female';
const choices={gender:{female:'女伙伴',male:'男伙伴'},outfit:{studio:'研习制服',trail:'远行披肩',dino:'薄荷恐龙'},accessory:{pin:'箭头胸针',satchel:'旅行挎包'},shoes:{sneakers:'帆布鞋',boots:'短靴'}};
const look={gender,outfit:'studio',accessory:'pin',shoes:'sneakers'};
for(const key of Object.keys(look))if(key!=='gender'&&Object.hasOwn(choices[key],data.look?.[key]||''))look[key]=data.look[key];
if(!account.user&&choices.gender[data.look?.gender])look.gender=data.look.gender;
data.look=look;
const plan=account.confirmedLearning||account.learning||{goal:'旅行时能用英语和人打招呼',minutes:15,purpose:'travel'};
let nickname=account.user?.name||data.nickname||'小知';
const persist=()=>{try{localStorage.setItem(studioKey,JSON.stringify(data));if(account.version===1)localStorage.setItem(profileKey,JSON.stringify(account))}catch{}};
const seasons={spring:'春',summer:'夏',autumn:'秋',winter:'冬'};
function season(){const m=new Date().getMonth();return seasons[data.season]?data.season:m<2||m===11?'winter':m<5?'spring':m<8?'summer':'autumn'}
const today=()=>new Date().toLocaleDateString('sv-SE');
function coffee(){return Math.min(25,18+(data.claims||0)+(account.claimed?1:0))}
const reduced=()=>data.reduceMotion??matchMedia('(prefers-reduced-motion: reduce)').matches;
const hotspots={plan:[0,'book','今日计划',1],coins:[0,'coin','金币',0],coffee:[0,'coffee','黑咖啡',0],profile:[0,'user','手账',1],wardrobe:[1,'shirt','衣架',1],accessory:[1,'star','饰品盒',0],shoes:[1,'bag','鞋柜',0],portal:[1,'spark','星轨门',1]};
const fallbackPins={plan:[28,48],coins:[70,47],coffee:[64,56],profile:[86,38],wardrobe:[30,40],accessory:[40,55],shoes:[28,64],portal:[77,48]};
const adjustments={coins:[0,-13],coffee:[-4,16],profile:[0,-16],plan:[-6,-7],wardrobe:[0,-13],portal:[0,29],shoes:[0,10]};
let scene,camera,renderer,room,actor,shadow,preview=null,zone=0,progress=0,trip=null,warp=null,animationFrame,started=false,ready=false;
let sheetType='',draft,tab,focusOrigin,lastSeason,noticeTimer,previewAngle=0,forcePins=true;
let portraitFrame,frameTexture,frameVersion=0,gateEffects,greetingAt=-10000;
const avatars={partner:'伙伴肖像',star:'星轨徽章',book:'研习书签'};
function refreshPortrait(){
 if(!portraitFrame)return;
 const version=++frameVersion,c=document.createElement('canvas');c.width=200;c.height=240;
 const ctx=c.getContext('2d');ctx.fillStyle='#547e7e';ctx.fillRect(0,0,200,240);ctx.strokeStyle='#e9ce8e';ctx.lineWidth=3;ctx.strokeRect(8,8,184,224);
 function finish(){if(version!==frameVersion)return;
 if(data.firstStudy){ctx.fillStyle='#d5a048';ctx.beginPath();ctx.arc(162,200,21,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0ba';ctx.font='28px serif';ctx.fillText('✦',150,210)}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;frameTexture?.dispose();frameTexture=tex;portraitFrame.material.map=tex;portraitFrame.material.needsUpdate=true}
 if(['star','book'].includes(data.portrait)){ctx.textAlign='center';ctx.fillStyle='#ffe3a1';ctx.font='90px Georgia';ctx.fillText(data.portrait==='star'?'✦':'❧',100,145);ctx.textAlign='start';finish();return}
 const pic=new Image();pic.onload=()=>{ctx.drawImage(pic,0,0,pic.width,pic.height*.62,23,16,154,207);finish()};pic.src='studio/'+look.gender+'-'+look.outfit+'.webp';
}
function createGateEffects(){const group=new THREE.Group();group.visible=false;group.position.copy(room.anchors.portal);group.position.z+=.10;scene.add(group);
 const material=new THREE.MeshBasicMaterial({color:0xffde86,transparent:true,depthWrite:false});
 const dust=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.037),material,32);group.add(dust);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.79,.016,8,72),new THREE.MeshBasicMaterial({color:0x9bedde,transparent:true,depthWrite:false}));group.add(ring);
 return {group,dust,ring,dummy:new THREE.Object3D()}}
function gateAt(u){const {group,dust,ring,dummy}=gateEffects;group.visible=u<1;ring.scale.setScalar(1.63-u*.69);ring.material.opacity=Math.sin(Math.PI*u)*.9;dust.material.opacity=Math.sin(Math.PI*u);
 for(let i=0;i<dust.count;i++){const phase=(i*.618+u*1.5)%1,angle=i*2.4+u*6.4,r=(1-phase)*1.05+.03;dummy.position.set(Math.cos(angle)*r,Math.sin(angle)*r*.93,(1-phase)*.75);dummy.rotation.set(angle,phase,0);dummy.scale.setScalar(.5+Math.sin(Math.PI*phase));dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix)}dust.instanceMatrix.needsUpdate=true}
const stage=el('stage'),surface=el('surface'),sheet=el('sheet'),sheetContent=el('sheet-content');
function notice(msg){el('notice').textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el('notice').textContent='',2100)}
function lights(scene,cast=false){scene.add(new THREE.HemisphereLight(0xfff4e2,0xbacacb,1.26));
 const key=new THREE.DirectionalLight(0xffe5bd,2.4);key.position.set(-4.5,8,5.5);scene.add(key);
 if(cast){key.castShadow=true;key.target.position.set(2,1,0);scene.add(key.target);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-6,near:1,far:25});key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1536,1536);key.shadow.normalBias=.018;key.shadow.bias=-.00035}
 const fill=new THREE.DirectionalLight(0xc7e7ff,.54);fill.position.set(3.5,4,4);scene.add(fill)}
function makeRenderer(alpha=false){const r=new THREE.WebGLRenderer({antialias:true,alpha,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio||1,1.65));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1;return r}
function makeShadow(){const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,47);g.addColorStop(0,'rgba(39,36,48,.62)');g.addColorStop(.5,'rgba(46,38,40,.30)');g.addColorStop(1,'rgba(53,44,38,0)');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 const s=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.72),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));s.rotation.x=-Math.PI/2;return s}
function setCamera(){const x=5.4*progress,aspect=stage.clientWidth/stage.clientHeight;const h=Math.max(6.5,Math.min(9.8,4.75/aspect));const w=h*aspect;
 camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.position.set(x+.32,5.03,10);camera.lookAt(x,2.48,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()}
function resize(){if(!ready)return;if(renderer){renderer.setSize(stage.clientWidth,stage.clientHeight,false);setCamera()}stage.style.setProperty('--dialog-center',(stage.getBoundingClientRect().left+stage.clientWidth/2)+'px');positionPins();sizePreview()}
function useStillRoom(){renderer?.domElement.remove();renderer=null;actor=null;room=null;camera=null;el('fallback').hidden=false;surface.innerHTML='<img class="still-partner" alt="">';updateStill()}
function updateStill(){if(renderer||!surface.querySelector('.still-partner'))return;surface.style.backgroundImage='url("studio/room-'+(zone?'1':'0-'+season())+'.webp")';surface.querySelector('.still-partner').src='studio/'+look.gender+'-'+look.outfit+'.webp'}
function buildRoom(){try{renderer=makeRenderer();renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;surface.append(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');scene=new THREE.Scene();scene.background=new THREE.Color('#ddcbb1');camera=new THREE.OrthographicCamera(-2.5,2.5,4,-4,.1,50);lights(scene,true);
 room=createClevimoRoom(THREE,scene);scene.traverse(m=>{if(m.isMesh&&m.material?.isMeshStandardMaterial){m.castShadow=true;m.receiveShadow=true}});actor=createClevimoAvatar(THREE,look);scene.add(actor.group);shadow=makeShadow();scene.add(shadow);
 portraitFrame=new THREE.Mesh(new THREE.PlaneGeometry(.65,.86),new THREE.MeshBasicMaterial({color:0xffffff}));portraitFrame.position.set(1.56,2.17,-.77);scene.add(portraitFrame);refreshPortrait();gateEffects=createGateEffects();
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();trip=null;warp=null;progress=zone;useStillRoom();setZoneUI()},{once:true});
 }catch(err){console.warn('3D unavailable',err);useStillRoom()}
 ready=true;resize();updateSeason();setZoneUI();frame(performance.now())}
function positionPins(){const v=new THREE.Vector3();for(const [key,[area]] of Object.entries(hotspots)){const b=el('pin-'+key);b.hidden=area!==zone||!!trip||!!warp;if(b.hidden)continue;
 let x,y;if(camera&&renderer){v.copy(room.anchors[key]).project(camera);x=(v.x+1)*stage.clientWidth/2+(adjustments[key]?.[0]||0);y=(1-v.y)*stage.clientHeight/2+(adjustments[key]?.[1]||0)}
 else{const p=fallbackPins[key];x=stage.clientWidth*p[0]/100;y=stage.clientHeight*p[1]/100}
 const margin=b.classList.contains('major')?46:24;b.style.left=Math.max(margin,Math.min(stage.clientWidth-margin,x))+'px';b.style.top=y+'px'}}
function setZoneUI(){el('place').textContent=zone?'星轨衣帽间':'窗边书桌';el('zone-toggle').innerHTML=icon(zone?'book':'shirt')+(zone?'回到窗边书桌':'去星轨衣帽间');document.querySelectorAll('[data-zone]').forEach(b=>b.classList.toggle('current',Number(b.dataset.zone)===zone));
 document.querySelectorAll('.dots i').forEach((n,i)=>n.classList.toggle('active',i===zone));updateStill();stage.dataset.zone=zone;positionPins()}
function updateSeason(){const s=season();if(s!==lastSeason){room?.setSeason(s);lastSeason=s;updateStill()}el('weather').innerHTML=icon('settings')+seasons[s]+'景';el('weather').setAttribute('aria-label','四季窗景与动效设置')}
function moveZone(next){if(!ready||sheet.open||warp||next===zone)return;const from=progress;zone=next;
 trip=reduced()||!renderer?null:{from,to:zone,at:performance.now()};if(!trip)progress=zone;setZoneUI();if(renderer)setCamera();positionPins()}
let previousFrame=0;
function frame(ms){animationFrame=requestAnimationFrame(frame);if(document.hidden||ms-previousFrame<1000/40)return;previousFrame=ms;
 const t=ms/1000;let walk=0,turn=0;
 if(trip){const u=Math.min(1,(ms-trip.at)/1120),smooth=u*u*(3-2*u);progress=trip.from+(trip.to-trip.from)*smooth;walk=Math.sin(u*Math.PI);turn=walk*Math.sign(trip.to-trip.from)*1.18;setCamera();if(u===1){trip=null;forcePins=true}}
 if(actor){const x=.13+5.36*progress;actor.group.position.set(x,0,1.18);actor.group.rotation.set(0,turn-.12,0);actor.group.scale.setScalar(1);shadow.position.set(x,.044,1.18);shadow.visible=!warp;
 if(warp){const u=Math.min(1,(ms-warp.at)/980),s=u*u;gateAt(u);actor.group.position.lerpVectors(warp.from,room.anchors.portal,s);actor.group.position.y+=Math.sin(Math.PI*u)*.35;actor.group.rotation.z=-u*2.7;actor.group.scale.setScalar(Math.max(.02,1-s));if(u===1){warp=null;forcePins=true;show('games')}}
 else if(!trip&&!reduced()&&ms-greetingAt<730){const u=(ms-greetingAt)/730;actor.group.position.y+=Math.sin(Math.PI*u)*.14;actor.group.rotation.z+=Math.sin(Math.PI*2*u)*.11}
 actor.update(reduced()?0:t,{walk});room.update(t,reduced());renderer.render(scene,camera)}
 if(forcePins){positionPins();forcePins=false}
 if(preview&&sheet.open){preview.actor.update(reduced()?0:t,{});preview.actor.group.rotation.y=previewAngle;preview.renderer.render(preview.scene,preview.camera)}}
function takePortal(){if(warp||trip)return;if(!renderer||reduced()){show('games');return}warp={at:performance.now(),from:actor.group.position.clone()};positionPins()}
let touch;
surface.addEventListener('pointerdown',e=>{if(e.button!==0)return;touch=[e.clientX,e.clientY];surface.setPointerCapture(e.pointerId)});
surface.addEventListener('pointercancel',()=>touch=null);
surface.addEventListener('pointerup',e=>{if(!touch)return;const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.15){moveZone(dx<0?1:0);return}
 if(renderer&&!trip&&!warp){const rect=stage.getBoundingClientRect();const px=e.clientX-rect.left,py=e.clientY-rect.top;const face=new THREE.Vector3(0,1.14,0).applyMatrix4(actor.group.matrixWorld).project(camera);
 if(Math.abs(px-(face.x+1)*rect.width/2)<32&&Math.abs(py-(1-face.y)*rect.height/2)<57){greetingAt=performance.now();notice(zone?'想换个造型吗？一起看看衣架。':nickname+'，今天的英语计划在桌上。');return}
 let near=null,best=48;for(const [k,[a]]of Object.entries(hotspots)){if(a!==zone)continue;const p=room.anchors[k].clone().project(camera);const d=Math.hypot(px-(p.x+1)*rect.width/2,py-(1-p.y)*rect.height/2);if(d<best){best=d;near=k}}if(near)activate(near)}});
function activate(k){if(trip||warp)return;if(k==='portal')takePortal();else if(['wardrobe','accessory','shoes'].includes(k)){tab=k==='wardrobe'?'outfit':k;draft={...look};previewAngle=-.21;show('dress')}else show(k)}
function launch(){if(started)return;started=true;const direct=new URLSearchParams(location.search).get('view')==='lobby';
 if(!direct&&!(account.signedIn&&account.completed)){location.replace('onboarding.html');return}
 el('splash').hidden=true;el('world').hidden=false;el('date').textContent=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'});
 el('desk-message').textContent=nickname+'，今天留 '+plan.minutes+' 分钟，和伙伴一起学英语。';
 for(const[k,[,ic,title,major]]of Object.entries(hotspots)){const b=document.createElement('button');b.id='pin-'+k;b.className='pin'+(major?' major':'');b.setAttribute('aria-label',title);b.title=title;b.innerHTML='<span class="stamp">'+icon(ic)+(major?title:'')+'</span>';b.onclick=()=>activate(k);el('pins').append(b)}
 buildRoom();new ResizeObserver(resize).observe(stage);window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateSeason()});setInterval(updateSeason,60000)}
el('skip').onclick=launch;setTimeout(launch,reduced()||new URLSearchParams(location.search).has('from')?50:1600);
document.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>moveZone(+b.dataset.zone));el('zone-toggle').onclick=()=>moveZone(1-zone);el('weather').onclick=()=>{if(!warp&&!trip)show('weather')};
document.addEventListener('keydown',e=>{if(!ready||sheet.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();moveZone(e.key==='ArrowRight'?1:0)});
const titles={profile:['FIELD JOURNAL','我的手账'],plan:['STUDY DESK','今日学习计划'],coins:['COIN JAR','玻璃储币罐'],coffee:['COFFEE BREAK','黑咖啡'],dress:['FITTING ROOM','伙伴试衣间'],games:['STAR GATE','选择游戏'],weather:['WINDOW ALMANAC','四季窗景']};
const btn=(id,label,cls='primary')=>'<button class="btn '+cls+'" data-cmd="'+id+'">'+label+'</button>';
function show(type){if(!sheet.open)focusOrigin=document.activeElement;sheetType=type;drawSheet();if(!sheet.open)sheet.showModal();if(type==='dress')buildPreview();sheet.querySelector('.close').focus({preventScroll:true})}
function endPreview(){if(!preview)return;preview.observer?.disconnect();preview.actor.dispose();preview.renderer.dispose();preview.renderer.forceContextLoss();preview=null}
sheet.addEventListener('close',()=>{endPreview();sheetType='';if(focusOrigin?.isConnected)focusOrigin.focus({preventScroll:true})});
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
const row=(label,value)=>'<div class="info-row"><span>'+label+'</span><strong>'+value+'</strong></div>';
function selectOptions(dict,selected){return Object.entries(dict).map(([key,label])=>'<option value="'+key+'" '+(selected===key?'selected':'')+'>'+label+'</option>').join('')}
function dressControls(){return '<div class="dress-tabs">'+Object.entries({outfit:'衣装',accessory:'饰品',shoes:'鞋履'}).map(([key,label])=>'<button data-tab="'+key+'" aria-pressed="'+(tab===key)+'">'+label+'</button>').join('')+'</div><div class="choices">'+Object.entries(choices[tab]).map(([val,label])=>'<button class="option" data-wear="'+val+'" aria-pressed="'+(draft[tab]===val)+'">'+label+'</button>').join('')+'</div>'}
function content(){
 if(sheetType==='profile')return '<div class="spot">'+(data.portrait==='star'?icon('star',48):data.portrait==='book'?icon('book',48):'<img src="studio/'+look.gender+'-'+look.outfit+'.webp" alt="伙伴形象">')+'<div><h3>'+html(nickname)+'</h3><small>英语研习伙伴 · 每天 '+html(plan.minutes)+' 分钟</small></div></div><form id="personal"><label class="field">昵称<input name="name" required maxlength="12" value="'+html(nickname)+'"></label><label class="field">手账头像<select name="portrait">'+selectOptions(avatars,data.portrait||'partner')+'</select></label><label class="field">生日<input type="date" name="birthday" value="'+html(data.birthday||'')+'"></label><label class="field">伙伴造型<select name="gender">'+selectOptions(choices.gender,look.gender)+'</select></label><h3>奖牌展示墙</h3><div class="award">'+icon('trophy',26)+'<span>'+(data.firstStudy?'第一枚书签 · 已完成首次学习打卡':'第一枚书签 · 完成一次学习打卡后点亮')+'</span></div><button class="btn primary" type="submit">保存手账</button></form>'+btn('logout','退出示例体验','minor');
 if(sheetType==='plan'){const words=plan.purpose==='work'?'邮件里的问候语':plan.purpose==='daily'?'自我介绍':'旅途中的问候';return '<p class="fieldnote">'+html(plan.goal)+'</p>'+row('每日目标',html(plan.minutes)+' 分钟')+row('本次主题',words)+row('学习内容','新词 5 个 · 复习 3 个')+'<p>读一读：Hello（你好）、welcome（欢迎）、thank you（谢谢）。</p>'+btn('study',data.studiedDay===today()?'今日已打卡':'完成今日学习打卡')+'<p><small>示例学习计划，保存在本机。</small></p>'}
 if(sheetType==='coins')return '<div class="res">240 <small>枚金币</small></div><p>你的示例金币收在书桌上的玻璃罐里。衣帽间的三套衣服都可以试穿。</p>';
 if(sheetType==='coffee')return '<div class="res">'+coffee()+' <small>/ 24 杯</small></div><p>每日签到可领一杯黑咖啡。额外领取的一杯可让数量达到 25/24。</p>'+btn('claim',data.claimDay===today()?'今日已领取':coffee()>=25?'咖啡杯已满':'领取今日黑咖啡');
 if(sheetType==='dress')return '<div class="dress-preview" id="fitting"><img alt="试穿形象" src="studio/'+draft.gender+'-'+draft.outfit+'.webp"></div><div id="dress-controls">'+dressControls()+'</div>'+btn('wear','穿这套回大厅');
 if(sheetType==='games')return '<p>星轨门通向两个英语练习场。</p>'+[['cards','game','卡牌战斗','用单词卡和句子卡应对对话'],['run','play','单词跑酷','在跑道上收集认识的单词']].map(([id,ic,label,sub])=>'<button class="btn game-option" data-game="'+id+'">'+icon(ic)+'<span><b>'+label+'</b><small>'+sub+'</small></span></button>').join('')+'<p id="game-status" role="status"></p>'+btn('close','回到衣帽间');
 return '<div class="settings"><label class="field">窗外的季节<select id="season">'+selectOptions({auto:'跟随当地月份',spring:'春 · 花瓣',summer:'夏 · 萤光',autumn:'秋 · 落叶',winter:'冬 · 飘雪'},data.season||'auto')+'</select></label>'+row('当前窗景',seasons[season()]+'季')+'<label class="info-row">减少动态效果<input id="motion" type="checkbox" '+(reduced()?'checked':'')+'></label></div>'+btn('close','回到房间')}
function drawSheet(){const [en,title]=titles[sheetType];sheetContent.innerHTML='<div class="sheet-top"><div><small class="sheet-kicker">'+en+'</small><h2 id="sheet-title">'+title+'</h2></div><button class="close" aria-label="关闭" data-cmd="close">'+icon('close')+'</button></div><div class="sheet-body">'+content()+'</div>';sheet.setAttribute('aria-labelledby','sheet-title');
 if(sheetType==='coffee')sheet.querySelector('[data-cmd=claim]').disabled=data.claimDay===today()||coffee()>=25;
 if(sheetType==='plan')sheet.querySelector('[data-cmd=study]').disabled=data.studiedDay===today()}
function buildPreview(){const box=el('fitting');if(!renderer||!box)return;
 try{const r=makeRenderer(true),s=new THREE.Scene(),c=new THREE.OrthographicCamera(-1,1,1.1,-1.1,.1,20);lights(s);const a=createClevimoAvatar(THREE,draft);s.add(a.group);c.position.set(0,1.22,5);c.lookAt(0,1.01,0);box.replaceChildren(r.domElement);box.title='左右拖动，转动伙伴';r.domElement.style.touchAction='none';preview={renderer:r,scene:s,camera:c,actor:a};sizePreview();let last=null;
 r.domElement.onpointerdown=e=>{last=e.clientX;r.domElement.setPointerCapture(e.pointerId)};r.domElement.onpointermove=e=>{if(last===null)return;previewAngle+=(e.clientX-last)*.015;last=e.clientX};r.domElement.onpointerup=r.domElement.onpointercancel=()=>last=null;preview.observer=new ResizeObserver(sizePreview);preview.observer.observe(box);
 }catch(err){console.warn('fitting portrait',err)}}
function sizePreview(){if(!preview||!el('fitting'))return;const box=el('fitting'),w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;const p=preview;p.renderer.setSize(w,h,false);p.camera.left=-1.09*w/h;p.camera.right=1.09*w/h;p.camera.updateProjectionMatrix()}
sheet.addEventListener('change',e=>{if(e.target.id==='season'){data.season=e.target.value;persist();updateSeason();drawSheet();el('season').focus()}if(e.target.id==='motion'){data.reduceMotion=e.target.checked;persist()}});
sheet.addEventListener('submit',e=>{if(e.target.id!=='personal')return;e.preventDefault();const f=new FormData(e.target);const name=String(f.get('name')).trim();if(!name){e.target.elements.name.setCustomValidity('请输入昵称');e.target.elements.name.reportValidity();e.target.elements.name.oninput=()=>e.target.elements.name.setCustomValidity('');return}
 nickname=data.nickname=name;data.birthday=f.get('birthday');data.portrait=f.get('portrait');look.gender=f.get('gender');if(account.user){account.user.gender=look.gender;account.user.name=name}actor?.setLook(look);refreshPortrait();updateStill();persist();el('desk-message').textContent=name+'，今天留 '+plan.minutes+' 分钟，和伙伴一起学英语。';sheet.close();notice('手账已保存')});
sheet.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab){tab=b.dataset.tab;el('dress-controls').innerHTML=dressControls();return}
 if(b.dataset.wear){draft[tab]=b.dataset.wear;preview?.actor.setLook(draft);if(!preview)el('fitting').firstElementChild.src='studio/'+draft.gender+'-'+draft.outfit+'.webp';el('dress-controls').innerHTML=dressControls();return}
 if(b.dataset.game){el('game-status').textContent='已选择'+(b.dataset.game==='run'?'单词跑酷':'卡牌战斗')+'。本轮展示到游戏入口。';return}
 switch(b.dataset.cmd){
 case 'close':sheet.close();break;
 case 'wear':Object.assign(look,draft);actor?.setLook(look);refreshPortrait();updateStill();persist();sheet.close();notice('已换上新装');break;
 case 'study':if(data.studiedDay!==today()){data.firstStudy=true;refreshPortrait();data.studiedDay=today();persist();drawSheet();notice('手账奖牌已点亮')}break;
 case 'claim':if(data.claimDay!==today()&&coffee()<25){data.claimDay=today();data.claims=(data.claims||0)+1;persist();drawSheet()}break;
 case 'logout':account.signedIn=false;persist();location.replace('onboarding.html');break;
 }});
})();
