// ==========================================================
//  MISSION 4: SMILE RUNNER
//  The Knight runs through town to the Smile Castle (the dentist).
//  Jump over sweets and cavity holes, stomp sugar bugs, use the
//  toothbrush platforms, and collect stars and healthy snacks.
//  3 long levels, each one faster than the last.
//
//  Everything has a "world x" position. The screen shows the part
//  of the world from runDistance to runDistance + WIDTH, so
//  screen x = world x - runDistance.
// ==========================================================

var GROUND_Y = 520;               // where the Knight's feet touch the road
var RUNNER_X = 210;               // the Knight always stays at this x on the screen
var runLevel = 1;
var runStartLevel = 1;            // checkpoint: Play Again continues from here after losing
var runner = { y: GROUND_Y, speedY: 0, onGround: true, jumps: 0, squash: 0 };
var runLives = 3;
var runScore = 0;
var runStars = 0;
var runDistance = 0;              // how far the world has scrolled in this level
var runSpeed = 0;
var runLengths = [14000, 19000, 25000];
var runBaseSpeeds = [6, 6.8, 7.6];
var nextChunkAt = 0;              // world x where the next group of things is placed
var runHurtTimer = 0;
var runBannerTimer = 0;
var runLevelDone = false;
var runDoneTimer = 0;
var runShield = false;
var runMagnetTimer = 0;
var runFact = "";
var runFactTimer = 0;
var halfwayShown = false;
var runFalling = false;           // true while the Knight drops into a cavity hole
var runWalkIn = 0;                // at the end of a level the Knight runs to the castle door

// things in the world
var runObstacles = [];            // sweets on the road (height 1 or a stack of 2)
var runPits = [];                 // cavity holes in the road
var runBugs = [];                 // walking and flying sugar bugs
var runPlatforms = [];            // floating toothbrushes to stand on
var runStarList = [];             // stars to collect
var runSnacks = [];               // healthy snacks to collect
var runPowerUps = [];

var runLevelNames = ["Breakfast Bay", "Lunch Lane", "Snack Street"];
var runLevelTips = [
  "Jump over sweets and holes. Land on sugar bugs to stomp them!",
  "Two sweets in a row? Press jump again in the air!",
  "Last run! Tall candy stacks need a big double jump!"
];
// advice after each level
var runAdvice = [
  "Visit the dentist every 6 months for a check-up and a cleaning.",
  "Playing sports? Wear a mouthguard to keep your teeth safe!"
];
var sweetTypes = ["candy", "lollipop", "cupcake", "soda", "donut"];


// ---------------- Setup ----------------

function startRunnerMission() {
  runLevel = runStartLevel;
  runScore = 0;
  runStars = 0;
  startRunnerLevel();
}

function startRunnerLevel() {
  runLives = 3;                   // full hearts at the start of every level
  runDistance = 0;
  runObstacles = [];
  runPits = [];
  runBugs = [];
  runPlatforms = [];
  runStarList = [];
  runSnacks = [];
  runPowerUps = [];
  nextChunkAt = 900;
  runner.y = GROUND_Y;
  runner.speedY = 0;
  runner.onGround = true;
  runner.jumps = 0;
  runner.squash = 0;
  runHurtTimer = 0;
  runBannerTimer = 0;
  runLevelDone = false;
  runDoneTimer = 0;
  runShield = false;
  runMagnetTimer = 0;
  runFactTimer = 0;
  halfwayShown = false;
  runFalling = false;
  runWalkIn = 0;
}

// the Knight can jump, and jump once more in the air (double jump)
function runnerJump() {
  if (runLevelDone || runFalling || runBannerTimer < 70) {
    return;
  }
  if (runner.onGround) {
    runner.speedY = -15.5;
    runner.onGround = false;
    runner.jumps = 1;
    runner.squash = -0.15;
    playSound("jump");
    for (var i = 0; i < 6; i++) {
      addParticle("dust", RUNNER_X + randomBetween(-20, 20), runner.y - 4, randomBetween(-2, 0), randomBetween(-1, 0), 22, "rgba(200, 205, 225, 0.6)", 7);
    }
  } else if (runner.jumps < 2) {
    runner.speedY = -13;
    runner.jumps = 2;
    runner.squash = -0.15;
    playSound("jump");
    sparkleBurst(RUNNER_X, runner.y - 10, 10, MINT);
  }
}


// ---------------- Making the level ----------------
// The level is built in small groups ("chunks") just before they come on the screen.
// Each kind of chunk adds a few things, then returns how long it is.

function addChunks() {
  var levelEnd = runLengths[runLevel - 1] - 900;     // keep the end clear for the castle
  while (nextChunkAt < runDistance + WIDTH + 400 && nextChunkAt < levelEnd) {
    var length = makeChunk(nextChunkAt);
    nextChunkAt = nextChunkAt + length + randomBetween(240, 400) - runLevel * 25;
  }
}

