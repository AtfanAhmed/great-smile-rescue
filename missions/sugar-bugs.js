// ==========================================================
//  MISSION 2: SUGAR BUG INVASION
//  Sugar bugs fall towards the teeth at the bottom.
//  The Knight flies left and right and shoots toothpaste
//  bubbles to pop them. 3 waves, then the Cavity King boss.
// ==========================================================

var bugWave = 1;               // 1, 2, 3 = bug waves, 4 = boss fight
var bugHero = { x: 568, y: 468, lastX: 568, tilt: 0 };
var bugLives = 3;
var bugScore = 0;
var bugList = [];              // sugar bugs coming down
var shots = [];                // toothpaste bubbles going up
var candyBombs = [];           // candy thrown by the boss
var bugPowerUps = [];          // floss, shield and apple falling down
var spaceStars = [];           // stars that fly past (so it feels like flying)
var bugsToCome = 0;            // bugs still waiting to come in this wave
var bugSpawnTimer = 0;
var shootTimer = 0;
var doubleShotTimer = 0;
var shieldTimer = 0;
var bugHurtTimer = 0;          // the Knight blinks after being hit
var bugBannerTimer = 0;
var boss = null;               // the Cavity King (only in wave 4)
var bugFinished = false;
var bugFinishTimer = 0;
var combo = 0;                 // bugs popped quickly one after another
var comboTimer = 0;
var teethDamage = [0, 0, 0, 0, 0, 0];   // brown spots on the 6 teeth

var waveSizes = [10, 14, 18];
var waveSpeeds = [0.8, 1.0, 1.2];
// advice between the waves
var bugAdvice = [
  "After a sweet treat, drink some water to wash the sugar off your teeth!",
  "Always brush before bed. At night your mouth makes less spit to fight germs.",
  "Brush for 2 whole minutes. Count to 120 or hum a song while you brush!"
];
var waveClearTimer = 0;

var waveTips = [
  "Sugar bugs love sweets. Pop them before they reach the teeth!",
  "Watch out for the fast orange bugs!",
  "Purple bugs are tough. Hit them 3 times!",
  "The Cavity King is here! Hit him with toothpaste bubbles!"
];
var bottomTeethX = [118, 298, 478, 658, 838, 1018];

// the three kinds of sugar bugs
var bugKinds = {
  normal: { size: 0.8, speed: 1, hp: 1, points: 10, top: "#9be86f", bottom: "#3fae47", swing: 45 },
  fast: { size: 0.62, speed: 1.8, hp: 1, points: 15, top: "#ffc46b", bottom: "#e07b22", swing: 80 },
  tough: { size: 1.05, speed: 0.7, hp: 3, points: 30, top: "#c79bf2", bottom: "#7442b8", swing: 25 }
};


// ---------------- Setup ----------------

function startBugMission() {
  waveClearTimer = 0;
  bugWave = 1;
  bugLives = 3;
  bugScore = 0;
  bugHero.x = 568;
  bugHero.lastX = 568;
  teethDamage = [0, 0, 0, 0, 0, 0];
  doubleShotTimer = 0;
  shieldTimer = 0;
  bugHurtTimer = 0;
  bugFinished = false;
  combo = 0;

  // stars in 3 layers: far ones are small and slow, near ones are big and fast
  spaceStars = [];
  for (var i = 0; i < 90; i++) {
    var layer = i % 3;
    spaceStars.push({ x: randomBetween(0, WIDTH), y: randomBetween(0, HEIGHT), speed: 0.6 + layer * 1.4, size: 1 + layer });
  }
  startBugWave();
}

function startBugWave() {
  bugList = [];
  shots = [];
  candyBombs = [];
  bugPowerUps = [];
  boss = null;
  bugBannerTimer = 0;
  bugSpawnTimer = 120;          // a short wait while the banner shows
  if (bugWave <= 3) {
    bugsToCome = waveSizes[bugWave - 1];
  } else {
    bugsToCome = 0;
    boss = { x: 568, y: -160, hp: 40, maxHp: 40, dir: 1, throwTimer: 140, hitTimer: 0, angry: false };
    shakeScreen(14);
  }
}


// ---------------- Update ----------------

