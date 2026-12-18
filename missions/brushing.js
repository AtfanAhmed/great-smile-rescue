// ==========================================================
//  MISSION 1: BRUSHING MISSION
//  The player is the dentist. Every level has a new patient
//  (a kid, a hippo or a baby dragon, in a random order).
//  4 tools: tweezers (food), toothbrush (plaque),
//  water (foam) and the bug zapper (sugar bugs).
// ==========================================================

var brushLevel = 1;
var brushPatients = [];         // the order of the 3 patients for this game
var patient = {};               // the patient being cleaned right now
var brushTool = "tweezers";     // the tool in the player's hand
var plaqueSpots = [];
var foodBits = [];
var mouthBugs = [];
var brushTimer = 0;             // frames since the level started
var brushLevelDone = false;
var brushDoneTimer = 0;
var brushBannerTimer = 0;       // the "LEVEL 2" title at the start of a level
var brushLevelStars = 0;
var brushTotalStars = 0;
var brushStartCounts = { food: 0, bugs: 0, spots: 0 };
var brushProgress = 0;          // 0 = dirty, 1 = all clean
var brushHint = "";
var brushHintTool = "";

// the mouth: center of the open mouth and the size of the oval
var MOUTH_X = 568;
var MOUTH_Y = 350;

// where the 12 teeth are (the same for every patient)
var toothX = [338, 430, 522, 614, 706, 798];
var topToothY = [250, 224, 210, 210, 224, 250];       // top of each upper tooth
var bottomToothY = [457, 490, 503, 503, 490, 457];    // bottom of each lower tooth

var brushTools = [
  { id: "tweezers", name: "TWEEZERS" },
  { id: "brush", name: "TOOTH BRUSH" },
  { id: "water", name: "WATER" },
  { id: "zapper", name: "BUG ZAPPER" }
];
var toolButtons = [];
var brushNextButton = { x: 418, y: 452, w: 300, h: 74 };

var foodTypes = ["broccoli", "popcorn", "candy", "chocolate"];
var kidNames = ["Mia", "Leo", "Zara", "Omar", "Lily", "Sam", "Ava", "Noah"];
var skinColors = ["#ffdcbc", "#f1c27d", "#d9a066", "#a8693f", "#7a4a2a"];
var hairColors = ["#3b2219", "#6b3e26", "#e3b04b", "#c0392b", "#1f1f2e"];
var eyeColors = ["#5b3a29", "#2e7dd1", "#3c8d3c", "#6b4c9a"];
var hippoColors = [["#a596cf", "#7a6aab"], ["#8aa6cf", "#5f7fae"], ["#d6a2b8", "#b07790"]];
var dragonColors = [["#6fb985", "#468a5c"], ["#e3a457", "#b9782c"], ["#5aa9cf", "#3a7fa3"]];
// advice shown on the card after each patient
var brushAdvice = [
  "The best times to brush are in the morning and right before bed.",
  "Use a pea-sized bit of fluoride toothpaste. Fluoride makes teeth strong!",
  "Brush in small circles, and brush your tongue too for fresh breath!"
];


// ---------------- Setup ----------------

function startBrushingMission() {
  // the 3 patients in a random order, so every level looks different
  brushPatients = ["kid", "hippo", "dragon"];
  shuffleArray(brushPatients);
  brushLevel = 1;
  brushTotalStars = 0;

  toolButtons = [];
  for (var i = 0; i < brushTools.length; i++) {
    toolButtons.push({ x: 274 + i * 150, y: 562, w: 138, h: 66 });
  }

  setupBrushingLevel();
}

function setupBrushingLevel() {
  makePatient(brushPatients[brushLevel - 1]);
  plaqueSpots = [];
  foodBits = [];
  mouthBugs = [];
  particles = [];
  brushTimer = 0;
  brushLevelDone = false;
  brushDoneTimer = 0;
  brushBannerTimer = 0;
  brushTool = "tweezers";

  // more dirt on every level
  var numSpots = 3 + brushLevel;       // 4, 5, 6
  var numFood = 2 + brushLevel;        // 3, 4, 5
  var numBugs = brushLevel * 2 - 1;    // 1, 3, 5

  // teeth 0-5 are on top, 6-11 on the bottom; mix them up so the dirt
  // is somewhere new every time
  var toothOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  shuffleArray(toothOrder);

  for (var i = 0; i < numSpots; i++) {
    var center = getToothCenter(toothOrder[i]);
    var spot = {
      x: center.x + randomBetween(-12, 12),
      y: center.y + randomBetween(-10, 10),
      r: randomBetween(17, 22),
      brushed: 0,     // goes up to 100 with the toothbrush
      rinsed: 0,      // goes up to 100 with the water
      cheered: false,
      foam: []
    };
    // where the foam bubbles will appear on this spot
    for (var b = 0; b < 7; b++) {
      spot.foam.push({ dx: randomBetween(-24, 24), dy: randomBetween(-20, 20), r: randomBetween(6, 11) });
    }
    plaqueSpots.push(spot);
  }

  for (var i = 0; i < numFood; i++) {
    var tooth = toothOrder[numSpots + i];
    var center = getToothCenter(tooth);
    var column = tooth % 6;
    // food gets stuck in the gap next to the tooth
    var side = randomItem([-1, 1]);
    if (column == 0) {
      side = 1;
    }
    if (column == 5) {
      side = -1;
    }
    foodBits.push({
      x: center.x + side * 46,
      y: center.y + randomBetween(-12, 12),
      type: randomItem(foodTypes),
      spin: randomBetween(-0.5, 0.5),
      pulled: false,
      life: 30
    });
  }

  for (var i = 0; i < numBugs; i++) {
    mouthBugs.push({
      x: randomBetween(340, 796),
      y: randomBetween(240, 460),
      speedX: randomBugSpeed(),
      speedY: randomBugSpeed()
    });
  }

  brushStartCounts.food = numFood;
  brushStartCounts.bugs = numBugs;
  brushStartCounts.spots = numSpots;
}