function makeChunk(x) {
  // the later levels have more kinds of chunks
  var kinds = ["sweet", "sweet", "bug", "snacks", "pit"];
  if (runLevel >= 2) {
    kinds.push("double", "flyer", "platforms", "pit", "bug");
  }
  if (runLevel >= 3) {
    kinds.push("stack", "flyer", "platforms", "pit", "double");
  }
  if (Math.random() < 0.12) {
    runPowerUps.push({ x: x + 100, y: GROUND_Y - 140, type: randomItem(["shield", "magnet", "apple"]) });
    return 200;
  }

  var kind = randomItem(kinds);
  if (kind == "sweet") {
    addSweet(x + 80, 1);
    addStarArc(x + 20, 5, 120);
    return 200;
  }
  if (kind == "double") {
    addSweet(x + 60, 1);
    addSweet(x + 190, 1);
    addStarArc(x + 10, 7, 170);
    return 280;
  }
  if (kind == "stack") {
    addSweet(x + 80, 2);
    addStarArc(x, 6, 190);
    return 220;
  }
  if (kind == "pit") {
    var width = 110 + runLevel * 25 + randomBetween(0, 40);
    runPits.push({ start: x + 40, end: x + 40 + width });
    addStarArc(x + 20, 5, 110 + width * 0.2);
    return width + 80;
  }
  if (kind == "bug") {
    runBugs.push({ x: x + 240, y: GROUND_Y - 24, flying: false, phase: 0, squashed: false, timer: 0 });
    for (var i = 0; i < 3; i++) {
      runStarList.push({ x: x + 210 + i * 30, y: GROUND_Y - 150, taken: false });
    }
    return 280;
  }
  if (kind == "flyer") {
    runBugs.push({ x: x + 140, y: GROUND_Y - 150, baseY: GROUND_Y - 150, flying: true, phase: randomBetween(0, 6), squashed: false, timer: 0 });
    return 220;
  }
  if (kind == "platforms") {
    runPlatforms.push({ x: x + 40, y: GROUND_Y - 110, w: 170 });
    runPlatforms.push({ x: x + 290, y: GROUND_Y - 200, w: 170 });
    runSnacks.push({ x: x + 340, y: GROUND_Y - 262, type: randomItem(healthySnacks) });
    runSnacks.push({ x: x + 410, y: GROUND_Y - 262, type: randomItem(healthySnacks) });
    addSweet(x + 380, 1);
    return 520;
  }
  // a row of healthy snacks
  var height = randomItem([GROUND_Y - 60, GROUND_Y - 150]);
  for (var i = 0; i < 3; i++) {
    runSnacks.push({ x: x + 60 + i * 70, y: height, type: randomItem(healthySnacks) });
  }
  return 260;
}

function addSweet(x, height) {
  runObstacles.push({ x: x, type: randomItem(sweetTypes), height: height, hit: false, flyY: 0, spin: 0 });
}

// stars in a curve (like a rainbow), showing where to jump
function addStarArc(x, count, peak) {
  for (var i = 0; i < count; i++) {
    var t = i / (count - 1);
    runStarList.push({ x: x + i * 42, y: GROUND_Y - 60 - Math.sin(t * Math.PI) * peak, taken: false });
  }
}


// ---------------- Update ----------------

function updateRunnerMission() {
  updateParticles();
  if (runLives <= 0) {
    return;                       // game over, wait for the end screen
  }
  runBannerTimer++;
  if (runFactTimer > 0) {
    runFactTimer--;
  }

  if (runLevelDone) {
    updateLevelEnd();
    return;
  }

  // wait for the level title before running
  if (runBannerTimer < 70) {
    return;
  }

  // the Knight runs faster as the level goes on (the road stops while he falls in a hole)
  var progress = runDistance / runLengths[runLevel - 1];
  runSpeed = runBaseSpeeds[runLevel - 1] + progress * 1.4;
  if (runFalling == false) {
    runDistance = runDistance + runSpeed;
    runScore = runScore + 1;
  }

  if (progress >= 0.5 && halfwayShown == false) {
    halfwayShown = true;
    addTextParticle("HALFWAY THERE!", RUNNER_X + 300, 230, GOLD, 34);
  }

  addChunks();
  moveRunner();
  checkRunnerHits();
  removeOldThings();

  if (runHurtTimer > 0) {
    runHurtTimer--;
  }
  if (runMagnetTimer > 0) {
    runMagnetTimer--;
  }

  // reached the castle
  if (runDistance >= runLengths[runLevel - 1]) {
    runLevelDone = true;
    runDoneTimer = 0;
    runScore = runScore + 200;
    addTextParticle("+200", RUNNER_X, runner.y - 140, GOLD, 34);
    playSound("win");
  }
}

// the Knight runs in through the castle door, then the next level starts
function updateLevelEnd() {
  runDoneTimer++;
  moveRunner();
  var doorX = runLengths[runLevel - 1] - runDistance + 260;
  if (runWalkIn < doorX) {
    runWalkIn = Math.min(doorX, runWalkIn + 5);
  }
  if (runDoneTimer > 70 && runDoneTimer < 150 && runDoneTimer % 10 == 0) {
    sparkleBurst(randomBetween(380, 760), randomBetween(140, 360), 10, GOLD);
  }
  if (runDoneTimer == 150 && runLevel < 3) {
    showSmileTip(runAdvice[runLevel - 1]);
  }
  if (runDoneTimer == 200) {
    if (runLevel < 3) {
      changeScreen(function () {
        runLevel++;
        startRunnerLevel();
      });
    } else {
      runStartLevel = 1;
      showEndScreen(true, "WELCOME TO THE SMILE CASTLE!",
        ["You ran all the way to the dentist!", "Score: " + runScore + "     Stars: " + runStars],
        "Visit the dentist for regular check-ups. The dentist helps keep your smile healthy!");
    }
  }
}