function updateBugMission() {
  updateParticles();
  bugBannerTimer++;

  // the stars fly down the screen; when one leaves the bottom it starts again at the top
  for (var i = 0; i < spaceStars.length; i++) {
    spaceStars[i].y = spaceStars[i].y + spaceStars[i].speed;
    if (spaceStars[i].y > HEIGHT) {
      spaceStars[i].y = -5;
      spaceStars[i].x = randomBetween(0, WIDTH);
    }
  }

  if (bugFinished) {
    bugFinishTimer++;
    if (bugFinishTimer % 8 == 0 && bugFinishTimer < 60) {
      sparkleBurst(randomBetween(300, 840), randomBetween(100, 300), 14, randomItem([GOLD, "#ffffff", MINT]));
    }
    if (bugFinishTimer > 100) {
      showBugEndScreen();
    }
    return;
  }

  // move the Knight (arrow keys, A/D or the mouse) and keep him on the screen
  bugHero.lastX = bugHero.x;
  bugHero.x = getLeftRight(bugHero.x, 8);
  bugHero.x = Math.max(60, Math.min(WIDTH - 60, bugHero.x));
  // lean in the direction he moves
  var speedX = bugHero.x - bugHero.lastX;
  bugHero.tilt = bugHero.tilt + (speedX * 0.035 - bugHero.tilt) * 0.2;

  // sparkly trail under his boots
  if (frameCount % 3 == 0) {
    addParticle("sparkle", bugHero.x + randomBetween(-14, 14), bugHero.y + 48, randomBetween(-0.5, 0.5), 2, 18, MINT, 6);
  }

  // shoot while Space or the mouse button is held down
  if (shootTimer > 0) {
    shootTimer--;
  }
  if ((keys[" "] || (mouseIsDown && mouseY > 90)) && shootTimer == 0 && bugBannerTimer > 30) {
    shootBubble();
  }

  if (doubleShotTimer > 0) {
    doubleShotTimer--;
  }
  if (shieldTimer > 0) {
    shieldTimer--;
  }
  if (bugHurtTimer > 0) {
    bugHurtTimer--;
  }
  comboTimer++;
  if (comboTimer > 90) {
    combo = 0;
  }

  spawnBugs();
  moveShots();
  moveBugs();
  moveBoss();
  moveCandyBombs();
  moveBugPowerUps();

  // wave finished: no bugs left to come and none on the screen
  if (bugWave <= 3 && bugsToCome == 0 && bugList.length == 0) {
    waveClearTimer++;
    if (waveClearTimer == 1) {
      addTextParticle("WAVE CLEAR!", 568, 300, GOLD, 44);
    }
    // a short moment to see the last bug pop, then the Knight's tip and the next wave
    if (waveClearTimer > 50) {
      waveClearTimer = 0;
      showSmileTip(bugAdvice[bugWave - 1]);
      bugWave++;
      startBugWave();
    }
  }
}

function shootBubble() {
  // the bubble comes out of the toothbrush the Knight is holding
  var startX = bugHero.x + 46;
  var startY = bugHero.y - 56;
  if (doubleShotTimer > 0) {
    shots.push({ x: startX - 12, y: startY });
    shots.push({ x: startX + 12, y: startY });
    shootTimer = 8;
  } else {
    shots.push({ x: startX, y: startY });
    shootTimer = 12;
  }
  playSound("shoot");
}

function spawnBugs() {
  if (bugsToCome <= 0) {
    return;
  }
  bugSpawnTimer--;
  if (bugSpawnTimer > 0) {
    return;
  }
  // later waves mix in fast and tough bugs
  var kind = "normal";
  var roll = Math.random();
  if (bugWave >= 2 && roll < 0.3) {
    kind = "fast";
  }
  if (bugWave >= 3 && roll > 0.78) {
    kind = "tough";
  }
  addFallingBug(randomBetween(90, WIDTH - 90), -40, kind);
  bugsToCome--;
  bugSpawnTimer = 62 - bugWave * 10;
}

function addFallingBug(x, y, kind) {
  var info = bugKinds[kind];
  bugList.push({
    x: x, baseX: x, y: y, kind: kind, hp: info.hp, hitTimer: 0,
    speed: (waveSpeeds[Math.min(bugWave, 3) - 1] + randomBetween(0, 0.4)) * info.speed,
    phase: randomBetween(0, 6)
  });
}

