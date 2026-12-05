// Original, synthesized retro sound effects. Sound starts muted.
let audioContext, soundEnabled=false, stepDistance=0;
const soundButton=document.createElement('button');
soundButton.textContent='Sound: off'; soundButton.setAttribute('aria-pressed','false');
soundButton.style.marginTop='8px';
document.getElementById('instructions').after(soundButton);
function tone(frequency, endFrequency, duration, volume, delay=0, type='triangle'){
 if(!soundEnabled || !audioContext || audioContext.state!=='running')return;
 const t=audioContext.currentTime+delay, oscillator=audioContext.createOscillator(), gain=audioContext.createGain();
 oscillator.type=type; oscillator.frequency.setValueAtTime(frequency,t); oscillator.frequency.exponentialRampToValueAtTime(endFrequency,t+duration);
 gain.gain.setValueAtTime(.0001,t); gain.gain.exponentialRampToValueAtTime(volume,t+.008); gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(t); oscillator.stop(t+duration+.01);
}
soundButton.addEventListener('click',async()=>{
 if(soundEnabled){soundEnabled=false; soundButton.textContent='Sound: off'; soundButton.setAttribute('aria-pressed','false'); canvas.focus(); return;}
 try{const Audio=window.AudioContext||window.webkitAudioContext; if(!Audio)return; audioContext ||= new Audio(); await audioContext.resume(); soundEnabled=true; soundButton.textContent='Sound: on'; soundButton.setAttribute('aria-pressed','true'); tone(440,660,.09,.025); }catch(e){soundButton.textContent='Sound unavailable';} canvas.focus();
});
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const prompt = document.getElementById('interaction-prompt');
const dialogue = document.getElementById('dialogue');
const modal = document.getElementById('content-window');
const room = new Image();
room.src = 'room.png';
const player = {x:260,y:270,direction:'down',walk:0,jump:0,moving:false};
const keys = new Set();
// Coordinates are in the 640 x 480 game canvas.
const objects = [
 {id:'art',name:'Creative Corner',x:40,y:4,w:72,h:96,ax:76,ay:155},
 {id:'art',name:'Creative Corner',x:132,y:20,w:60,h:60,ax:162,ay:155},
 {id:'hometown',name:'Look outside',x:224,y:0,w:192,h:120,ax:320,ay:155},
 {id:'projects',name:'Computer',x:420,y:64,w:208,h:176,ax:520,ay:251},
 {id:'about',name:'Photo album',x:36,y:228,w:84,h:136,ax:136,ay:285},
 {id:'experience',name:'Briefcase',x:56,y:372,w:84,h:68,ax:156,ay:404},
 {id:'rowing',name:'Trophy cabinet',x:312,y:320,w:276,h:108,ax:450,ay:304}
];
const obstacles = [{x:420,y:132,w:208,h:108},{x:36,y:228,w:84,h:136},{x:56,y:372,w:84,h:68},{x:312,y:320,w:276,h:108}];
const pages = {"about": ["Photo Album", "<p>A little collection of the people, places, and moments that mean the most to me.</p><p>I love spending time with my family and friends, exploring new places, going on adventures, and appreciating the little things in life.</p><div class=\"gallery\"><a href=\"family.jpg\" target=\"_blank\" rel=\"noopener\"><img src=\"family.jpg\" alt=\"Christmas with family\"></a><a href=\"bike.jpg\" target=\"_blank\" rel=\"noopener\"><img src=\"bike.jpg\" alt=\"Mountain biking\"></a></div>"], "art": ["Creative Corner", "<p>I've always loved making things. Whether I'm painting, sketching, taking photographs or experimenting with a new medium, I enjoy the process of taking an idea and bringing it to life.</p><h3>Painting &amp; Drawing</h3><p>Art gives me the opportunity to slow down, pay attention to details and experiment with different ways of seeing things. I particularly enjoy working with color, perspective and architecture.</p><div class=\"gallery\"><a href=\"sketch.jpg\" target=\"_blank\" rel=\"noopener\"><img src=\"sketch.jpg\" alt=\"Architectural sketch\"></a><a href=\"painting.jpg\" target=\"_blank\" rel=\"noopener\"><img src=\"painting.jpg\" alt=\"Apple painting\"></a></div><h3>Photography</h3><p>I'm drawn to the beauty in everyday moments, especially in nature. I love capturing interesting lighting, landscapes, sunsets and the little details that are easy to overlook.</p><div class=\"gallery\"><a href=\"blossoms.jpg\" target=\"_blank\" rel=\"noopener\"><img src=\"blossoms.jpg\" alt=\"Blossoms against blue sky\"></a><a href=\"mountain.jpg\" target=\"_blank\" rel=\"noopener\"><img src=\"mountain.jpg\" alt=\"Mountain landscape\"></a><a href=\"sunset.jpg\" target=\"_blank\" rel=\"noopener\"><img src=\"sunset.jpg\" alt=\"Sunset and crescent moon\"></a></div><h3>Digital Art</h3><p>More recently, I've been exploring pixel art. The room you're currently exploring was designed and drawn by me, pixel by pixel. It was a fun opportunity to combine my interests in art, design and technology.</p><p>I'm always looking for new creative outlets and opportunities to learn something different.</p>"], "hometown": ["Outside My Window", "<p>I'm from Wilmette, Illinois, a small town just north of Chicago along Lake Michigan. Growing up near the water has been a huge part of my life, from rowing and spending summers at the beach to watching sunsets and biking along the lake.</p><p>No matter where I end up, this little corner of the world will always feel like home.</p>"], "rowing": ["Rowing", "<p>Rowing has been one of the most influential parts of my life. I began rowing at New Trier High School and went on to compete at the Division I level at Columbia University. I am currently taking a gap year and am being recruited to continue my collegiate rowing career at Harvard University in the fall of 2027.</p><p>What I love most about rowing is the process of improvement. There is something incredibly rewarding about working toward a goal that requires patience, discipline and consistency, especially alongside people who share that same commitment.</p><p>Through rowing, I've also discovered how much I enjoy teaching and helping others develop confidence in themselves. Coaching younger athletes has given me an entirely new appreciation for the sport.</p><div class=\"gallery\"><a href=\"rowing.jpg?v=2\" target=\"_blank\" rel=\"noopener\"><img src=\"rowing.jpg?v=2\" alt=\"Columbia rowing\"></a></div><h3>Athletic Background</h3><p><strong>Harvard University – Radcliffe Heavyweight Rowing</strong><br>Prospective recruited transfer athlete | Fall 2027</p><p><strong>Columbia University</strong><br>NCAA Division I Women’s Rowing | 2025–2026</p><p><strong>New Trier High School</strong><br>Women’s Rowing</p><h3>Personal Records</h3><p>2,000 meters — 7:17.7<br>6,000 meters — 23:44.9</p>"], "experience": ["Work Experience", "<p>This past summer, I made it a goal to work as much as possible, take on new responsibilities and gain experience in different environments. I balanced multiple jobs alongside volunteer work, developing my leadership, communication and problem-solving skills.</p><p>Here are some of the roles I took on:</p><h3>New Trier Extension (NTX)</h3><strong>Rowing Coach</strong><ul><li>Coach novice, varsity and adult rowers through on-water and indoor training sessions.</li><li>Lead practices independently and provide individualized technical feedback.</li><li>Help athletes develop confidence, consistency and stronger rowing technique.</li></ul><h3>North Channel Community Rowing (NCCR)</h3><strong>Volunteer Rowing Coach</strong><ul><li>Volunteer with a nonprofit organization dedicated to making rowing accessible to underserved youth.</li><li>Provide opportunities for children who might otherwise lack access to the sport.</li><li>Help young athletes develop technical skills, confidence and a sense of belonging through rowing.</li></ul><h3>Row4All</h3><strong>Youth Rowing Coach</strong><ul><li>Introduce children ages 12–14 to rowing on Lake Michigan.</li><li>Independently lead on-water instruction while prioritizing safety, teamwork and skill development.</li></ul><h3>Minos</h3><strong>Head Hostess</strong><ul><li>Coordinate seating, reservations and guest experiences in a fast-paced restaurant environment.</li><li>Communicate with restaurant staff to maintain efficient service and accommodate guests.</li></ul>"], "projects": ["Technical Projects & Skills", "<p>I'm particularly interested in engineering, design and creative problem-solving. Below are some of my technical skills and projects.</p><h3>Technical Skills</h3><div class=\"tags\"><span>Autodesk Fusion 360 — Proficient</span><span>3D modeling and CAD</span><span>Microsoft Excel — Proficient</span><span>Java</span><span>Object-oriented programming</span><span>HTML, CSS and JavaScript (AI-assisted)</span></div><section class=\"project\"><details><summary>Interactive Personal Website — Personal project</summary><p>Inspired by retro video games, I designed an interactive personal website that allows visitors to explore a virtual room and discover different aspects of my life. I created the original pixel artwork, designed the user experience and used AI assistance to implement the code.</p><h3>Technical skills developed</h3><div class=\"tags\"><span>UI and UX design</span><span>Web development</span><span>Collision detection and interaction logic</span><span>Debugging and iterative testing</span><span>AI-assisted software development</span><span>Digital asset creation</span></div></details></section><section class=\"project\"><details><summary>Agent Survival Simulation — COMS 1004</summary><p>Implemented three behavioral strategies for agents competing to survive in a simulated grid environment. Each agent navigates the grid using a different decision-making strategy while managing its energy and collecting food.</p><div class=\"gallery\"><a href=\"java-simulation-reference.png\" target=\"_blank\" rel=\"noopener\"><img src=\"java-simulation-reference.png\" alt=\"Provided simulation reference\"></a></div><p class=\"muted\">Reference image from the supplied course simulation framework.</p><h3>Technical skills developed</h3><div class=\"tags\"><span>Java interfaces and class implementation</span><span>Algorithmic thinking</span><span>Two-dimensional arrays</span><span>Conditional logic</span><span>Boundary checking</span><span>Simulation-based problem-solving</span></div></details></section><section class=\"project\"><details><summary>Interactive Photo Album — COMS 1004</summary><p>Developed the underlying photo album functionality and used generative AI to create and refine a Java Swing graphical interface. The application supports photo browsing, descriptions and slideshows.</p><div class=\"gallery\"><a href=\"java-album.png\" target=\"_blank\" rel=\"noopener\"><img src=\"java-album.png\" alt=\"Java photo album interface\"></a></div><h3>Technical skills developed</h3><div class=\"tags\"><span>Object-oriented programming</span><span>Java Swing</span><span>GUI design</span><span>File handling</span><span>Event-driven programming</span><span>AI-assisted coding and debugging</span></div></details></section><section class=\"project\"><details><summary>Literary Text Analysis — COMS 1004</summary><p>Analyzed and visualized letter frequencies in Alice’s Adventures in Wonderland and Gadsby, a novel written without the letter E. The resulting graphs demonstrate how computational analysis can reveal patterns within literary texts.</p><div class=\"gallery\"><a href=\"java-alice.png\" target=\"_blank\" rel=\"noopener\"><img src=\"java-alice.png\" alt=\"Alice letter frequencies\"></a><a href=\"java-gadsby.png\" target=\"_blank\" rel=\"noopener\"><img src=\"java-gadsby.png\" alt=\"Gadsby letter frequencies\"></a></div><h3>Technical skills developed</h3><div class=\"tags\"><span>Data processing and visualization</span><span>String manipulation</span><span>Arrays and frequency analysis</span><span>Data normalization</span><span>File input and output</span></div></details></section>"]};
function openPage(id){
 if(!pages[id] || modal.open) return;
 keys.clear();
 document.getElementById('window-title').textContent=pages[id][0];
 document.getElementById('window-content').innerHTML=pages[id][1];
 modal.showModal();
 tone(523,523,.09,.025);tone(659,659,.12,.025,.075);
}
const nav=document.querySelector('nav');
if(nav && !nav.querySelector('[data-open="hometown"]')){
 const b=document.createElement('button');b.dataset.open='hometown';b.textContent='Hometown';nav.append(b);
}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openPage(b.dataset.open)));
document.getElementById('close-window').addEventListener('click',()=>modal.close());
modal.addEventListener('close',()=>{keys.clear();canvas.focus();tone(440,330,.12,.022);});
function nearest(){
 let best=null, distance=46;
 for(const o of objects){const wall=o.y<30; const d=wall?Math.hypot(Math.max(o.x-player.x,0,player.x-o.x-o.w),player.y-155):Math.hypot(Math.max(o.x-player.x,0,player.x-o.x-o.w),Math.max(o.y-player.y,0,player.y-o.y-o.h));if(d<distance){best=o;distance=d;}}
 return best;
}
function interact(){const o=nearest();if(o)openPage(o.id);else if(dialogue)dialogue.textContent='Walk closer to an object, or click it.';}
function jump(){if(!player.jump){player.jump=.001;tone(260,620,.14,.025);}}
function canMove(x,y){
 const r=9;
 return x>=38 && x<=602 && y>=153 && y<=443 && !obstacles.some(o=>x+r>o.x && x-r<o.x+o.w && y+r>o.y && y-r<o.y+o.h);
}
const movement=['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'];
window.addEventListener('keydown',e=>{
 if(modal.open || /INPUT|TEXTAREA|BUTTON/.test(e.target.tagName))return;
 const k=e.key.toLowerCase();
 if(movement.includes(k)){e.preventDefault();keys.add(k);}
 if(k==='e'&&!e.repeat)interact();
 if(k===' '){e.preventDefault();if(!e.repeat)jump();}
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(b=>{
 const k=b.dataset.key.toLowerCase();
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);});
 ['pointerup','pointercancel','lostpointercapture'].forEach(event=>b.addEventListener(event,()=>keys.delete(k)));
});
document.getElementById('interact-button')?.addEventListener('click',interact);
canvas.addEventListener('click',e=>{
 const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*480/r.height;
 canvas.focus();
 if(Math.abs(x-player.x)<18 && y>player.y-48 && y<player.y+8){jump();return;}
 const o=objects.find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h);if(o)openPage(o.id);
});
function update(dt){
 let dx=Number(keys.has('arrowright')||keys.has('d'))-Number(keys.has('arrowleft')||keys.has('a'));
 let dy=Number(keys.has('arrowdown')||keys.has('s'))-Number(keys.has('arrowup')||keys.has('w'));
 player.moving=!!(dx||dy)&&!modal.open;
 if(player.moving){
 player.direction=dy?(dy>0?'down':'up'):(dx>0?'right':'left');
 const n=Math.hypot(dx,dy);dx=dx/n*150*dt;dy=dy/n*150*dt;
 const oldX=player.x,oldY=player.y;
 if(canMove(player.x+dx,player.y))player.x+=dx;
 if(canMove(player.x,player.y+dy))player.y+=dy;
 player.walk+=dt;
 if(!player.jump){stepDistance+=Math.hypot(player.x-oldX,player.y-oldY);if(stepDistance>=35){stepDistance=0;tone(125,65,.055,.012);}}
 }
 if(player.jump){player.jump+=dt;if(player.jump>=.55)player.jump=0;}
 const o=nearest();if(prompt){prompt.textContent=o?'E / Tap: '+o.name:'';prompt.style.display=o?'block':'none';}
}
function drawPlayer(){
 const x=Math.round(player.x/4)*4,y=Math.round(player.y/4)*4;
 const lift=player.jump?Math.round(Math.sin(player.jump/.55*Math.PI)*8)*4:0;
 ctx.fillStyle='rgba(40,30,25,.25)';ctx.beginPath();ctx.ellipse(x,y,12,4,0,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.translate(x-16,y-44-lift);ctx.scale(4,4);
 const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
 rect(1,0,6,6,'#49372a');rect(0,1,8,6,'#70533a');
 if(player.direction!=='up'){
 rect(2,2,4,4,'#e8c6a4');
 if(player.direction==='down'){rect(2,3,1,1,'#30271f');rect(5,3,1,1,'#30271f');}
 else rect(player.direction==='left'?2:5,3,1,1,'#30271f');
 }
 rect(1,6,6,3,'#788bb0');rect(0,6,1,3,'#526987');rect(7,6,1,3,'#526987');
 const step=player.moving?Math.floor(player.walk*8)%2:0;
 rect(2,9,2,2-step,'#30271f');rect(5,9,2,1+step,'#30271f');
 ctx.restore();
}
function draw(){
 ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#ba9c62';ctx.fillRect(0,0,640,480);
 if(room.complete&&room.naturalWidth)ctx.drawImage(room,0,0,640,480);
 const o=nearest();if(o){ctx.strokeStyle='#fff1c8';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.strokeRect(o.x+1,o.y+1,o.w-2,o.h-2);ctx.setLineDash([]);}
 drawPlayer();
}
let last=performance.now();
function loop(now){const dt=Math.min((now-last)/1000,.05);last=now;update(dt);draw();requestAnimationFrame(loop);}
requestAnimationFrame(loop);