// is there road under this world x? (no road over a cavity hole)
function overPit(worldX) {
  for (var i = 0; i < runPits.length; i++) {
    if (worldX > runPits[i].start + 12 && worldX < runPits[i].end - 12) {
      return true;
    }
  }
  return false;
}

function moveRunner() {
  var worldX = runDistance + RUNNER_X;
  var feetBefore = runner.y;

  // gravity pulls the Knight down every frame
  runner.speedY = runner.speedY + 0.75;
  runner.y = runner.y + runner.speedY;
  var wasOnGround = runner.onGround;
  runner.onGround = false;

  // land on a toothbrush platform (only when falling onto its top)
  if (runner.speedY >= 0) {
    for (var i = 0; i < runPlatforms.length; i++) {
      var p = runPlatforms[i];
      if (worldX > p.x - 18 && worldX < p.x + p.w + 18 && feetBefore <= p.y + 2 && runner.y >= p.y) {
        runner.y = p.y;
        landRunner(wasOnGround);
      }
    }
  }

  // land on the road, unless there is a hole here
  if (runner.onGround == false && runner.y >= GROUND_Y && feetBefore <= GROUND_Y + 2 && overPit(worldX) == false) {
    runner.y = GROUND_Y;
    landRunner(wasOnGround);
  }

  // fell into a cavity hole
  if (runner.y > GROUND_Y + 170) {
    fallInHole();
  }

  runner.squash = runner.squash * 0.82;
  // dropped below the road: the Knight is falling into a cavity hole
  if (runner.y > GROUND_Y + 6 && runFalling == false) {
    runFalling = true;
    addTextParticle("OOPS! A CAVITY!", RUNNER_X + 130, 380, "#ff7b7b", 30);
  }
  if (runner.onGround && frameCount % 6 == 0) {
    addParticle("dust", RUNNER_X + runWalkIn - 24, runner.y - 4, -runSpeed * 0.4, -0.4, 20, "rgba(200, 205, 225, 0.45)", 5);
  }
}

function landRunner(wasOnGround) {
  if (wasOnGround == false) {
    // landing: squash flat and puff some dust
    runner.squash = 0.22;
    for (var i = 0; i < 6; i++) {
      addParticle("dust", RUNNER_X + runWalkIn + randomBetween(-26, 26), runner.y - 4, randomBetween(-2.5, 1), randomBetween(-1.2, 0), 24, "rgba(200, 205, 225, 0.6)", 8);
    }
  }
  runner.speedY = 0;
  runner.onGround = true;
  runner.jumps = 0;
}

function fallInHole() {
  // put the Knight back on the road just after the hole
  var worldX = runDistance + RUNNER_X;
  for (var i = 0; i < runPits.length; i++) {
    if (worldX > runPits[i].start && worldX < runPits[i].end) {
      runDistance = runPits[i].end - RUNNER_X + 40;
    }
  }
  runner.y = GROUND_Y - 130;
  runner.speedY = 0;
  runner.jumps = 1;
  runFalling = false;
  hurtRunner(true);
}

// lose a heart (the shield takes the hit instead, and blinking keeps the Knight safe for a moment)
function hurtRunner(fromHole) {
  if (runHurtTimer > 0 && fromHole == false) {
    return;
  }
  if (runShield) {
    runShield = false;
    runHurtTimer = 60;
    playSound("pop");
    addTextParticle("SHIELD SAVED YOU!", RUNNER_X + 60, runner.y - 150, "#7fc0f0", 26);
    sparkleBurst(RUNNER_X, runner.y - 50, 14, "#7fc0f0");
    return;
  }
  runLives--;
  runHurtTimer = 90;
  playSound("hurt");
  loseHeartEffect(RUNNER_X, runner.y - 120);
  if (runLives <= 0) {
    runStartLevel = runLevel;
    showEndScreen(false, "OUT OF HEARTS!",
      ["You made it to Level " + runLevel + ": " + runLevelNames[runLevel - 1] + ".", "Press PLAY AGAIN to keep going from here!"],
      "Sweets are OK sometimes, but healthy snacks are better for your teeth!");
  }
}