function makePatient(type) {
  patient = { type: type, happy: false };
  if (type == "kid") {
    patient.name = randomItem(kidNames);
    patient.skin = randomItem(skinColors);
    patient.hair = randomItem(hairColors);
    patient.eyes = randomItem(eyeColors);
    patient.lips = "#d9577a";
    patient.freckles = Math.random() < 0.5;
  } else if (type == "hippo") {
    var colors = randomItem(hippoColors);
    patient.name = randomItem(["Hugo", "Hattie", "Bubba", "Rosie"]) + " the Hippo";
    patient.skin = colors[0];
    patient.lips = colors[1];
  } else {
    var colors = randomItem(dragonColors);
    patient.name = randomItem(["Ember", "Spike", "Pip", "Ziggy"]) + " the Baby Dragon";
    patient.skin = colors[0];
    patient.lips = colors[1];
  }
}

// teeth 0-5 = top row, 6-11 = bottom row
function getToothCenter(index) {
  var column = index % 6;
  if (index < 6) {
    return { x: toothX[column], y: topToothY[column] + 58 };
  }
  return { x: toothX[column], y: bottomToothY[column] - 42 };
}

function randomBugSpeed() {
  var speed = randomBetween(0.8, 1.6);
  if (Math.random() < 0.5) {
    speed = -speed;
  }
  return speed;
}


// ---------------- Update ----------------

function updateBrushing() {
  updateParticles();
  brushBannerTimer++;

  // the tool follows the mouse inside the play area, so hide the arrow there
  if (brushLevelDone == false && mouseY < 548 && !isInside(mouseX, mouseY, homeButton)) {
    canvasCursor = "none";
  }

  // the baby dragon puffs little smoke clouds from its nose
  if (patient.type == "dragon" && frameCount % 45 == 0) {
    addParticle("smoke", 530, 140, randomBetween(-0.4, 0.4), -0.9, 60, "rgba(230, 230, 240, 0.7)", 9);
    addParticle("smoke", 606, 140, randomBetween(-0.4, 0.4), -0.9, 60, "rgba(230, 230, 240, 0.7)", 9);
  }

  if (brushLevelDone) {
    brushDoneTimer++;
    // sparkles on the clean teeth
    if (brushDoneTimer < 90 && frameCount % 4 == 0) {
      var center = getToothCenter(Math.floor(Math.random() * 12));
      addParticle("sparkle", center.x + randomBetween(-30, 30), center.y + randomBetween(-25, 25), 0, -0.3, 40, "#ffffff", 16);
    }
    return;
  }

  brushTimer++;

  // sugar bugs walk around and bounce off the edges of the teeth area (boundary check)
  for (var i = 0; i < mouthBugs.length; i++) {
    var bug = mouthBugs[i];
    bug.x = bug.x + bug.speedX;
    bug.y = bug.y + bug.speedY;
    if (bug.x < 320) {
      bug.x = 320;
      bug.speedX = Math.abs(bug.speedX);
    }
    if (bug.x > 816) {
      bug.x = 816;
      bug.speedX = -Math.abs(bug.speedX);
    }
    if (bug.y < 236) {
      bug.y = 236;
      bug.speedY = Math.abs(bug.speedY);
    }
    if (bug.y > 466) {
      bug.y = 466;
      bug.speedY = -Math.abs(bug.speedY);
    }
    // once in a while a bug changes direction
    if (Math.random() < 0.01) {
      bug.speedX = randomBugSpeed();
      bug.speedY = randomBugSpeed();
    }
  }

  // food that was pulled out flies up and disappears
  for (var i = foodBits.length - 1; i >= 0; i--) {
    if (foodBits[i].pulled) {
      foodBits[i].y = foodBits[i].y - 6;
      foodBits[i].spin = foodBits[i].spin + 0.3;
      foodBits[i].life--;
      if (foodBits[i].life <= 0) {
        foodBits.splice(i, 1);
      }
    }
  }

  // the toothbrush and the water work while the mouse button is held down
  if (mouseIsDown && mouseY < 548) {
    if (brushTool == "brush") {
      scrubTeeth();
    } else if (brushTool == "water") {
      sprayWater();
    }
  }

  checkBrushingProgress();
}

// toothbrush: the plaque under the brush turns into foam
function scrubTeeth() {
  for (var i = 0; i < plaqueSpots.length; i++) {
    var spot = plaqueSpots[i];
    if (near(mouseX, mouseY, spot.x, spot.y, spot.r + 24)) {
      spot.brushed = Math.min(100, spot.brushed + 1.6);
    }
  }
  if (frameCount % 14 == 0) {
    playSound("brush");
  }
  if (frameCount % 3 == 0) {
    addParticle("foam", mouseX + randomBetween(-22, 22), mouseY + randomBetween(-18, 18),
      randomBetween(-0.5, 0.5), randomBetween(-0.8, -0.2), 28, "#ffffff", randomBetween(4, 9));
  }
}

// water: washes away the foam (only foam that was made by brushing)
function sprayWater() {
  for (var i = 0; i < plaqueSpots.length; i++) {
    var spot = plaqueSpots[i];
    if (near(mouseX, mouseY, spot.x, spot.y, spot.r + 30)) {
      spot.rinsed = Math.min(spot.brushed, spot.rinsed + 2.6);
      // a little celebration the first time a spot is totally clean
      if (spot.rinsed >= 100 && spot.cheered == false) {
        spot.cheered = true;
        sparkleBurst(spot.x, spot.y, 10, "#ffffff");
        addTextParticle(randomItem(["GREAT!", "SPARKLY!", "SUPER!", "SHINY!"]), spot.x, spot.y - 30, MINT, 26);
        playSound("collect");
      }
    }
  }
  if (frameCount % 16 == 0) {
    playSound("splash");
  }
  for (var i = 0; i < 3; i++) {
    addParticle("drop", mouseX + randomBetween(-8, 8), mouseY + randomBetween(-8, 8),
      randomBetween(-2.5, 2.5), randomBetween(-2.5, 0.5), 22, "#5ec8ff", randomBetween(3, 6));
  }
}

