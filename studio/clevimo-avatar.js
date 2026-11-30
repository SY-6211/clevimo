/* Clevimo articulated studio figurine. Units are metres; front is +Z. */
function createClevimoAvatar(THREE, options = {}) {
  const group = new THREE.Group();
  const puppet = new THREE.Group();
  group.add(puppet);
  const looks = {gender:'female', outfit:'studio', accessory:'pin', shoes:'sneakers', ...options};
  const materials = new Map();
  const geometry = new Set(), textures = new Set();
  let rig;
  function mat(color, metalness = 0) {
    const key = color + '/' + metalness;
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({color, roughness:metalness ? .35 : .72, metalness}));
    return materials.get(key);
  }
  function joint(parent,x=0,y=0,z=0) {
    const node = new THREE.Group(); node.position.set(x,y,z); parent.add(node); return node;
  }
  const unit = new THREE.SphereGeometry(1,24,18);
  function mesh(parent,geo,material,x,y,z) {
    if (geo !== unit) geometry.add(geo);
    const obj = new THREE.Mesh(geo, material);
    obj.castShadow=true; obj.position.set(x,y,z); parent.add(obj); return obj;
  }
  function orb(parent,x,y,z,sx,sy,sz,col,m=0) {
    const obj=mesh(parent,unit,mat(col,m),x,y,z); obj.scale.set(sx,sy,sz); return obj;
  }
  function cone(parent,x,y,z,rb,rt,h,col,depth=.74,segments=28) {
    const obj=mesh(parent,new THREE.CylinderGeometry(rt,rb,h,segments),mat(col),x,y,z);
    obj.scale.z=depth; return obj;
  }
  // A tapered oval sweep gives strands, folded cloth, and seams soft sculpted tips.
  function sweep(parent,points,widths,col,depth=.64) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const positions=[], indices=[], slices=(points.length-1)*5, sides=10;
    const v=new THREE.Vector3(), tangent=new THREE.Vector3(), axis=new THREE.Vector3(), binormal=new THREE.Vector3();
    for(let i=0;i<=slices;i++) {
      const t=i/slices;
      curve.getPoint(t,v); curve.getTangent(t,tangent);
      const f=t*(widths.length-1), lo=Math.floor(f), w=THREE.MathUtils.lerp(widths[lo],widths[Math.min(lo+1,widths.length-1)],f-lo);
      axis.set(0,0,1).cross(tangent);
      if(axis.lengthSq()<.00001) axis.set(1,0,0);
      axis.normalize(); binormal.crossVectors(tangent,axis).normalize();
      for(let j=0;j<sides;j++) {
        const a=j*2*Math.PI/sides;
        const pt=v.clone().addScaledVector(axis,Math.max(.001,w)*Math.cos(a)).addScaledVector(binormal,Math.max(.001,w)*depth*Math.sin(a));
        positions.push(pt.x,pt.y,pt.z);
        if(i<slices) {const k=i*sides+j,n=i*sides+(j+1)%sides;indices.push(k,n,k+sides,n,n+sides,k+sides);}
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
    return mesh(parent,g,mat(col),0,0,0);
  }
  function arrow(parent,x,y,z,scale) {
    const s=new THREE.Shape();
    s.moveTo(-.72,-.52);s.lineTo(.18,.38);s.lineTo(-.06,.40);s.lineTo(.05,.65);s.lineTo(.77,.72);s.lineTo(.70,.02);s.lineTo(.48,-.09);s.lineTo(.46,.16);s.lineTo(-.46,-.73);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});
    const obj=mesh(parent,g,mat('#ffc04a',.48),x,y,z);obj.scale.setScalar(scale);return obj;
  }
  function paintFace(female,closed) {
    const c=document.createElement('canvas'); c.width=640;c.height=480;
    const p=c.getContext('2d');
    function line(points,color,width) {p.beginPath();p.moveTo(points[0],points[1]);p.bezierCurveTo(...points.slice(2));p.strokeStyle=color;p.lineWidth=width;p.lineCap='round';p.stroke();}
    function oval(x,y,rx,ry,col) {p.fillStyle=col;p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fill();}
    for(const side of [-1,1]) {
      p.save();p.translate(320+side*126,224);p.scale(side,1);
      const blush=p.createRadialGradient(42,60,1,42,60,58);blush.addColorStop(0,'rgba(247,115,120,.42)');blush.addColorStop(1,'rgba(247,130,130,0)');
      p.fillStyle=blush;p.fillRect(-20,0,125,124);
      line([-45,-60,-20,-79,10,-78,43,-62],female?'#5b4b60':'#4b3836',female?8:11);
      if(closed) {line([-54,10,-28,30,19,29,58,-3],'#362e40',7);}
      else {
        p.save();p.beginPath();p.moveTo(-54,10);p.bezierCurveTo(-40,-42,27,-55,58,-15);p.bezierCurveTo(53,38,2,48,-37,29);p.closePath();p.fillStyle='#fff8ed';p.fill();p.clip();
        oval(2,0,39,48,'#243b53');
        const iris=p.createLinearGradient(0,-34,0,38);iris.addColorStop(0,'#203954');iris.addColorStop(.6,female?'#28828f':'#418695');iris.addColorStop(1,'#b6efdb');oval(2,2,33,42,iris);
        oval(2,-2,16,28,'#233d51');oval(-10,-17,11,13,'#fffef1');oval(15,14,5,5,'#cffff4');
        line([-21,30,-10,39,11,38,21,29],'#b6ffdc',3);p.restore();
        line([-54,10,-44,-39,18,-50,60,-14],'#302f40',female?10:9);
        line([22,33,35,30,51,22,57,10],'#805a5b',3);
        if(female)line([49,-20,60,-22,65,-24,67,-30],'#302f40',6);
      }
      p.restore();
    }
    line([313,274,314,278,320,279,325,274],'#ce8b79',4);
    line([294,322,306,335,328,335,348,317],'#a35d61',6);
    const tex=new THREE.CanvasTexture(c); if(THREE.SRGBColorSpace) tex.colorSpace=THREE.SRGBColorSpace;
    textures.add(tex);return tex;
  }
  
  function face(parent,female) {
    const xyz=[],uv=[],ids=[],nx=32,ny=18;
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,lon=(u-.5)*2.17,lat=(v-.5)*1.78-.045;
      xyz.push(.397*Math.sin(lon)*Math.cos(lat),.389*Math.sin(lat),.347*Math.cos(lon)*Math.cos(lat));
      uv.push(u,v);
      if(j<ny && i<nx){const a=j*(nx+1)+i;ids.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ids);geo.computeVertexNormals();
    const normal=paintFace(female,false), blink=paintFace(female,true);
    const material=new THREE.MeshBasicMaterial({map:normal,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    const o=mesh(parent,geo,material,0,0,.001);o.castShadow=false;
    return {material,normal,blink};
  }
  function clearLook(){
    if(rig) rig.eyes.material.dispose();
    puppet.clear();for(const g of geometry)g.dispose();geometry.clear();for(const t of textures)t.dispose();textures.clear();
  }
  function build(){
    clearLook();
    const female=looks.gender==='female',dino=looks.outfit==='dino',trail=looks.outfit==='trail';
    const skin='#ffd7b9', blue='#72ccea',navy='#243d54',cream='#fff0d5';
    const fabric=dino?'#48bbad':trail?'#eea34b':female?'#71c6d5':'#638fb4';
    const hair=female?'#325668':'#4e4346', hairLight=female?'#497287':'#745956';
    const body=joint(puppet),head=joint(body,0,1.55,0),arms=[],legs=[];
    orb(head,0,0,0,.393,.383,.343,skin);
    for(const s of [-1,1]){orb(head,s*.374,-.055,0,.066,.085,.052,skin);orb(head,s*.405,-.064,.033,.025,.044,.022,'#eaa892');}
    const eyes=face(head,female);
    const crown=mesh(head,new THREE.SphereGeometry(1,32,20,0,Math.PI*2,0,1.22),mat(hair),0,.012,-.006);
    crown.scale.set(.416,.406,.357);
    orb(head,0,.01,-.121,.396,.375,.268,hair);
    for(const s of [-1,1]) {
      sweep(head,[[s*.24,.245,.14],[s*.36,.12,.12],[s*.378,-.05,.105],[s*.36,-.16,.12]],[.075,.081,.052,.002],hair);
      if(female){const knot=orb(head,s*.322,-.075,-.17,.085,.09,.085,blue);knot.rotation.z=s*.18;
        sweep(head,[[s*.33,-.10,-.19],[s*.43,-.23,-.15],[s*.48,-.34,-.11],[s*.45,-.42,-.05]],[.088,.10,.071,.004],hairLight);
      }else sweep(head,[[s*.20,.10,-.17],[s*.35,-.03,-.15],[s*.42,-.11,-.10]],[.11,.077,.002],hairLight);
    }
    // Individual locks grow from the same side part and turn away from the eyes.
    const fringe=[
      [[-.13,.31,.105],[-.23,.245,.229],[-.30,.15,.243],[-.34,.02,.219]],
      [[-.06,.34,.12],[-.13,.274,.254],[-.21,.18,.290],[-.25,.098,.278]],
      [[.04,.35,.115],[-.01,.279,.260],[-.09,.195,.311],[-.16,.12,.304]],
      [[.09,.34,.10],[.128,.285,.241],[.17,.192,.294],[.235,.12,.287]],
      [[.12,.33,.084],[.23,.24,.232],[.30,.15,.232],[.33,.05,.210]]
    ];
    fringe.forEach((pts,i)=>sweep(head,pts,[.055,.10,.064,.002],i===2?hairLight:hair,.42));
    if(!female && !dino){
      sweep(head,[[-.04,.30,.12],[-.18,.34,.14],[-.31,.28,.19],[-.355,.23,.16]],[.079,.105,.07,.002],hairLight,.48);
      sweep(head,[[-.07,.34,.09],[-.18,.384,.075],[-.274,.35,.065]],[.059,.057,.002],hair,.50);
    }
    if(!dino){
      sweep(head,[[.04,.358,-.06],[.052,.421,-.043],[.115,.45,-.035],[.145,.424,-.013]],[.036,.03,.014,.002],hairLight);
      if(female)arrow(head,.301,.146,.236,.055);
    }else{
      const hood=mesh(head,new THREE.SphereGeometry(1,32,20,0,Math.PI*2,0,1.14),mat(fabric),0,.055,-.035); hood.scale.set(.46,.438,.406);
      orb(head,0,.264,.284,.386,.122,.200,'#257e76');
      orb(head,0,.296,.298,.388,.129,.214,'#80d9ad');
      for (const s of [-1,1]){
        sweep(head,[[s*.277,.295,.09],[s*.396,.163,.115],[s*.415,-.012,.09],[s*.361,-.205,.067]],[.089,.112,.096,.038],fabric,.92);
        orb(head,s*.210,.437,.171,.102,.118,.101,fabric);
        orb(head,s*.210,.450,.241,.068,.076,.048,'#fff5ce');
        orb(head,s*.207,.447,.279,.042,.052,.021,'#203e44');
        orb(head,s*.197,.467,.299,.013,.016,.008,'#fffaf1');
        orb(head,s*.14,.331,.493,.025,.018,.012,'#327b70');
        cone(head,s*.260,.191,.405,.002,.044,.108,'#fff3da',.69);
        cone(head,s*.117,.187,.455,.002,.043,.114,'#fff3da',.68);
      }
      for(let i=0;i<3;i++){
        const fin=cone(head,.029*i,.53-i*.083,-.075-i*.104,.065,0,.14,'#f8b653',.78);
        fin.rotation.z=-.18;fin.rotation.x=-.22-i*.17;
      }
    }
    orb(body,0,1.195,0,.101,.126,.102,skin);
    cone(body,0,.93,0,.205,.184,.45,fabric);
    orb(body,0,1.077,0,.213,.14,.157,fabric);
    cone(body,0,.729,0,.210,.207,.055,dino?'#72cfbb':navy);
    if(female && !dino){cone(body,0,.632,0,.252,.175,.202,trail?'#785349':'#344e66');cone(body,0,.540,0,.253,.247,.019,cream);}
    if(dino){
      orb(body,0,.875,-.005,.222,.274,.174,fabric);
      orb(body,0,.899,.131,.148,.203,.064,'#d1edc4');
      sweep(body,[[.069,.735,-.106],[.197,.60,-.17],[.343,.546,-.186],[.477,.588,-.162],[.573,.72,-.136]],[.148,.142,.106,.066,.004],fabric,.88);
      for(let i=0;i<3;i++){
        const fin=cone(body,.224+i*.119,.715-i*.013,-.164,.044-i*.007,0,.09-i*.01,'#f4b653',.74);
        fin.rotation.z=-.22+i*.08;
      }
    }
    else{
      for(const s of [-1,1]) sweep(body,[[s*.14,1.159,.063],[s*.091,1.112,.138],[s*.045,1.053,.151],[0,1.086,.155]],[.033,.045,.030,.005],cream,.32);
      sweep(body,[[0,.74,.158],[0,.9,.145],[0,1.077,.145]],[.007,.007,.007],cream);
      for(const s of [-1,1])sweep(body,[[s*.149,.874,.101],[s*.107,.846,.132],[s*.083,.833,.137]],[.008,.008,.006],cream);
    }
    if(trail) {
      const scarf=orb(body,0,1.167,-.006,.179,.074,.152,'#426f77');
      scarf.rotation.z=-.08;
      sweep(body,[[.075,1.16,.112],[.112,1.086,.155],[.144,.996,.139],[.162,.941,.14]],[.046,.052,.047,.033],'#426f77',.32);
      for(const side of [-1,1]) {
        orb(body,side*.194,1.093,-.009,.104,.084,.114,'#cf8249');
        orb(body,side*.125,.87,.114,.044,.047,.022,'#d9894c');
      }
    }
    if(!trail && !dino){
      for(const s of [-1,1])sweep(body,[[s*.123,1.147,.089],[s*.094,1.066,.157],[s*.062,.990,.16],[s*.049,.968,.169]],[.016,.017,.016,.012],'#297d9b',.4);
    }
    orb(body,-.071,.975,.176,.061,.063,.014,'#164e68');
    arrow(body,-.071,.975,.196,.061);
    if(looks.accessory==='satchel'){
      sweep(body,[[.153,1.16,.065],[.092,1.036,.171],[-.04,.93,.176],[-.174,.817,.11]],[.026,.026,.027,.025],navy,.35);
      orb(body,-.179,.797,.096,.092,.079,.054,'#ac6d48');orb(body,-.18,.822,.132,.089,.039,.027,'#cf9262');orb(body,-.176,.813,.156,.015,.015,.008,'#f9c565',.3);
    }
    for(const s of [-1,1]){
      const arm=joint(body,s*.183,1.082,0);arm.rotation.z=s*.14;arms.push(arm);
      orb(arm,s*.031,-.119,0,.082,.169,.078,fabric);
      if(dino)orb(arm,s*.039,-.196,.004,.088,.09,.084,fabric);
      cone(arm,s*.044,-.235,.002,.071,.075,.054,dino?'#b2e3c5':cream,.94);
      orb(arm,s*.048,-.297,.012,.056,.077,.049,skin);
      orb(arm,s*.011,-.287,.049,.026,.045,.022,skin);
      const leg=joint(body,s*.103,.69,0);legs.push(leg);
      cone(leg,0,-.111,0,.09,.105,female && !dino ? .175 : .24,dino?fabric:navy,.84);
      if(dino){orb(leg,0,-.231,0,.093,.17,.086,fabric);cone(leg,0,-.39,0,.077,.087,.12,'#70c8ac',.95);}
      orb(leg,0,-.315,0,.071,.165,.062,dino?fabric:trail||female?skin:'#43586a');
      cone(leg,0,-.447,0,.069,.073,.13,dino?'#70c8ac':cream,.90);
      const boot=looks.shoes==='boots', shoe=boot?'#9c6745':navy;
      if(boot)cone(leg,0,-.48,-.002,.088,.08,.156,shoe,.89);
      orb(leg,0,-.573,.036,.099,.090,.144,shoe);
      orb(leg,0,-.635,.043,.104,.035,.147,cream);
      orb(leg,0,-.585,.131,.087,.045,.061,boot?'#bb8253':'#83cede');
      for(let j=0;j<2;j++)sweep(leg,[[-.044,-.524-j*.021,.086+j*.016],[0,-.515-j*.021,.102+j*.016],[.044,-.524-j*.021,.086+j*.016]],[.006,.006,.006],cream);
    }
    rig={body,head,arms,legs,eyes};
  }
  function setLook(partial={}) {
    let changed=!rig;
    for(const k of ['gender','outfit','accessory','shoes']) if(partial[k] && partial[k]!==looks[k]){looks[k]=partial[k];changed=true;}
    if(changed)build();
  }
  function update(t,{walk=0}={}) {
    const w=Math.max(0,Math.min(1,Number(walk)||0)),stride=Math.sin(t*9);
    rig.body.position.y=.008*Math.sin(t*2.5)+Math.abs(stride)*.041*w;
    rig.head.rotation.z=Math.sin(t*1.7)*.018;
    rig.head.rotation.y=Math.sin(t*.83)*.051;
    for(let i=0;i<2;i++){const s=i?1:-1;rig.legs[i].rotation.x=s*stride*w*.53;rig.arms[i].rotation.x=-s*stride*w*.43-.045;rig.arms[i].rotation.z=s*(.14+Math.sin(t*2.5)*.015);}
    const phase=t%4.65;rig.eyes.material.map=phase>4.45 && phase<4.60 ? rig.eyes.blink : rig.eyes.normal;
  }
  build();
  return {group,setLook,update,dispose(){clearLook();unit.dispose();for(const m of materials.values())m.dispose();group.removeFromParent();}};
}
globalThis.createClevimoAvatar = createClevimoAvatar;