function checkRunnerHits() {
  var worldX = runDistance + RUNNER_X;
  var bodyY = runner.y - 50;

  // sweets on the road
  for (var i = 0; i < runObstacles.length; i++) {
    var sweet = runObstacles[i];
    var top = GROUND_Y - 62;
    if (sweet.height == 2) {
      top = GROUND_Y - 114;
    }
    if (sweet.hit == false && Math.abs(sweet.x - worldX) < 36 && runner.y > top + 8) {
      sweet.hit = true;
      addTextParticle("TOO SWEET!", RUNNER_X + 40, runner.y - 150, "#ff7b7b", 26);
      hurtRunner(false);
    }
    // a sweet that was bumped flies away spinning
    if (sweet.hit) {
      sweet.flyY = sweet.flyY - 7;
      sweet.spin = sweet.spin + 0.3;
      sweet.x = sweet.x + runSpeed + 4;
    }
  }

  // sugar bugs: land on top to stomp them, touch them any other way and it hurts
  for (var i = 0; i < runBugs.length; i++) {
    var bug = runBugs[i];
    if (bug.squashed) {
      bug.timer++;
      continue;
    }
    if (bug.flying) {
      bug.x = bug.x - 1;
      bug.y = bug.baseY + Math.sin(frameCount * 0.05 + bug.phase) * 40;
    } else {
      bug.x = bug.x - 1.4;     // walking towards the Knight
    }
    // flying bugs have a smaller hit box, so the Knight can run under them
    var reach = 62;
    if (bug.flying) {
      reach = 46;
    }
    var dx = Math.abs(bug.x - worldX);
    if (dx < 50 && runner.speedY > 1 && runner.y > bug.y - 34 && runner.y < bug.y + 16) {
      bug.squashed = true;
      bug.timer = 0;
      runner.speedY = -11;          // bounce off the bug
      runner.jumps = 1;
      runScore = runScore + 50;
      addTextParticle("STOMP! +50", bug.x - runDistance, bug.y - 40, GOLD, 28);
      sparkleBurst(bug.x - runDistance, bug.y, 12, "#9be86f");
      shakeScreen(4);
      playSound("stomp");
    } else if (dx < 38 && Math.abs(bug.y - bodyY) < reach) {
      hurtRunner(false);
    }
  }

  // stars, snacks and power-ups (the magnet pulls stars and snacks closer)
  var magnet = runMagnetTimer > 0;
  for (var i = 0; i < runStarList.length; i++) {
    var star = runStarList[i];
    if (star.taken) {
      continue;
    }
    if (magnet && Math.abs(star.x - worldX) < 260) {
      star.x = star.x + (worldX - star.x) * 0.15;
      star.y = star.y + (bodyY - star.y) * 0.15;
    }
    if (Math.abs(star.x - worldX) < 34 && Math.abs(star.y - bodyY) < 62) {
      star.taken = true;
      runStars++;
      playSound("star");
      runScore = runScore + 5;
      addParticle("sparkle", star.x - runDistance, star.y, 0, -1, 18, GOLD, 14);
    }
  }
  for (var i = runSnacks.length - 1; i >= 0; i--) {
    var snack = runSnacks[i];
    if (magnet && Math.abs(snack.x - worldX) < 260) {
      snack.x = snack.x + (worldX - snack.x) * 0.15;
      snack.y = snack.y + (bodyY - snack.y) * 0.15;
    }
    if (Math.abs(snack.x - worldX) < 44 && Math.abs(snack.y - bodyY) < 52) {
      runScore = runScore + 20;
      addTextParticle("+20", snack.x - runDistance, snack.y - 30, "#7ee08a", 26);
      sparkleBurst(snack.x - runDistance, snack.y, 8, "#ffffff");
      playSound("collect");
      runFact = snackFacts[snack.type];
      runFactTimer = 200;
      runSnacks.splice(i, 1);
    }
  }
  for (var i = runPowerUps.length - 1; i >= 0; i--) {
    var item = runPowerUps[i];
    if (Math.abs(item.x - worldX) < 48 && Math.abs(item.y - bodyY) < 70) {
      playSound("powerup");
      sparkleBurst(item.x - runDistance, item.y, 14, GOLD);
      if (item.type == "shield") {
        runShield = true;
        addTextParticle("SHIELD!", RUNNER_X + 60, item.y - 40, "#7fc0f0", 28);
      } else if (item.type == "magnet") {
        runMagnetTimer = 480;
        addTextParticle("MAGNET!", RUNNER_X + 60, item.y - 40, "#ff8f8f", 28);
      } else {
        runLives = Math.min(3, runLives + 1);
        addTextParticle("+1 HEART", RUNNER_X + 60, item.y - 40, "#ff7b7b", 28);
      }
      runPowerUps.splice(i, 1);
    }
  }
}

// things that went off the left side of the screen are removed from their arrays
function removeOldThings() {
  var leftEdge = runDistance - 300;
  for (var i = runObstacles.length - 1; i >= 0; i--) {
    if (runObstacles[i].x < leftEdge || runObstacles[i].flyY < -600) {
      runObstacles.splice(i, 1);
    }
  }
  for (var i = runPits.length - 1; i >= 0; i--) {
    if (runPits[i].end < leftEdge) {
      runPits.splice(i, 1);
    }
  }
  for (var i = runBugs.length - 1; i >= 0; i--) {
    if (runBugs[i].x < leftEdge || runBugs[i].timer > 40) {
      runBugs.splice(i, 1);
    }
  }
  for (var i = runPlatforms.length - 1; i >= 0; i--) {
    if (runPlatforms[i].x + runPlatforms[i].w < leftEdge) {
      runPlatforms.splice(i, 1);
    }
  }
  for (var i = runStarList.length - 1; i >= 0; i--) {
    if (runStarList[i].x < leftEdge || runStarList[i].taken) {
      runStarList.splice(i, 1);
    }
  }
  for (var i = runSnacks.length - 1; i >= 0; i--) {
    if (runSnacks[i].x < leftEdge) {
      runSnacks.splice(i, 1);
    }
  }
  for (var i = runPowerUps.length - 1; i >= 0; i--) {
    if (runPowerUps[i].x < leftEdge) {
      runPowerUps.splice(i, 1);
    }
  }
}


// ---------------- Mouse and keys ----------------

function clickRunnerMission() {
  runnerJump();
}

function keyRunnerMission(key) {
  if (key == " " || key == "ArrowUp" || key == "w" || key == "W") {
    runnerJump();
  }
}


// ---------------- Draw ----------------

