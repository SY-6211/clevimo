/* Clevimo Atelier. All scenery and surface illustrations are drawn in this file. */
function createClevimoRoom(T,scene) {
  const room=new T.Group(), movable=new T.Group(), unit=new T.BoxGeometry(1,1,1);
  scene.add(room,movable);
  const mats=new Map(), geometries=new Map(), V=(x,y,z)=>new T.Vector3(x,y,z);
  const tau=2*Math.PI;
  function standard(color,metalness=0) {
    const key=color+':'+metalness;
    if(!mats.has(key)) mats.set(key,new T.MeshStandardMaterial({color,metalness,roughness:metalness?.36:.82}));
    return mats.get(key);
  }
  const wood=standard('#ba7d50'), oak=standard('#e0a977'), edge=standard('#ffdb9c'), dark=standard('#694551'), cream=standard('#f8dfb7'), gold=standard('#efb958',.35), teal=standard('#407e82'), navy=standard('#37516a'), ink=standard('#443c4d');
  function mesh(geo,mat,x,y,z,parent=room) {const m=new T.Mesh(geo,mat); m.position.set(x,y,z);parent.add(m);return m;}
  function box(x,y,z,w,h,d,mat,parent=room) {
    const m=mesh(unit,mat,x,y,z,parent);m.scale.set(w,h,d);return m;
  }
  function ball(x,y,z,w,h,d,mat,parent=room) {
    if(!geometries.has('sphere'))geometries.set('sphere',new T.SphereGeometry(1,16,12));
    const m=mesh(geometries.get('sphere'),mat,x,y,z,parent);m.scale.set(w,h,d);return m;
  }
  function tube(x,y,z,top,bottom,height,mat,parent=room,n=20) {
    const k=[top,bottom,height,n].join();if(!geometries.has(k))geometries.set(k,new T.CylinderGeometry(top,bottom,height,n));
    return mesh(geometries.get(k),mat,x,y,z,parent);
  }
  function beam(a,b,r,mat,parent=room) {
    const start=V(...a),end=V(...b),mid=start.clone().lerp(end,.5);
    const m=tube(mid.x,mid.y,mid.z,r,r,start.distanceTo(end),mat,parent,10);m.quaternion.setFromUnitVectors(V(0,1,0),end.sub(start).normalize());return m;
  }
  function hoop(x,y,z,r,th,mat,parent=room) {
    return mesh(new T.TorusGeometry(r,th,8,64),mat,x,y,z,parent);
  }
  function canvas(w,h,draw) {
    const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);
    const t=new T.CanvasTexture(el);if(T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;return t;
  }
  function rect(x,y,z,w,h,mat,parent=room) {return mesh(new T.PlaneGeometry(w,h),mat,x,y,z,parent);}
  function seeded(seed) {return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};}
  const rnd=seeded(10891);
  const wall=standard('#f0d6ba'),wainscot=standard('#96aaa4');
  box(2.5,3.6,-2.06,19,7.3,.3,wall);
  box(2.5,.7,-1.85,19,1.4,.13,wainscot);
  for(let x=-6.8;x<12;x+=.49)box(x,.7,-1.755,.024,1.4,.04,standard('#b5c4b3'));
  box(2.5,1.46,-1.74,19,.12,.22,cream);box(2.5,.13,-1.72,19,.22,.21,oak);
  box(2.5,6.26,-1.67,19,.21,.4,oak);box(2.5,6.39,-1.71,19,.08,.42,cream);
  const floorCanvas=canvas(512,128,(c,w,h)=>{
    c.fillStyle='#daaa79';c.fillRect(0,0,w,h);
    for(let i=0;i<105;i++){let y=rnd()*h;c.strokeStyle='rgba(122,69,44,'+(.03+rnd()*.1)+')';c.lineWidth=.6+rnd()*2;c.beginPath();c.moveTo(-2,y);c.bezierCurveTo(w*.33,y-6,w*.62,y+7,w+2,y);c.stroke();}
  });
  const plank=new T.MeshStandardMaterial({map:floorCanvas,color:0xffffff,roughness:.83});
  box(2,-.105,4.7,20,.15,18,dark);
  for(let j=0;j<25;j++){let z=-2+j*.64;
    for(let i=-3;i<4;i++)box(i*3.28+(j%3)*1.08,-.035,z,3.267,.063,.631,plank);
  }
  // Daylight and a patterned woven rug.
  function horizontal(x,z,w,d,mat,lift=.012) {const p=rect(x,lift,z,w,d,mat);p.rotation.x=-Math.PI/2;return p;}
  const rug=canvas(768,464,(c,w,h)=>{
    c.fillStyle='#52878a';c.fillRect(0,0,w,h);
    c.strokeStyle='#ebcf91';c.lineWidth=5;c.strokeRect(15,15,w-30,h-30);c.lineWidth=2;c.strokeRect(25,25,w-50,h-50);
    for(let i=0;i<24;i++)for(let j=0;j<16;j++){let x=36+i*31+(j%2)*15,y=35+j*27;c.fillStyle='rgba(228,215,164,.24)';c.beginPath();c.moveTo(x,y-3);c.lineTo(x+2,y);c.lineTo(x,y+3);c.lineTo(x-2,y);c.fill();}
    for(let k=0;k<4;k++){c.save();c.translate(k%2?w-40:40,k>1?h-40:40);c.scale(k%2?-1:1,k>1?-1:1);c.strokeStyle='#f0d394';c.lineWidth=3;c.beginPath();c.moveTo(0,64);c.quadraticCurveTo(3,5,64,0);c.stroke();for(let i=0;i<3;i++){c.beginPath();c.ellipse(7+i*10,30-i*9,4,12,.8,0,tau);c.fillStyle='#e9ca91';c.fill();}c.restore();}
  });
  const rugMat=new T.MeshStandardMaterial({map:rug,roughness:1});
  horizontal(.0,1.48,4.2,3.2,rugMat);horizontal(5.4,1.48,4.2,3.2,rugMat);
  const skyThemes={
    spring:['#98d5db','#fff3c8','#abc6ba','#7ca6a0','#4d817c','#745659','#b8687d','#ea99a5','#ffd3ba'],
    summer:['#76c6e4','#ffe7af','#93bbba','#68a3a0','#3c837c','#715046','#409078','#78b577','#c2d186'],
    autumn:['#9dcdd8','#ffdeaf','#c1b8b1','#a2aaa2','#77938d','#725049','#b75942','#e58a49','#f6bf65'],
    winter:['#93bed6','#eef3e8','#bbc8d5','#94adc1','#7194a9','#6d6065','#93a9ae','#bbd1d3','#f5f1e3']
  };
  function viewTexture(season) {
    const p=skyThemes[season],random=seeded(690);
    return canvas(960,640,(c,w,h)=>{
      let gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,p[0]);gradient.addColorStop(.86,p[1]);c.fillStyle=gradient;c.fillRect(0,0,w,h);
      c.fillStyle='#fff3cb';c.beginPath();c.arc(655,170,46,0,tau);c.fill();
      for(let i=0;i<21;i++){let x=random()*w,y=50+random()*215;c.fillStyle='rgba(255,252,228,.42)';c.beginPath();c.ellipse(x,y,18+random()*85,3+random()*8,0,0,tau);c.fill();}
      for(let j=0;j<3;j++){c.fillStyle=p[2+j];c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=5){let y=350+j*83+47*Math.sin(x*.009+j*2.8)+22*Math.sin(x*.017+j);c.lineTo(x,y);}c.lineTo(w,h);c.fill();}
      // Lake and village on the far bank.
      c.fillStyle=p[0];c.beginPath();c.moveTo(308,h);c.bezierCurveTo(540,533,305,508,620,486);c.bezierCurveTo(492,515,706,529,516,h);c.fill();
      for(let i=0;i<19;i++){let x=435+random()*290,y=459+random()*27;let v=5+random()*6;c.fillStyle='#efdbb9';c.fillRect(x,y,v,8);c.fillStyle='#82706a';c.beginPath();c.moveTo(x-2,y);c.lineTo(x+v*.5,y-6);c.lineTo(x+v+2,y);c.fill();}
      function limb(x,y,len,angle,depth){let nx=x+Math.cos(angle)*len,ny=y+Math.sin(angle)*len;c.strokeStyle=p[5];c.lineCap='round';c.lineWidth=depth*depth*1.05;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+nx)/2-8,(y+ny)/2,nx,ny);c.stroke();
        if(depth>1){limb(nx,ny,len*(.54+random()*.17),angle-.33-random()*.47,depth-1);limb(nx,ny,len*(.58+random()*.22),angle+.38+random()*.45,depth-1);}
        if(depth<=3)for(let k=0;k<17;k++){let a=random()*tau,dist=random()*43,xx=nx+Math.cos(a)*dist,yy=ny+Math.sin(a)*dist*.74;c.fillStyle=p[6+Math.floor(random()*3)];c.beginPath();c.ellipse(xx,yy,3+random()*8,2+random()*4,a,0,tau);c.fill();}
      }
      limb(-52,660,263,-1.16,5);limb(1012,595,199,-2.12,5);
    });
  }
  const seasonTex={}, skyMaterial=new T.MeshBasicMaterial();rect(-.12,3.83,-1.805,3.9,2.95,skyMaterial);
  const wx=-.12,wy=3.83,ww=3.96,wh=3.0;
  for(const side of [-1,1]){box(wx+side*ww/2,wy,-1.65,.115,wh+.22,.25,wood);box(wx,wy+side*wh/2,-1.64,ww+.23,.13,.3,oak);}
  for(const xx of [-.78,.55])box(xx,wy,-1.66,.053,wh,.11,cream);
  box(wx,3.75,-1.66,ww,.055,.13,cream);box(wx,2.25,-1.53,ww+.36,.115,.48,oak);
  // Soft pleated curtains, gathered around each tie.
  for(const side of [-1,1]){
    const vertices=[],indices=[];let rows=20,cols=18;
    for(let j=0;j<=rows;j++){let v=j/rows,spread=.22+.4*(v*v)+.19*Math.exp(-12*v);
      for(let i=0;i<=cols;i++){let u=i/cols;vertices.push(wx+side*(ww/2-u*spread),2.17+v*3.36+.045*Math.cos(u*28)*(1-v),-1.37+.096*Math.cos(u*30)+.065*Math.sin(v*8));if(i<cols&&j<rows){let a=j*(cols+1)+i;indices.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);}}
    }
    let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();let cloth=standard('#f7dfc1');cloth.side=T.DoubleSide;mesh(geo,cloth,0,0,0);
    box(wx+side*(ww/2-.13),2.91,-1.235,.31,.054,.068,gold);
  }
  beam([-2.32,5.45,-1.43],[2.1,5.45,-1.43],.041,wood);
  // Desk with a drawer cabinet, open journal, brass reading lamp and stationery.
  box(-.37,1.34,-.57,3.32,.16,1.29,wood); box(-.37,1.438,-.57,3.39,.065,1.34,oak);
  for(const xx of [-1.87,1.13])for(const zz of [-1.05,-.08])box(xx,.68,zz,.12,1.35,.14,wood);
  box(.70,.93,-.6,.75,.65,.97,wood);
  for(let j=0;j<2;j++){box(.7,.78+j*.31,-.105,.7,.28,.07,oak);ball(.70,.8+j*.31,-.04,.054,.045,.044,gold);}
  const book=standard('#427883');
  for(let s of [-1,1]){let p=box(-.67+s*.23,1.51,-.32,.48,.065,.6,book);p.rotation.z=-s*.06; p=box(-.67+s*.218,1.56,-.32,.425,.048,.555,cream);p.rotation.z=-s*.065;
    for(let l=0;l<5;l++)box(-.67+s*.22,1.591,-.50+l*.08,.27-(l%3)*.035,.009,.012,standard('#929b8f'));
  }
  box(-.57,1.598,-.16,.055,.014,.33,gold);
  tube(-1.69,1.51,-.77,.19,.22,.07,teal);beam([-1.69,1.53,-.77],[-1.68,2.15,-.77],.032,gold);beam([-1.68,2.15,-.77],[-1.36,2.4,-.74],.036,gold);tube(-1.36,2.29,-.74,.09,.233,.22,teal);tube(-1.36,2.177,-.74,.202,.202,.01,cream);
  const glaze=standard('#71a7ac');
  tube(.60,1.65,-.27,.132,.106,.31,glaze);tube(.6,1.809,-.27,.115,.115,.009,dark);
  hoop(.736,1.665,-.27,.085,.022,glaze);
  tube(.97,1.65,-.8,.13,.16,.3,standard('#d3b676'));tube(.97,1.831,-.8,.15,.15,.059,gold);
  for(let i=0;i<4;i++)tube(.89+(i%2)*.10,1.484+i*.013,-.5,.085,.085,.016,gold);
  // Profile is an actual hanging portrait with a miniature award shelf.
  const firstFramePart=room.children.length; let px=1.56;
  box(px,2.17,-1.58,.88,1.14,.12,wood);box(px,2.17,-1.50,.78,1.03,.065,cream);box(px,2.17,-1.455,.65,.89,.04,teal);
  hoop(px,2.26,-1.40,.219,.014,gold);ball(px,2.30,-1.39,.105,.128,.04,cream);ball(px,2.057,-1.39,.206,.115,.04,cream);
  beam([px-.38,2.75,-1.68],[px,3.06,-1.72],.012,dark);beam([px,3.06,-1.72],[px+.38,2.75,-1.68],.012,dark);
  for(const part of room.children.slice(firstFramePart))part.position.z+=.55;
  function plant(x,y,z,size) {tube(x,y+.19*size,z,.24*size,.166*size,.38*size,cream);tube(x,y+.39*size,z,.215*size,.21*size,.02,wood);
    for(let i=0;i<8;i++){let a=i*2.39,r=(.21+.17*rnd())*size,ht=(.67+.49*rnd())*size;let xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;
      beam([x,y+.35*size,z],[xx,y+ht,zz],.014*size,standard('#667d59'));let leaf=ball(xx,y+ht,zz,.123*size,.253*size,.064*size,standard(['#518575','#71976e','#92ad77'][i%3]));leaf.rotation.set(.2,a,Math.sin(a)*.65);}
  }
  plant(-2.28,0,-.57,.88);plant(2.62,0,-.97,1.41);
  // Wardrobe has individual coats, collars, brass hangers, a hat box and shoe cubbies.
  const rack=4.55;
  box(rack,1.88,-1.62,2.32,3.71,.24,wood);box(rack,1.9,-1.46,2.16,3.52,.14,standard('#859799'));
  for(let s of [-1,1])box(rack+s*1.14,1.91,-1.16,.13,3.73,.78,oak);
  for(let y of [.18,.95,1.61,3.74])box(rack,y,-1.14,2.42,.105,.84,oak);
  box(rack,3.86,-1.15,2.58,.14,.93,cream);beam([rack-1.07,3.40,-.99],[rack+1.07,3.40,-.99],.038,gold);
  function shirt(x,color,i){
    hoop(x,3.36,-.98,.068,.015,gold);beam([x-.21,3.10,-.98],[x,3.29,-.98],.021,wood);beam([x,3.29,-.98],[x+.21,3.10,-.98],.021,wood);
    let fabric=standard(color), bottom=1.94+.12*(i%2),outline=new T.Shape();
    [[-.09,3.18],[-.20,3.12],[-.34,2.88],[-.22,2.79],[-.16,2.87],[-.20,bottom],[.20,bottom],[.16,2.87],[.22,2.79],[.34,2.88],[.20,3.12],[.09,3.18],[0,3.10],[-.09,3.18]].forEach(([a,b],k)=>k?outline.lineTo(a,b):outline.moveTo(a,b));
    let coat=mesh(new T.ExtrudeGeometry(outline,{depth:.09,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.025,bevelThickness:.03}),fabric,x,0,-1.03+i*.045);coat.rotation.y=-.15;
    beam([x-.07,3.16,-.85+i*.04],[x,3.02,-.85+i*.04],.018,cream);beam([x+.07,3.16,-.85+i*.04],[x,3.02,-.85+i*.04],.018,cream);
    for(let j=0;j<3;j++)ball(x,2.90-j*.25,-.83+i*.04,.019,.019,.01,gold);
  }
  ['#7197af','#f3cf94','#bd7c77','#438782'].forEach((c,i)=>shirt(rack-.73+i*.48,c,i));
  for(let s=0;s<2;s++){let x=rack-.58+s*1.11;box(x,1.19,-1.12,.72,.35,.57,standard(s?'#d3b084':'#96b5b1'));box(x,1.38,-1.12,.75,.065,.60,cream);box(x,1.21,-.825,.23,.095,.01,gold);}
  for(let i=0;i<6;i++){let x=rack-.88+i*.34;ball(x,.38,-1.03,.138,.136,.253,standard(i<2?'#546888':i<4?'#a76f52':'#8da69e'));ball(x,.315,-.92,.145,.048,.235,cream);}
  plant(rack-.73,3.92,-1.13,.53);tube(rack+.49,4.08,-1.15,.30,.29,.28,standard('#a87777'));tube(rack+.49,4.24,-1.15,.32,.32,.065,cream);
  // Observatory portal: dark enamel, a live spiral, orbiting brass stars.
  const gateX=6.62,gateY=2.48,radius=.77;
  tube(gateX,.13,-.76,.78,.88,.26,standard('#596273'));tube(gateX,.30,-.8,.65,.73,.12,gold);
  for(const s of [-1,1]){box(gateX+s*.52,.88,-1.03,.13,1.21,.22,navy);ball(gateX+s*.52,1.48,-1.03,.102,.102,.102,gold);}
  ball(gateX,gateY,-1.18,radius*1.13,radius*1.23,.15,navy);hoop(gateX,gateY,-.97,radius,.067,gold);
  const spiral=canvas(384,384,(c,w,h)=>{
    c.translate(w/2,h/2);let g=c.createRadialGradient(0,0,5,0,0,w/2);g.addColorStop(0,'#100f27');g.addColorStop(.55,'#393660');g.addColorStop(.8,'#517899');g.addColorStop(1,'#80d8d6');c.fillStyle=g;c.beginPath();c.arc(0,0,w/2,0,tau);c.fill();
    let random=seeded(66);for(let i=0;i<150;i++){let a=random()*tau,r=Math.sqrt(random())*(w/2-4);c.fillStyle=i%6?'#b3dddf':'#ffe4a3';c.globalAlpha=.25+random()*.62;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,random()*1.7+.3,0,tau);c.fill();}
    for(let j=0;j<8;j++){c.strokeStyle=j%2?'#a3e8e0':'#bca7df';c.globalAlpha=.3;c.lineWidth=2+j%3;c.beginPath();for(let i=0;i<=110;i++){let t=i/110,r=20+160*t,a=t*2.8+j*tau/8;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.stroke();}
  });
  const vortex=rect(gateX,gateY,-.99,1.51,1.51,new T.MeshBasicMaterial({map:spiral,transparent:true,depthWrite:false}),movable);
  function star(x,y,z,r,mat,parent=room){let a=new T.Shape();for(let i=0;i<8;i++){let az=i*Math.PI/4,sz=i%2?r*.28:r;let xx=Math.cos(az)*sz,yy=Math.sin(az)*sz*(i%2?1:1.32);i?a.lineTo(xx,yy):a.moveTo(xx,yy);}a.closePath();return mesh(new T.ShapeGeometry(a),mat,x,y,z,parent);}
  let constellation=new T.Group();constellation.position.set(gateX,gateY,-.86);movable.add(constellation);
  for(let i=0;i<8;i++){let a=i*tau/8;star(.78*Math.cos(a),.78*Math.sin(a),0,i%2?.032:.065,gold,constellation);}
  // Frieze, overhead string lights, and small hand-painted collector's map.
  for(let i=0;i<26;i++){let x=-3.3+i*.47,y=5.94+.12*Math.cos(x*.9);beam([x,y,-1.58],[x+.47,5.94+.12*Math.cos((x+.47)*.9),-1.58],.013,dark);if(i%2===0){beam([x,y,-1.58],[x,y-.10,-1.58],.012,dark);ball(x,y-.13,-1.57,.048,.07,.048,new T.MeshBasicMaterial({color:'#ffe6a7'}));}}
  const art=canvas(448,280,(c,w,h)=>{c.fillStyle='#42677a';c.fillRect(0,0,w,h);c.strokeStyle='#caae77';c.lineWidth=2;c.strokeRect(10,10,w-20,h-20);c.strokeRect(15,15,w-30,h-30);c.translate(w*.5,h*.50);for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,0,52+j*25,52+j*9,j*.51,0,tau);c.stroke();}for(let i=0;i<30;i++){let x=(rnd()-.5)*w*.85,y=(rnd()-.5)*h*.80;c.fillStyle='#fcde9e';c.fillRect(x,y,2.2,2.2);}c.fillStyle='#f1c87e';c.beginPath();c.arc(0,0,14,0,tau);c.fill();});
  box(5.68,4.97,-1.70,2.36,1.28,.16,wood);rect(5.68,4.97,-1.605,2.21,1.14,new T.MeshBasicMaterial({map:art}));
  // Paper spines, gilt decoration, and a tiny clock give the desk its own scale.
  ['#587e8a','#d59879','#839a85','#e2c18b'].forEach((c,i)=>{
    let x=-1.48+i*.112,h=.37+(i%3)*.096;
    box(x,1.47+h/2,-.99,.098,h,.26,standard(c));
    for(const v of [.16,.74])box(x,1.47+h*v,-.855,.078,.021,.012,gold);
  });
  const clockX=1.65,clockY=4.68;
  // Above the portrait the clock is mounted on a narrow timber mullion.
  box(clockX,4.71,-1.56,.18,1.35,.18,wood);
  ball(clockX,clockY,-1.39,.294,.294,.075,wood);ball(clockX,clockY,-1.30,.247,.247,.024,cream);
  hoop(clockX,clockY,-1.272,.245,.012,gold);
  for(let i=0;i<12;i++){let a=i*tau/12;ball(clockX+.204*Math.sin(a),clockY+.204*Math.cos(a),-1.27,.012,.014,.009,dark);}
  beam([clockX,clockY,-1.25],[clockX-.088,clockY+.072,-1.25],.011,ink);beam([clockX,clockY,-1.25],[clockX+.025,clockY+.16,-1.25],.009,ink);
  // Window-shaped light and contact shadows are baked onto floor cards.
  const daylight=canvas(440,400,(c,w,h)=>{
    c.save();c.transform(1,-.16,.28,1,-31,44);for(let x=0;x<3;x++)for(let y=0;y<2;y++){
      let g=c.createLinearGradient(0,y*120,0,y*120+112);g.addColorStop(0,'rgba(255,226,154,.27)');g.addColorStop(1,'rgba(255,230,171,.08)');c.fillStyle=g;c.fillRect(29+x*99,20+y*125,93,117);
    }c.restore();
  });
  horizontal(-.20,1.77,4.55,3.60,new T.MeshBasicMaterial({map:daylight,transparent:true,depthWrite:false}),.021);
  const shadowTex=canvas(128,128,(c,w,h)=>{let g=c.createRadialGradient(64,64,3,64,64,63);g.addColorStop(0,'rgba(62,40,42,.29)');g.addColorStop(1,'rgba(62,40,42,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});
  const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
  horizontal(-.40,-.42,3.92,1.85,shadowMat,.025);horizontal(4.56,-.69,2.9,1.6,shadowMat,.025);horizontal(6.62,-.65,2.14,1.65,shadowMat,.025);
  // Batch the static model by material to keep mobile draw calls modest.
  const geometryByMaterial=new Map();
  room.updateMatrixWorld(true);
  for(const m of room.children.slice()){if(!m.isMesh)continue;let key=m.material;if(!geometryByMaterial.has(key))geometryByMaterial.set(key,{positions:[],normals:[],uvs:[]});let data=geometryByMaterial.get(key);
    let geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrixWorld);let pos=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++){data.positions.push(pos.getX(i),pos.getY(i),pos.getZ(i));data.normals.push(n?n.getX(i):0,n?n.getY(i):0,n?n.getZ(i):1);data.uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);}geo.dispose();room.remove(m);
  }
  for(const [mat,d] of geometryByMaterial){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(d.positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(d.normals,3));geo.setAttribute('uv',new T.Float32BufferAttribute(d.uvs,2));room.add(new T.Mesh(geo,mat));}
  const weatherMat=new T.MeshBasicMaterial({color:'#f6bd85',side:T.DoubleSide}),weather=new T.InstancedMesh(new T.CircleGeometry(1,7),weatherMat,26),dummy=new T.Object3D();scene.add(weather);
  const flakes=Array.from({length:26},()=>[rnd(),rnd(),rnd(),rnd()]);
  let active='autumn',lastTime=0;
  const requestedViews=new Set();
  function setSeason(id){active=skyThemes[id]?id:'autumn';if(!seasonTex[active])seasonTex[active]=viewTexture(active);skyMaterial.map=seasonTex[active];skyMaterial.needsUpdate=true;
    if(!requestedViews.has(active)){
      const season=active, url=window.CLEVIMO_SEASON_VIEWS?.[season] || ('studio/view-'+season+'.webp');
      requestedViews.add(season);
      new T.TextureLoader().load(url, texture=>{
        if(T.SRGBColorSpace)texture.colorSpace=T.SRGBColorSpace;
        const previous=seasonTex[season];
        seasonTex[season]=texture;
        if(active===season){skyMaterial.map=texture;skyMaterial.needsUpdate=true;}
        previous.dispose();
      },undefined,()=>{requestedViews.delete(season);});
    }
    weatherMat.color.set({winter:'#fffaf0',autumn:'#efaa64',summer:'#fff2a2',spring:'#ffd2cf'}[active]);}
  function update(time,reduceMotion){
    const t=reduceMotion?0:time;
    vortex.rotation.z=t*.17;constellation.rotation.z=-t*.09;
    if(t===lastTime&&weather.userData.ready)return;lastTime=t;weather.userData.ready=true;
    flakes.forEach(([u,v,s,a],i)=>{const speed=active==='summer'?.037:.09;let f=(v+t*speed*(.55+s))%1;
      let x=wx-ww*.48+((u+.018*Math.sin(t*.7+a*10)+1)%1)*ww*.96;
      let y=2.38+(active==='summer'?f:1-f)*2.85,sz=.012+.019*s;dummy.position.set(x,y,-1.775);dummy.rotation.set(0,0,t*.55+a*7);dummy.scale.set(sz*(active==='winter'?1:1.5),sz*(active==='summer'?.85:.82),1);dummy.updateMatrix();weather.setMatrixAt(i,dummy.matrix);});weather.instanceMatrix.needsUpdate=true;
  }
  setSeason(active);update(0,false);
  return {setSeason,update,anchors:{plan:V(-.74,1.64,-.18),coins:V(1.06,1.92,-.75),coffee:V(.59,1.70,-.13),profile:V(1.55,2.55,-.81),wardrobe:V(4.51,3.03,-.67),accessory:V(4.84,1.41,-.66),shoes:V(4.28,.51,-.64),portal:V(gateX,gateY,-.83)}};
}

