const socket = io();

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const statusText = document.getElementById("status");
const onlineText = document.getElementById("online");

canvas.width = 700;
canvas.height = 400;

const players = {};

let myId = null;

const me = {
    x: 100,
    y: 100,
    speed: 4
};

const keys = {};
const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

let joyX = 0;
let joyY = 0;

let joyActive = false;

joystick.addEventListener("pointerdown", (e) => {
    joyActive = true;
    joystick.setPointerCapture(e.pointerId);
    moveStick(e);
});

joystick.addEventListener("pointermove", (e) => {
    if (joyActive) moveStick(e);
});

joystick.addEventListener("pointerup", resetStick);
joystick.addEventListener("pointercancel", resetStick);

function moveStick(e) {
    const rect = joystick.getBoundingClientRect();

    let dx = e.clientX - (rect.left + rect.width / 2);
    let dy = e.clientY - (rect.top + rect.height / 2);

    const max = 40;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > max) {
        dx = dx / distance * max;
        dy = dy / distance * max;
    }

    stick.style.transform = `translate(${dx}px, ${dy}px)`;

    joyX = dx / max;
    joyY = dy / max;
}

function resetStick() {
    joyActive = false;
    joyX = 0;
    joyY = 0;
    stick.style.transform = "translate(0px, 0px)";
}

socket.on("connect", () => {
    myId = socket.id;
    statusText.textContent = "Connected!";
});

socket.on("disconnect", () => {
    statusText.textContent = "Disconnected!";
});

socket.on("currentPlayers", (data) => {
    for (const id in data) {
        players[id] = data[id];
    }

    if (myId) {
        players[myId] = me;
    }
    updateOnline();
});

socket.on("newPlayer", (data) => {
    players[data.id] = data;
    updateOnline();
});

socket.on("playerMoved", (data) => {
    players[data.id] = data;
});

socket.on("playerDisconnected", (id) => {
    delete players[id];
    updateOnline();
});

function updateOnline() {
    onlineText.textContent =
        "Players: " + Object.keys(players).length;
}

document.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function update() {
console.log("Joystick:", joyX, joyY);
    let moveX = 0;
    let moveY = 0;

    if (keys["w"] || keys["arrowup"]) moveY -= 1;
    if (keys["s"] || keys["arrowdown"]) moveY += 1;
    if (keys["a"] || keys["arrowleft"]) moveX -= 1;
    if (keys["d"] || keys["arrowright"]) moveX += 1;

    moveX += joyX;
    moveY += joyY;

    const length = Math.sqrt(moveX * moveX + moveY * moveY);

    if (length > 1) {
        moveX /= length;
        moveY /= length;
    }

    me.x += moveX * me.speed;
    me.y += moveY * me.speed;

    me.x = Math.max(0, Math.min(680, me.x));
    me.y = Math.max(0, Math.min(380, me.y));

    if (myId) {
        players[myId] = me;
        socket.emit("move", {
            x: me.x,
            y: me.y
        });
    }
}

    me.x = Math.max(0, Math.min(680, me.x));
    me.y = Math.max(0, Math.min(380, me.y));

    if (myId) {
        players[myId] = me;
        socket.emit("move", {
            x: me.x,
            y: me.y
        });
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const id in players) {
        const p = players[id];

        ctx.fillStyle = id === myId ? "#00ff88" : "#ff5555";

        ctx.fillRect(p.x, p.y, 20, 20);
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