function drawRunnerMission() {
  drawRunnerBackground();
  drawRoad();

  // the castle comes into view near the end of the level
  var castleX = RUNNER_X + (runLengths[runLevel - 1] - runDistance) + 260;
  if (castleX < WIDTH + 300) {
    drawSmileCastle(castleX, GROUND_Y);
    if (runLevelDone) {
      // the door lights up when the Knight gets there
      var glow = Math.min(1, runDoneTimer / 60);
      var light = myContext.createRadialGradient(castleX, GROUND_Y - 80, 10, castleX, GROUND_Y - 80, 170);
      light.addColorStop(0, "rgba(255, 230, 150, " + 0.55 * glow + ")");
      light.addColorStop(1, "rgba(255, 230, 150, 0)");
      myContext.fillStyle = light;
      myContext.fillRect(castleX - 170, GROUND_Y - 250, 340, 250);
    }
  }

  for (var i = 0; i < runPlatforms.length; i++) {
    drawToothbrushPlatform(runPlatforms[i].x - runDistance, runPlatforms[i].y, runPlatforms[i].w);
  }
  for (var i = 0; i < runStarList.length; i++) {
    var star = runStarList[i];
    drawStar(star.x - runDistance, star.y + Math.sin(frameCount * 0.1 + i) * 3, 13, 6, GOLD);
  }
  for (var i = 0; i < runSnacks.length; i++) {
    var bob = Math.sin(frameCount * 0.1 + i) * 5;
    drawSnack(runSnacks[i].type, runSnacks[i].x - runDistance, runSnacks[i].y + bob, 0.8);
  }
  for (var i = 0; i < runPowerUps.length; i++) {
    drawPowerUp(runPowerUps[i].type, runPowerUps[i].x - runDistance, runPowerUps[i].y + Math.sin(frameCount * 0.1) * 5);
  }
  for (var i = 0; i < runObstacles.length; i++) {
    drawRoadSweet(runObstacles[i]);
  }
  for (var i = 0; i < runBugs.length; i++) {
    drawRunnerBug(runBugs[i]);
  }

  drawRunnerKnight();
  drawParticles();
  drawForeground();
  drawRunnerHud();

  if (runLevelDone) {
    if (runDoneTimer > 80) {
      var next = "Welcome to the Smile Castle!";
      if (runLevel < 3) {
        next = "Next stop: " + runLevelNames[runLevel] + "!";
      }
      drawBanner("YOU MADE IT!", next, Math.min(runDoneTimer - 80, 60));
    }
  } else {
    drawBanner("LEVEL " + runLevel + ": " + runLevelNames[runLevel - 1], runLevelTips[runLevel - 1], runBannerTimer);
  }
}

function drawRunnerKnight() {
  var x = RUNNER_X + runWalkIn;
  var worldX = runDistance + RUNNER_X;

  // at the end of a level the Knight fades away into the castle door
  var alpha = 1;
  if (runLevelDone) {
    var doorX = runLengths[runLevel - 1] - runDistance + 260;
    alpha = Math.max(0, Math.min(1, 1 - (runDoneTimer - doorX / 5) / 20));
    if (alpha <= 0) {
      return;
    }
  }

  // shadow on the ground (smaller when the Knight is higher), not over a hole
  if (overPit(worldX) == false && runner.y <= GROUND_Y) {
    var height = GROUND_Y - runner.y;
    drawShadow(x, GROUND_Y + 2, Math.max(12, 34 - height * 0.12));
  }

  // inside a hole, only the part of the Knight that is in the hole can be seen
  if (runFalling) {
    myContext.save();
    myContext.beginPath();
    myContext.rect(0, 0, WIDTH, GROUND_Y);
    for (var i = 0; i < runPits.length; i++) {
      myContext.rect(runPits[i].start - runDistance + 8, GROUND_Y, runPits[i].end - runPits[i].start - 16, HEIGHT - GROUND_Y);
    }
    myContext.clip();
  }

  if (runHurtTimer == 0 || Math.floor(runHurtTimer / 6) % 2 == 0) {
    var running = runner.onGround && runBannerTimer > 70;
    if (runLevelDone && runWalkIn >= runLengths[runLevel - 1] - runDistance + 260) {
      running = false;
    }
    var lean = 0.12;
    if (runner.onGround == false) {
      lean = 0.22;
    }
    if (runFalling) {
      lean = Math.sin(frameCount * 0.6) * 0.3;     // wobbling as he falls
    }
    var bob = 0;
    if (running) {
      bob = -Math.abs(Math.sin((runDistance + runWalkIn) * 0.09)) * 6;
    }
    myContext.globalAlpha = alpha;
    drawKnight(x, runner.y - 47 + bob, 0.3,
      { running: running, step: (runDistance + runWalkIn) * 0.09, tilt: lean, squash: runner.squash, wind: 2.2 });
    myContext.globalAlpha = 1;
  }
  if (runFalling) {
    myContext.restore();
  }
  if (runShield) {
    myContext.beginPath();
    myContext.arc(x, runner.y - 50, 66 + Math.sin(frameCount * 0.2) * 3, 0, Math.PI * 2);
    myContext.fillStyle = "rgba(90, 169, 230, 0.15)";
    myContext.fill();
    myContext.lineWidth = 3;
    myContext.strokeStyle = "rgba(160, 210, 255, 0.9)";
    myContext.stroke();
  }
}

