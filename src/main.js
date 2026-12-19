import * as THREE from 'three';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080b16);
scene.fog = new THREE.Fog(0x080b16, 15, 42);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 5.1, 12.8);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.querySelector('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9eafff, 0x14101f, 2.0));
const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
keyLight.position.set(-4, 9, 6); keyLight.castShadow = true; keyLight.shadow.mapSize.set(2048,2048); scene.add(keyLight);
const rim = new THREE.PointLight(0xb8ff39, 42, 18); rim.position.set(-5,4,-2); scene.add(rim);
const pink = new THREE.PointLight(0xff347c, 38, 18); pink.position.set(5,4,-2); scene.add(pink);

const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 80), new THREE.MeshStandardMaterial({color:0x171b2c, roughness:.78, metalness:.25}));
floor.rotation.x=-Math.PI/2; floor.position.y=-.04; floor.receiveShadow=true; scene.add(floor);
const grid = new THREE.GridHelper(30, 30, 0x526078, 0x283044); grid.position.y=.005; scene.add(grid);
const ringMat = new THREE.MeshBasicMaterial({color:0x9abf51, transparent:true, opacity:.5});
for(let r=4.8;r<=8;r+=3.2){const ring=new THREE.Mesh(new THREE.RingGeometry(r-.018,r+.018,96),ringMat);ring.rotation.x=-Math.PI/2;ring.position.y=.015;scene.add(ring);}
function pillar(x,z,color){const p=new THREE.Mesh(new THREE.CylinderGeometry(.22,.35,5.4,8),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.35,metalness:.7,roughness:.3}));p.position.set(x,2.7,z);p.castShadow=true;scene.add(p);const glow=new THREE.PointLight(color,7,7);glow.position.set(x,4.7,z);scene.add(glow);}
pillar(-8,-5,0x8ab52e);pillar(8,-5,0xe63870);pillar(-8,5,0x263e69);pillar(8,5,0x263e69);

function mat(color, metalness=.15, roughness=.45, emissive=0x000000){return new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:.35});}
function makeFighter(name, primary, accent, x, isPlayer){
  const root=new THREE.Group(); root.position.set(x,0,0); scene.add(root);
  const body=new THREE.Group(); body.position.y=0; root.add(body);
  const skin=mat(isPlayer?0xc58e78:0xd5a18c,.05,.58), suit=mat(primary,.55,.3), dark=mat(0x111522,.55,.38), glow=mat(accent,.3,.25,accent);
  const sphere=(parent,r,m,pos,scale=[1,1,1])=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),m);o.position.set(...pos);o.scale.set(...scale);o.castShadow=true;parent.add(o);return o;};
  const capsule=(parent,rad,len,m,pos)=>{const o=new THREE.Mesh(new THREE.CapsuleGeometry(rad,len,5,12),m);o.position.set(...pos);o.castShadow=true;parent.add(o);return o;};
  // torso, waist and head
  capsule(body,.48,.72,suit,[0,1.65,0]);
  sphere(body,.43,dark,[0,1.17,0],[1.05,.35,.72]);
  sphere(body,.32,skin,[0,2.35,0],[.92,1.08,.82]);
  // anime hair / crest
  const hair=sphere(body,.34,dark,[0,2.67,-.015],[1.05,.55,1]);
  for(let i=0;i<5;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.12,.38,7),suit);spike.position.set((i-2)*.13,2.91,-.02);spike.rotation.z=(i-2)*-.18;spike.castShadow=true;body.add(spike);}
  // eyes and face accents
  for(const s of [-1,1]){sphere(body,.045,glow,[s*.13,2.42,.275],[1,.6,.45]);}
  const chest=sphere(body,.17,glow,[0,1.78,.43],[1.1,1.25,.25]);
  // shoulders and articulated arms
  const arms=[], legs=[];
  for(const s of [-1,1]){
    sphere(body,.25,suit,[s*.57,1.95,0],[1.15,1,.95]);
    const arm=new THREE.Group();arm.position.set(s*.62,1.85,0);body.add(arm);
    capsule(arm,.17,.48,suit,[s*.04,-.34,0]);sphere(arm,.18,dark,[s*.04,-.68,.02]);
    sphere(arm,.19,glow,[s*.04,-.69,.1],[1,1,.6]);arms.push(arm);
    const leg=new THREE.Group();leg.position.set(s*.23,1.02,0);body.add(leg);
    capsule(leg,.22,.55,dark,[0,-.38,0]);capsule(leg,.18,.42,suit,[0,-.82,.03]);
    sphere(leg,.23,glow,[0,-1.03,.16],[1,.55,1.5]);legs.push(leg);
  }
  // back fins
  for(let s of [-1,1]){const fin=new THREE.Mesh(new THREE.ConeGeometry(.15,.65,5),glow);fin.position.set(s*.32,1.85,-.34);fin.rotation.z=s*-.5;body.add(fin);}
  root.userData={name,body,arms,legs,glow,primary,accent,health:100,meter:0,stun:0,attack:0,attackType:'',cooldown:0,block:false,walk:0,isPlayer};
  return root;
}
const player=makeFighter('VEX',0x202a3c,0xb8ff39,-2.1,true);
const enemy=makeFighter('KAIRA',0x421a35,0xff4d85,2.1,false);
player.rotation.y=.25; enemy.rotation.y=-Math.PI+.25;

