const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const prompt = document.getElementById('interaction-prompt');
const dialogue = document.getElementById('dialogue');
const modal = document.getElementById('content-window');

const room = new Image();
room.src = 'room.png';

const player = {
    x: 260,
    y: 270,
    direction: 'down',
    walk: 0,
    jump: 0,
    moving: false
};

const keys = new Set();

// Interactive objects
const objects = [
    {id:'art',name:'Art gallery',x:40,y:4,w:72,h:96,ax:76,ay:155},
    {id:'photography',name:'Photography',x:132,y:20,w:60,h:60,ax:162,ay:155},
    {id:'hometown',name:'Look outside',x:224,y:0,w:192,h:120,ax:320,ay:155},
    {id:'projects',name:'Computer',x:420,y:64,w:208,h:176,ax:520,ay:251},
    {id:'about',name:'Photo album',x:36,y:228,w:84,h:136,ax:136,ay:285},
    {id:'experience',name:'Briefcase',x:56,y:372,w:84,h:68,ax:156,ay:404},
    {id:'rowing',name:'Trophy cabinet',x:312,y:320,w:276,h:108,ax:450,ay:304}
];

// Furniture collision boundaries
const obstacles = [
    {x:420,y:132,w:208,h:108},
    {x:36,y:228,w:84,h:136},
    {x:56,y:372,w:84,h:68},
    {x:312,y:320,w:276,h:108}
];

// Website content
const pages = {
    art: [
        'Art gallery',
        'A collection of my artwork.'
    ],
    photography: [
        'Photography',
        'A collection of moments captured through my camera.'
    ],
    hometown: [
        'Outside my window',
        'I grew up in Wilmette, Illinois, just north of Chicago, near Lake Michigan.'
    ],
    projects: [
        'Technical projects',
        'Explore my Java coursework and this interactive pixel-art website.'
    ],
    about: [
        'My photo album',
        'Hi! I’m Catherine, a student, athlete, coach and aspiring engineer.'
    ],
    experience: [
        'Work experience',
        'My professional and coaching experience.'
    ],
    rowing: [
        'Rowing',
        'My experiences as a collegiate rower and youth rowing coach.'
    ]
};

// Open content windows
function openPage(id) {
    if (!pages[id] || modal.open) return;

    keys.clear();

    document.getElementById('window-title').textContent = pages[id][0];
    document.getElementById('window-content').textContent = pages[id][1];

    modal.showModal();
}

// Add hometown navigation
const nav = document.querySelector('nav');

if (nav && !nav.querySelector('[data-open="hometown"]')) {
    const b = document.createElement('button');
    b.dataset.open = 'hometown';
    b.textContent = 'Hometown';
    nav.append(b);
}

document.querySelectorAll('[data-open]').forEach(b => {
    b.addEventListener('click', () => openPage(b.dataset.open));
});

document.getElementById('close-window').addEventListener('click', () => {
    modal.close();
});

modal.addEventListener('close', () => {
    keys.clear();
    canvas.focus();
});

// Find the nearest interactive object
function nearest() {
    let best = null;
    let distance = 46;

    for (const o of objects) {
        const d = Math.hypot(
            player.x - o.ax,
            player.y - o.ay
        );

        if (d < distance) {
            best = o;
            distance = d;
        }
    }

    return best;
}

function interact() {
    const o = nearest();

    if (o) {
        openPage(o.id);
    } else if (dialogue) {
        dialogue.textContent = 'Walk closer to an object, or click it.';
    }
}

function jump() {
    if (!player.jump) player.jump = 0.001;
}

// Prevent walking through furniture
function canMove(x, y) {
    const r = 9;

    return (
        x >= 38 &&
        x <= 602 &&
        y >= 153 &&
        y <= 443 &&
        !obstacles.some(o =>
            x + r > o.x &&
            x - r < o.x + o.w &&
            y + r > o.y &&
            y - r < o.y + o.h
        )
    );
}

// Keyboard controls
const movement = [
    'arrowup',
    'arrowdown',
    'arrowleft',
    'arrowright',
    'w', 'a', 's', 'd'
];

window.addEventListener('keydown', e => {
    if (
        modal.open ||
        /INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)
    ) return;

    const k = e.key.toLowerCase();

    if (movement.includes(k)) {
        e.preventDefault();
        keys.add(k);
    }

    if (k === 'e' && !e.repeat) {
        interact();
    }

    if (k === ' ') {
        e.preventDefault();
        if (!e.repeat) jump();
    }
});