function checkBrushingProgress() {
  var foodLeft = 0;
  for (var i = 0; i < foodBits.length; i++) {
    if (foodBits[i].pulled == false) {
      foodLeft++;
    }
  }

  var spotsLeft = 0;
  var spotsNotBrushed = 0;
  var spotWork = 0;
  for (var i = 0; i < plaqueSpots.length; i++) {
    spotWork = spotWork + (plaqueSpots[i].brushed + plaqueSpots[i].rinsed) / 100;
    if (plaqueSpots[i].rinsed < 100) {
      spotsLeft++;
    }
    if (plaqueSpots[i].brushed < 100) {
      spotsNotBrushed++;
    }
  }

  // every food and bug is worth 1, every plaque spot is worth 2 (brush + rinse)
  var total = brushStartCounts.food + brushStartCounts.bugs + brushStartCounts.spots * 2;
  var done = (brushStartCounts.food - foodLeft) + (brushStartCounts.bugs - mouthBugs.length) + spotWork;
  brushProgress = done / total;

  // the Knight tells the player what to do next
  if (foodLeft > 0) {
    brushHint = "Pull out the stuck food with the TWEEZERS!";
    brushHintTool = "tweezers";
  } else if (mouthBugs.length > 0) {
    brushHint = "Zap the sugar bugs with the BUG ZAPPER!";
    brushHintTool = "zapper";
  } else if (spotsNotBrushed > 0) {
    brushHint = "Hold the mouse and scrub the yellow plaque with the TOOTHBRUSH!";
    brushHintTool = "brush";
  } else {
    brushHint = "Hold the mouse and rinse the foam away with WATER!";
    brushHintTool = "water";
  }

  if (foodLeft == 0 && mouthBugs.length == 0 && spotsLeft == 0) {
    finishBrushingLevel();
  }
}

function finishBrushingLevel() {
  brushLevelDone = true;
  brushDoneTimer = 0;
  patient.happy = true;

  // faster cleaning = more stars (later levels have more dirt, so they get more time)
  var seconds = brushTimer / 60;
  brushLevelStars = 1;
  if (seconds <= 70 + brushLevel * 20) {
    brushLevelStars = 2;
  }
  if (seconds <= 40 + brushLevel * 15) {
    brushLevelStars = 3;
  }
  brushTotalStars = brushTotalStars + brushLevelStars;

  sparkleBurst(MOUTH_X, MOUTH_Y, 30, GOLD);
  playSound("win");
}

function nextBrushingLevel() {
  if (brushLevel < 3) {
    brushLevel++;
    setupBrushingLevel();
  } else {
    showEndScreen(true, "ALL SMILES SAVED!",
      ["You cleaned the teeth of 3 patients!", "Stars: " + brushTotalStars + " out of 9"],
      "Brush for two minutes, two times every day, to keep sugar bugs away!");
  }
}


// ---------------- Mouse and keys ----------------

function clickBrushing() {
  if (brushLevelDone) {
    if (brushDoneTimer > 45 && isInside(mouseX, mouseY, brushNextButton)) {
      nextBrushingLevel();
    }
    return;
  }

  // pick a tool from the tray
  for (var i = 0; i < toolButtons.length; i++) {
    if (isInside(mouseX, mouseY, toolButtons[i])) {
      brushTool = brushTools[i].id;
      playSound("click");
      return;
    }
  }

  if (brushTool == "tweezers") {
    pullFood();
  } else if (brushTool == "zapper") {
    zapBug();
  }
}

function keyBrushing(key) {
  // number keys 1-4 pick a tool
  var number = parseInt(key);
  if (number >= 1 && number <= 4) {
    brushTool = brushTools[number - 1].id;
  }
  if (key == "Enter" && brushLevelDone && brushDoneTimer > 45) {
    nextBrushingLevel();
  }
}

function pullFood() {
  for (var i = 0; i < foodBits.length; i++) {
    var food = foodBits[i];
    if (food.pulled == false && near(mouseX, mouseY, food.x, food.y, 30)) {
      food.pulled = true;
      playSound("pop");
      addTextParticle("+1", food.x, food.y - 24, "#7ee08a", 28);
      sparkleBurst(food.x, food.y, 8, "#ffffff");
      return;
    }
  }
}

function zapBug() {
  for (var i = mouthBugs.length - 1; i >= 0; i--) {
    var bug = mouthBugs[i];
    if (near(mouseX, mouseY, bug.x, bug.y, 34)) {
      // sparks fly out in a circle
      for (var s = 0; s < 12; s++) {
        var angle = (s / 12) * Math.PI * 2;
        addParticle("spark", bug.x, bug.y, Math.cos(angle) * 5, Math.sin(angle) * 5, 16, "#ffe66d", 4);
      }
      addTextParticle("ZAP!", bug.x, bug.y - 30, "#ffe66d", 30);
      playSound("zap");
      shakeScreen(4);
      mouthBugs.splice(i, 1);
      return;
    }
  }
  // missed: a small spark so the player sees the zapper works
  addParticle("sparkle", mouseX, mouseY, 0, 0, 12, "#ffe66d", 12);
}


// ---------------- Draw ----------------

function drawBrushing() {
  drawDentistRoom();

  if (patient.type == "kid") {
    drawKidFace();
  } else if (patient.type == "hippo") {
    drawHippoFace();
  } else {
    drawDragonFace();
  }

  drawLampLight();
  drawMouth();
  drawParticles();
  drawBrushingHud();
  drawToolTray();

  if (brushLevelDone) {
    drawBrushLevelComplete();
  } else {
    drawKnightHint();
    drawLevelBanner();
    if (mouseY < 548 && !isInside(mouseX, mouseY, homeButton)) {
      drawToolAtMouse();
    }
  }
}

// warm light from the dentist's lamp shining on the patient
function drawLampLight() {
  var lamp = myContext.createRadialGradient(MOUTH_X, 120, 40, MOUTH_X, 120, 560);
  lamp.addColorStop(0, "rgba(255, 244, 210, 0.22)");
  lamp.addColorStop(1, "rgba(255, 244, 210, 0)");
  myContext.globalCompositeOperation = "lighter";
  myContext.fillStyle = lamp;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);
  myContext.globalCompositeOperation = "source-over";
}

