// ==========================================================
//  MISSION 5: CAVITY CRUSADER
//  A top-down adventure inside a giant mouth. In every room
//  the Knight finds one tool (toothbrush, toothpaste, floss)
//  to open the door, while zapping the sugar bugs that chase him.
// ==========================================================

var roomNumber = 1;
var crusader = { x: 130, y: 360, facing: 1, moving: false, step: 0 };
var zapTargets = [];             // where the lightning goes when zapping
var doorLift = 0;                // the door bars slide up when the door opens
var crusLives = 3;
var crusScore = 0;
var roomBugs = [];
var roomWalls = [];              // candy blocks the Knight cannot walk through
var roomItem = { x: 0, y: 0, type: "", taken: false };
var doorOpen = false;
var zapCooldown = 0;
var zapRing = 0;                 // the zap circle animation
var crusHurtTimer = 0;
var crusBannerTimer = 0;

// advice after each room
var crusAdvice = [
  "Floss once a day to clean between your teeth, where brushes cannot reach.",
  "Get a new toothbrush every 3 months, and never share your toothbrush!"
];
var bugRespawnTimer = 0;
var collected = [false, false, false];
var crusFact = "Use the arrow keys to walk and Space to zap!";
var zapButton = { x: 990, y: 574, w: 130, h: 56 };

// the play area inside the walls
var ROOM_LEFT = 70;
var ROOM_RIGHT = 1066;
var ROOM_TOP = 128;
var ROOM_BOTTOM = 584;

var roomTools = ["toothbrush", "toothpaste", "floss"];
var roomToolNames = ["TOOTHBRUSH", "TOOTHPASTE", "FLOSS"];
var toolFacts = [
  "A toothbrush cleans sticky plaque off your teeth!",
  "Use a pea-sized bit of fluoride toothpaste when you brush.",
  "Floss cleans between your teeth, where a brush can't reach."
];

// candy blocks and starting bugs for each room
var roomLayouts = [
  {
    walls: [[330, 190, 110, 160, "chocolate"], [640, 390, 170, 100, "gum"]],
    item: [880, 220],
    bugs: [[620, 230], [860, 480], [480, 520]]
  },
  {
    walls: [[300, 300, 130, 120, "gum"], [560, 150, 100, 170, "chocolate"], [760, 410, 170, 100, "candy"]],
    item: [900, 230],
    bugs: [[520, 480], [700, 250], [880, 520], [420, 180], [980, 380]]
  },
  {
    walls: [[250, 160, 110, 140, "candy"], [250, 430, 150, 110, "gum"], [560, 270, 120, 170, "chocolate"], [810, 150, 150, 100, "gum"]],
    item: [890, 500],
    bugs: [[470, 200], [470, 520], [720, 180], [740, 520], [960, 330], [880, 270], [640, 480]]
  }
];


// ---------------- Setup ----------------

function startCrusaderMission() {
  roomNumber = 1;
  crusLives = 3;
  crusScore = 0;
  collected = [false, false, false];
  startRoom();
}

function startRoom() {
  var layout = roomLayouts[roomNumber - 1];
  crusader.x = 130;
  crusader.y = 360;
  doorOpen = false;
  doorLift = 0;
  zapCooldown = 0;
  zapRing = 0;
  zapTargets = [];
  crusader.facing = 1;
  crusHurtTimer = 0;
  crusBannerTimer = 0;
  bugRespawnTimer = 0;
  particles = [];

  roomWalls = [];
  for (var i = 0; i < layout.walls.length; i++) {
    var w = layout.walls[i];
    roomWalls.push({ x: w[0], y: w[1], w: w[2], h: w[3], type: w[4] });
  }

  roomItem = { x: layout.item[0], y: layout.item[1], type: roomTools[roomNumber - 1], taken: false };

  roomBugs = [];
  for (var i = 0; i < layout.bugs.length; i++) {
    addRoomBug(layout.bugs[i][0], layout.bugs[i][1]);
  }
  crusFact = "Find the " + roomToolNames[roomNumber - 1] + " to open the door!";
}

function addRoomBug(x, y) {
  roomBugs.push({ x: x, y: y, speed: 0.9 + roomNumber * 0.25 + randomBetween(0, 0.3), phase: randomBetween(0, 6) });
}


// ---------------- Update ----------------