// sweets on the road: one, or a stack of two
function drawRoadSweet(sweet) {
  var x = sweet.x - runDistance;
  if (sweet.hit) {
    myContext.save();
    myContext.translate(x, GROUND_Y - 34 + sweet.flyY);
    myContext.rotate(sweet.spin);
    drawSnack(sweet.type, 0, 0, 1.15);
    myContext.restore();
    return;
  }
  drawShadow(x, GROUND_Y + 2, 30);
  drawSnack(sweet.type, x, GROUND_Y - 34, 1.15);
  if (sweet.height == 2) {
    drawSnack("candy", x, GROUND_Y - 88, 1.05);
  }
}

function drawRunnerBug(bug) {
  var x = bug.x - runDistance;
  if (bug.squashed) {
    // a squashed bug is flat and fades away
    myContext.globalAlpha = Math.max(0, 1 - bug.timer / 40);
    myContext.save();
    myContext.translate(x, GROUND_Y - 6);
    if (bug.flying) {
      myContext.translate(0, bug.y - GROUND_Y + 6 + bug.timer * 4);
    }
    myContext.scale(1.4, 0.35);
    drawSugarBug(0, 0, 0.7);
    myContext.restore();
    myContext.globalAlpha = 1;
    return;
  }
  if (bug.flying) {
    // little wings flapping
    var flap = Math.sin(frameCount * 0.5) * 8;
    myContext.fillStyle = "rgba(230, 240, 255, 0.75)";
    myContext.beginPath();
    myContext.ellipse(x - 20, bug.y - 26, 16, 8 + flap * 0.3, -0.5, 0, Math.PI * 2);
    myContext.ellipse(x + 20, bug.y - 26, 16, 8 + flap * 0.3, 0.5, 0, Math.PI * 2);
    myContext.fill();
    drawSugarBug(x, bug.y, 0.7, "#ffc46b", "#e07b22");
  } else {
    drawShadow(x, GROUND_Y + 2, 26);
    var hop = -Math.abs(Math.sin(frameCount * 0.25 + bug.x * 0.01)) * 6;
    drawSugarBug(x, bug.y + hop, 0.75);
  }
}

// a giant floating toothbrush to stand on
function drawToothbrushPlatform(x, y, w) {
  myContext.lineJoin = "round";
  // bristles hanging under the right end
  myContext.fillStyle = "#f4f1e8";
  for (var i = 0; i < 5; i++) {
    roundedRect(x + w - 62 + i * 11, y + 14, 8, 22, 3);
    myContext.fill();
    myContext.lineWidth = 2;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();
  }
  // handle (the top is what the Knight stands on)
  roundedRect(x, y, w, 20, 10);
  var handle = myContext.createLinearGradient(0, y, 0, y + 20);
  handle.addColorStop(0, "#7fd6cf");
  handle.addColorStop(1, "#2e8f86");
  myContext.fillStyle = handle;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.fillStyle = "rgba(255, 255, 255, 0.5)";
  myContext.fillRect(x + 14, y + 4, w - 90, 4);
}

// sky and buildings change with each level (dawn, sunset, night)
function drawRunnerBackground() {
  var skies = [
    ["#1a1640", "#5a3f7a", "#d98a8a"],
    ["#121a3f", "#3b3f86", "#c97b4f"],
    ["#0b0f2a", "#1d2659", "#33397a"]
  ];
  var colors = skies[runLevel - 1];
  var sky = myContext.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, colors[0]);
  sky.addColorStop(0.6, colors[1]);
  sky.addColorStop(1, colors[2]);
  myContext.fillStyle = sky;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  for (var i = 0; i < twinkles.length; i++) {
    if (twinkles[i].y < 260 || runLevel == 3) {
      var size = twinkles[i].size * (0.3 + 0.7 * Math.abs(Math.sin(frameCount * 0.03 + twinkles[i].phase)));
      drawSparkle(twinkles[i].x, twinkles[i].y * 0.7, size, "rgba(255, 250, 230, 0.8)");
    }
  }
  if (runLevel == 1) {
    // big soft morning sun low in the sky
    var sun = myContext.createRadialGradient(860, 360, 20, 860, 360, 200);
    sun.addColorStop(0, "rgba(255, 220, 190, 0.9)");
    sun.addColorStop(0.3, "rgba(255, 190, 170, 0.5)");
    sun.addColorStop(1, "rgba(255, 190, 170, 0)");
    myContext.fillStyle = sun;
    myContext.fillRect(0, 0, WIDTH, GROUND_Y);
  } else {
    drawMoon(880, 160, 40);
  }

  // layer 1: far hills (slow)
  var hillShift = (runDistance * 0.15) % 400;
  myContext.fillStyle = "rgba(20, 25, 70, 0.75)";
  for (var i = -1; i < 5; i++) {
    myContext.beginPath();
    myContext.arc(i * 400 - hillShift + 200, 480, 230, Math.PI, 0);
    myContext.fill();
  }

  // layer 2: buildings (medium speed), different for each level
  var shift = (runDistance * 0.45) % 260;
  var firstIndex = Math.floor(runDistance * 0.45 / 260);
  for (var i = -1; i < 6; i++) {
    var bx = i * 260 - shift + 40;
    var n = firstIndex + i + 100;      // a number for this building, so it keeps the same look
    if (runLevel == 1) {
      drawHouse(bx, n);
    } else if (runLevel == 2) {
      drawShop(bx, n);
    } else {
      drawCandyFactory(bx, n);
    }
  }
}

