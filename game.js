
// ========================================
// 1. GAME SETUP
// ========================================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;

const prompt = document.getElementById("interaction-prompt");
const dialogue = document.getElementById("dialogue");
const contentWindow = document.getElementById("content-window");

const keys = new Set();

const player = {
    x: 320,
    y: 350,
    speed: 150,
    direction: "down",
    moving: false,
    jump: 0,
    walkTime: 0
};

// ========================================
// 2. ROOM OBJECTS
// ========================================

const objects = [
    {
        id: "about",
        name: "Bookshelf",
        x: 55, y: 85,
        w: 110, h: 100,
        color: "#896749"
    },
    {
        id: "projects",
        name: "Computer",
        x: 445, y: 85,
        w: 140, h: 100,
        color: "#657d78"
    },
    {
        id: "art",
        name: "Painting",
        x: 250, y: 85,
        w: 130, h: 65,
        color: "#ad8493"
    },
    {
        id: "photography",
        name: "Camera",
        x: 65, y: 255,
        w: 85, h: 65,
        color: "#777e94"
    },
    {
        id: "rowing",
        name: "Rowing Oar",
        x: 475, y: 255,
        w: 100, h: 65,
        color: "#a17a59"
    },
    {
        id: "experience",
        name: "Journal",
        x: 260, y: 395,
        w: 120, h: 45,
        color: "#80916b"
    }
];

// ========================================
// 3. CONTENT
// ========================================

const pages = {
    about: {
        title: "About Me",
        text: "A little about who I am and what I love."
    },
    projects: {
        title: "Projects & Experiments",
        text: "A collection of things I'm building and exploring."
    },
    art: {
        title: "Art Gallery",
        text: "My paintings, sketches, and creative work."
    },
    photography: {
        title: "Photography",
        text: "Little moments worth remembering."
    },
    rowing: {
        title: "Life on the Water",
        text: "My rowing journey and coaching experiences."
    },
    experience: {
        title: "Experience",
        text: "Work, volunteering, and things I've learned along the way."
    }
};

function openPage(id) {
    const page = pages[id];

    if (!page || contentWindow.open) return;

    keys.clear();

    document.getElementById("window-title").textContent =
        page.title;

    document.getElementById("window-content").textContent =
        page.text;

    contentWindow.showModal();
}

document.querySelectorAll("[data-open]").forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.open);
    });
});

document.getElementById("close-window")
    .addEventListener("click", () => {
        contentWindow.close();
    });

contentWindow.addEventListener("close", () => {
    keys.clear();
    canvas.focus();
});

// ========================================
// 4. COLLISION DETECTION
// ========================================

function canMove(x, y) {
    const radius = 10;

    // Keep the character inside the room.
    if (
        x - radius < 25 ||
        x + radius > 615 ||
        y - radius < 115 ||
        y + radius > 455
    ) {
        return false;
    }

    // Prevent walking through furniture.
    for (const obj of objects) {
        const overlaps =
            x + radius > obj.x &&
            x - radius < obj.x + obj.w &&
            y + radius > obj.y &&
            y - radius < obj.y + obj.h;

        if (overlaps) return false;
    }

    return true;
}

// ========================================
// 5. OBJECT INTERACTIONS
// ========================================

function distanceToObject(obj) {
    const nearestX = Math.max(
        obj.x,
        Math.min(player.x, obj.x + obj.w)
    );

    const nearestY = Math.max(
        obj.y,
        Math.min(player.y, obj.y + obj.h)
    );

    return Math.hypot(
        player.x - nearestX,
        player.y - nearestY
    );
}

function nearestObject() {
    let nearest = null;
    let distance = 38;

    for (const obj of objects) {
        const d = distanceToObject(obj);

        if (d < distance) {
            nearest = obj;
            distance = d;
        }
    }

    return nearest;
}

function interact() {
    const obj = nearestObject();

    if (obj) {
        openPage(obj.id);
    } else {
        dialogue.textContent =
            "Move closer to an object to interact.";
    }
}

// ========================================
// 6. KEYBOARD CONTROLS
// ========================================

const movementKeys = [
    "arrowup", "arrowdown",
    "arrowleft", "arrowright",
    "w", "a", "s", "d"
];

window.addEventListener("keydown", event => {
    if (contentWindow.open) return;

    const key = event.key.toLowerCase();

    if (movementKeys.includes(key)) {
        event.preventDefault();
        keys.add(key);
    }

    if (key === "e" && !event.repeat) {
        interact();
    }

    if (key === " " && event.target === canvas) {
        event.preventDefault();
        if (!event.repeat) jump();
    }
});

window.addEventListener("keyup", event => {
    keys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => {
    keys.clear();
});

// ========================================
// 7. MOBILE CONTROLS
// ========================================

document.querySelectorAll("[data-key]").forEach(button => {
    const key = button.dataset.key.toLowerCase();

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        keys.add(key);
    });

    function release() {
        keys.delete(key);
    }

    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
});

document.getElementById("interact-button")
    .addEventListener("click", interact);

// ========================================
// 8. MOVEMENT AND JUMPING
// ========================================

function jump() {
    if (player.jump === 0) {
        player.jump = 0.001;
    }
}