const particles=[];
function burst(pos,color,count=18){for(let i=0;i<count;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.045+Math.random()*.035,6,6),new THREE.MeshBasicMaterial({color,transparent:true}));m.position.copy(pos);scene.add(m);particles.push({mesh:m,vel:new THREE.Vector3((Math.random()-.5)*5,Math.random()*4,(Math.random()-.5)*4),life:.5+Math.random()*.45});}}
const keys={};let running=false,paused=false,gameOver=false,timeLeft=99,last=0,playerHitCooldown=0,enemyThink=0;
const $=s=>document.querySelector(s);
const setFeed=t=>$('#moveFeed').innerHTML=`SYSTEM <span>—</span> ${t}`;
function healthUI(){ $('#playerHealth').style.width=player.userData.health+'%';$('#enemyHealth').style.width=enemy.userData.health+'%';$('#playerMeter').style.width=player.userData.meter+'%';$('#enemyMeter').style.width=enemy.userData.meter+'%';}
function hit(attacker,defender,damage,type){
  const a=attacker.userData,d=defender.userData;if(a.attack>0)return;
  a.attack=.34;a.attackType=type;a.cooldown=type==='special'?1.4:type==='kick'?.65:.42;
  const dist=attacker.position.distanceTo(defender.position);
  if(dist<2.15 && d.stun<=0){
    const blocked=d.block;const dealt=blocked?Math.ceil(damage*.18):damage;
    d.health=Math.max(0,d.health-dealt);d.stun=blocked?.12:.38;a.meter=Math.min(100,a.meter+(blocked?5:12));
    if(d.isPlayer===false){}else d.meter=Math.min(100,d.meter+4);
    const p=defender.position.clone();p.y=1.55;p.z+=.55;burst(p,blocked?0x9eb1cf:(a.isPlayer?0xb8ff39:0xff4d85),blocked?7:20);
    $('#flash').classList.remove('active');void $('#flash').offsetWidth;$('#flash').classList.add('active');
    setFeed(`${a.name} ${type.toUpperCase()} CONNECTED · ${dealt} DAMAGE${blocked?' · BLOCKED':''}`);
    if(d.health<=0)finish(a.isPlayer);
  }else setFeed(`${a.name} ${type.toUpperCase()} · MISS`);
}
function finish(playerWon){gameOver=true;running=false;$('#result').classList.remove('hidden');$('#resultTitle').textContent=playerWon?'VICTORY':'DEFEAT';$('#resultTitle').style.color=playerWon?'#b8ff39':'#ff4d85';$('#resultKicker').textContent=playerWon?'RIVAL DEFEATED':'FIGHTER DOWN';}
function reset(){for(const f of [player,enemy]){const d=f.userData;d.health=100;d.meter=0;d.stun=0;d.attack=0;d.cooldown=0;d.block=false;f.position.x=d.isPlayer?-2.1:2.1;}timeLeft=99;gameOver=false;paused=false;running=true;$('#result').classList.add('hidden');$('#intro').classList.add('hidden');$('#timer').textContent='99';healthUI();setFeed('FIGHT!');}
function attackPlayer(type){if(!running||paused||gameOver)return;const d=player.userData;if(d.cooldown>0)return;if(type==='special'){if(d.meter<35){setFeed('SPECIAL METER NOT READY');return;}d.meter-=35;hit(player,enemy,25,'special');const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.32,1),mat(0xb8ff39,.2,.2,0xb8ff39));orb.position.set(player.position.x,1.8,.4);scene.add(orb);const start=performance.now(),from=orb.position.clone(),to=new THREE.Vector3(enemy.position.x,1.8,.3);const animate=()=>{const t=Math.min(1,(performance.now()-start)/260);orb.position.lerpVectors(from,to,t);if(t<1)requestAnimationFrame(animate);else{burst(to,0xb8ff39,28);scene.remove(orb);}};animate();}else hit(player,enemy,type==='kick'?15:9,type);}
function updateFighter(f,dt,opponent){const d=f.userData;d.cooldown=Math.max(0,d.cooldown-dt);d.stun=Math.max(0,d.stun-dt);d.attack=Math.max(0,d.attack-dt);d.walk*=.88;
  const dir=opponent.position.x-f.position.x;f.rotation.y=dir>0?0:Math.PI;
  d.body.position.y=Math.sin(performance.now()*.006+(d.isPlayer?0:1))*.025;
  const swing=d.attack>0?Math.sin((1-d.attack/.34)*Math.PI):0;
  d.arms[0].rotation.x=-swing*(d.attackType==='kick'?.6:1.65);d.arms[1].rotation.x=-swing*.25;
  d.legs[0].rotation.x=d.attackType==='kick'?swing*1.2:0;d.legs[1].rotation.x=0;
  if(d.stun>0)d.body.rotation.z=Math.sin(performance.now()*.04)*.08;
  else d.body.rotation.z=0;
  if(d.block){d.arms[0].rotation.x=-1.25;d.arms[1].rotation.x=-1.25;d.arms[0].rotation.z=.45;d.arms[1].rotation.z=-.45;}
  else {d.arms[0].rotation.z=0;d.arms[1].rotation.z=0;}
}
function update(dt){
  if(!running||paused)return;
  timeLeft-=dt;if(timeLeft<=0){timeLeft=0;finish(player.userData.health>=enemy.userData.health);}
  $('#timer').textContent=String(Math.ceil(timeLeft)).padStart(2,'0');
  const p=player.userData,e=enemy.userData;
  p.block=!!keys[' ']&&p.stun<=0;
  if(p.stun<=0){
    let move=0;if(keys.a||keys.ArrowLeft)move-=1;if(keys.d||keys.ArrowRight)move+=1;
    player.position.x=THREE.MathUtils.clamp(player.position.x+move*dt*3.5,-5.2,5.2);p.walk=Math.abs(move);
    if(keys.j) {keys.j=false;attackPlayer('punch');}
    if(keys.k) {keys.k=false;attackPlayer('kick');}
    if(keys.l) {keys.l=false;attackPlayer('special');}
  }
  // CPU: approach, defend occasionally, and attack when in range
  enemyThink-=dt;
  const dist=Math.abs(enemy.position.x-player.position.x);
  if(e.stun<=0){
    if(dist>1.65){enemy.position.x+=Math.sign(player.position.x-enemy.position.x)*dt*(1.75+Math.random()*.15);e.block=false;}
    else if(enemyThink<=0){
      if(Math.random()<.22){e.block=true;enemyThink=.65;}
      else{e.block=false;hit(enemy,player,Math.random()<.35?14:8,Math.random()<.35?'kick':'punch');enemyThink=.75+Math.random()*.55;}
    }else if(enemyThink<.25)e.block=Math.random()<.4;
  }
  // Keep fighters inside the ring
  player.position.z=0;enemy.position.z=0;
  updateFighter(player,dt,enemy);updateFighter(enemy,dt,player);
  camera.position.x+=( (player.position.x+enemy.position.x)*.12-camera.position.x)*dt*2;
  camera.lookAt((player.position.x+enemy.position.x)*.12,1.35,0);
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;p.mesh.position.addScaledVector(p.vel,dt);p.vel.y-=dt*5;p.mesh.scale.setScalar(Math.max(0,p.life));if(p.life<=0){scene.remove(p.mesh);p.mesh.material.dispose();particles.splice(i,1);}}
  healthUI();
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000||0,.04);last=now;update(dt);renderer.render(scene,camera);}
requestAnimationFrame(animate);

window.addEventListener('keydown',e=>{const k=e.key===' '? ' ':e.key.length===1?e.key.toLowerCase():e.key;if([' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.preventDefault();keys[k]=true;});
window.addEventListener('keyup',e=>{const k=e.key===' '?' ':e.key.length===1?e.key.toLowerCase():e.key;keys[k]=false;});
document.querySelectorAll('[data-key]').forEach(btn=>{const k=btn.dataset.key;const down=e=>{e.preventDefault();keys[k]=true;};const up=e=>{e.preventDefault();keys[k]=false;};btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointerleave',up);btn.addEventListener('pointercancel',up);});
$('#startBtn').addEventListener('click',reset);$('#rematchBtn').addEventListener('click',reset);
$('#pauseBtn').addEventListener('click',()=>{if(!running)return;paused=!paused;$('#pauseBtn').textContent=paused?'▶':'Ⅱ';setFeed(paused?'GAME PAUSED':'BACK TO COMBAT');});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
healthUI();