function moveShots() {
  for (var i = shots.length - 1; i >= 0; i--) {
    shots[i].y = shots[i].y - 11;
    var hit = false;

    // did this bubble hit a bug?
    for (var b = bugList.length - 1; b >= 0; b--) {
      var size = bugKinds[bugList[b].kind].size;
      if (near(shots[i].x, shots[i].y, bugList[b].x, bugList[b].y, 40 * size)) {
        hitBug(b);
        hit = true;
        break;
      }
    }

    // did it hit the boss?
    if (hit == false && boss != null && boss.y > 0 && near(shots[i].x, shots[i].y, boss.x, boss.y, 85)) {
      hitBoss();
      hit = true;
    }

    if (hit || shots[i].y < -20) {
      if (hit) {
        addParticle("sparkle", shots[i].x, shots[i].y, 0, 0, 12, "#ffffff", 14);
      }
      shots.splice(i, 1);
    }
  }
}

function hitBug(index) {
  var bug = bugList[index];
  bug.hp--;
  bug.hitTimer = 6;
  if (bug.hp > 0) {
    // tough bugs need more hits
    addParticle("sparkle", bug.x, bug.y, 0, -1, 14, "#ffffff", 12);
    return;
  }

  var info = bugKinds[bug.kind];
  sparkleBurst(bug.x, bug.y, 12, info.top);
  playSound("pop");

  // popping bugs quickly one after another makes a combo
  if (comboTimer < 90) {
    combo++;
  } else {
    combo = 1;
  }
  comboTimer = 0;
  var points = info.points + (combo - 1) * 5;
  bugScore = bugScore + points;
  addTextParticle("+" + points, bug.x, bug.y - 20, GOLD, 24);
  if (combo >= 3) {
    addTextParticle("COMBO x" + combo + "!", bugHero.x, bugHero.y - 110, MINT, 28);
  }

  // sometimes a popped bug drops a power-up
  if (Math.random() < 0.13) {
    bugPowerUps.push({ x: bug.x, y: bug.y, type: randomItem(["floss", "shield", "apple"]) });
  }
  bugList.splice(index, 1);
}

function moveBugs() {
  for (var i = bugList.length - 1; i >= 0; i--) {
    var bug = bugList[i];
    bug.y = bug.y + bug.speed;
    // zigzag left and right while falling
    bug.x = bug.baseX + Math.sin(frameCount * 0.03 + bug.phase) * bugKinds[bug.kind].swing;
    if (bug.hitTimer > 0) {
      bug.hitTimer--;
    }

    // the bug reached the teeth: that tooth gets a brown spot
    if (bug.y > 540) {
      var tooth = Math.floor(bug.x / (WIDTH / 6));
      tooth = Math.max(0, Math.min(5, tooth));
      teethDamage[tooth] = Math.min(3, teethDamage[tooth] + 1);
      addTextParticle("OUCH!", bug.x, 520, "#ff7b7b", 26);
      bugList.splice(i, 1);
      hurtBugHero(false);
    }
  }
}

function moveBoss() {
  if (boss == null) {
    return;
  }
  if (boss.hitTimer > 0) {
    boss.hitTimer--;
  }
  // the boss floats down into place
  if (boss.y < 175) {
    boss.y = boss.y + 2;
    return;
  }

  // at half health he gets angry: faster, and throws 3 candies at once
  if (boss.angry == false && boss.hp <= boss.maxHp / 2) {
    boss.angry = true;
    shakeScreen(12);
    flashScreen("255, 80, 80", 0.25);
    addTextParticle("THE KING IS ANGRY!", boss.x, boss.y + 110, "#ff7b7b", 30);
  }

  var speed = 2.2;
  if (boss.angry) {
    speed = 3.6;
  }
  boss.x = boss.x + boss.dir * speed;
  if (boss.x > WIDTH - 170) {
    boss.dir = -1;
  }
  if (boss.x < 170) {
    boss.dir = 1;
  }

  boss.throwTimer--;
  if (boss.throwTimer <= 0) {
    var aim = (bugHero.x - boss.x) / 110;
    candyBombs.push({ x: boss.x, y: boss.y + 60, speedX: aim, speedY: 4.2, spin: 0 });
    if (boss.angry) {
      candyBombs.push({ x: boss.x, y: boss.y + 60, speedX: aim - 2, speedY: 4, spin: 0 });
      candyBombs.push({ x: boss.x, y: boss.y + 60, speedX: aim + 2, speedY: 4, spin: 0 });
      boss.throwTimer = 75;
    } else {
      boss.throwTimer = 60;
    }
  }
  // and sometimes sends a small bug
  if (frameCount % 170 == 0) {
    addFallingBug(boss.x, boss.y + 40, randomItem(["normal", "fast"]));
  }
}