function drawDentistRoom() {
  var wall = myContext.createLinearGradient(0, 0, 0, HEIGHT);
  wall.addColorStop(0, "#c8d2e6");
  wall.addColorStop(1, "#9eabca");
  myContext.fillStyle = wall;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  // tiles on the wall
  myContext.strokeStyle = "rgba(255, 255, 255, 0.35)";
  myContext.lineWidth = 3;
  for (var x = 0; x < WIDTH; x = x + 80) {
    myContext.beginPath();
    myContext.moveTo(x, 0);
    myContext.lineTo(x, HEIGHT);
    myContext.stroke();
  }
  for (var y = 0; y < HEIGHT; y = y + 80) {
    myContext.beginPath();
    myContext.moveTo(0, y);
    myContext.lineTo(WIDTH, y);
    myContext.stroke();
  }
}

// ---- the three patients ----

function drawKidFace() {
  myContext.lineJoin = "round";
  myContext.lineCap = "round";
  myContext.strokeStyle = OUTLINE;

  // ears
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.ellipse(MOUTH_X + side * 430, 330, 58, 80, 0, 0, Math.PI * 2);
    myContext.fillStyle = patient.skin;
    myContext.fill();
    myContext.lineWidth = 6;
    myContext.stroke();
    // curve inside the ear
    myContext.beginPath();
    if (side == -1) {
      myContext.arc(MOUTH_X - 422, 330, 30, Math.PI * 0.6, Math.PI * 1.4);
    } else {
      myContext.arc(MOUTH_X + 422, 330, 30, -Math.PI * 0.4, Math.PI * 0.4);
    }
    myContext.lineWidth = 5;
    myContext.stroke();
  }

  // face
  myContext.beginPath();
  myContext.ellipse(MOUTH_X, 300, 430, 340, 0, 0, Math.PI * 2);
  myContext.fillStyle = patient.skin;
  myContext.fill();
  myContext.lineWidth = 6;
  myContext.stroke();

  // rosy cheeks and freckles
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.ellipse(MOUTH_X + side * 330, 360, 48, 28, 0, 0, Math.PI * 2);
    myContext.fillStyle = "rgba(255, 105, 140, 0.35)";
    myContext.fill();
    if (patient.freckles) {
      for (var f = 0; f < 4; f++) {
        myContext.beginPath();
        myContext.arc(MOUTH_X + side * (305 + f * 16), 330 + (f % 2) * 14, 4, 0, Math.PI * 2);
        myContext.fillStyle = "rgba(120, 60, 30, 0.45)";
        myContext.fill();
      }
    }
  }

  // hair with a wavy fringe
  myContext.beginPath();
  myContext.moveTo(150, 250);
  myContext.bezierCurveTo(110, 20, 300, -80, 568, -80);
  myContext.bezierCurveTo(836, -80, 1026, 20, 986, 250);
  myContext.quadraticCurveTo(968, 110, 880, 42);
  myContext.quadraticCurveTo(830, 84, 770, 34);
  myContext.quadraticCurveTo(712, 80, 660, 28);
  myContext.quadraticCurveTo(606, 76, 548, 26);
  myContext.quadraticCurveTo(494, 76, 440, 30);
  myContext.quadraticCurveTo(384, 82, 330, 36);
  myContext.quadraticCurveTo(200, 80, 150, 250);
  myContext.closePath();
  myContext.fillStyle = patient.hair;
  myContext.fill();
  myContext.lineWidth = 6;
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(300, -10);
  myContext.quadraticCurveTo(420, -50, 540, -40);
  myContext.lineWidth = 8;
  myContext.strokeStyle = "rgba(255, 255, 255, 0.25)";
  myContext.stroke();
  myContext.strokeStyle = OUTLINE;

  drawPatientEyes(115, 135, 34, patient.eyes, "round");

  // nose
  myContext.beginPath();
  myContext.moveTo(550, 150);
  myContext.quadraticCurveTo(568, 168, 586, 150);
  myContext.lineWidth = 5;
  myContext.stroke();
}

function drawHippoFace() {
  myContext.lineJoin = "round";
  myContext.lineCap = "round";
  myContext.strokeStyle = OUTLINE;

  // small round ears
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.ellipse(MOUTH_X + side * 300, 34, 46, 56, side * 0.3, 0, Math.PI * 2);
    myContext.fillStyle = patient.skin;
    myContext.fill();
    myContext.lineWidth = 6;
    myContext.stroke();
    myContext.beginPath();
    myContext.ellipse(MOUTH_X + side * 300, 38, 24, 32, side * 0.3, 0, Math.PI * 2);
    myContext.fillStyle = "#ff9ac8";
    myContext.fill();
  }

  // bumps on top of the head where the eyes sit
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.arc(MOUTH_X + side * 150, 100, 82, 0, Math.PI * 2);
    myContext.fillStyle = patient.skin;
    myContext.fill();
    myContext.lineWidth = 6;
    myContext.stroke();
  }

  // big head
  myContext.beginPath();
  myContext.ellipse(MOUTH_X, 350, 480, 318, 0, 0, Math.PI * 2);
  myContext.fillStyle = patient.skin;
  myContext.fill();
  myContext.lineWidth = 6;
  myContext.stroke();

  // cover the bottom of the eye bumps so they join the head
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.arc(MOUTH_X + side * 150, 100, 76, 0, Math.PI * 2);
    myContext.fillStyle = patient.skin;
    myContext.fill();
  }

  // freckles and cheeks
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.ellipse(MOUTH_X + side * 380, 380, 50, 30, 0, 0, Math.PI * 2);
    myContext.fillStyle = "rgba(255, 105, 160, 0.3)";
    myContext.fill();
    for (var f = 0; f < 3; f++) {
      myContext.beginPath();
      myContext.arc(MOUTH_X + side * (400 - f * 22), 300 + f * 12, 6, 0, Math.PI * 2);
      myContext.fillStyle = patient.lips;
      myContext.fill();
    }
  }

  drawPatientEyes(100, 150, 30, "#3b2a5a", "round");

  // nostrils
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.ellipse(MOUTH_X + side * 60, 150, 18, 11, 0, 0, Math.PI * 2);
    myContext.fillStyle = patient.lips;
    myContext.fill();
    myContext.lineWidth = 4;
    myContext.stroke();
  }
}