function updateCrusaderMission() {
  updateParticles();
  crusBannerTimer++;
  if (crusBannerTimer < 60) {
    return;
  }

  moveCrusader();
  if (doorOpen && doorLift < 1) {
    doorLift = doorLift + 0.04;
  }

  if (zapCooldown > 0) {
    zapCooldown--;
  }
  if (zapRing > 0) {
    zapRing--;
  }
  if (crusHurtTimer > 0) {
    crusHurtTimer--;
  }

  moveRoomBugs();

  // new bugs crawl in from the right side once in a while
  bugRespawnTimer++;
  if (bugRespawnTimer > 300 && roomBugs.length < 2 + roomNumber * 2) {
    bugRespawnTimer = 0;
    addRoomBug(ROOM_RIGHT - 40, randomBetween(ROOM_TOP + 40, ROOM_BOTTOM - 40));
  }

  // picking up the tool opens the door
  if (roomItem.taken == false && near(crusader.x, crusader.y, roomItem.x, roomItem.y, 50)) {
    roomItem.taken = true;
    collected[roomNumber - 1] = true;
    doorOpen = true;
    crusScore = crusScore + 50;
    crusFact = toolFacts[roomNumber - 1];
    sparkleBurst(roomItem.x, roomItem.y, 16, GOLD);
    playSound("powerup");
    addTextParticle("THE DOOR IS OPEN!", roomItem.x, roomItem.y - 50, GOLD, 26);
  }

  // walking through the open door goes to the next room
  if (doorOpen && crusader.x > ROOM_RIGHT - 10) {
    if (roomNumber < 3) {
      showSmileTip(crusAdvice[roomNumber - 1]);
      roomNumber++;
      startRoom();
    } else {
      showEndScreen(true, "MOUTH SAVED!",
        ["You found the toothbrush, toothpaste and floss!", "Score: " + crusScore],
        "Brush two times a day, floss once a day, and visit the dentist to keep cavities away!");
    }
  }
}

function moveCrusader() {
  var speed = 4;
  var moveX = 0;
  var moveY = 0;
  if (keys["ArrowLeft"] || keys["a"] || keys["A"]) {
    moveX = -speed;
  }
  if (keys["ArrowRight"] || keys["d"] || keys["D"]) {
    moveX = speed;
  }
  if (keys["ArrowUp"] || keys["w"] || keys["W"]) {
    moveY = -speed;
  }
  if (keys["ArrowDown"] || keys["s"] || keys["S"]) {
    moveY = speed;
  }
  // holding the mouse button walks towards the mouse
  if (moveX == 0 && moveY == 0 && mouseIsDown && !isInside(mouseX, mouseY, zapButton) && mouseY > 90) {
    moveX = Math.max(-speed, Math.min(speed, (mouseX - crusader.x) * 0.1));
    moveY = Math.max(-speed, Math.min(speed, (mouseY - crusader.y) * 0.1));
  }

  // face the way he walks, and move the legs while walking
  if (moveX < 0) {
    crusader.facing = -1;
  } else if (moveX > 0) {
    crusader.facing = 1;
  }
  crusader.moving = moveX != 0 || moveY != 0;
  if (crusader.moving) {
    crusader.step = crusader.step + 0.3;
  }

  // move left/right first, then up/down; if the Knight would walk into a
  // candy block, he stays where he was on that direction
  crusader.x = crusader.x + moveX;
  if (hitsRoomWall()) {
    crusader.x = crusader.x - moveX;
  }
  crusader.y = crusader.y + moveY;
  if (hitsRoomWall()) {
    crusader.y = crusader.y - moveY;
  }

  // boundary check: stay inside the room (the right side is open only at the door)
  var rightLimit = ROOM_RIGHT - 30;
  if (doorOpen && crusader.y > 300 && crusader.y < 420) {
    rightLimit = ROOM_RIGHT + 20;
  }
  crusader.x = Math.max(ROOM_LEFT + 30, Math.min(rightLimit, crusader.x));
  crusader.y = Math.max(ROOM_TOP + 40, Math.min(ROOM_BOTTOM - 44, crusader.y));
}

// does the Knight's box overlap any candy block?
function hitsRoomWall() {
  for (var i = 0; i < roomWalls.length; i++) {
    var wall = roomWalls[i];
    if (crusader.x + 24 > wall.x && crusader.x - 24 < wall.x + wall.w &&
        crusader.y + 44 > wall.y && crusader.y - 20 < wall.y + wall.h) {
      return true;
    }
  }
  return false;
}