function hitBoss() {
  boss.hp--;
  boss.hitTimer = 5;
  bugScore = bugScore + 5;
  playSound("pop");
  shakeScreen(2.5);
  addParticle("sparkle", boss.x + randomBetween(-50, 50), boss.y + randomBetween(-40, 40), 0, -1, 20, "#ffffff", 14);
  if (boss.hp <= 0) {
    // the boss is beaten: a big sparkly explosion
    for (var i = 0; i < 6; i++) {
      sparkleBurst(boss.x + randomBetween(-70, 70), boss.y + randomBetween(-60, 60), 14, randomItem([GOLD, "#c79bf2", "#ffffff"]));
    }
    for (var i = 0; i < 30; i++) {
      addParticle("confetti", boss.x, boss.y, randomBetween(-7, 7), randomBetween(-9, 2), 90, randomItem([GOLD, MINT, "#ffffff", "#c79bf2"]), 12);
    }
    shakeScreen(22);
    flashScreen("255, 255, 255", 0.7);
    addTextParticle("+200", boss.x, boss.y, GOLD, 44);
    playSound("win");
    bugScore = bugScore + 200;
    boss = null;
    bugList = [];
    candyBombs = [];
    bugFinished = true;
    bugFinishTimer = 0;
  }
}

function moveCandyBombs() {
  for (var i = candyBombs.length - 1; i >= 0; i--) {
    var candy = candyBombs[i];
    candy.x = candy.x + candy.speedX;
    candy.y = candy.y + candy.speedY;
    candy.spin = candy.spin + 0.15;
    if (near(candy.x, candy.y, bugHero.x, bugHero.y - 10, 42)) {
      candyBombs.splice(i, 1);
      hurtBugHero(true);
    } else if (candy.y > HEIGHT + 30) {
      candyBombs.splice(i, 1);
    }
  }
}

function moveBugPowerUps() {
  for (var i = bugPowerUps.length - 1; i >= 0; i--) {
    var item = bugPowerUps[i];
    item.y = item.y + 2;
    if (near(item.x, item.y, bugHero.x, bugHero.y - 10, 52)) {
      playSound("powerup");
      sparkleBurst(item.x, item.y, 12, GOLD);
      if (item.type == "floss") {
        doubleShotTimer = 480;
        addTextParticle("DOUBLE SHOT!", item.x, item.y - 30, MINT, 26);
      } else if (item.type == "shield") {
        shieldTimer = 300;
        addTextParticle("SHIELD!", item.x, item.y - 30, "#7fc0f0", 26);
      } else {
        bugLives = Math.min(3, bugLives + 1);
        addTextParticle("+1 HEART", item.x, item.y - 30, "#ff7b7b", 26);
      }
      bugPowerUps.splice(i, 1);
    } else if (item.y > HEIGHT + 30) {
      bugPowerUps.splice(i, 1);
    }
  }
}

// lose a heart (the shield and the blinking time protect the Knight)
function hurtBugHero(fromCandy) {
  if (shieldTimer > 0) {
    addTextParticle("BLOCKED!", bugHero.x, bugHero.y - 80, "#7fc0f0", 24);
    return;
  }
  if (fromCandy && bugHurtTimer > 0) {
    return;
  }
  bugLives--;
  bugHurtTimer = 90;
  combo = 0;
  playSound("hurt");
  loseHeartEffect(bugHero.x, bugHero.y - 60);
  if (bugLives <= 0) {
    showEndScreen(false, "OH NO, CAVITIES!",
      ["The sugar bugs got to the teeth.", "Score: " + bugScore],
      "Sugar bugs make acid from sweets, and acid can make holes in teeth. Brush two times a day!");
  }
}

function showBugEndScreen() {
  showEndScreen(true, "SMILE DEFENDED!",
    ["You beat the Cavity King!", "Score: " + bugScore],
    "Sugar bugs make acid from sweets, and acid can make holes in teeth. Brush two times a day!");
}