function drawDragonFace() {
  myContext.lineJoin = "round";
  myContext.lineCap = "round";
  myContext.strokeStyle = OUTLINE;

  // little horns
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(MOUTH_X + side * 120, 40);
    myContext.quadraticCurveTo(MOUTH_X + side * 190, -10, MOUTH_X + side * 250, -40);
    myContext.quadraticCurveTo(MOUTH_X + side * 230, 20, MOUTH_X + side * 230, 70);
    myContext.closePath();
    myContext.fillStyle = "#fff1c9";
    myContext.fill();
    myContext.lineWidth = 6;
    myContext.stroke();
  }

  // pointy fins on the sides of the head
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(MOUTH_X + side * 420, 190);
    myContext.lineTo(MOUTH_X + side * 540, 150);
    myContext.lineTo(MOUTH_X + side * 480, 250);
    myContext.lineTo(MOUTH_X + side * 560, 300);
    myContext.lineTo(MOUTH_X + side * 440, 360);
    myContext.closePath();
    myContext.fillStyle = patient.lips;
    myContext.fill();
    myContext.lineWidth = 6;
    myContext.stroke();
  }

  // head
  myContext.beginPath();
  myContext.ellipse(MOUTH_X, 330, 450, 330, 0, 0, Math.PI * 2);
  myContext.fillStyle = patient.skin;
  myContext.fill();
  myContext.lineWidth = 6;
  myContext.stroke();

  // light snout around the mouth
  myContext.beginPath();
  myContext.ellipse(MOUTH_X, 360, 392, 222, 0, 0, Math.PI * 2);
  myContext.fillStyle = "#fff2b8";
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();

  // rows of little scales on the cheeks (two loops: rows and scales in a row)
  myContext.strokeStyle = patient.lips;
  myContext.lineWidth = 4;
  for (var side = -1; side <= 1; side = side + 2) {
    for (var row = 0; row < 3; row++) {
      for (var s = 0; s < 3; s++) {
        myContext.beginPath();
        myContext.arc(MOUTH_X + side * (290 + s * 28 + row * 10), 168 + row * 28, 11, 0, Math.PI);
        myContext.stroke();
      }
    }
  }
  myContext.strokeStyle = OUTLINE;

  drawPatientEyes(112, 138, 34, "#ffb703", "slit");

  // nostrils
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.ellipse(MOUTH_X + side * 38, 146, 10, 7, 0, 0, Math.PI * 2);
    myContext.fillStyle = OUTLINE;
    myContext.fill();
  }
}

// eyes for every patient: worried before cleaning, happy (closed) after
function drawPatientEyes(eyeY, spread, size, irisColor, pupilType) {
  for (var side = -1; side <= 1; side = side + 2) {
    var eyeX = MOUTH_X + side * spread;
    myContext.strokeStyle = OUTLINE;

    if (patient.happy) {
      // happy closed eyes like ^ ^
      myContext.beginPath();
      myContext.arc(eyeX, eyeY + 10, size * 0.8, Math.PI * 1.15, Math.PI * 1.85);
      myContext.lineWidth = 7;
      myContext.stroke();
      // relaxed eyebrows
      myContext.beginPath();
      myContext.moveTo(eyeX - size * 0.8, eyeY - size * 1.3);
      myContext.quadraticCurveTo(eyeX, eyeY - size * 1.75, eyeX + size * 0.8, eyeY - size * 1.3);
      myContext.lineWidth = 6;
      myContext.stroke();
    } else {
      myContext.beginPath();
      myContext.ellipse(eyeX, eyeY, size, size * 0.9, 0, 0, Math.PI * 2);
      myContext.fillStyle = "#ffffff";
      myContext.fill();
      myContext.lineWidth = 5;
      myContext.stroke();

      // the eyes look at the tool
      var lookX = Math.max(-size * 0.3, Math.min(size * 0.3, (mouseX - eyeX) / 30));
      var lookY = Math.max(-size * 0.25, Math.min(size * 0.25, (mouseY - eyeY) / 30));
      myContext.beginPath();
      myContext.arc(eyeX + lookX, eyeY + lookY, size * 0.55, 0, Math.PI * 2);
      myContext.fillStyle = irisColor;
      myContext.fill();
      myContext.beginPath();
      if (pupilType == "slit") {
        myContext.ellipse(eyeX + lookX, eyeY + lookY, size * 0.15, size * 0.45, 0, 0, Math.PI * 2);
      } else {
        myContext.arc(eyeX + lookX, eyeY + lookY, size * 0.3, 0, Math.PI * 2);
      }
      myContext.fillStyle = OUTLINE;
      myContext.fill();
      myContext.beginPath();
      myContext.arc(eyeX + lookX - size * 0.18, eyeY + lookY - size * 0.22, size * 0.16, 0, Math.PI * 2);
      myContext.fillStyle = "#ffffff";
      myContext.fill();

      // eyebrows: worried at first (inner end high), then relaxed as the teeth get cleaner
      var worry = Math.max(-0.4, 1 - brushProgress * 2);
      myContext.beginPath();
      myContext.moveTo(eyeX + side * size * 0.9, eyeY - size * 1.3);
      myContext.quadraticCurveTo(eyeX, eyeY - size * (1.3 + 0.35 * (1 - worry)),
        eyeX - side * size * 0.7, eyeY - size * (1.3 + 0.3 * worry));
      myContext.lineWidth = 6;
      myContext.stroke();
    }
  }
}

// ---- inside of the mouth ----

function mouthOval() {
  myContext.beginPath();
  myContext.ellipse(MOUTH_X, MOUTH_Y, 330, 170, 0, 0, Math.PI * 2);
}

function insideOval() {
  myContext.moveTo(MOUTH_X + 296, MOUTH_Y + 12);
  myContext.ellipse(MOUTH_X, MOUTH_Y + 12, 296, 128, 0, 0, Math.PI * 2);
}

