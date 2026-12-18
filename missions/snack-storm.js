// ==========================================================
//  MISSION 3: SNACK STORM
//  Snacks fall from the sky. The Knight catches healthy
//  snacks in his basket and stays away from sugary ones.
//  3 levels; level 3 has the Candy Cloud.
// ==========================================================

var snackLevel = 1;
var snackHero = { x: 568, y: 470, lastX: 568, tilt: 0, step: 0, moving: false };
var basketBounce = 0;           // the basket squashes when something lands in it
var snackLives = 3;
var snackScore = 0;
var snackCaught = 0;            // healthy snacks caught in this level
var snackGoals = [10, 12, 15];
var fallingSnacks = [];
var snackSpawnTimer = 0;
var snackCombo = 0;             // healthy snacks in a row
var magnetTimer = 0;
var snackShield = false;
var snackHurtTimer = 0;
var snackBannerTimer = 0;
var snackLevelDone = false;
var snackDoneTimer = 0;
var candyCloud = { x: -200, dir: 1, dropTimer: 60 };
var snackFact = "Catch the healthy snacks in your basket!";

var healthySnacks = ["apple", "carrot", "cheese", "milk", "broccoli"];
var sugarySnacks = ["candy", "lollipop", "donut", "soda", "cupcake"];
var snackFacts = {
  apple: "Crunchy apples are a great snack for your teeth!",
  carrot: "Crunchy carrots are a great snack for your teeth!",
  cheese: "Cheese has calcium, which helps make teeth strong.",
  milk: "Milk has calcium, which helps make teeth strong.",
  broccoli: "Veggies like broccoli keep your body and smile healthy."
};
// advice after each level
var snackAdvice = [
  "Crunchy apples and carrots help clean your teeth while you chew!",
  "Water is the best drink for teeth. Soda and juice have lots of sugar."
];

var snackLevelTips = [
  "Catch " + 10 + " healthy snacks. Stay away from sweets!",
  "Now the snacks zigzag. Catch " + 12 + " healthy snacks!",
  "Watch out for the Candy Cloud! Catch " + 15 + " healthy snacks!"
];


// ---------------- Setup ----------------

function startSnackMission() {
  snackLevel = 1;
  snackLives = 3;
  snackScore = 0;
  startSnackLevel();
}

function startSnackLevel() {
  fallingSnacks = [];
  snackCaught = 0;
  snackCombo = 0;
  magnetTimer = 0;
  snackShield = false;
  snackHurtTimer = 0;
  snackBannerTimer = 0;
  snackSpawnTimer = 100;
  snackLevelDone = false;
  snackDoneTimer = 0;
  snackHero.x = 568;
  candyCloud.x = -200;
  candyCloud.dir = 1;
}


// ---------------- Update ----------------

function updateSnackMission() {
  updateParticles();
  snackBannerTimer++;

  if (snackLevelDone) {
    snackDoneTimer++;
    if (snackDoneTimer == 90 && snackLevel < 3) {
      showSmileTip(snackAdvice[snackLevel - 1]);
    }
    if (snackDoneTimer > 150) {
      if (snackLevel < 3) {
        snackLevel++;
        startSnackLevel();
      } else {
        showEndScreen(true, "SNACK CHAMPION!",
          ["You caught all the healthy snacks!", "Score: " + snackScore],
          "Fruit, veggies, cheese and milk are great snacks for strong teeth. Keep sweets for special times!");
      }
    }
    return;
  }

  // move the Knight and keep him inside the screen (boundary check)
  snackHero.lastX = snackHero.x;
  snackHero.x = getLeftRight(snackHero.x, 8);
  snackHero.x = Math.max(70, Math.min(WIDTH - 70, snackHero.x));
  // lean and walk in the direction he moves
  var speedX = snackHero.x - snackHero.lastX;
  snackHero.tilt = snackHero.tilt + (speedX * 0.03 - snackHero.tilt) * 0.2;
  snackHero.moving = Math.abs(speedX) > 0.5;
  if (snackHero.moving) {
    snackHero.step = snackHero.step + 0.35;
  }
  basketBounce = basketBounce * 0.8;

  if (magnetTimer > 0) {
    magnetTimer--;
  }
  if (snackHurtTimer > 0) {
    snackHurtTimer--;
  }

  spawnSnacks();
  moveCandyCloud();
  moveSnacks();

  if (snackCaught >= snackGoals[snackLevel - 1]) {
    snackLevelDone = true;
    snackDoneTimer = 0;
    fallingSnacks = [];
    sparkleBurst(snackHero.x, snackHero.y - 40, 25, GOLD);
    playSound("win");
  }
}