function drawHouse(x, n) {
  var colors = ["#3a3270", "#43356e", "#2f3a7a", "#4a3a6a"];
  var h = 110 + (n % 3) * 30;
  myContext.fillStyle = colors[n % 4];
  myContext.fillRect(x, GROUND_Y - h, 150, h);
  myContext.beginPath();
  myContext.moveTo(x - 12, GROUND_Y - h);
  myContext.lineTo(x + 75, GROUND_Y - h - 60);
  myContext.lineTo(x + 162, GROUND_Y - h);
  myContext.closePath();
  myContext.fillStyle = "#1e1a45";
  myContext.fill();
  myContext.fillStyle = "#f2d27a";
  myContext.fillRect(x + 24, GROUND_Y - h + 26, 30, 26);
  myContext.fillRect(x + 96, GROUND_Y - h + 26, 30, 26);
  myContext.fillStyle = "#1e1a45";
  myContext.fillRect(x + 62, GROUND_Y - 50, 28, 50);
}

function drawShop(x, n) {
  var colors = ["#3a4a8a", "#4a3a7a", "#2f5a7a", "#5a3a6a"];
  var signs = ["FRUIT", "VEGGIES", "MILK", "BAKERY", "CHEESE"];
  var h = 150 + (n % 2) * 40;
  myContext.fillStyle = colors[n % 4];
  myContext.fillRect(x, GROUND_Y - h, 190, h);
  // striped awning
  for (var s = 0; s < 6; s++) {
    if (s % 2 == 0) {
      myContext.fillStyle = "#e9e4f5";
    } else {
      myContext.fillStyle = "#c2508a";
    }
    myContext.fillRect(x + s * 32, GROUND_Y - 96, 32, 22);
  }
  // big lit window and the sign
  myContext.fillStyle = "#f2d27a";
  myContext.fillRect(x + 20, GROUND_Y - 68, 110, 50);
  roundedRect(x + 30, GROUND_Y - h + 18, 130, 34, 8);
  myContext.fillStyle = "#1e1a45";
  myContext.fill();
  drawText(signs[n % 5], x + 95, GROUND_Y - h + 36, 18, GOLD, null, 120);
}

function drawCandyFactory(x, n) {
  var h = 190 + (n % 3) * 30;
  myContext.fillStyle = "#2a2460";
  myContext.fillRect(x, GROUND_Y - h, 200, h);
  // chimney with puffs of smoke
  myContext.fillRect(x + 140, GROUND_Y - h - 60, 30, 60);
  var puff = (frameCount * 0.6 + n * 20) % 60;
  myContext.fillStyle = "rgba(200, 190, 230, " + (0.5 - puff / 120) + ")";
  myContext.beginPath();
  myContext.arc(x + 155 + puff * 0.4, GROUND_Y - h - 70 - puff, 10 + puff * 0.3, 0, Math.PI * 2);
  myContext.fill();
  // candy-striped roof
  for (var s = 0; s < 5; s++) {
    if (s % 2 == 0) {
      myContext.fillStyle = "#e0607e";
    } else {
      myContext.fillStyle = "#f4f1e8";
    }
    myContext.fillRect(x + s * 40, GROUND_Y - h, 40, 16);
  }
  // glowing round windows
  myContext.fillStyle = "#f2d27a";
  for (var w = 0; w < 3; w++) {
    myContext.beginPath();
    myContext.arc(x + 40 + w * 60, GROUND_Y - h + 60, 14, 0, Math.PI * 2);
    myContext.fill();
  }
}

// the road, with dark cavity holes in it
function drawRoad() {
  myContext.fillStyle = "#2c3a4f";
  myContext.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
  myContext.fillStyle = "#3e8a5a";
  myContext.fillRect(0, GROUND_Y, WIDTH, 16);
  myContext.beginPath();
  myContext.moveTo(0, GROUND_Y);
  myContext.lineTo(WIDTH, GROUND_Y);
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  var lineShift = runDistance % 120;
  myContext.fillStyle = "#c9ced9";
  for (var x = -lineShift; x < WIDTH; x = x + 120) {
    myContext.fillRect(x, GROUND_Y + 62, 60, 8);
  }

  for (var i = 0; i < runPits.length; i++) {
    var left = runPits[i].start - runDistance;
    var right = runPits[i].end - runDistance;
    if (right < -20 || left > WIDTH + 20) {
      continue;
    }
    // a hole with a bumpy edge, like a cavity in a tooth
    myContext.beginPath();
    myContext.moveTo(left, GROUND_Y - 2);
    myContext.lineTo(right, GROUND_Y - 2);
    myContext.lineTo(right - 10, GROUND_Y + 40);
    myContext.lineTo(right - 4, HEIGHT);
    myContext.lineTo(left + 4, HEIGHT);
    myContext.lineTo(left + 10, GROUND_Y + 40);
    myContext.closePath();
    var hole = myContext.createLinearGradient(0, GROUND_Y, 0, HEIGHT);
    hole.addColorStop(0, "#2a1a14");
    hole.addColorStop(1, "#060408");
    myContext.fillStyle = hole;
    myContext.fill();
    myContext.lineWidth = 4;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();
    // brown cavity edge
    myContext.beginPath();
    myContext.moveTo(left, GROUND_Y);
    myContext.lineTo(right, GROUND_Y);
    myContext.lineWidth = 6;
    myContext.strokeStyle = "#7b5a2a";
    myContext.stroke();
  }
}