function drawMouth() {
  // dark inside of the mouth
  mouthOval();
  var inside = myContext.createRadialGradient(MOUTH_X, MOUTH_Y, 20, MOUTH_X, MOUTH_Y, 320);
  inside.addColorStop(0, "#3a0d22");
  inside.addColorStop(1, "#7a2242");
  myContext.fillStyle = inside;
  myContext.fill();

  // everything below stays inside the mouth (clip)
  myContext.save();
  mouthOval();
  myContext.clip();

  // tongue
  myContext.beginPath();
  myContext.ellipse(MOUTH_X, 432, 180, 76, 0, 0, Math.PI * 2);
  myContext.fillStyle = "#ff7a9c";
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(MOUTH_X, 380);
  myContext.lineTo(MOUTH_X, 420);
  myContext.lineWidth = 4;
  myContext.strokeStyle = "#d94f75";
  myContext.stroke();

  // teeth
  var style = patient.type;
  for (var i = 0; i < 6; i++) {
    drawPatientTooth(toothX[i], topToothY[i], true, style, i);
    drawPatientTooth(toothX[i], bottomToothY[i], false, style, i);
  }

  // gums: the ring between the big oval and the inside oval
  // ("evenodd" only fills the space between the two ovals)
  mouthOval();
  insideOval();
  myContext.fillStyle = "#ff9fb4";
  myContext.fill("evenodd");
  myContext.beginPath();
  insideOval();
  myContext.lineWidth = 4;
  myContext.strokeStyle = "#e06d8c";
  myContext.stroke();

  // dirt: plaque and foam, stuck food, sugar bugs
  for (var i = 0; i < plaqueSpots.length; i++) {
    drawPlaqueSpot(plaqueSpots[i]);
  }
  for (var i = 0; i < foodBits.length; i++) {
    if (foodBits[i].pulled == false) {
      drawFoodBit(foodBits[i]);
    }
  }
  for (var i = 0; i < mouthBugs.length; i++) {
    drawSugarBug(mouthBugs[i].x, mouthBugs[i].y, 0.6);
  }

  myContext.restore();

  // food that was pulled out is drawn outside the clip so it can fly out of the mouth
  for (var i = 0; i < foodBits.length; i++) {
    if (foodBits[i].pulled) {
      drawFoodBit(foodBits[i]);
    }
  }

  // lips around the mouth
  mouthOval();
  myContext.lineWidth = 30;
  myContext.strokeStyle = patient.lips;
  myContext.stroke();
  myContext.beginPath();
  myContext.ellipse(MOUTH_X, MOUTH_Y, 346, 186, 0, 0, Math.PI * 2);
  myContext.lineWidth = 5;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.beginPath();
  myContext.ellipse(MOUTH_X, MOUTH_Y, 314, 154, 0, 0, Math.PI * 2);
  myContext.lineWidth = 4;
  myContext.stroke();
}

// one tooth; top teeth grow down from the gum, bottom teeth grow up
function drawPatientTooth(x, gumY, isTop, style, column) {
  var w = 84;
  var h = 92;
  var dir = 1;
  if (isTop == false) {
    h = 84;
    dir = -1;
  }
  var tipY = gumY + h * dir;

  myContext.beginPath();
  myContext.moveTo(x - w / 2, gumY);
  myContext.lineTo(x + w / 2, gumY);
  if (style == "dragon") {
    // pointy teeth; the 2nd and 5th top teeth are little fangs
    var point = 0;
    if (isTop && (column == 1 || column == 4)) {
      point = 16;
    }
    myContext.lineTo(x + w / 2 - 4, gumY + h * 0.5 * dir);
    myContext.quadraticCurveTo(x + 14, tipY - 8 * dir, x, tipY + point * dir);
    myContext.quadraticCurveTo(x - 14, tipY - 8 * dir, x - w / 2 + 4, gumY + h * 0.5 * dir);
  } else {
    var round = 28;
    if (style == "hippo") {
      round = 12;
    }
    myContext.lineTo(x + w / 2, tipY - round * dir);
    myContext.quadraticCurveTo(x + w / 2, tipY, x + w / 2 - round, tipY);
    myContext.lineTo(x - w / 2 + round, tipY);
    myContext.quadraticCurveTo(x - w / 2, tipY, x - w / 2, tipY - round * dir);
  }
  myContext.closePath();

  var shade = myContext.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  shade.addColorStop(0, "#ffffff");
  shade.addColorStop(1, "#dbe6f5");
  myContext.fillStyle = shade;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  // clean teeth get a shiny line when the level is done
  if (brushLevelDone) {
    myContext.beginPath();
    myContext.moveTo(x - 20, gumY + 40 * dir);
    myContext.lineTo(x - 20, gumY + 62 * dir);
    myContext.lineWidth = 6;
    myContext.strokeStyle = "rgba(255, 255, 255, 0.95)";
    myContext.stroke();
  }
}

// yellow plaque that fades while brushing, then foam that the water washes away
function drawPlaqueSpot(spot) {
  var dirt = (100 - spot.brushed) / 100;
  if (dirt > 0) {
    myContext.globalAlpha = dirt * 0.92;
    myContext.beginPath();
    myContext.moveTo(spot.x + spot.r, spot.y);
    myContext.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
    myContext.moveTo(spot.x + spot.r * 1.2, spot.y - spot.r * 0.4);
    myContext.arc(spot.x + spot.r * 0.55, spot.y - spot.r * 0.4, spot.r * 0.65, 0, Math.PI * 2);
    myContext.moveTo(spot.x, spot.y + spot.r * 0.55);
    myContext.arc(spot.x - spot.r * 0.55, spot.y + spot.r * 0.55, spot.r * 0.55, 0, Math.PI * 2);
    myContext.fillStyle = "#d9b23c";
    myContext.fill();
    myContext.fillStyle = "#a57d1c";
    myContext.beginPath();
    myContext.arc(spot.x - 5, spot.y - 3, 3, 0, Math.PI * 2);
    myContext.arc(spot.x + 7, spot.y + 5, 2.5, 0, Math.PI * 2);
    myContext.arc(spot.x + 2, spot.y - 10, 2, 0, Math.PI * 2);
    myContext.fill();
    myContext.globalAlpha = 1;
  }

  // foam = the part that was brushed but not rinsed yet
  var foam = (spot.brushed - spot.rinsed) / 100;
  var count = Math.ceil(foam * spot.foam.length);
  for (var i = 0; i < count; i++) {
    var bubble = spot.foam[i];
    myContext.beginPath();
    myContext.arc(spot.x + bubble.dx, spot.y + bubble.dy, bubble.r, 0, Math.PI * 2);
    myContext.fillStyle = "#ffffff";
    myContext.fill();
    myContext.lineWidth = 2;
    myContext.strokeStyle = "#9fd8f5";
    myContext.stroke();
  }
}

