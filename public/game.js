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
    if (keys["w"] || keys["arrowup"]) me.y -= me.speed;
    if (keys["s"] || keys["arrowdown"]) me.y += me.speed;
    if (keys["a"] || keys["arrowleft"]) me.x -= me.speed;
    if (keys["d"] || keys["arrowright"]) me.x += me.speed;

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
