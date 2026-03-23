// ===== DEBUG SETTINGS =====
let debugMode = true; // ALWAYS ON so you can see it
let moonGravity = false;

const NORMAL_GRAVITY = 10;
const MOON_GRAVITY = 2;

// ===== GAME VARIABLES =====
let player, sensor;
let playerImg, bgImg;
let jumpSfx, musicSfx;
let musicStarted = false;

let attacking = false;
let attackFrameCounter = 0;

// ===== ANIMATIONS =====
let playerAnis = {
  idle: { row: 0, frames: 4, frameDelay: 10 },
  run: { row: 1, frames: 4, frameDelay: 3 },
  jump: { row: 2, frames: 3, frameDelay: Infinity, frame: 0 },
  attack: { row: 3, frames: 6, frameDelay: 2 },
};

// ===== LEVEL =====
let level = [
  "              ",
  "              ",
  "              ",
  "              ",
  "              ",
  "       ggg    ",
  "gggggggggggggg",
  "dddddddddddddd",
];

const VIEWW = 320,
  VIEWH = 180;
const TILE_W = 24,
  TILE_H = 24;
const FRAME_W = 32,
  FRAME_H = 32;
const MAP_START_Y = VIEWH - TILE_H * 4;

// ===== TILES =====
let ground, groundDeep;
let groundImg, groundDeepImg;

// ===== LOAD =====
function preload() {
  playerImg = loadImage("assets/foxSpriteSheet.png");
  bgImg = loadImage("assets/combinedBackground.png");
  groundImg = loadImage("assets/groundTile.png");
  groundDeepImg = loadImage("assets/groundTileDeep.png");

  if (typeof loadSound === "function") {
    jumpSfx = loadSound("assets/sfx/jump.wav");
    musicSfx = loadSound("assets/sfx/music.wav");
  }
}

// ===== SETUP =====
function setup() {
  new Canvas(VIEWW, VIEWH, "pixelated");

  allSprites.pixelPerfect = true;
  world.gravity.y = NORMAL_GRAVITY;

  if (musicSfx) musicSfx.setLoop(true);
  startMusicIfNeeded();

  // TILES
  ground = new Group();
  ground.physics = "static";
  ground.img = groundImg;
  ground.tile = "g";

  groundDeep = new Group();
  groundDeep.physics = "static";
  groundDeep.img = groundDeepImg;
  groundDeep.tile = "d";

  new Tiles(level, 0, 0, TILE_W, TILE_H);

  // PLAYER
  player = new Sprite(FRAME_W, MAP_START_Y, FRAME_W, FRAME_H);
  player.spriteSheet = playerImg;
  player.rotationLock = true;

  player.anis.w = FRAME_W;
  player.anis.h = FRAME_H;
  player.anis.offset.y = -4;
  player.addAnis(playerAnis);
  player.ani = "idle";

  player.w = 18;
  player.h = 20;

  // SENSOR
  sensor = new Sprite();
  sensor.x = player.x;
  sensor.y = player.y + player.h / 2;
  sensor.w = player.w;
  sensor.h = 2;
  sensor.mass = 0.01;
  sensor.removeColliders();
  sensor.visible = false;

  new GlueJoint(player, sensor);
}

// ===== AUDIO START =====
function startMusicIfNeeded() {
  if (musicStarted || !musicSfx) return;

  userStartAudio()
    .then(() => {
      if (!musicSfx.isPlaying()) musicSfx.play();
      musicStarted = true;
    })
    .catch(() => {});
}

// ===== INPUT =====
function keyPressed() {
  startMusicIfNeeded();

  // TAB = toggle debug
  if (keyCode === TAB) {
    debugMode = !debugMode;
    return false;
  }

  // G = moon gravity
  if (key === "g" || key === "G") {
    moonGravity = !moonGravity;
    world.gravity.y = moonGravity ? MOON_GRAVITY : NORMAL_GRAVITY;
    console.log("Moon Gravity:", moonGravity);
  }

  // H = hitboxes
  if (key === "h" || key === "H") {
    allSprites.debug = !allSprites.debug;
  }
}

// ===== DRAW LOOP =====
function draw() {
  // BACKGROUND
  camera.off();
  image(bgImg, 0, 0);
  camera.on();

  let grounded = sensor.overlapping(ground);

  // JUMP
  if (grounded && kb.presses("up")) {
    player.vel.y = -4;
    if (jumpSfx) jumpSfx.play();
  }

  // ATTACK
  if (grounded && !attacking && kb.presses("space")) {
    attacking = true;
    attackFrameCounter = 0;
    player.vel.x = 0;
    player.ani = "attack";
    player.ani.play();
  }

  // STATE
  if (attacking) {
    attackFrameCounter++;
    if (attackFrameCounter > 12) attacking = false;
  } else if (!grounded) {
    player.ani = "jump";
  } else {
    player.ani = kb.pressing("left") || kb.pressing("right") ? "run" : "idle";
  }

  // MOVEMENT + SPRINT FEATURE
  let speed = kb.pressing("shift") ? 3 : 1.5;

  if (!attacking) {
    player.vel.x = 0;

    if (kb.pressing("left")) {
      player.vel.x = -speed;
      player.mirror.x = true;
    } else if (kb.pressing("right")) {
      player.vel.x = speed;
      player.mirror.x = false;
    }
  }

  player.pos.x = constrain(player.pos.x, FRAME_W / 2, VIEWW - FRAME_W / 2);

  // ===== DEBUG SCREEN =====
  if (debugMode) {
    camera.off();

    fill(0);
    stroke(255);
    rect(10, 10, 260, 120);

    noStroke();
    fill(0, 255, 0);
    textSize(14);
    text("DEBUG MODE", 20, 30);

    fill(255);
    text("TAB = toggle debug", 20, 50);
    text("G = Moon Gravity: " + (moonGravity ? "ON" : "OFF"), 20, 70);
    text("H = Hitboxes: " + (allSprites.debug ? "ON" : "OFF"), 20, 90);
    text("X: " + Math.round(player.x), 20, 110);

    camera.on();
  }
}