function spawnSnacks() {
  if (snackBannerTimer < 80) {
    return;
  }
  snackSpawnTimer--;
  if (snackSpawnTimer > 0) {
    return;
  }
  snackSpawnTimer = 62 - snackLevel * 10;

  var item = {
    x: randomBetween(80, WIDTH - 80),
    baseX: 0,
    y: -40,
    speed: 2 + snackLevel * 0.6 + randomBetween(0, 1),
    zigzag: snackLevel >= 2,
    phase: randomBetween(0, 6),
    spin: randomBetween(-0.03, 0.03),
    angle: 0,
    kind: "healthy",
    type: randomItem(healthySnacks)
  };
  item.baseX = item.x;

  // some snacks are sugary, and once in a while a power-up falls
  var chance = Math.random();
  var sugarChance = 0.3 + snackLevel * 0.05;
  if (chance < 0.06) {
    item.kind = "power";
    item.type = randomItem(["magnet", "shield"]);
    item.speed = 2.2;
    item.zigzag = false;
  } else if (chance < 0.06 + sugarChance) {
    item.kind = "sugary";
    item.type = randomItem(sugarySnacks);
  }
  fallingSnacks.push(item);
}

// level 3: a dark cloud moves across the top and drops extra candy
function moveCandyCloud() {
  if (snackLevel < 3 || snackBannerTimer < 80) {
    return;
  }
  candyCloud.x = candyCloud.x + candyCloud.dir * 2.5;
  if (candyCloud.x > WIDTH - 100) {
    candyCloud.dir = -1;
  }
  if (candyCloud.x < 100) {
    candyCloud.dir = 1;
  }
  candyCloud.dropTimer--;
  if (candyCloud.dropTimer <= 0) {
    candyCloud.dropTimer = 75;
    fallingSnacks.push({
      x: candyCloud.x, baseX: candyCloud.x, y: 150, speed: 3.5, zigzag: false,
      phase: 0, spin: 0.04, angle: 0, kind: "sugary", type: randomItem(sugarySnacks)
    });
  }
}

function moveSnacks() {
  // the basket is in front of the Knight
  var basketX = snackHero.x;
  var basketY = snackHero.y + 34;

  for (var i = fallingSnacks.length - 1; i >= 0; i--) {
    var item = fallingSnacks[i];
    item.y = item.y + item.speed;
    item.angle = item.angle + item.spin;
    if (item.zigzag) {
      item.x = item.baseX + Math.sin(frameCount * 0.04 + item.phase) * 50;
    }
    // the magnet pulls healthy snacks towards the basket
    if (magnetTimer > 0 && item.kind == "healthy" && item.y > 150) {
      item.baseX = item.baseX + (basketX - item.baseX) * 0.06;
      if (item.zigzag == false) {
        item.x = item.baseX;
      }
    }

    // caught? (hit detection with the basket)
    if (Math.abs(item.x - basketX) < 62 && Math.abs(item.y - basketY) < 34) {
      catchSnack(item);
      fallingSnacks.splice(i, 1);
    } else if (item.y > HEIGHT + 40) {
      // a healthy snack that falls on the ground breaks the combo
      if (item.kind == "healthy") {
        snackCombo = 0;
      }
      fallingSnacks.splice(i, 1);
    }
  }
}

function catchSnack(item) {
  if (item.kind == "healthy") {
    snackCaught++;
    snackCombo++;
    // every 5 healthy snacks in a row makes each snack worth more
    var points = 10 * snackMultiplier();
    snackScore = snackScore + points;
    snackFact = snackFacts[item.type];
    addTextParticle("+" + points, item.x, item.y - 30, "#7ee08a", 26);
    sparkleBurst(item.x, item.y, 8, "#ffffff");
    basketBounce = 0.25;
    playSound("collect");
    if (snackCombo % 5 == 0) {
      addTextParticle("COMBO! x" + snackMultiplier(), snackHero.x, snackHero.y - 130, GOLD, 32);
      sparkleBurst(snackHero.x, snackHero.y - 40, 16, GOLD);
    }
  } else if (item.kind == "power") {
    playSound("powerup");
    if (item.type == "magnet") {
      magnetTimer = 420;
      addTextParticle("MAGNET!", item.x, item.y - 30, "#ff8f8f", 28);
    } else {
      snackShield = true;
      addTextParticle("SHIELD!", item.x, item.y - 30, "#7fc0f0", 28);
    }
  } else {
    // sugary snack
    snackCombo = 0;
    snackFact = "Sweets feed sugar bugs. Eat them only once in a while!";
    if (snackShield) {
      snackShield = false;
      addTextParticle("BLOCKED!", item.x, item.y - 30, "#7fc0f0", 28);
      playSound("pop");
    } else {
      snackLives--;
      snackHurtTimer = 60;
      playSound("hurt");
      loseHeartEffect(snackHero.x, snackHero.y - 80);
      addTextParticle("TOO MUCH SUGAR!", item.x, item.y - 30, "#ff7b7b", 26);
      if (snackLives <= 0) {
        showEndScreen(false, "TOO MANY SWEETS!",
          ["The sugary snacks got you this time.", "Score: " + snackScore],
          "Sweets feed sugar bugs. Choose fruit, veggies, cheese or milk for a snack instead!");
      }
    }
  }
}