function drawFoodBit(food) {
  myContext.save();
  myContext.translate(food.x, food.y);
  myContext.rotate(food.spin);
  myContext.scale(1.35, 1.35);
  if (food.pulled) {
    myContext.globalAlpha = food.life / 30;
  }
  myContext.lineJoin = "round";
  myContext.strokeStyle = OUTLINE;
  myContext.lineWidth = 3;

  if (food.type == "broccoli") {
    myContext.fillStyle = "#a8e07a";
    myContext.fillRect(-4, -2, 8, 16);
    myContext.strokeRect(-4, -2, 8, 16);
    myContext.beginPath();
    myContext.moveTo(1, -4);
    myContext.arc(-6, -4, 7, 0, Math.PI * 2);
    myContext.moveTo(13, -4);
    myContext.arc(6, -4, 7, 0, Math.PI * 2);
    myContext.moveTo(7, -11);
    myContext.arc(0, -11, 7, 0, Math.PI * 2);
    myContext.fillStyle = "#3f9f45";
    myContext.fill();
    myContext.stroke();
  } else if (food.type == "popcorn") {
    myContext.beginPath();
    myContext.moveTo(1, 2);
    myContext.arc(-6, 2, 7, 0, Math.PI * 2);
    myContext.moveTo(13, 2);
    myContext.arc(6, 2, 7, 0, Math.PI * 2);
    myContext.moveTo(7, -7);
    myContext.arc(0, -7, 7, 0, Math.PI * 2);
    myContext.fillStyle = "#fff6cf";
    myContext.fill();
    myContext.stroke();
    myContext.beginPath();
    myContext.arc(0, 0, 3, 0, Math.PI * 2);
    myContext.fillStyle = "#f2c14e";
    myContext.fill();
  } else if (food.type == "candy") {
    roundedRect(-11, -8, 22, 16, 6);
    myContext.fillStyle = "#ff6fa5";
    myContext.fill();
    myContext.stroke();
    myContext.beginPath();
    myContext.moveTo(-5, 6);
    myContext.lineTo(3, -6);
    myContext.lineWidth = 3;
    myContext.strokeStyle = "#ffffff";
    myContext.stroke();
  } else {
    roundedRect(-11, -10, 22, 20, 3);
    myContext.fillStyle = "#7b4a2a";
    myContext.fill();
    myContext.stroke();
    myContext.beginPath();
    myContext.moveTo(0, -10);
    myContext.lineTo(0, 10);
    myContext.moveTo(-11, 0);
    myContext.lineTo(11, 0);
    myContext.lineWidth = 2;
    myContext.strokeStyle = "#a8714a";
    myContext.stroke();
  }
  myContext.restore();
}

// ---- the tools ----

// tweezers: (0, 0) is the tip that grabs the food
function drawTweezers() {
  var open = 7;
  if (mouseIsDown) {
    open = 2;
  }
  myContext.lineCap = "round";
  myContext.lineJoin = "round";
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(side * open, 0);
    myContext.lineTo(side * (open + 3), -18);
    myContext.lineTo(side * 7, -84);
    myContext.lineWidth = 11;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();
    myContext.lineWidth = 6;
    myContext.strokeStyle = "#e3e7f0";
    myContext.stroke();
  }
  roundedRect(-11, -96, 22, 16, 6);
  myContext.fillStyle = "#c3c9d8";
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  // grip lines
  for (var i = 0; i < 3; i++) {
    myContext.beginPath();
    myContext.moveTo(-11, -50 - i * 8);
    myContext.lineTo(-5, -50 - i * 8);
    myContext.moveTo(5, -50 - i * 8);
    myContext.lineTo(11, -50 - i * 8);
    myContext.lineWidth = 2;
    myContext.stroke();
  }
}

// water sprayer: (0, 0) is the nozzle
function drawWaterSprayer() {
  roundedRect(-4, 0, 8, 30, 3);
  myContext.fillStyle = "#ffffff";
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  roundedRect(-14, 26, 28, 74, 12);
  var blue = myContext.createLinearGradient(-14, 0, 14, 0);
  blue.addColorStop(0, "#8fdcff");
  blue.addColorStop(1, "#2f9fe0");
  myContext.fillStyle = blue;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();
  // trigger button and a water drop sticker
  roundedRect(-18, 46, 8, 20, 3);
  myContext.fillStyle = "#ffd23f";
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(3, 54);
  myContext.quadraticCurveTo(10, 66, 3, 72);
  myContext.quadraticCurveTo(-4, 66, 3, 54);
  myContext.fillStyle = "#ffffff";
  myContext.fill();
}

// bug zapper: (0, 0) is the glowing star at the top
function drawZapper() {
  var glow = myContext.createRadialGradient(0, 0, 2, 0, 0, 30);
  glow.addColorStop(0, "rgba(255, 240, 120, 0.9)");
  glow.addColorStop(1, "rgba(255, 240, 120, 0)");
  myContext.beginPath();
  myContext.arc(0, 0, 30, 0, Math.PI * 2);
  myContext.fillStyle = glow;
  myContext.fill();

  roundedRect(-7, 14, 14, 78, 7);
  myContext.fillStyle = PURPLE;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  // little lightning bolt on the handle
  myContext.beginPath();
  myContext.moveTo(2, 30);
  myContext.lineTo(-4, 46);
  myContext.lineTo(2, 46);
  myContext.lineTo(-3, 62);
  myContext.lineWidth = 3;
  myContext.strokeStyle = "#ffe66d";
  myContext.stroke();
  drawStar(0, 0, 17, 8, "#ffe66d");
}

// draws the chosen tool where the mouse is
function drawToolAtMouse() {
  myContext.save();
  myContext.translate(mouseX, mouseY);

  if (brushTool == "tweezers") {
    myContext.rotate(0.5);
    drawTweezers();
  } else if (brushTool == "brush") {
    // the bristles go on the mouse, and the brush wiggles while scrubbing
    if (mouseIsDown) {
      myContext.translate(Math.sin(frameCount * 0.9) * 6, 0);
    }
    myContext.rotate(-0.8);
    myContext.scale(0.9, 0.9);
    myContext.translate(-15, 87);
    drawRocketBrush();
  } else if (brushTool == "water") {
    myContext.rotate(-0.5);
    drawWaterSprayer();
  } else if (brushTool == "zapper") {
    myContext.rotate(-0.45);
    drawZapper();
  }
  myContext.restore();
}