// bushes in front of the road move faster than everything else (closest layer)
function drawForeground() {
  var shift = (runDistance * 1.3) % 300;
  for (var i = -1; i < 6; i++) {
    var bushX = i * 300 - shift + 80;
    myContext.beginPath();
    myContext.moveTo(bushX - 50, HEIGHT);
    myContext.arc(bushX - 30, HEIGHT - 8, 28, Math.PI, 0);
    myContext.arc(bushX + 10, HEIGHT - 14, 36, Math.PI, 0);
    myContext.arc(bushX + 50, HEIGHT - 6, 26, Math.PI, 0);
    myContext.closePath();
    myContext.fillStyle = "#1d3b33";
    myContext.fill();
  }
}

// the dentist's castle with a big tooth for a door
function drawSmileCastle(x, groundY) {
  myContext.save();
  myContext.translate(x, groundY);
  myContext.lineJoin = "round";
  myContext.strokeStyle = OUTLINE;
  myContext.lineWidth = 5;

  var towers = [[-150, 230], [-60, 300], [30, 300], [120, 230]];
  for (var i = 0; i < towers.length; i++) {
    var towerX = towers[i][0];
    var towerHeight = towers[i][1];
    myContext.fillStyle = "#e7e3f2";
    myContext.fillRect(towerX, -towerHeight, 80, towerHeight);
    myContext.strokeRect(towerX, -towerHeight, 80, towerHeight);
    myContext.beginPath();
    myContext.moveTo(towerX - 10, -towerHeight);
    myContext.lineTo(towerX + 40, -towerHeight - 60);
    myContext.lineTo(towerX + 90, -towerHeight);
    myContext.closePath();
    myContext.fillStyle = "#3a48a8";
    myContext.fill();
    myContext.stroke();
    myContext.fillStyle = "#f2d27a";
    myContext.fillRect(towerX + 26, -towerHeight + 40, 28, 34);
  }

  // door shaped like a big tooth
  myContext.save();
  myContext.translate(0, -78);
  myContext.scale(0.55, 0.55);
  toothPath();
  myContext.fillStyle = "#ffffff";
  myContext.fill();
  myContext.lineWidth = 9;
  myContext.stroke();
  myContext.restore();
  myContext.beginPath();
  myContext.arc(0, -86, 18, 0.15 * Math.PI, 0.85 * Math.PI);
  myContext.lineWidth = 5;
  myContext.stroke();

  // flag on top
  myContext.beginPath();
  myContext.moveTo(-20, -360);
  myContext.lineTo(-20, -420);
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(-20, -420);
  myContext.quadraticCurveTo(10, -428 + Math.sin(frameCount * 0.1) * 6, 40, -410);
  myContext.lineTo(-20, -394);
  myContext.closePath();
  myContext.fillStyle = GOLD;
  myContext.fill();
  myContext.stroke();

  drawText("DENTIST", 0, -200, 22, GOLD, OUTLINE);
  myContext.restore();
}

function drawRunnerHud() {
  drawHomeButton();

  drawPanel(84, 14, 300, 62, 20);
  drawText("LEVEL " + runLevel + ": " + runLevelNames[runLevel - 1], 234, 33, 19, GOLD, null, 280);
  drawText("Score: " + countUp("runner", runScore), 234, 58, 17, LIGHT_TEXT, null);

  // how close the Knight is to the castle
  drawPanel(WIDTH / 2 - 190, 14, 380, 62, 20);
  drawText("TO THE SMILE CASTLE", WIDTH / 2, 32, 17, LIGHT_TEXT, null);
  var amount = runDistance / runLengths[runLevel - 1];
  drawProgressBar(WIDTH / 2 - 170, 46, 320, 16, amount, GOLD);
  drawCircle(WIDTH / 2 - 170 + 320 * Math.min(1, amount), 54, 9, "#ffffff");
  drawSmallCastleIcon(WIDTH / 2 + 166, 54);

  // stars collected
  drawPanel(WIDTH - 312, 14, 132, 62, 20);
  drawStar(WIDTH - 280, 45, 15, 7, GOLD);
  drawText("" + runStars, WIDTH - 225, 46, 24, LIGHT_TEXT, null);

  drawPanel(WIDTH - 166, 14, 150, 62, 20);
  drawHearts(WIDTH - 125, 50, runLives, 3);

  // active power-ups
  var iconY = 108;
  if (runShield) {
    drawPowerUp("shield", WIDTH - 46, iconY);
    iconY = iconY + 64;
  }
  if (runMagnetTimer > 0) {
    drawPowerUp("magnet", WIDTH - 46, iconY);
  }

  // a fact about the last healthy snack
  if (runFactTimer > 0) {
    drawPanel(WIDTH / 2 - 320, 584, 640, 40, 18);
    drawText(runFact, WIDTH / 2, 604, 18, LIGHT_TEXT, null, 610);
  }

  if (runBannerTimer < 420 && runLevelDone == false) {
    drawPanel(WIDTH / 2 - 300, 84, 600, 36, 16);
    drawText("Jump: Space, Up arrow or click. Press again in the air to double jump!", WIDTH / 2, 103, 16, SOFT_TEXT, null, 580);
  }
}

function drawSmallCastleIcon(x, y) {
  myContext.fillStyle = "#e7e3f2";
  myContext.fillRect(x - 10, y - 10, 20, 16);
  myContext.beginPath();
  myContext.moveTo(x - 13, y - 10);
  myContext.lineTo(x, y - 22);
  myContext.lineTo(x + 13, y - 10);
  myContext.closePath();
  myContext.fillStyle = "#3a48a8";
  myContext.fill();
}