// ---------------- Mouse and keys ----------------

function clickBugMission() {
  // holding the mouse button shoots (see updateBugMission)
}

function keyBugMission(key) {
}


// ---------------- Draw ----------------

function drawBugMission() {
  drawSpaceBackground();
  drawBottomTeeth();

  for (var i = 0; i < bugPowerUps.length; i++) {
    drawPowerUp(bugPowerUps[i].type, bugPowerUps[i].x, bugPowerUps[i].y + Math.sin(frameCount * 0.1 + i) * 4);
  }
  for (var i = 0; i < bugList.length; i++) {
    var bug = bugList[i];
    var info = bugKinds[bug.kind];
    if (bug.hitTimer > 0) {
      drawSugarBug(bug.x, bug.y, info.size, "#ffffff", "#ffd6e0");
    } else {
      drawSugarBug(bug.x, bug.y, info.size, info.top, info.bottom);
    }
    // tough bugs show how many hits they have left
    if (bug.kind == "tough") {
      for (var h = 0; h < bug.hp; h++) {
        drawCircle(bug.x - 12 + h * 12, bug.y - 48, 4, GOLD);
      }
    }
  }
  if (boss != null) {
    drawCavityKing(boss.x, boss.y, boss.hitTimer > 0, boss.angry);
  }
  for (var i = 0; i < candyBombs.length; i++) {
    myContext.save();
    myContext.translate(candyBombs[i].x, candyBombs[i].y);
    myContext.rotate(candyBombs[i].spin);
    drawCandy(0, 0, 0.7, "#e0607e");
    myContext.restore();
  }
  for (var i = 0; i < shots.length; i++) {
    drawToothpasteShot(shots[i].x, shots[i].y);
  }

  // the Knight blinks after being hit (only drawn on some frames)
  if (bugHurtTimer == 0 || Math.floor(bugHurtTimer / 6) % 2 == 0) {
    drawKnight(bugHero.x, bugHero.y, 0.3, { tilt: bugHero.tilt, wind: 2 });
  }
  if (shieldTimer > 0) {
    myContext.beginPath();
    myContext.arc(bugHero.x, bugHero.y - 8, 72 + Math.sin(frameCount * 0.2) * 3, 0, Math.PI * 2);
    myContext.fillStyle = "rgba(90, 169, 230, 0.18)";
    myContext.fill();
    myContext.lineWidth = 3;
    myContext.strokeStyle = "rgba(160, 210, 255, 0.9)";
    myContext.stroke();
  }

  drawParticles();
  drawBugHud();

  if (bugWave <= 3) {
    drawBanner("WAVE " + bugWave + " OF 3", waveTips[bugWave - 1], bugBannerTimer);
  } else if (bugFinished == false) {
    drawBanner("BOSS BATTLE!", waveTips[3], bugBannerTimer);
  } else {
    drawBanner("VICTORY!", "The Cavity King is gone!", Math.min(bugFinishTimer, 60));
  }
}

// space background: dark sky with stars flying past in 3 layers
function drawSpaceBackground() {
  var sky = myContext.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#090d26");
  sky.addColorStop(0.6, "#1a2150");
  sky.addColorStop(1, "#3a3070");
  myContext.fillStyle = sky;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  // soft coloured clouds far away
  var glow = myContext.createRadialGradient(260, 220, 10, 260, 220, 300);
  glow.addColorStop(0, "rgba(120, 90, 200, 0.25)");
  glow.addColorStop(1, "rgba(120, 90, 200, 0)");
  myContext.fillStyle = glow;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);
  glow = myContext.createRadialGradient(880, 330, 10, 880, 330, 280);
  glow.addColorStop(0, "rgba(60, 160, 200, 0.18)");
  glow.addColorStop(1, "rgba(60, 160, 200, 0)");
  myContext.fillStyle = glow;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  myContext.fillStyle = "rgba(255, 250, 230, 0.85)";
  for (var i = 0; i < spaceStars.length; i++) {
    var star = spaceStars[i];
    // fast stars are drawn as short streaks
    myContext.fillRect(star.x, star.y, star.size, star.size + star.speed * 2);
  }
}