function snackMultiplier() {
  return 1 + Math.floor(snackCombo / 5);
}


// ---------------- Mouse and keys ----------------

function clickSnackMission() {
}


// ---------------- Draw ----------------

function drawSnackMission() {
  drawEveningPark();

  if (snackLevel == 3) {
    drawCandyCloud(candyCloud.x, 110);
  }

  // shadows on the grass show where each snack will land
  for (var i = 0; i < fallingSnacks.length; i++) {
    var shadowSize = 6 + Math.max(0, fallingSnacks[i].y) / 600 * 16;
    drawShadow(fallingSnacks[i].x, 596, shadowSize);
  }
  drawShadow(snackHero.x, 590, 60);

  for (var i = 0; i < fallingSnacks.length; i++) {
    var item = fallingSnacks[i];
    if (item.kind == "power") {
      drawPowerUp(item.type, item.x, item.y);
    } else {
      myContext.save();
      myContext.translate(item.x, item.y);
      myContext.rotate(item.angle);
      drawSnack(item.type, 0, 0, 0.95);
      myContext.restore();
    }
  }

  // the Knight blinks after catching something sugary
  if (snackHurtTimer == 0 || Math.floor(snackHurtTimer / 6) % 2 == 0) {
    drawKnight(snackHero.x - 6, snackHero.y - 44, 0.3,
      { tilt: snackHero.tilt, running: snackHero.moving, step: snackHero.step, wind: 1.5 });
    // the basket squashes (wider and flatter) for a moment when it catches something
    myContext.save();
    myContext.translate(snackHero.x, snackHero.y + 68);
    myContext.scale(1 + basketBounce, 1 - basketBounce);
    drawBasket(0, -34);
    myContext.restore();
  }
  if (snackShield) {
    myContext.beginPath();
    myContext.arc(snackHero.x, snackHero.y - 6, 78, 0, Math.PI * 2);
    myContext.lineWidth = 3;
    myContext.strokeStyle = "rgba(160, 210, 255, 0.9)";
    myContext.stroke();
  }
  if (magnetTimer > 0) {
    drawPowerUp("magnet", snackHero.x + 70, snackHero.y - 80);
  }

  drawParticles();
  drawSnackHud();

  if (snackLevelDone) {
    drawBanner("LEVEL " + snackLevel + " COMPLETE!", "Great catching! Healthy snacks make strong teeth.", Math.min(snackDoneTimer, 60));
  } else {
    drawBanner("LEVEL " + snackLevel + " OF 3", snackLevelTips[snackLevel - 1], snackBannerTimer);
  }
}

// evening sky with hills and trees
function drawEveningPark() {
  var sky = myContext.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#141a40");
  sky.addColorStop(0.55, "#3b3f86");
  sky.addColorStop(1, "#b5677a");
  myContext.fillStyle = sky;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  for (var i = 0; i < twinkles.length; i++) {
    if (twinkles[i].y < 260) {
      var size = twinkles[i].size * (0.3 + 0.7 * Math.abs(Math.sin(frameCount * 0.03 + twinkles[i].phase)));
      drawSparkle(twinkles[i].x, twinkles[i].y, size, "rgba(255, 250, 230, 0.85)");
    }
  }
  drawMoon(985, 160, 38);

  // back hill and front hill
  myContext.beginPath();
  myContext.moveTo(0, 520);
  myContext.quadraticCurveTo(300, 430, 620, 510);
  myContext.quadraticCurveTo(900, 450, WIDTH, 500);
  myContext.lineTo(WIDTH, HEIGHT);
  myContext.lineTo(0, HEIGHT);
  myContext.closePath();
  myContext.fillStyle = "#24464a";
  myContext.fill();

  // round trees on the back hill (made with a loop)
  for (var i = 0; i < 6; i++) {
    var treeX = 90 + i * 190;
    var treeY = 470 + (i % 2) * 20;
    myContext.fillStyle = "#3a2a2a";
    myContext.fillRect(treeX - 6, treeY, 12, 50);
    myContext.beginPath();
    myContext.arc(treeX, treeY - 10, 38, 0, Math.PI * 2);
    myContext.fillStyle = "#2f5e57";
    myContext.fill();
  }

  myContext.beginPath();
  myContext.moveTo(0, 570);
  myContext.quadraticCurveTo(568, 530, WIDTH, 570);
  myContext.lineTo(WIDTH, HEIGHT);
  myContext.lineTo(0, HEIGHT);
  myContext.closePath();
  myContext.fillStyle = "#2f6b4f";
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
}