window.addEventListener('keyup', e => {
    keys.delete(e.key.toLowerCase());
});

window.addEventListener('blur', () => {
    keys.clear();
});

// Mobile controls
document.querySelectorAll('[data-key]').forEach(b => {
    const k = b.dataset.key.toLowerCase();

    b.addEventListener('pointerdown', e => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        keys.add(k);
    });

    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(event => {
        b.addEventListener(event, () => keys.delete(k));
    });
});

document.getElementById('interact-button')
    ?.addEventListener('click', interact);

// Mouse interactions
canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();

    const x = (e.clientX - r.left) * 640 / r.width;
    const y = (e.clientY - r.top) * 480 / r.height;

    canvas.focus();

    if (
        Math.abs(x - player.x) < 18 &&
        y > player.y - 48 &&
        y < player.y + 8
    ) {
        jump();
        return;
    }

    const o = objects.find(o =>
        x >= o.x &&
        x <= o.x + o.w &&
        y >= o.y &&
        y <= o.y + o.h
    );

    if (o) openPage(o.id);
});

// Update character movement
function update(dt) {
    let dx =
        Number(keys.has('arrowright') || keys.has('d')) -
        Number(keys.has('arrowleft') || keys.has('a'));

    let dy =
        Number(keys.has('arrowdown') || keys.has('s')) -
        Number(keys.has('arrowup') || keys.has('w'));

    player.moving = !!(dx || dy) && !modal.open;

    if (player.moving) {
        player.direction = dy
            ? (dy > 0 ? 'down' : 'up')
            : (dx > 0 ? 'right' : 'left');

        const n = Math.hypot(dx, dy);

        dx = dx / n * 150 * dt;
        dy = dy / n * 150 * dt;

        if (canMove(player.x + dx, player.y)) {
            player.x += dx;
        }

        if (canMove(player.x, player.y + dy)) {
            player.y += dy;
        }

        player.walk += dt;
    }

    if (player.jump) {
        player.jump += dt;

        if (player.jump >= 0.55) {
            player.jump = 0;
        }
    }

    const o = nearest();

    if (prompt) {
        prompt.textContent = o ? 'E / Tap: ' + o.name : '';
        prompt.style.display = o ? 'block' : 'none';
    }
}

// Draw the pixel-art character
function drawPlayer() {
    const x = Math.round(player.x / 4) * 4;
    const y = Math.round(player.y / 4) * 4;

    const lift = player.jump
        ? Math.round(Math.sin(player.jump / 0.55 * Math.PI) * 8) * 4
        : 0;

    // Shadow
    ctx.fillStyle = 'rgba(40,30,25,.25)';
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x - 16, y - 44 - lift);
    ctx.scale(4, 4);

    const rect = (a, b, w, h, c) => {
        ctx.fillStyle = c;
        ctx.fillRect(a, b, w, h);
    };

    // Brown hair
    rect(1, 0, 6, 6, '#49372a');
    rect(0, 1, 8, 6, '#70533a');

    // Face and eyes
    if (player.direction !== 'up') {
        rect(2, 2, 4, 4, '#e8c6a4');

        if (player.direction === 'down') {
            rect(2, 3, 1, 1, '#30271f');
            rect(5, 3, 1, 1, '#30271f');
        } else {
            rect(
                player.direction === 'left' ? 2 : 5,
                3, 1, 1, '#30271f'
            );
        }
    }

    // Blue sweater
    rect(1, 6, 6, 3, '#788bb0');
    rect(0, 6, 1, 3, '#526987');
    rect(7, 6, 1, 3, '#526987');

    // Walking animation
    const step = player.moving
        ? Math.floor(player.walk * 8) % 2
        : 0;

    rect(2, 9, 2, 2 - step, '#30271f');
    rect(5, 9, 2, 1 + step, '#30271f');

    ctx.restore();
}

// Draw the room and character
function draw() {
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = '#ba9c62';
    ctx.fillRect(0, 0, 640, 480);

    if (room.complete && room.naturalWidth) {
        ctx.drawImage(room, 0, 0, 640, 480);
    }

    // Highlight nearby interactive objects
    const o = nearest();

    if (o) {
        ctx.strokeStyle = '#fff1c8';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);

        ctx.strokeRect(
            o.x + 1,
            o.y + 1,
            o.w - 2,
            o.h - 2
        );

        ctx.setLineDash([]);
    }

    drawPlayer();
}

// Main game loop
let last = performance.now();

function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);

    last = now;

    update(dt);
    draw();

    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
