const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 40;
const GRID_SIZE = 12;
canvas.width = TILE_SIZE * GRID_SIZE;
canvas.height = TILE_SIZE * GRID_SIZE;

const MAPS = [
    //Первый 
    [
        [2, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 2],
        [1, 1, 1, 1, 0, 3, 1, 0, 1, 1, 1, 1],
        [1, 3, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
        [1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1],
        [0, 0, 0, 0, 1, 1, 1, 3, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 4, 1, 1, 3, 0, 0, 0, 0],
        [1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1],
        [1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
        [1, 1, 1, 1, 0, 1, 3, 0, 1, 1, 1, 1],
        [2, 1, 1, 1, 0, 0, 0, 0, 3, 1, 1, 2]
    ],
    //Второй
    [
        [2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2],
        [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1],
        [3, 1, 1, 1, 1, 1, 3, 0, 0, 1, 1, 1],
        [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
        [0, 0, 0, 0, 1, 1, 3, 0, 0, 1, 0, 0],
        [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1],
        [0, 0, 0, 0, 1, 0, 0, 0, 0, 3, 1, 1],
        [0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1],
        [0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0],
        [1, 1, 1, 1, 1, 3, 0, 0, 0, 1, 1, 1],
        [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1],
        [2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2]
    ],
    //Третий
    [
        [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
        [1, 1, 0, 0, 0, 1, 3, 1, 0, 0, 1, 1],
        [0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
        [0, 3, 1, 1, 1, 0, 0, 0, 0, 1, 0, 0],
        [0, 1, 1, 1, 0, 0, 0, 3, 1, 1, 0, 0],
        [0, 3, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0],
        [0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0],
        [1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 3],
        [1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1],
        [2, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 2]
    ]
];

const state = {
    floorIdx: 1,
    player: { x: 45, y: 45, size: 20, speed: 2.4 },
    inventory: { flashlight: false, key: false },
    chestContents: {},
    keys: {},
    cameras: [
        [{ x: 3, y: 1, size: 3 }, { x: 6, y: 9, size: 3 }],
        [{ x: 3, y: 8, size: 3 }, { x: 6, y: 2, size: 3 }],
        [{ x: 4, y: 3, size: 3 }, { x: 9, y: 7, size: 3 }]
    ],
    camState: false,
    camTimer: 0,
    reloading: false
};

function initItems() {
    const chestLocations = [];
    for (let f = 0; f < 3; f++) {
        for (let y = 0; y < 12; y++) {
            for (let x = 0; x < 12; x++) {
                if (MAPS[f][y][x] === 3) chestLocations.push({ f, y, x });
            }
        }
    }
    const floor1Chests = chestLocations.filter(c => c.f === 0);
    const keyLoc = floor1Chests[Math.floor(Math.random() * floor1Chests.length)];
    state.chestContents[`${keyLoc.f}_${keyLoc.y}_${keyLoc.x}`] = 'KEY';

    const upperChests = chestLocations.filter(c => c.f > 0);
    const flashLoc = upperChests[Math.floor(Math.random() * upperChests.length)];
    state.chestContents[`${flashLoc.f}_${flashLoc.y}_${flashLoc.x}`] = 'FLASHLIGHT';
}

window.onkeydown = (e) => {
    state.keys[e.key.toLowerCase()] = true;
    if (['1', '2', '3'].includes(e.key)) {
        const gx = Math.floor((state.player.x + state.player.size / 2) / TILE_SIZE);
        const gy = Math.floor((state.player.y + state.player.size / 2) / TILE_SIZE);
        if (MAPS[state.floorIdx][gy][gx] === 2) {
            state.floorIdx = parseInt(e.key) - 1;
            document.getElementById('floor-name').innerText = `ЭТАЖ: ${["ЧЕРНЫЙ", "ЗЕЛЕНЫЙ", "СЕРЕБРЯНЫЙ"][state.floorIdx]}`;
        }
    }
};
window.onkeyup = (e) => state.keys[e.key.toLowerCase()] = false;

function canWalk(nx, ny) {
    const s = state.player.size;
    const grid = MAPS[state.floorIdx];
    const points = [{ x: nx, y: ny }, { x: nx + s, y: ny }, { x: nx, y: ny + s }, { x: nx + s, y: ny + s }];
    return points.every(p => {
        const gx = Math.floor(p.x / TILE_SIZE);
        const gy = Math.floor(p.y / TILE_SIZE);
        if (gx < 0 || gx >= GRID_SIZE || gy < 0 || gy >= GRID_SIZE) return false;
        return grid[gy][gx] !== 0;
    });
}

function update() {
    const p = state.player;
    let dx = 0, dy = 0;
    if (state.keys['w'] || state.keys['arrowup']) dy -= p.speed;
    if (state.keys['s'] || state.keys['arrowdown']) dy += p.speed;
    if (state.keys['a'] || state.keys['arrowleft']) dx -= p.speed;
    if (state.keys['d'] || state.keys['arrowright']) dx += p.speed;

    if (canWalk(p.x + dx, p.y)) p.x += dx;
    if (canWalk(p.x, p.y + dy)) p.y += dy;

    state.camTimer++;
    if (state.camTimer > 120) {
        state.camState = !state.camState;
        state.camTimer = 0;
    }

    const gx = Math.floor((p.x + p.size / 2) / TILE_SIZE);
    const gy = Math.floor((p.y + p.size / 2) / TILE_SIZE);

    // Multi-Camera Collision Check
    if (state.camState) {
        const floorCams = state.cameras[state.floorIdx];
        floorCams.forEach(cam => {
            if (gx >= cam.x && gx < cam.x + cam.size && gy >= cam.y && gy < cam.y + cam.size) {
                alert("ВАС ЗАСЕКЛА КАМЕРА! НАЧНИТЕ ЗАНОВО");
                location.reload();
                state.reloading = true;
            }
        });
    }

    if (MAPS[state.floorIdx][gy][gx] === 3) {
        const item = state.chestContents[`${state.floorIdx}_${gy}_${gx}`];
        if (item === 'KEY') {
            state.inventory.key = true;
            document.getElementById('slot-key').innerText = "🔑 КЛЮЧ";
            document.getElementById('slot-key').classList.add('active');
        } else if (item === 'FLASHLIGHT') {
            state.inventory.flashlight = true;
            document.getElementById('slot-flashlight').innerText = "🔦 ФОНАРЬ";
            document.getElementById('slot-flashlight').classList.add('active-blue');
        }
        delete state.chestContents[`${state.floorIdx}_${gy}_${gx}`];
    }

    if (MAPS[state.floorIdx][gy][gx] === 4 && state.inventory.key) {
        alert("ВЫ СБЕЖАЛИ!");
        location.reload();
        state.reloading = true;
    }
}

function draw() {
    const grid = MAPS[state.floorIdx];
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            const tile = grid[y][x];
            if (tile === 0) continue;
            const tx = x * TILE_SIZE, ty = y * TILE_SIZE;
            ctx.fillStyle = (state.floorIdx === 0) ? '#111' : (state.floorIdx === 1 ? '#1a331a' : '#44444a');
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
            if (tile === 2) {
                ctx.fillStyle = ['#fff', '#0f0', '#c0c0c0'][state.floorIdx];
                ctx.fillRect(tx + 4, ty + 4, TILE_SIZE - 8, TILE_SIZE - 8);
            } else if (tile === 3) {

                ctx.fillStyle = '#5d4037'; // Dark Brown
                ctx.fillRect(tx + 4, ty + 12, TILE_SIZE - 8, TILE_SIZE - 16);

                ctx.fillStyle = '#8d6e63'; // Light Brown
                ctx.fillRect(tx + 2, ty + 8, TILE_SIZE - 4, 6);

                ctx.fillStyle = '#ffd700';
                ctx.fillRect(tx + TILE_SIZE / 2 - 3, ty + 12, 6, 4);

                ctx.fillStyle = '#ffcc00';
                ctx.font = 'bold 18px Courier New';
                ctx.textAlign = 'center';
                ctx.fillText('?', tx + TILE_SIZE / 2, ty + 32);
            } else if (tile === 4) {

                ctx.fillStyle = '#424242';
                ctx.fillRect(tx + 4, ty + 4, TILE_SIZE - 8, TILE_SIZE - 4);

                ctx.fillStyle = '#000000';
                ctx.fillRect(tx + 8, ty + 12, TILE_SIZE - 16, TILE_SIZE - 12);

                ctx.fillStyle = '#2e7d32';
                ctx.fillRect(tx + 6, ty + 2, TILE_SIZE - 12, 8);

                ctx.fillStyle = '#ffffff';
                ctx.fillRect(tx + 10, ty + 5, TILE_SIZE - 20, 2);
            }
        }
    }

    // Draw Multi-Camera Tints
    if (state.camState) {
        const floorCams = state.cameras[state.floorIdx];
        floorCams.forEach(cam => {
            ctx.fillStyle = 'rgba(255, 0, 0, 0.4)';
            ctx.fillRect(cam.x * TILE_SIZE, cam.y * TILE_SIZE, cam.size * TILE_SIZE, cam.size * TILE_SIZE);
            ctx.strokeStyle = '#f00';
            ctx.lineWidth = 2;
            ctx.strokeRect(cam.x * TILE_SIZE, cam.y * TILE_SIZE, cam.size * TILE_SIZE, cam.size * TILE_SIZE);
        });
    }

    const p = state.player;
    ctx.fillStyle = '#fba469';
    ctx.fillRect(p.x + p.size / 2 - p.size / 4, p.y - 6, p.size / 2, p.size / 2);
    ctx.fillStyle = (state.floorIdx === 0) ? '#444' : (state.floorIdx === 1 ? '#2ecc71' : '#bdc3c7');
    ctx.fillRect(p.x, p.y + 4, p.size, p.size - 4);

    if (state.floorIdx === 0 && !state.inventory.flashlight) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-in';
        const grad = ctx.createRadialGradient(p.x + p.size / 2, p.y + p.size / 2, 10, p.x + p.size / 2, p.y + p.size / 2, 100);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x + p.size / 2, p.y + p.size / 2, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    if (!state.reloading) { requestAnimationFrame(gameLoop); }
}

function gameLoop() {
    update();
    draw();
}

initItems();
gameLoop();