function drawToolTray() {
  drawPanel(258, 552, 620, 84, 28);

  for (var i = 0; i < brushTools.length; i++) {
    var tool = brushTools[i];
    var box = toolButtons[i];
    var selected = brushTool == tool.id;
    var lift = 0;
    if (selected) {
      lift = -8;
    }

    // the tool the Knight is talking about pulses with a gold ring
    if (tool.id == brushHintTool && !selected && !brushLevelDone) {
      var ring = 4 + Math.sin(frameCount * 0.2) * 3;
      roundedRect(box.x - ring, box.y - ring, box.w + ring * 2, box.h + ring * 2, 20);
      myContext.lineWidth = 5;
      myContext.strokeStyle = GOLD;
      myContext.stroke();
    }

    roundedRect(box.x, box.y + lift, box.w, box.h, 18);
    if (selected) {
      myContext.fillStyle = "#2e8f86";
    } else if (isInside(mouseX, mouseY, box)) {
      myContext.fillStyle = "#38418c";
    } else {
      myContext.fillStyle = "#262d6b";
    }
    myContext.fill();
    myContext.lineWidth = 3;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();

    // small picture of the tool
    myContext.save();
    myContext.translate(box.x + 32, box.y + lift + 44);
    myContext.scale(0.42, 0.42);
    if (tool.id == "tweezers") {
      myContext.rotate(0.5);
      drawTweezers();
    } else if (tool.id == "brush") {
      myContext.translate(-20, 6);
      myContext.rotate(0.75);
      myContext.scale(0.85, 0.85);
      myContext.translate(-4, 30);
      drawRocketBrush();
    } else if (tool.id == "water") {
      myContext.translate(0, -50);
      drawWaterSprayer();
    } else {
      myContext.translate(0, -30);
      drawZapper();
    }
    myContext.restore();

    drawText("" + (i + 1), box.x + box.w - 16, box.y + lift + 16, 15, GOLD, null);
    wrapText(tool.name, box.x + 92, box.y + lift + 38, 82, 14, LIGHT_TEXT, 16);
  }
}

function drawBrushingHud() {
  drawHomeButton();

  // level and patient
  drawPanel(84, 14, 300, 62, 20);
  drawText("LEVEL " + brushLevel + " OF 3", 234, 34, 21, GOLD, null, 270);
  drawText("Patient: " + patient.name, 234, 58, 16, LIGHT_TEXT, null, 270);

  // how clean the teeth are, and the time
  drawPanel(772, 14, 348, 62, 20);
  drawText("CLEAN", 818, 34, 17, GOLD, null);
  drawProgressBar(852, 23, 190, 22, brushProgress, MINT);
  drawText(Math.round(brushProgress * 100) + "%", 1080, 34, 18, LIGHT_TEXT, null);
  drawText("TIME  " + formatTime(brushTimer), 946, 60, 16, SOFT_TEXT, null);
}

// turns frames into "minutes:seconds"
function formatTime(frames) {
  var seconds = Math.floor(frames / 60);
  var minutes = Math.floor(seconds / 60);
  seconds = seconds % 60;
  if (seconds < 10) {
    return minutes + ":0" + seconds;
  }
  return minutes + ":" + seconds;
}

// the Knight in the corner gives tips
function drawKnightHint() {
  drawKnight(1050, 462, 0.4);

  roundedRect(912, 214, 212, 150, 22);
  myContext.fillStyle = "#f4f1e8";
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(1030, 362);
  myContext.lineTo(1046, 384);
  myContext.lineTo(1056, 362);
  myContext.fillStyle = "#f4f1e8";
  myContext.fill();
  myContext.stroke();
  wrapText(brushHint, 1018, 288, 186, 17, DARK_PURPLE, 22);
}

// big "LEVEL 2" title for the first 1.5 seconds of each level
function drawLevelBanner() {
  drawBanner("LEVEL " + brushLevel, "Help " + patient.name + "!", brushBannerTimer);
}

function drawBrushLevelComplete() {
  if (brushDoneTimer < 40) {
    return;
  }
  myContext.fillStyle = "rgba(10, 12, 35, 0.45)";
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  var grow = popScale(brushDoneTimer - 40);
  myContext.save();
  myContext.translate(WIDTH / 2, 320);
  myContext.scale(grow, grow);
  myContext.translate(-WIDTH / 2, -320);

  drawPanel(298, 100, 540, 450, 34);

  drawTitleText("SPARKLING CLEAN!", WIDTH / 2, 158, 46, 480);
  drawText(patient.name + "'s teeth are healthy!", WIDTH / 2, 212, 22, LIGHT_TEXT, null, 480);

  // stars pop in one after another
  for (var s = 0; s < 3; s++) {
    var color = "#3b4380";
    if (s < brushLevelStars) {
      color = GOLD;
    }
    var starGrow = popScale(brushDoneTimer - 50 - s * 10);
    myContext.save();
    myContext.translate(WIDTH / 2 - 80 + s * 80, 272);
    myContext.scale(starGrow, starGrow);
    drawStar(0, 0, 32, 14, color);
    myContext.restore();
  }

  drawText("Time: " + formatTime(brushTimer), WIDTH / 2, 328, 22, LIGHT_TEXT, null);

  // the Knight's advice for brushing at home
  drawText("SMILE TIP", WIDTH / 2, 358, 17, GOLD, null);
  wrapText(brushAdvice[brushLevel - 1], WIDTH / 2, 394, 470, 20, LIGHT_TEXT, 26);
  drawText("Brush 2 times a day, for 2 minutes!", WIDTH / 2, 437, 17, MINT, null, 470);

  var label = "NEXT PATIENT";
  if (brushLevel == 3) {
    label = "FINISH";
  }
  drawButton(brushNextButton, label, GOLD_1, GOLD_2, 30);
  myContext.restore();
}