function moveRoomBugs() {
  for (var i = roomBugs.length - 1; i >= 0; i--) {
    var bug = roomBugs[i];
    // the bug walks towards the Knight, one step left/right and one step up/down
    if (bug.x < crusader.x - 2) {
      bug.x = bug.x + bug.speed;
    } else if (bug.x > crusader.x + 2) {
      bug.x = bug.x - bug.speed;
    }
    if (bug.y < crusader.y - 2) {
      bug.y = bug.y + bug.speed;
    } else if (bug.y > crusader.y + 2) {
      bug.y = bug.y - bug.speed;
    }
    bug.x = bug.x + Math.sin(frameCount * 0.1 + bug.phase) * 0.8;

    // the bug touched the Knight
    if (crusHurtTimer == 0 && near(bug.x, bug.y, crusader.x, crusader.y, 36)) {
      crusLives--;
      crusHurtTimer = 90;
      playSound("hurt");
      loseHeartEffect(crusader.x, crusader.y - 60);
      addTextParticle("OUCH!", crusader.x, crusader.y - 70, "#ff7b7b", 28);
      // push the bug back
      if (bug.x < crusader.x) {
        bug.x = bug.x - 90;
      } else {
        bug.x = bug.x + 90;
      }
      if (crusLives <= 0) {
        showEndScreen(false, "THE BUGS GOT YOU!",
          ["Zap the sugar bugs before they get close.", "Score: " + crusScore],
          "Brush two times a day, floss once a day, and visit the dentist to keep cavities away!");
        return;
      }
    }
  }
}

// zap: every bug close to the Knight pops
function zap() {
  if (zapCooldown > 0 || crusBannerTimer < 60) {
    return;
  }
  zapCooldown = 40;
  zapRing = 18;
  zapTargets = [];
  playSound("zap");
  shakeScreen(4);
  flashScreen("255, 240, 150", 0.15);
  for (var i = roomBugs.length - 1; i >= 0; i--) {
    if (near(roomBugs[i].x, roomBugs[i].y, crusader.x, crusader.y, 130)) {
      zapTargets.push({ x: roomBugs[i].x, y: roomBugs[i].y });
      sparkleBurst(roomBugs[i].x, roomBugs[i].y, 10, "#ffe66d");
      addTextParticle("+10", roomBugs[i].x, roomBugs[i].y - 24, GOLD, 22);
      crusScore = crusScore + 10;
      roomBugs.splice(i, 1);
    }
  }
}


// ---------------- Mouse and keys ----------------

function clickCrusaderMission() {
  if (isInside(mouseX, mouseY, zapButton)) {
    zap();
  }
}

function keyCrusaderMission(key) {
  if (key == " ") {
    zap();
  }
}


// ---------------- Draw ----------------

function drawCrusaderMission() {
  drawMouthRoom();

  for (var i = 0; i < roomWalls.length; i++) {
    drawCandyBlock(roomWalls[i]);
  }

  if (roomItem.taken == false) {
    var bob = Math.sin(frameCount * 0.08) * 6;
    var glow = myContext.createRadialGradient(roomItem.x, roomItem.y, 5, roomItem.x, roomItem.y, 60);
    glow.addColorStop(0, "rgba(242, 193, 78, 0.6)");
    glow.addColorStop(1, "rgba(242, 193, 78, 0)");
    myContext.beginPath();
    myContext.arc(roomItem.x, roomItem.y, 60, 0, Math.PI * 2);
    myContext.fillStyle = glow;
    myContext.fill();
    drawDentalTool(roomItem.type, roomItem.x, roomItem.y + bob, 1);
  }

  // bugs hop a little and have shadows
  for (var i = 0; i < roomBugs.length; i++) {
    var hop = Math.abs(Math.sin(frameCount * 0.2 + roomBugs[i].phase)) * -6;
    drawShadow(roomBugs[i].x, roomBugs[i].y + 24, 20);
    drawSugarBug(roomBugs[i].x, roomBugs[i].y + hop, 0.7);
  }

  // the zap is a ring that grows around the Knight, with lightning to every bug it hits
  if (zapRing > 0) {
    var ringSize = 130 - zapRing * 5;
    myContext.beginPath();
    myContext.arc(crusader.x, crusader.y, ringSize, 0, Math.PI * 2);
    myContext.lineWidth = 6;
    myContext.strokeStyle = "rgba(255, 230, 109, " + (zapRing / 18) + ")";
    myContext.stroke();
    for (var i = 0; i < zapTargets.length; i++) {
      drawLightning(crusader.x, crusader.y - 20, zapTargets[i].x, zapTargets[i].y);
    }
  }

  drawShadow(crusader.x, crusader.y + 44, 26);
  if (crusHurtTimer == 0 || Math.floor(crusHurtTimer / 6) % 2 == 0) {
    var lean = 0;
    if (crusader.moving) {
      lean = 0.06;
    }
    drawKnight(crusader.x, crusader.y, 0.28,
      { running: crusader.moving, step: crusader.step, facing: crusader.facing, tilt: lean * crusader.facing });
  }

  drawParticles();
  drawDarkness();
  drawCrusaderHud();
  drawBanner("ROOM " + roomNumber + " OF 3", "Find the " + roomToolNames[roomNumber - 1] + " to open the door!", crusBannerTimer);
}