function drawBasket(x, y) {
  myContext.save();
  myContext.translate(x, y);
  myContext.lineJoin = "round";
  myContext.strokeStyle = OUTLINE;

  // handle
  myContext.beginPath();
  myContext.arc(0, -6, 46, Math.PI, 0);
  myContext.lineWidth = 9;
  myContext.stroke();
  myContext.lineWidth = 5;
  myContext.strokeStyle = "#c98a4b";
  myContext.stroke();
  myContext.strokeStyle = OUTLINE;

  // basket
  myContext.beginPath();
  myContext.moveTo(-60, -10);
  myContext.lineTo(60, -10);
  myContext.lineTo(46, 34);
  myContext.lineTo(-46, 34);
  myContext.closePath();
  myContext.fillStyle = "#b9783f";
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();
  // woven lines
  myContext.beginPath();
  for (var i = 0; i < 5; i++) {
    myContext.moveTo(-40 + i * 20, -10);
    myContext.lineTo(-34 + i * 17, 34);
  }
  myContext.moveTo(-55, 8);
  myContext.lineTo(55, 8);
  myContext.lineWidth = 2;
  myContext.strokeStyle = "#8a5428";
  myContext.stroke();
  roundedRect(-64, -16, 128, 12, 6);
  myContext.fillStyle = "#d39a5c";
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.restore();
}

function drawCandyCloud(x, y) {
  drawCloud(x, y, 1.3, "rgba(70, 60, 110, 0.95)");
  // grumpy face
  myContext.fillStyle = "#f4f1e8";
  myContext.beginPath();
  myContext.arc(x - 6, y - 8, 6, 0, Math.PI * 2);
  myContext.arc(x + 30, y - 8, 6, 0, Math.PI * 2);
  myContext.fill();
  myContext.beginPath();
  myContext.moveTo(x - 4, y + 18);
  myContext.quadraticCurveTo(x + 12, y + 8, x + 28, y + 18);
  myContext.lineWidth = 4;
  myContext.strokeStyle = "#f4f1e8";
  myContext.stroke();
  drawCandy(x - 40, y + 40 + Math.sin(frameCount * 0.1) * 4, 0.45, "#e0607e");
  drawCandy(x + 60, y + 44 + Math.sin(frameCount * 0.1 + 2) * 4, 0.45, GOLD);
}

function drawSnackHud() {
  drawHomeButton();

  drawPanel(84, 14, 300, 62, 20);
  drawText("LEVEL " + snackLevel + " OF 3", 234, 33, 21, GOLD, null);
  drawText("Score: " + countUp("snacks", snackScore), 234, 58, 17, LIGHT_TEXT, null);
  if (snackMultiplier() > 1) {
    drawText("COMBO x" + snackMultiplier(), 234, 96, 20, GOLD, OUTLINE);
  }

  drawPanel(WIDTH / 2 - 170, 14, 340, 62, 20);
  var goal = snackGoals[snackLevel - 1];
  drawText("HEALTHY SNACKS  " + Math.min(snackCaught, goal) + " / " + goal, WIDTH / 2, 32, 17, LIGHT_TEXT, null, 310);
  drawProgressBar(WIDTH / 2 - 150, 46, 300, 16, snackCaught / goal, "#7ee08a");

  drawPanel(WIDTH - 166, 14, 150, 62, 20);
  drawHearts(WIDTH - 125, 50, snackLives, 3);

  // fact about the last snack caught
  drawPanel(WIDTH / 2 - 330, 594, 660, 38, 18);
  drawText(snackFact, WIDTH / 2, 613, 17, LIGHT_TEXT, null, 630);

  if (snackLevel == 1 && snackBannerTimer < 400) {
    drawPanel(WIDTH / 2 - 230, 84, 460, 36, 16);
    drawText("Move: arrow keys or the mouse", WIDTH / 2, 103, 17, SOFT_TEXT, null, 440);
  }
}