// a row of big teeth at the bottom of the screen; bugs that get there leave brown spots
function drawBottomTeeth() {
  myContext.fillStyle = "#c4687e";
  myContext.fillRect(0, 600, WIDTH, 40);
  myContext.beginPath();
  myContext.moveTo(0, 600);
  myContext.lineTo(WIDTH, 600);
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  for (var i = 0; i < 6; i++) {
    var x = bottomTeethX[i];
    myContext.beginPath();
    myContext.moveTo(x - 70, 612);
    myContext.lineTo(x - 70, 572);
    myContext.quadraticCurveTo(x - 70, 546, x - 40, 548);
    myContext.quadraticCurveTo(x, 538, x + 40, 548);
    myContext.quadraticCurveTo(x + 70, 546, x + 70, 572);
    myContext.lineTo(x + 70, 612);
    myContext.closePath();
    var shade = myContext.createLinearGradient(x - 70, 0, x + 70, 0);
    shade.addColorStop(0, "#ffffff");
    shade.addColorStop(1, "#c9d4e8");
    myContext.fillStyle = shade;
    myContext.fill();
    myContext.lineWidth = 4;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();
    // shine
    myContext.beginPath();
    myContext.moveTo(x - 52, 570);
    myContext.quadraticCurveTo(x - 50, 556, x - 34, 556);
    myContext.lineWidth = 4;
    myContext.strokeStyle = "rgba(255, 255, 255, 0.9)";
    myContext.stroke();

    // brown cavity spots for every bug that got through
    for (var d = 0; d < teethDamage[i]; d++) {
      myContext.beginPath();
      myContext.arc(x - 30 + d * 30, 578 + (d % 2) * 8, 9, 0, Math.PI * 2);
      myContext.fillStyle = "#7b5a2a";
      myContext.fill();
    }
  }
}

// glowing toothpaste bubble with a short trail
function drawToothpasteShot(x, y) {
  var trail = myContext.createLinearGradient(x, y, x, y + 34);
  trail.addColorStop(0, "rgba(120, 255, 230, 0.7)");
  trail.addColorStop(1, "rgba(120, 255, 230, 0)");
  myContext.fillStyle = trail;
  myContext.fillRect(x - 5, y, 10, 34);

  myContext.globalCompositeOperation = "lighter";
  myContext.beginPath();
  myContext.arc(x, y, 14, 0, Math.PI * 2);
  myContext.fillStyle = "rgba(80, 220, 200, 0.35)";
  myContext.fill();
  myContext.globalCompositeOperation = "source-over";

  myContext.beginPath();
  myContext.arc(x, y, 8, 0, Math.PI * 2);
  myContext.fillStyle = "#e9fffb";
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.strokeStyle = MINT;
  myContext.stroke();
}