function update(dt) {
    if (contentWindow.open) return;

    let dx = 0;
    let dy = 0;

    if (keys.has("arrowleft") || keys.has("a")) {
        dx -= 1;
        player.direction = "left";
    }

    if (keys.has("arrowright") || keys.has("d")) {
        dx += 1;
        player.direction = "right";
    }

    if (keys.has("arrowup") || keys.has("w")) {
        dy -= 1;
        player.direction = "up";
    }

    if (keys.has("arrowdown") || keys.has("s")) {
        dy += 1;
        player.direction = "down";
    }

    player.moving = dx !== 0 || dy !== 0;

    if (player.moving) {
        const length = Math.hypot(dx, dy);

        dx = dx / length * player.speed * dt;
        dy = dy / length * player.speed * dt;

        if (canMove(player.x + dx, player.y)) {
            player.x += dx;
        }

        if (canMove(player.x, player.y + dy)) {
            player.y += dy;
        }

        player.walkTime += dt;
    } else {
        player.walkTime = 0;
    }

    if (player.jump > 0) {
        player.jump += dt;

        if (player.jump >= 0.55) {
            player.jump = 0;
        }
    }

    const nearby = nearestObject();

    prompt.textContent = nearby
        ? "Press E: " + nearby.name
        : "";
}

// ========================================
// 9. DRAW THE TEMPORARY ROOM
// ========================================

function drawRoom() {
    ctx.fillStyle = "#171717";
    ctx.fillRect(0, 0, 640, 480);

    // Wall
    ctx.fillStyle = "#514c49";
    ctx.fillRect(20, 20, 600, 95);

    // Floor
    ctx.fillStyle = "#b49a7c";
    ctx.fillRect(20, 115, 600, 345);

    // Temporary floorboards
    ctx.strokeStyle = "#9c846a";
    ctx.lineWidth = 1;

    for (let y = 115; y < 460; y += 30) {
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(620, y);
        ctx.stroke();
    }

    // Rug
    ctx.fillStyle = "#788777";
    ctx.fillRect(220, 210, 200, 140);

    ctx.strokeStyle = "#c5cbb3";
    ctx.lineWidth = 4;
    ctx.strokeRect(230, 220, 180, 120);
}

// ========================================
// 10. DRAW THE FURNITURE
// ========================================

function drawObject(obj) {
    ctx.fillStyle = "#332e2a";
    ctx.fillRect(
        obj.x + 4,
        obj.y + 5,
        obj.w,
        obj.h
    );

    ctx.fillStyle = obj.color;
    ctx.fillRect(obj.x, obj.y, obj.w, obj.h);

    ctx.strokeStyle = "#302b28";
    ctx.lineWidth = 3;
    ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);

    if (nearestObject() === obj) {
        ctx.strokeStyle = "#ffe6a0";
        ctx.lineWidth = 3;
        ctx.strokeRect(
            obj.x - 3,
            obj.y - 3,
            obj.w + 6,
            obj.h + 6
        );
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";

    ctx.fillText(
        obj.name,
        obj.x + obj.w / 2,
        obj.y + obj.h / 2 + 4
    );
}

// ========================================
// 11. DRAW THE TEMPORARY CHARACTER
// ========================================

function jumpHeight() {
    if (player.jump === 0) return 0;

    return Math.sin(
        player.jump / 0.55 * Math.PI
    ) * 35;
}

function drawPlayer() {
    const x = Math.round(player.x);
    const y = Math.round(player.y - jumpHeight());

    const step = player.moving
        ? Math.sin(player.walkTime * 18) * 3
        : 0;

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(x, player.y, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#634331";
    ctx.fillRect(x - 12, y - 42, 24, 25);

    // Face
    if (player.direction !== "up") {
        ctx.fillStyle = "#e6b68e";
        ctx.fillRect(x - 8, y - 35, 16, 14);

        ctx.fillStyle = "#302723";

        if (player.direction !== "left") {
            ctx.fillRect(x + 3, y - 31, 2, 3);
        }

        if (player.direction !== "right") {
            ctx.fillRect(x - 5, y - 31, 2, 3);
        }
    }

    // Shirt
    ctx.fillStyle = "#d6c9ad";
    ctx.fillRect(x - 10, y - 21, 20, 13);

    // Legs
    ctx.fillStyle = "#465875";
    ctx.fillRect(x - 8, y - 8, 6, 8 + step);
    ctx.fillRect(x + 2, y - 8, 6, 8 - step);
}

// ========================================
// 12. MOUSE INTERACTIONS
// ========================================

canvas.addEventListener("click", event => {
    if (contentWindow.open) return;

    const rect = canvas.getBoundingClientRect();

    const x =
        (event.clientX - rect.left) *
        canvas.width / rect.width;

    const y =
        (event.clientY - rect.top) *
        canvas.height / rect.height;

    // Click the character to jump.
    const py = player.y - jumpHeight();

    if (
        Math.abs(x - player.x) < 18 &&
        y > py - 45 &&
        y < py + 8
    ) {
        jump();
        return;
    }

    // Click furniture to open its content.
    for (const obj of objects) {
        if (
            x >= obj.x &&
            x <= obj.x + obj.w &&
            y >= obj.y &&
            y <= obj.y + obj.h
        ) {
            openPage(obj.id);
            return;
        }
    }
});

// ========================================
// 13. GAME LOOP
// ========================================

function draw() {
    drawRoom();

    // Draw objects and character in depth order.
    const entities = objects.map(obj => ({
        depth: obj.y + obj.h,
        render: () => drawObject(obj)
    }));

    entities.push({
        depth: player.y,
        render: drawPlayer
    });

    entities.sort((a, b) => a.depth - b.depth);

    entities.forEach(entity => entity.render());
}

let lastTime = performance.now();

function gameLoop(time) {
    const dt = Math.min(
        (time - lastTime) / 1000,
        0.05
    );

    lastTime = time;

    update(dt);
    draw();

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