// the room: a tongue-pink floor, rows of teeth for walls, and the door on the right
function drawMouthRoom() {
  myContext.fillStyle = "#8c3d55";
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  // floor with little dots (like a tongue)
  myContext.fillStyle = "#a54d66";
  myContext.fillRect(ROOM_LEFT, ROOM_TOP - 40, ROOM_RIGHT - ROOM_LEFT, ROOM_BOTTOM - ROOM_TOP + 50);
  myContext.fillStyle = "rgba(255, 190, 205, 0.25)";
  for (var x = ROOM_LEFT + 30; x < ROOM_RIGHT; x = x + 60) {
    for (var y = ROOM_TOP; y < ROOM_BOTTOM; y = y + 60) {
      myContext.beginPath();
      myContext.arc(x + ((y / 60) % 2) * 30, y, 5, 0, Math.PI * 2);
      myContext.fill();
    }
  }

  // rows of teeth at the top and bottom
  for (var i = 0; i < 11; i++) {
    var toothX = 20 + i * 100;
    drawWallTooth(toothX, 80, true);
    drawWallTooth(toothX, 640, false);
  }

  // gums on the left and right
  myContext.fillStyle = "#c4687e";
  myContext.fillRect(0, 80, ROOM_LEFT, 520);
  myContext.fillRect(ROOM_RIGHT, 80, WIDTH - ROOM_RIGHT, 520);
  myContext.beginPath();
  myContext.moveTo(ROOM_LEFT, 80);
  myContext.lineTo(ROOM_LEFT, 600);
  myContext.moveTo(ROOM_RIGHT, 80);
  myContext.lineTo(ROOM_RIGHT, 600);
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  // door: bars when it is closed, a glowing gate when it is open
  roundedRect(ROOM_RIGHT - 6, 300, WIDTH - ROOM_RIGHT + 20, 120, 14);
  if (doorOpen) {
    var light = 0.5 + Math.sin(frameCount * 0.15) * 0.3;
    myContext.fillStyle = "rgba(242, 193, 78, " + light + ")";
  } else {
    myContext.fillStyle = "#3a1a2a";
  }
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();
  // the bars slide up into the wall when the door opens
  if (doorLift < 1) {
    myContext.save();
    roundedRect(ROOM_RIGHT - 6, 300, WIDTH - ROOM_RIGHT + 20, 120, 14);
    myContext.clip();
    var barShift = doorLift * 120;
    myContext.beginPath();
    for (var i = 0; i < 4; i++) {
      myContext.moveTo(ROOM_RIGHT + 6 + i * 16, 306 - barShift);
      myContext.lineTo(ROOM_RIGHT + 6 + i * 16, 414 - barShift);
    }
    myContext.lineWidth = 6;
    myContext.strokeStyle = "#9aa6bf";
    myContext.stroke();
    myContext.restore();
  }
  if (doorOpen) {
    drawText("EXIT", ROOM_RIGHT + 34, 286, 16, GOLD, OUTLINE);
  } else {
    drawText("LOCKED", ROOM_RIGHT + 34, 286, 14, "#ffb3c0", OUTLINE);
  }
}

// a jagged lightning line from one point to another (new shape every frame, so it flickers)
function drawLightning(x1, y1, x2, y2) {
  myContext.beginPath();
  myContext.moveTo(x1, y1);
  for (var i = 1; i < 6; i++) {
    var t = i / 6;
    myContext.lineTo(x1 + (x2 - x1) * t + randomBetween(-12, 12), y1 + (y2 - y1) * t + randomBetween(-12, 12));
  }
  myContext.lineTo(x2, y2);
  myContext.globalCompositeOperation = "lighter";
  myContext.lineWidth = 7;
  myContext.strokeStyle = "rgba(255, 230, 109, 0.5)";
  myContext.stroke();
  myContext.lineWidth = 3;
  myContext.strokeStyle = "#ffffff";
  myContext.stroke();
  myContext.globalCompositeOperation = "source-over";
}