// the boss: a big grumpy sugar blob with a crown (red when he is angry)
function drawCavityKing(x, y, flash, angry) {
  myContext.save();
  myContext.translate(x, y);
  var wobble = Math.sin(frameCount * 0.05) * 0.05;
  if (angry) {
    wobble = Math.sin(frameCount * 0.3) * 0.06;
  }
  myContext.rotate(wobble);
  myContext.lineJoin = "round";
  myContext.lineCap = "round";
  myContext.strokeStyle = OUTLINE;

  // angry glow
  if (angry) {
    var glow = myContext.createRadialGradient(0, 10, 40, 0, 10, 150);
    glow.addColorStop(0, "rgba(255, 70, 90, 0.45)");
    glow.addColorStop(1, "rgba(255, 70, 90, 0)");
    myContext.beginPath();
    myContext.arc(0, 10, 150, 0, Math.PI * 2);
    myContext.fillStyle = glow;
    myContext.fill();
  }

  // little arms
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(side * 70, 10);
    myContext.quadraticCurveTo(side * 110, -10 + Math.sin(frameCount * 0.1) * 10, side * 104, 30);
    myContext.lineWidth = 12;
    myContext.stroke();
  }

  // body
  myContext.beginPath();
  myContext.ellipse(0, 10, 88, 72, 0, 0, Math.PI * 2);
  var body = myContext.createLinearGradient(0, -60, 0, 80);
  if (flash) {
    body.addColorStop(0, "#ffffff");
    body.addColorStop(1, "#ffd6e0");
  } else if (angry) {
    body.addColorStop(0, "#c2508a");
    body.addColorStop(1, "#6a1f4a");
  } else {
    body.addColorStop(0, "#8e5bb5");
    body.addColorStop(1, "#4a2a6e");
  }
  myContext.fillStyle = body;
  myContext.fill();
  myContext.lineWidth = 5;
  myContext.stroke();

  // candy sprinkles on his body
  var colors = ["#e0607e", GOLD, MINT, "#ffffff"];
  for (var i = 0; i < 8; i++) {
    var sx = -60 + i * 17;
    var sy = 40 + (i % 3) * 10 - 10;
    myContext.beginPath();
    myContext.moveTo(sx - 4, sy - 3);
    myContext.lineTo(sx + 4, sy + 3);
    myContext.lineWidth = 4;
    myContext.strokeStyle = colors[i % 4];
    myContext.stroke();
  }
  myContext.strokeStyle = OUTLINE;

  // crown
  myContext.beginPath();
  myContext.moveTo(-44, -52);
  myContext.lineTo(-48, -92);
  myContext.lineTo(-22, -70);
  myContext.lineTo(0, -100);
  myContext.lineTo(22, -70);
  myContext.lineTo(48, -92);
  myContext.lineTo(44, -52);
  myContext.closePath();
  myContext.fillStyle = GOLD;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();
  drawCircle(0, -66, 6, "#e0607e");

  // eyes and eyebrows
  for (var side = -1; side <= 1; side = side + 2) {
    drawCircle(side * 30, -10, 17, "#ffffff");
    myContext.beginPath();
    myContext.arc(side * 27, -6, 8, 0, Math.PI * 2);
    if (angry) {
      myContext.fillStyle = "#c0203a";
    } else {
      myContext.fillStyle = OUTLINE;
    }
    myContext.fill();
    myContext.beginPath();
    myContext.moveTo(side * 12, -30);
    myContext.lineTo(side * 48, -40);
    myContext.lineWidth = 7;
    myContext.stroke();
  }

  // big grin with two fangs
  myContext.beginPath();
  myContext.moveTo(-36, 22);
  myContext.quadraticCurveTo(0, 52, 36, 22);
  myContext.closePath();
  myContext.fillStyle = "#3a0d22";
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(side * 18, 26);
    myContext.lineTo(side * 12, 38);
    myContext.lineTo(side * 6, 28);
    myContext.closePath();
    myContext.fillStyle = "#ffffff";
    myContext.fill();
  }
  myContext.restore();
}

function drawBugHud() {
  drawHomeButton();

  drawPanel(84, 14, 260, 62, 20);
  if (bugWave <= 3) {
    drawText("WAVE " + bugWave + " OF 3", 214, 33, 21, GOLD, null);
  } else {
    drawText("BOSS BATTLE", 214, 33, 21, GOLD, null);
  }
  drawText("Score: " + countUp("bugs", bugScore), 214, 58, 17, LIGHT_TEXT, null);

  drawPanel(WIDTH - 166, 14, 150, 62, 20);
  drawHearts(WIDTH - 125, 50, bugLives, 3);

  // power-ups that are switched on
  var iconX = WIDTH - 204;
  if (doubleShotTimer > 0) {
    drawPowerUp("floss", iconX, 45);
    iconX = iconX - 62;
  }
  if (shieldTimer > 0) {
    drawPowerUp("shield", iconX, 45);
  }

  // combo counter
  if (combo >= 2) {
    drawText("COMBO x" + combo, 214, 96, 20, MINT, OUTLINE);
  }

  // the boss's health bar
  if (boss != null) {
    drawPanel(WIDTH / 2 - 190, 14, 380, 50, 18);
    drawText("CAVITY KING", WIDTH / 2, 30, 16, LIGHT_TEXT, null);
    drawProgressBar(WIDTH / 2 - 170, 42, 340, 14, boss.hp / boss.maxHp, "#e5484d");
  }

  // how to play (shown at the start)
  if (bugWave == 1 && bugBannerTimer < 400) {
    drawPanel(WIDTH / 2 - 300, 84, 600, 40, 18);
    drawText("Move: arrow keys or mouse     Shoot: hold Space or the mouse button", WIDTH / 2, 105, 17, LIGHT_TEXT, null, 570);
  }
}