// the room is dark, except for the light around the Knight's glowing toothbrush
function drawDarkness() {
  var light = myContext.createRadialGradient(crusader.x, crusader.y - 20, 80, crusader.x, crusader.y - 20, 340);
  light.addColorStop(0, "rgba(6, 4, 22, 0)");
  light.addColorStop(1, "rgba(6, 4, 22, 0.8)");
  myContext.fillStyle = light;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  myContext.globalCompositeOperation = "lighter";
  // the tool shines through the dark so the player can find it
  if (roomItem.taken == false) {
    var shine = myContext.createRadialGradient(roomItem.x, roomItem.y, 4, roomItem.x, roomItem.y, 70);
    shine.addColorStop(0, "rgba(242, 193, 78, 0.55)");
    shine.addColorStop(1, "rgba(242, 193, 78, 0)");
    myContext.fillStyle = shine;
    myContext.fillRect(roomItem.x - 70, roomItem.y - 70, 140, 140);
  }
  // the open door glows
  if (doorOpen) {
    var exit = myContext.createRadialGradient(ROOM_RIGHT, 360, 10, ROOM_RIGHT, 360, 110);
    exit.addColorStop(0, "rgba(242, 193, 78, 0.5)");
    exit.addColorStop(1, "rgba(242, 193, 78, 0)");
    myContext.fillStyle = exit;
    myContext.fillRect(ROOM_RIGHT - 110, 250, 220, 220);
  }
  // bugs far away in the dark: only their glowing eyes can be seen
  for (var i = 0; i < roomBugs.length; i++) {
    var bug = roomBugs[i];
    if (near(bug.x, bug.y, crusader.x, crusader.y, 230) == false) {
      myContext.fillStyle = "rgba(255, 220, 90, 0.9)";
      myContext.beginPath();
      myContext.arc(bug.x - 8, bug.y - 6, 4, 0, Math.PI * 2);
      myContext.arc(bug.x + 8, bug.y - 6, 4, 0, Math.PI * 2);
      myContext.fill();
    }
  }
  myContext.globalCompositeOperation = "source-over";
}

function drawWallTooth(x, gumY, pointsDown) {
  var dir = 1;
  if (pointsDown == false) {
    dir = -1;
  }
  myContext.beginPath();
  myContext.moveTo(x, gumY - 10 * dir);
  myContext.lineTo(x, gumY + 30 * dir);
  myContext.quadraticCurveTo(x, gumY + 48 * dir, x + 20, gumY + 48 * dir);
  myContext.lineTo(x + 70, gumY + 48 * dir);
  myContext.quadraticCurveTo(x + 90, gumY + 48 * dir, x + 90, gumY + 30 * dir);
  myContext.lineTo(x + 90, gumY - 10 * dir);
  myContext.closePath();
  myContext.fillStyle = "#eef1fb";
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
}

function drawCandyBlock(wall) {
  myContext.lineJoin = "round";
  roundedRect(wall.x, wall.y, wall.w, wall.h, 18);
  if (wall.type == "chocolate") {
    myContext.fillStyle = "#6b3f24";
  } else if (wall.type == "gum") {
    myContext.fillStyle = "#d985a8";
  } else {
    myContext.fillStyle = "#e3a457";
  }
  myContext.fill();
  myContext.lineWidth = 5;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  // decoration on top of each block
  myContext.save();
  roundedRect(wall.x, wall.y, wall.w, wall.h, 18);
  myContext.clip();
  if (wall.type == "chocolate") {
    // squares of a chocolate bar (two loops)
    myContext.strokeStyle = "#8a5634";
    myContext.lineWidth = 4;
    for (var x = wall.x + 30; x < wall.x + wall.w; x = x + 30) {
      myContext.beginPath();
      myContext.moveTo(x, wall.y);
      myContext.lineTo(x, wall.y + wall.h);
      myContext.stroke();
    }
    for (var y = wall.y + 30; y < wall.y + wall.h; y = y + 30) {
      myContext.beginPath();
      myContext.moveTo(wall.x, y);
      myContext.lineTo(wall.x + wall.w, y);
      myContext.stroke();
    }
  } else if (wall.type == "gum") {
    myContext.fillStyle = "rgba(255, 255, 255, 0.35)";
    myContext.beginPath();
    myContext.arc(wall.x + 30, wall.y + 26, 12, 0, Math.PI * 2);
    myContext.arc(wall.x + wall.w - 34, wall.y + wall.h - 30, 9, 0, Math.PI * 2);
    myContext.fill();
  } else {
    // stripes on wrapped candy
    myContext.strokeStyle = "rgba(255, 255, 255, 0.5)";
    myContext.lineWidth = 10;
    for (var x = wall.x - wall.h; x < wall.x + wall.w; x = x + 34) {
      myContext.beginPath();
      myContext.moveTo(x, wall.y + wall.h);
      myContext.lineTo(x + wall.h, wall.y);
      myContext.stroke();
    }
  }
  myContext.restore();
}

// the three tools: toothbrush, toothpaste and floss
function drawDentalTool(type, x, y, size) {
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);
  myContext.lineJoin = "round";
  myContext.strokeStyle = OUTLINE;
  myContext.lineWidth = 3;

  if (type == "toothbrush") {
    myContext.rotate(-0.6);
    roundedRect(-6, -10, 12, 56, 6);
    myContext.fillStyle = "#4f8fd6";
    myContext.fill();
    myContext.stroke();
    roundedRect(-8, -40, 16, 32, 6);
    myContext.fillStyle = "#ffffff";
    myContext.fill();
    myContext.stroke();
    roundedRect(-20, -38, 12, 28, 3);
    myContext.fillStyle = MINT;
    myContext.fill();
    myContext.stroke();
  } else if (type == "toothpaste") {
    myContext.rotate(-0.4);
    myContext.beginPath();
    myContext.moveTo(-18, -26);
    myContext.lineTo(18, -26);
    myContext.lineTo(12, 30);
    myContext.lineTo(-12, 30);
    myContext.closePath();
    myContext.fillStyle = "#f4f1e8";
    myContext.fill();
    myContext.stroke();
    roundedRect(-9, 30, 18, 12, 3);
    myContext.fillStyle = "#4f8fd6";
    myContext.fill();
    myContext.stroke();
    myContext.fillStyle = MINT;
    myContext.fillRect(-14, -8, 27, 12);
    myContext.strokeRect(-14, -8, 27, 12);
  } else {
    drawCircle(0, 0, 22, "#f4f1e8");
    myContext.beginPath();
    myContext.arc(0, 0, 22, Math.PI, 0);
    myContext.fillStyle = MINT;
    myContext.fill();
    myContext.lineWidth = 3;
    myContext.stroke();
    myContext.beginPath();
    myContext.moveTo(20, 6);
    myContext.quadraticCurveTo(40, 16, 30, 34);
    myContext.lineWidth = 2;
    myContext.strokeStyle = "#ffffff";
    myContext.stroke();
  }
  myContext.restore();
}

function drawCrusaderHud() {
  drawHomeButton();

  drawPanel(84, 14, 260, 62, 20);
  drawText("ROOM " + roomNumber + " OF 3", 214, 33, 21, GOLD, null);
  drawText("Score: " + countUp("crusader", crusScore), 214, 58, 17, LIGHT_TEXT, null);

  // the tools found so far (grey until found)
  drawPanel(WIDTH / 2 - 150, 14, 300, 62, 20);
  for (var i = 0; i < 3; i++) {
    if (collected[i] == false) {
      myContext.globalAlpha = 0.3;
    }
    drawDentalTool(roomTools[i], WIDTH / 2 - 90 + i * 90, 45, 0.6);
    myContext.globalAlpha = 1;
  }

  drawPanel(WIDTH - 166, 14, 150, 62, 20);
  drawHearts(WIDTH - 125, 50, crusLives, 3);

  // tip at the bottom
  drawPanel(150, 594, 820, 38, 18);
  drawText(crusFact, 560, 613, 17, LIGHT_TEXT, null, 790);

  // zap button (fills up again while the zap is recharging)
  var ready = zapCooldown == 0;
  if (ready) {
    drawButton(zapButton, "ZAP!", GOLD_1, GOLD_2, 26);
  } else {
    drawButton(zapButton, "ZAP!", "#7b809e", "#4a4f6e", 26);
  }
}
