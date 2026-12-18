// ==========================================================
//  Teeth Bite Knight Kids Dentistry
//  Game: The Great Smile Rescue
//  IT301 Final Project
// ==========================================================


// ---------------- Canvas setup ----------------
var myCanvas = document.getElementById("gameCanvas");
var myContext = myCanvas.getContext("2d");
var WIDTH = myCanvas.width;     // 1136
var HEIGHT = myCanvas.height;   // 640

// colours and font used all over the game
var OUTLINE = "#171b3d";
var PURPLE = "#6a5acd";
var DARK_PURPLE = "#2a3270";
var MINT = "#4fd1c5";
var GOLD = "#f2c14e";
var PINK = "#e07a8f";

// night-sky theme: dark panels with gold edges and light text
var PANEL = "rgba(16, 21, 54, 0.84)";
var PANEL_EDGE = "#c9a24a";
var LIGHT_TEXT = "#eef1fb";
var SOFT_TEXT = "#b9c2e6";
var GOLD_1 = "#f8d978";     // gold buttons (top and bottom colour)
var GOLD_2 = "#d49a1c";
var BLUE_1 = "#7383d6";     // blue buttons
var BLUE_2 = "#3a4796";
var FONT = '"Comic Sans MS", "Chalkboard SE", "Trebuchet MS", sans-serif';


// ---------------- Game states ----------------
// "start"   = animated logo with the Start button
// "menu"    = the player picks a mission
// "playing" = a mission is being played
// "end"     = win or game over screen
var gameState = "start";
var currentMission = "";
var frameCount = 0;    // goes up by 1 every update, used for animations
var canvasCursor = "pointer";


// ---------------- Mouse and keyboard ----------------
var mouseX = 0;
var mouseY = 0;
var mouseIsDown = false;
var keys = {};         // keys[name] is true while that key is held down

// the canvas can be shown smaller or bigger than 1136 x 640,
// so the mouse position is changed into canvas coordinates
function updateMousePosition(event) {
  var rect = myCanvas.getBoundingClientRect();
  mouseX = (event.clientX - rect.left) * (WIDTH / rect.width);
  mouseY = (event.clientY - rect.top) * (HEIGHT / rect.height);
}

var lastMouseMove = -1000;   // the frame when the mouse last moved

// "pointer" events work for a mouse and for a finger on a touch screen
myCanvas.addEventListener("pointermove", function (event) {
  updateMousePosition(event);
  lastMouseMove = frameCount;
});

myCanvas.addEventListener("pointerdown", function (event) {
  updateMousePosition(event);
  mouseIsDown = true;
  handleClick();
  startMusic();
});

window.addEventListener("pointerup", function () {
  mouseIsDown = false;
});

document.addEventListener("keydown", function (event) {
  keys[event.key] = true;
  // stop the arrow keys and the space bar from scrolling the page
  if (event.key == " " || event.key == "ArrowUp" || event.key == "ArrowDown" ||
      event.key == "ArrowLeft" || event.key == "ArrowRight") {
    event.preventDefault();
  }
  handleKey(event.key);
  startMusic();
});

document.addEventListener("keyup", function (event) {
  keys[event.key] = false;
});

// ---------------- Sounds (WAV files in the assets folder) ----------------
var soundOn = true;
var sounds = {};
var soundNames = ["click", "collect", "pop", "hurt", "jump", "win", "lose", "zap",
                  "shoot", "brush", "splash", "powerup", "stomp", "star"];
var soundButton = { x: 16, y: 14, w: 58, h: 58 };

// background song: it plays quietly the whole game (M key or the music button turns it on/off)
var musicOn = true;
var gameMusic;
var musicButton = { x: 82, y: 14, w: 58, h: 58 };
var noticeText = "";
var noticeTimer = 0;

function loadSounds() {
  for (var i = 0; i < soundNames.length; i++) {
    sounds[soundNames[i]] = new Audio("assets/" + soundNames[i] + ".wav");
    sounds[soundNames[i]].volume = 0.6;
  }
  gameMusic = new Audio("assets/music.wav");
  gameMusic.loop = true;
  gameMusic.volume = 0.22;
}

// the browser only lets music start after the player clicks or presses a key
function startMusic() {
  if (musicOn && gameMusic.paused) {
    var promise = gameMusic.play();
    if (promise != undefined) {
      promise.catch(function () {});
    }
  }
}

function toggleMusic() {
  musicOn = !musicOn;
  if (musicOn) {
    startMusic();
    showNotice("MUSIC ON");
  } else {
    gameMusic.pause();
    showNotice("MUSIC OFF");
  }
}

function toggleSound() {
  soundOn = !soundOn;
  if (soundOn) {
    showNotice("SOUNDS ON");
    playSound("click");
  } else {
    showNotice("SOUNDS OFF");
  }
}

// a small message under the speaker and music buttons for a moment
function showNotice(text) {
  noticeText = text;
  noticeTimer = 80;
}

function drawNotice() {
  if (noticeTimer <= 0) {
    return;
  }
  myContext.globalAlpha = Math.min(1, noticeTimer / 15);
  drawPanel(16, 82, 190, 40, 16);
  drawText(noticeText, 111, 103, 19, GOLD, null);
  myContext.globalAlpha = 1;
}

function playSound(name) {
  if (soundOn == false || sounds[name] == undefined) {
    return;
  }
  sounds[name].currentTime = 0;
  // the browser can block sound until the player clicks; the game still works
  var promise = sounds[name].play();
  if (promise != undefined) {
    promise.catch(function () {});
  }
}

// speaker button on the start screen and the menu (turns the sound effects on/off)
function drawSoundButton() {
  drawPanel(soundButton.x, soundButton.y, soundButton.w, soundButton.h, 18);
  var x = soundButton.x + 22;
  var y = soundButton.y + 29;
  myContext.beginPath();
  myContext.moveTo(x - 10, y - 6);
  myContext.lineTo(x - 3, y - 6);
  myContext.lineTo(x + 6, y - 14);
  myContext.lineTo(x + 6, y + 14);
  myContext.lineTo(x - 3, y + 6);
  myContext.lineTo(x - 10, y + 6);
  myContext.closePath();
  myContext.fillStyle = GOLD;
  myContext.fill();
  myContext.lineWidth = 3;
  if (soundOn) {
    myContext.beginPath();
    myContext.arc(x + 8, y, 8, -0.8, 0.8);
    myContext.arc(x + 8, y, 15, 0.8, -0.8, true);
    myContext.strokeStyle = GOLD;
    myContext.stroke();
  } else {
    myContext.beginPath();
    myContext.moveTo(x + 12, y - 8);
    myContext.lineTo(x + 26, y + 8);
    myContext.moveTo(x + 26, y - 8);
    myContext.lineTo(x + 12, y + 8);
    myContext.strokeStyle = "#ff7b7b";
    myContext.stroke();
  }
}

// music button next to the speaker: two music notes (crossed out when the music is off)
function drawMusicButton() {
  drawPanel(musicButton.x, musicButton.y, musicButton.w, musicButton.h, 18);
  var x = musicButton.x + 28;
  var y = musicButton.y + 29;
  myContext.fillStyle = GOLD;
  myContext.strokeStyle = GOLD;
  myContext.beginPath();
  myContext.ellipse(x - 9, y + 11, 6, 4.5, -0.4, 0, Math.PI * 2);
  myContext.fill();
  myContext.beginPath();
  myContext.ellipse(x + 9, y + 7, 6, 4.5, -0.4, 0, Math.PI * 2);
  myContext.fill();
  // stems and the beam that joins them
  myContext.lineWidth = 3;
  myContext.beginPath();
  myContext.moveTo(x - 4, y + 10);
  myContext.lineTo(x - 4, y - 12);
  myContext.moveTo(x + 14, y + 6);
  myContext.lineTo(x + 14, y - 16);
  myContext.stroke();
  myContext.lineWidth = 6;
  myContext.beginPath();
  myContext.moveTo(x - 4, y - 11);
  myContext.lineTo(x + 14, y - 15);
  myContext.stroke();
  if (musicOn == false) {
    myContext.lineWidth = 4;
    myContext.strokeStyle = "#ff7b7b";
    myContext.beginPath();
    myContext.moveTo(x - 17, y - 17);
    myContext.lineTo(x + 17, y + 17);
    myContext.stroke();
  }
}

// sends a click to the screen that is showing right now
function handleClick() {
  if (fadeDirection != 0) {
    return;
  }
  if (gameState == "start") {
    clickStartScreen();
  } else if (gameState == "menu") {
    clickMenu();
  } else if (gameState == "playing") {
    clickMission();
  } else if (gameState == "end") {
    clickEndScreen();
  }
}

function handleKey(key) {
  if (key == "m" || key == "M") {
    toggleMusic();
    return;
  }
  if (fadeDirection != 0) {
    return;
  }
  if (gameState == "start") {
    if (key == "Enter" || key == " ") {
      if (introFinished()) {
        goToMenu();
      } else {
        finishIntro();
      }
    }
  } else if (gameState == "menu") {
    // number keys 1 to 5 also pick a mission
    var number = parseInt(key);
    if (number >= 1 && number <= missions.length) {
      playMission(missions[number - 1].id);
    }
    if (key == "Escape") {
      goToStartScreen();
    }
  } else if (gameState == "playing") {
    if (key == "Escape") {
      goToMenu();
    } else {
      keyMission(key);
    }
  } else if (gameState == "end") {
    if (key == "Enter") {
      playMission(currentMission);
    } else if (key == "Escape") {
      goToMenu();
    }
  }
}


// ==========================================================
//  Main structure (same idea as the slides):
//  main() -> startGame() -> updateGame() + drawGame()
// ==========================================================

function main() {
  // everything is drawn with code, so there are no images to wait for
  setupBackground();
  setupMenu();
  loadSounds();
  resetIntro();
  startGame();
}

function startGame() {
  updateGame();
  window.requestAnimationFrame(drawGame);
}

// changes positions and values, then calls itself again (about 60 times a second)
function updateGame() {
  frameCount++;
  canvasCursor = "pointer";
  updateBackground();

  if (gameState == "start") {
    updateStartScreen();
  } else if (gameState == "menu") {
    updateMenu();
  } else if (gameState == "playing") {
    updateMission();
  } else if (gameState == "end") {
    updateEndScreen();
  }

  updateFade();
  if (noticeTimer > 0) {
    noticeTimer--;
  }
  shakeAmount = shakeAmount * 0.88;
  if (shakeAmount < 0.3) {
    shakeAmount = 0;
  }
  if (flashAmount > 0) {
    flashAmount = flashAmount - 0.04;
  }

  // some missions hide the mouse arrow and draw a tool instead
  if (myCanvas.style.cursor != canvasCursor) {
    myCanvas.style.cursor = canvasCursor;
  }

  setTimeout(updateGame, 1000 / 60);
}

// erases everything and draws the current screen again
function drawGame() {
  myContext.clearRect(0, 0, WIDTH, HEIGHT);

  // screen shake: move everything a little bit in a random direction
  myContext.save();
  if (shakeAmount > 0) {
    myContext.translate(randomBetween(-shakeAmount, shakeAmount), randomBetween(-shakeAmount, shakeAmount));
  }

  if (gameState == "start") {
    drawStartScreen();
  } else if (gameState == "menu") {
    drawMenu();
  } else if (gameState == "playing") {
    drawMission();
  } else if (gameState == "end") {
    drawEndScreen();
  }
  myContext.restore();

  drawVignette();
  if (flashAmount > 0) {
    myContext.fillStyle = "rgba(" + flashColor + ", " + flashAmount + ")";
    myContext.fillRect(0, 0, WIDTH, HEIGHT);
  }
  if (fadeAmount > 0) {
    myContext.fillStyle = "rgba(8, 10, 30, " + fadeAmount + ")";
    myContext.fillRect(0, 0, WIDTH, HEIGHT);
  }
  drawNotice();

  window.requestAnimationFrame(drawGame);
}


// ==========================================================
//  Effects that make the game feel alive
// ==========================================================

// ---- fading to dark and back when the screen changes ----
var fadeAmount = 0;       // 0 = clear, 1 = completely dark
var fadeDirection = 0;    // 1 = getting darker, -1 = getting lighter, 0 = no fade
var fadeAction = null;    // what to do when the screen is completely dark

function changeScreen(action) {
  // already going dark for another screen change: ignore this one
  if (fadeDirection == 1) {
    return;
  }
  fadeDirection = 1;
  fadeAction = action;
}

function updateFade() {
  if (fadeDirection == 1) {
    fadeAmount = fadeAmount + 0.09;
    if (fadeAmount >= 1) {
      fadeAmount = 1;
      fadeAction();
      fadeDirection = -1;
    }
  } else if (fadeDirection == -1) {
    fadeAmount = fadeAmount - 0.07;
    if (fadeAmount <= 0) {
      fadeAmount = 0;
      fadeDirection = 0;
    }
  }
}

// ---- screen shake and flash (for hits and explosions) ----
var shakeAmount = 0;
var flashAmount = 0;
var flashColor = "255, 255, 255";

function shakeScreen(amount) {
  if (amount > shakeAmount) {
    shakeAmount = amount;
  }
}

function flashScreen(rgb, amount) {
  flashColor = rgb;
  flashAmount = amount;
}

// the Knight lost a heart: shake, red flash and a heart that flies away
function loseHeartEffect(x, y) {
  shakeScreen(10);
  flashScreen("255, 60, 80", 0.3);
  addParticle("heart", x, y, randomBetween(-1, 1), -2.5, 50, "#e5484d", 1.6);
}

// ---- dark edges around the screen (makes it look like a movie) ----
var vignette = null;

function drawVignette() {
  if (vignette == null) {
    vignette = myContext.createRadialGradient(WIDTH / 2, HEIGHT / 2, 280, WIDTH / 2, HEIGHT / 2, 720);
    vignette.addColorStop(0, "rgba(5, 6, 20, 0)");
    vignette.addColorStop(1, "rgba(5, 6, 20, 0.5)");
  }
  myContext.fillStyle = vignette;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);
}

// ---- soft shadow under a character ----
function drawShadow(x, y, width) {
  myContext.beginPath();
  myContext.ellipse(x, y, width, width * 0.22, 0, 0, Math.PI * 2);
  myContext.fillStyle = "rgba(0, 0, 0, 0.3)";
  myContext.fill();
}

// ---- numbers that count up smoothly (for scores) ----
var shownNumbers = {};

function countUp(name, value) {
  if (shownNumbers[name] == undefined || value < shownNumbers[name]) {
    shownNumbers[name] = value;
  }
  shownNumbers[name] = shownNumbers[name] + Math.ceil((value - shownNumbers[name]) * 0.15);
  return shownNumbers[name];
}


// ==========================================================
//  Small helper functions used by every screen
// ==========================================================

// hit detection: is the point (px, py) inside the box?
function isInside(px, py, box) {
  return px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h;
}

// rectangle with round corners (made with lines and quadratic curves)
function roundedRect(x, y, w, h, r) {
  myContext.beginPath();
  myContext.moveTo(x + r, y);
  myContext.lineTo(x + w - r, y);
  myContext.quadraticCurveTo(x + w, y, x + w, y + r);
  myContext.lineTo(x + w, y + h - r);
  myContext.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  myContext.lineTo(x + r, y + h);
  myContext.quadraticCurveTo(x, y + h, x, y + h - r);
  myContext.lineTo(x, y + r);
  myContext.quadraticCurveTo(x, y, x + r, y);
  myContext.closePath();
}

// filled circle with a dark outline
function drawCircle(x, y, r, color) {
  myContext.beginPath();
  myContext.arc(x, y, r, 0, Math.PI * 2);
  myContext.fillStyle = color;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
}

// text in the middle of (x, y) with an optional outline
function drawText(text, x, y, size, fillColor, outlineColor, maxWidth) {
  if (maxWidth == undefined) {
    maxWidth = 2000;
  }
  myContext.font = "bold " + size + "px " + FONT;
  myContext.textAlign = "center";
  myContext.textBaseline = "middle";
  if (outlineColor != null) {
    myContext.lineWidth = Math.max(4, size / 5);
    myContext.lineJoin = "round";
    myContext.strokeStyle = outlineColor;
    myContext.strokeText(text, x, y, maxWidth);
  }
  myContext.fillStyle = fillColor;
  myContext.fillText(text, x, y, maxWidth);
}

// gold title text where every letter bobs up and down a little
function drawTitleText(text, x, y, size, maxWidth) {
  var colors = ["#f8d978", "#f2c14e"];
  myContext.font = "bold " + size + "px " + FONT;
  var totalWidth = myContext.measureText(text).width;
  var shrink = 1;
  if (totalWidth > maxWidth) {
    shrink = maxWidth / totalWidth;
  }

  myContext.save();
  myContext.translate(x, y);
  myContext.scale(shrink, shrink);
  myContext.textAlign = "left";
  myContext.textBaseline = "middle";
  myContext.lineJoin = "round";

  var letterX = -totalWidth / 2;
  for (var i = 0; i < text.length; i++) {
    var bob = Math.sin(frameCount * 0.08 + i * 0.6) * 4;
    myContext.lineWidth = size / 4.5;
    myContext.strokeStyle = OUTLINE;
    myContext.strokeText(text[i], letterX, bob);
    myContext.fillStyle = colors[i % colors.length];
    myContext.fillText(text[i], letterX, bob);
    letterX = letterX + myContext.measureText(text[i]).width;
  }
  myContext.restore();
}

// 4-pointed sparkle made with quadratic curves
function drawSparkle(x, y, size, color) {
  myContext.beginPath();
  myContext.moveTo(x, y - size);
  myContext.quadraticCurveTo(x, y, x + size, y);
  myContext.quadraticCurveTo(x, y, x, y + size);
  myContext.quadraticCurveTo(x, y, x - size, y);
  myContext.quadraticCurveTo(x, y, x, y - size);
  myContext.closePath();
  myContext.fillStyle = color;
  myContext.fill();
}

// star shape: the loop goes around a circle and switches between
// a far point (the tip of the star) and a near point (the inside corner)
function drawStar(x, y, outerSize, innerSize, color) {
  myContext.beginPath();
  for (var i = 0; i < 10; i++) {
    var angle = -Math.PI / 2 + i * Math.PI / 5;
    var distance = outerSize;
    if (i % 2 == 1) {
      distance = innerSize;
    }
    var pointX = x + Math.cos(angle) * distance;
    var pointY = y + Math.sin(angle) * distance;
    if (i == 0) {
      myContext.moveTo(pointX, pointY);
    } else {
      myContext.lineTo(pointX, pointY);
    }
  }
  myContext.closePath();
  myContext.fillStyle = color;
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
}

// "pop" animation: grows from 0, goes a little past full size, then settles at 1
// t = how many frames ago the thing appeared
function popScale(t) {
  if (t <= 0) {
    return 0;
  }
  if (t >= 12) {
    return 1;
  }
  return t / 12 + 0.5 * Math.sin((t / 12) * Math.PI);
}

// big rounded button that grows a little when the mouse is over it
function drawButton(box, label, color1, color2, textSize, pulse) {
  if (pulse == undefined) {
    pulse = 1;
  }
  var grow = pulse;
  if (isInside(mouseX, mouseY, box)) {
    grow = grow * 1.07;
  }
  var radius = box.h / 2.5;

  myContext.save();
  myContext.translate(box.x + box.w / 2, box.y + box.h / 2);
  myContext.scale(grow, grow);

  // shadow
  roundedRect(-box.w / 2 + 3, -box.h / 2 + 7, box.w, box.h, radius);
  myContext.fillStyle = "rgba(0, 0, 0, 0.22)";
  myContext.fill();

  // button
  roundedRect(-box.w / 2, -box.h / 2, box.w, box.h, radius);
  var gradient = myContext.createLinearGradient(0, -box.h / 2, 0, box.h / 2);
  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);
  myContext.fillStyle = gradient;
  myContext.fill();
  myContext.lineWidth = 5;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  // shine on the top half
  roundedRect(-box.w / 2 + 14, -box.h / 2 + 7, box.w - 28, box.h / 3, box.h / 7);
  myContext.fillStyle = "rgba(255, 255, 255, 0.3)";
  myContext.fill();

  drawText(label, 0, 2, textSize, "#ffffff", OUTLINE, box.w - 30);
  myContext.restore();
}

// dark see-through box with a gold edge (used for text and scores)
function drawPanel(x, y, w, h, radius) {
  roundedRect(x, y, w, h, radius);
  myContext.fillStyle = PANEL;
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.strokeStyle = PANEL_EDGE;
  myContext.stroke();
}

// heart for lives (empty hearts are grey)
function drawHeart(x, y, size, full) {
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);
  myContext.beginPath();
  myContext.moveTo(0, 6);
  myContext.bezierCurveTo(-14, -4, -10, -16, 0, -8);
  myContext.bezierCurveTo(10, -16, 14, -4, 0, 6);
  myContext.closePath();
  if (full) {
    myContext.fillStyle = "#e5484d";
  } else {
    myContext.fillStyle = "#4a5080";
  }
  myContext.fill();
  myContext.lineWidth = 2.5;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.restore();
}

// a row of hearts, for example 2 out of 3 lives
function drawHearts(x, y, lives, maxLives) {
  for (var i = 0; i < maxLives; i++) {
    drawHeart(x + i * 34, y, 1.3, i < lives);
  }
}

// bar that fills up from left to right (amount goes from 0 to 1)
function drawProgressBar(x, y, w, h, amount, color) {
  roundedRect(x, y, w, h, h / 2);
  myContext.fillStyle = "#262d63";
  myContext.fill();
  myContext.lineWidth = 2;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  amount = Math.max(0, Math.min(1, amount));
  if (amount > 0.03) {
    roundedRect(x, y, w * amount, h, h / 2);
    myContext.fillStyle = color;
    myContext.fill();
    myContext.stroke();
  }
}

// the big title that pops up at the start of a level or a wave
function drawBanner(title, subtitle, timer) {
  if (timer > 100) {
    return;
  }
  var grow = popScale(timer);
  myContext.save();
  myContext.translate(WIDTH / 2, 290);
  myContext.scale(grow, grow);
  drawPanel(-280, -70, 560, 140, 28);
  drawTitleText(title, 0, -22, 48, 500);
  drawText(subtitle, 0, 36, 22, LIGHT_TEXT, null, 510);
  myContext.restore();
}

// left / right controls shared by the games:
// arrow keys (or A and D) first, otherwise follow the mouse if it moved lately
function getLeftRight(currentX, speed) {
  if (keys["ArrowLeft"] || keys["a"] || keys["A"]) {
    return currentX - speed;
  }
  if (keys["ArrowRight"] || keys["d"] || keys["D"]) {
    return currentX + speed;
  }
  if (frameCount - lastMouseMove < 90 || mouseIsDown) {
    // move part of the way to the mouse each frame, so it looks smooth
    var step = (mouseX - currentX) * 0.2;
    step = Math.max(-speed * 1.5, Math.min(speed * 1.5, step));
    return currentX + step;
  }
  return currentX;
}

// hit detection for two points: are they closer than "distance"
// left-right AND up-down?
function near(x1, y1, x2, y2, distance) {
  return Math.abs(x1 - x2) < distance && Math.abs(y1 - y2) < distance;
}

// random number between low and high
function randomBetween(low, high) {
  return low + Math.random() * (high - low);
}

// random item from an array
function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// mixes up the order of an array (each item swaps with a random earlier item)
function shuffleArray(list) {
  for (var i = list.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = list[i];
    list[i] = list[j];
    list[j] = temp;
  }
}

// writes text on several lines so it fits inside maxWidth
function wrapText(text, x, y, maxWidth, size, color, lineHeight) {
  myContext.font = "bold " + size + "px " + FONT;
  var words = text.split(" ");
  var lines = [];
  var line = "";
  for (var i = 0; i < words.length; i++) {
    var testLine = line + words[i] + " ";
    if (myContext.measureText(testLine).width > maxWidth && line != "") {
      lines.push(line);
      line = words[i] + " ";
    } else {
      line = testLine;
    }
  }
  lines.push(line);

  // the block of lines is centered on y
  var startY = y - ((lines.length - 1) * lineHeight) / 2;
  for (var i = 0; i < lines.length; i++) {
    drawText(lines[i].trim(), x, startY + i * lineHeight, size, color, null, maxWidth);
  }
}


// ==========================================================
//  Particles: small things that fly, fade and disappear
//  (sparkles, foam, water drops, sparks, confetti, smoke, "+1")
// ==========================================================
var particles = [];

function addParticle(type, x, y, speedX, speedY, life, color, size) {
  particles.push({
    type: type, x: x, y: y, speedX: speedX, speedY: speedY,
    life: life, maxLife: life, color: color, size: size,
    spin: Math.random() * 6, text: ""
  });
}

function addTextParticle(text, x, y, color, size) {
  addParticle("text", x, y, 0, -1.2, 45, color, size);
  particles[particles.length - 1].text = text;
}

// a burst of sparkles in every direction
function sparkleBurst(x, y, count, color) {
  for (var i = 0; i < count; i++) {
    addParticle("sparkle", x, y, randomBetween(-4, 4), randomBetween(-4, 4), randomBetween(20, 40), color, randomBetween(6, 12));
  }
}

function updateParticles() {
  // go backwards through the array so splice() does not skip a particle
  for (var i = particles.length - 1; i >= 0; i--) {
    var p = particles[i];
    p.x = p.x + p.speedX;
    p.y = p.y + p.speedY;
    if (p.type == "drop" || p.type == "confetti") {
      p.speedY = p.speedY + 0.15;    // gravity pulls them down
    }
    p.spin = p.spin + 0.15;
    p.life--;
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function drawParticles() {
  for (var i = 0; i < particles.length; i++) {
    var p = particles[i];
    var fade = p.life / p.maxLife;      // 1 = just made, 0 = about to disappear
    myContext.globalAlpha = Math.min(1, fade * 1.5);

    if (p.type == "sparkle") {
      // "lighter" adds the colours together, so sparkles glow
      myContext.globalCompositeOperation = "lighter";
      drawSparkle(p.x, p.y, p.size * fade, p.color);
      myContext.globalCompositeOperation = "source-over";
    } else if (p.type == "heart") {
      drawHeart(p.x, p.y, p.size, true);
    } else if (p.type == "dust") {
      myContext.beginPath();
      myContext.arc(p.x, p.y, p.size * (1.6 - fade), 0, Math.PI * 2);
      myContext.fillStyle = p.color;
      myContext.fill();
    } else if (p.type == "foam") {
      drawBubble(p.x, p.y, p.size);
    } else if (p.type == "drop") {
      myContext.beginPath();
      myContext.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      myContext.fillStyle = p.color;
      myContext.fill();
    } else if (p.type == "spark") {
      myContext.beginPath();
      myContext.moveTo(p.x, p.y);
      myContext.lineTo(p.x - p.speedX * 3, p.y - p.speedY * 3);
      myContext.lineWidth = 4;
      myContext.lineCap = "round";
      myContext.strokeStyle = p.color;
      myContext.stroke();
    } else if (p.type == "confetti") {
      myContext.save();
      myContext.translate(p.x, p.y);
      myContext.rotate(p.spin);
      myContext.fillStyle = p.color;
      myContext.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      myContext.restore();
    } else if (p.type == "smoke") {
      myContext.beginPath();
      myContext.arc(p.x, p.y, p.size * (2 - fade), 0, Math.PI * 2);
      myContext.fillStyle = p.color;
      myContext.fill();
    } else if (p.type == "text") {
      drawText(p.text, p.x, p.y, p.size, p.color, OUTLINE);
    }
  }
  myContext.globalAlpha = 1;
}


// ==========================================================
//  Background: night sky with a moon, stars and slow clouds
// ==========================================================
var clouds = [];
var twinkles = [];
var shootingStar = { x: 0, y: 0, life: 0 };

function setupBackground() {
  for (var i = 0; i < 5; i++) {
    clouds.push({
      x: Math.random() * WIDTH,
      y: 60 + Math.random() * 260,
      size: 0.8 + Math.random() * 0.8,
      speed: 0.12 + Math.random() * 0.25
    });
  }
  for (var i = 0; i < 40; i++) {
    twinkles.push({
      x: Math.random() * WIDTH,
      y: Math.random() * HEIGHT * 0.85,
      size: 2 + Math.random() * 5,
      phase: Math.random() * 6
    });
  }
}

function updateBackground() {
  // once in a while a shooting star flies across the sky
  if (shootingStar.life > 0) {
    shootingStar.x = shootingStar.x - 14;
    shootingStar.y = shootingStar.y + 6;
    shootingStar.life--;
  } else if (Math.random() < 0.004) {
    shootingStar.x = randomBetween(400, WIDTH + 100);
    shootingStar.y = randomBetween(-20, 160);
    shootingStar.life = 45;
  }
  for (var i = 0; i < clouds.length; i++) {
    clouds[i].x = clouds[i].x + clouds[i].speed;
    // boundary check: a cloud that leaves on the right comes back on the left
    if (clouds[i].x > WIDTH + 150) {
      clouds[i].x = -150;
    }
  }
}

function drawBackground(hideMoon) {
  var sky = myContext.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#0e1430");
  sky.addColorStop(0.6, "#1d2659");
  sky.addColorStop(1, "#3a3f86");
  myContext.fillStyle = sky;
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  if (hideMoon != true) {
    drawMoon(1062, 64, 30);
  }

  for (var i = 0; i < twinkles.length; i++) {
    var size = twinkles[i].size * (0.3 + 0.7 * Math.abs(Math.sin(frameCount * 0.03 + twinkles[i].phase)));
    drawSparkle(twinkles[i].x, twinkles[i].y, size, "rgba(255, 250, 230, 0.9)");
  }
  if (shootingStar.life > 0) {
    var tail = myContext.createLinearGradient(shootingStar.x, shootingStar.y, shootingStar.x + 140, shootingStar.y - 60);
    tail.addColorStop(0, "rgba(255, 250, 230, 0.95)");
    tail.addColorStop(1, "rgba(255, 250, 230, 0)");
    myContext.beginPath();
    myContext.moveTo(shootingStar.x, shootingStar.y);
    myContext.lineTo(shootingStar.x + 140, shootingStar.y - 60);
    myContext.lineWidth = 3;
    myContext.strokeStyle = tail;
    myContext.stroke();
  }
  for (var i = 0; i < clouds.length; i++) {
    drawCloud(clouds[i].x, clouds[i].y, clouds[i].size, "rgba(170, 185, 255, 0.10)");
  }
}

// full moon with a soft glow and a few craters
function drawMoon(x, y, r) {
  var glow = myContext.createRadialGradient(x, y, r * 0.8, x, y, r * 2.6);
  glow.addColorStop(0, "rgba(255, 244, 200, 0.35)");
  glow.addColorStop(1, "rgba(255, 244, 200, 0)");
  myContext.beginPath();
  myContext.arc(x, y, r * 2.6, 0, Math.PI * 2);
  myContext.fillStyle = glow;
  myContext.fill();

  myContext.beginPath();
  myContext.arc(x, y, r, 0, Math.PI * 2);
  myContext.fillStyle = "#f7f0d2";
  myContext.fill();
  myContext.fillStyle = "rgba(200, 190, 150, 0.5)";
  myContext.beginPath();
  myContext.arc(x - 14, y - 10, 9, 0, Math.PI * 2);
  myContext.arc(x + 16, y + 12, 6, 0, Math.PI * 2);
  myContext.arc(x + 4, y - 22, 4, 0, Math.PI * 2);
  myContext.fill();
}

function drawCloud(x, y, size, color) {
  if (color == undefined) {
    color = "rgba(255, 255, 255, 0.9)";
  }
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);
  myContext.beginPath();
  myContext.moveTo(-12, 10);
  myContext.arc(-40, 10, 28, 0, Math.PI * 2);
  myContext.moveTo(38, -8);
  myContext.arc(0, -8, 38, 0, Math.PI * 2);
  myContext.moveTo(72, 8);
  myContext.arc(42, 8, 30, 0, Math.PI * 2);
  myContext.moveTo(40, 18);
  myContext.arc(10, 18, 30, 0, Math.PI * 2);
  myContext.fillStyle = color;
  myContext.fill();
  myContext.restore();
}

function drawBubble(x, y, r) {
  myContext.beginPath();
  myContext.arc(x, y, r, 0, Math.PI * 2);
  myContext.fillStyle = "rgba(255, 255, 255, 0.18)";
  myContext.fill();
  myContext.lineWidth = 2;
  myContext.strokeStyle = "rgba(255, 255, 255, 0.75)";
  myContext.stroke();
  myContext.beginPath();
  myContext.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, Math.PI * 2);
  myContext.fillStyle = "rgba(255, 255, 255, 0.8)";
  myContext.fill();
}


// ==========================================================
//  The Teeth Bite Knight (the hero in the logo)
//  Drawn around the point (0, 0), then moved with translate()
//  and made bigger or smaller with scale().
// ==========================================================

// "pose" says how the Knight is moving (every part is optional):
//   tilt    = how much he leans (he leans into the way he is moving)
//   running = true when his legs should run
//   step    = where the legs are in the running cycle
//   squash  = squash and stretch (more than 0 = squashed flat, less than 0 = stretched tall)
//   facing  = 1 looks right, -1 looks left (the drawing is flipped)
//   wind    = how hard the cape flaps (1 = normal)
var knightPose = {};

function makePose(pose) {
  var full = { tilt: 0, running: false, step: 0, squash: 0, facing: 1, wind: 1 };
  if (pose != undefined) {
    if (pose.tilt != undefined) { full.tilt = pose.tilt; }
    if (pose.running != undefined) { full.running = pose.running; }
    if (pose.step != undefined) { full.step = pose.step; }
    if (pose.squash != undefined) { full.squash = pose.squash; }
    if (pose.facing != undefined) { full.facing = pose.facing; }
    if (pose.wind != undefined) { full.wind = pose.wind; }
  }
  return full;
}

function drawKnight(x, y, size, pose) {
  knightPose = makePose(pose);
  // when he is standing still he "breathes" a tiny bit
  var squash = knightPose.squash;
  if (knightPose.running == false) {
    squash = squash + Math.sin(frameCount * 0.06) * 0.015;
  }

  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);
  // lean, flip and squash around his feet (the bottom of the boots is at y = 156)
  myContext.translate(0, 156);
  myContext.rotate(knightPose.tilt);
  myContext.scale(knightPose.facing * (1 + squash), 1 - squash);
  myContext.translate(0, -156);
  myContext.lineJoin = "round";
  myContext.lineCap = "round";
  myContext.strokeStyle = OUTLINE;

  drawKnightCape();
  drawKnightLegs();
  drawKnightBody();
  drawKnightArmor();
  drawKnightLeftArm();
  drawKnightHood();
  drawKnightFace();
  drawKnightBrushArm();
  drawKnightShoulders();

  myContext.restore();
}

// colours of the Knight's costume
var KNIGHT_BLUE = "#2f3796";
var KNIGHT_DARK = "#1b1f5e";
var SILVER = "#dfe5ef";

// bat-wing cape behind the body; the loop draws the left side, then the right side
function drawKnightCape() {
  for (var side = -1; side <= 1; side = side + 2) {
    // the bottom points move up and down so the cape flaps (more when he moves fast)
    var speed = frameCount * 0.08 * (0.6 + knightPose.wind * 0.4);
    var flap1 = Math.sin(speed) * 6 * knightPose.wind;
    var flap2 = Math.sin(speed + 1) * 5 * knightPose.wind;
    var flap3 = Math.sin(speed + 2) * 4 * knightPose.wind;

    myContext.beginPath();
    myContext.moveTo(0, -10);
    myContext.lineTo(side * 58, -8);
    myContext.quadraticCurveTo(side * 115, -40, side * 168, -62 + flap1);
    myContext.quadraticCurveTo(side * 132, -12, side * 150, 42 + flap2);
    myContext.quadraticCurveTo(side * 112, 52, side * 110, 96 + flap3);
    myContext.quadraticCurveTo(side * 78, 94, side * 62, 126 + flap2);
    myContext.quadraticCurveTo(side * 30, 110, 0, 128);
    myContext.closePath();

    var gradient = myContext.createLinearGradient(0, -60, 0, 130);
    gradient.addColorStop(0, "#161a52");
    gradient.addColorStop(1, "#3c46b5");
    myContext.fillStyle = gradient;
    myContext.fill();
    myContext.lineWidth = 5;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();

    // thin lines like the bones in a bat wing
    myContext.beginPath();
    myContext.moveTo(side * 58, -8);
    myContext.lineTo(side * 150, 42 + flap2);
    myContext.moveTo(side * 58, -8);
    myContext.lineTo(side * 110, 96 + flap3);
    myContext.moveTo(side * 52, 0);
    myContext.lineTo(side * 62, 126 + flap2);
    myContext.lineWidth = 3;
    myContext.strokeStyle = "#6b78e0";
    myContext.stroke();
  }
  myContext.strokeStyle = OUTLINE;
}

// the shape of a tooth: two bumps on top and two roots at the bottom
function toothPath() {
  myContext.beginPath();
  myContext.moveTo(-72, -30);
  myContext.bezierCurveTo(-82, -100, -44, -132, -10, -108);
  myContext.quadraticCurveTo(0, -101, 10, -108);
  myContext.bezierCurveTo(44, -132, 82, -100, 72, -30);
  myContext.bezierCurveTo(68, 20, 64, 84, 56, 130);
  myContext.quadraticCurveTo(48, 158, 30, 146);
  myContext.quadraticCurveTo(16, 106, 0, 98);
  myContext.quadraticCurveTo(-16, 106, -30, 146);
  myContext.quadraticCurveTo(-48, 158, -56, 130);
  myContext.bezierCurveTo(-64, 84, -68, 20, -72, -30);
  myContext.closePath();
}

// the Knight's body: the top of a tooth (the roots are his legs, drawn separately)
function knightBodyPath() {
  myContext.beginPath();
  myContext.moveTo(-72, -30);
  myContext.bezierCurveTo(-82, -100, -44, -132, -10, -108);
  myContext.quadraticCurveTo(0, -101, 10, -108);
  myContext.bezierCurveTo(44, -132, 82, -100, 72, -30);
  myContext.bezierCurveTo(68, 20, 66, 60, 62, 96);
  myContext.lineTo(-62, 96);
  myContext.bezierCurveTo(-66, 60, -68, 20, -72, -30);
  myContext.closePath();
}

// the two legs (tooth roots) with boots; while running they take turns lifting up
function drawKnightLegs() {
  for (var side = -1; side <= 1; side = side + 2) {
    var lift = 0;
    if (knightPose.running) {
      lift = Math.max(0, Math.sin(knightPose.step) * side) * 16;
    }
    var legX = side * 40;

    roundedRect(legX - 14, 80, 28, 62 - lift, 13);
    myContext.fillStyle = "#eef3fb";
    myContext.fill();
    myContext.lineWidth = 4;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();

    roundedRect(legX - 22, 130 - lift, 44, 28, 12);
    myContext.fillStyle = KNIGHT_DARK;
    myContext.fill();
    myContext.stroke();
    roundedRect(legX - 20, 123 - lift, 40, 12, 5);
    myContext.fillStyle = SILVER;
    myContext.fill();
    myContext.stroke();
    myContext.beginPath();
    myContext.moveTo(legX - 12, 150 - lift);
    myContext.lineTo(legX + 12, 150 - lift);
    myContext.lineWidth = 3;
    myContext.strokeStyle = "#4b55c9";
    myContext.stroke();
    myContext.strokeStyle = OUTLINE;
  }
}

function drawKnightBody() {
  knightBodyPath();
  var gradient = myContext.createLinearGradient(-75, 0, 75, 0);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.6, "#f4f8ff");
  gradient.addColorStop(1, "#c9daf2");
  myContext.fillStyle = gradient;
  myContext.fill();
  myContext.lineWidth = 5;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
}

// knight armour: shorts, belt and a silver chest plate with a glowing tooth badge
function drawKnightArmor() {
  // dark blue shorts over the top of the legs
  myContext.beginPath();
  myContext.moveTo(-66, 58);
  myContext.lineTo(66, 58);
  myContext.lineTo(63, 100);
  myContext.quadraticCurveTo(34, 106, 12, 114);
  myContext.lineTo(0, 104);
  myContext.lineTo(-12, 114);
  myContext.quadraticCurveTo(-34, 106, -63, 100);
  myContext.closePath();
  myContext.fillStyle = KNIGHT_BLUE;
  myContext.fill();
  myContext.lineWidth = 5;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  // silver chest plate
  myContext.beginPath();
  myContext.moveTo(-62, 2);
  myContext.quadraticCurveTo(0, 18, 62, 2);
  myContext.quadraticCurveTo(76, 32, 64, 60);
  myContext.lineTo(-64, 60);
  myContext.quadraticCurveTo(-76, 32, -62, 2);
  myContext.closePath();
  var steel = myContext.createLinearGradient(-70, 0, 70, 0);
  steel.addColorStop(0, "#ffffff");
  steel.addColorStop(0.45, "#e3e9f3");
  steel.addColorStop(1, "#9aa6bf");
  myContext.fillStyle = steel;
  myContext.fill();
  myContext.lineWidth = 5;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  // gold edge along the top of the chest plate
  myContext.beginPath();
  myContext.moveTo(-58, 7);
  myContext.quadraticCurveTo(0, 22, 58, 7);
  myContext.lineWidth = 5;
  myContext.strokeStyle = GOLD;
  myContext.stroke();
  myContext.strokeStyle = OUTLINE;

  // dark belt with a gold buckle
  roundedRect(-68, 54, 136, 14, 6);
  myContext.fillStyle = KNIGHT_DARK;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();
  roundedRect(-13, 50, 26, 22, 5);
  myContext.fillStyle = GOLD;
  myContext.fill();
  myContext.stroke();

  drawToothBadge(0, 32, 1);
}

// round badge with a glowing white tooth (the Knight's symbol)
function drawToothBadge(x, y, size) {
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);
  myContext.shadowColor = "rgba(120, 255, 220, 0.9)";
  myContext.shadowBlur = 12 + Math.sin(frameCount * 0.1) * 5;
  drawCircle(0, 0, 18, KNIGHT_BLUE);
  myContext.shadowBlur = 0;
  myContext.beginPath();
  myContext.arc(0, 0, 18, 0, Math.PI * 2);
  myContext.lineWidth = 4;
  myContext.strokeStyle = GOLD;
  myContext.stroke();
  myContext.scale(0.11, 0.11);
  myContext.translate(0, -14);
  toothPath();
  myContext.fillStyle = "#ffffff";
  myContext.fill();
  myContext.lineWidth = 16;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.restore();
}

// one arm: a thick line with a dark outline, then a silver gauntlet fist
function drawKnightArm(startX, startY, bendX, bendY, endX, endY) {
  myContext.beginPath();
  myContext.moveTo(startX, startY);
  myContext.quadraticCurveTo(bendX, bendY, endX, endY);
  myContext.lineWidth = 26;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.lineWidth = 17;
  myContext.strokeStyle = KNIGHT_BLUE;
  myContext.stroke();
  myContext.strokeStyle = OUTLINE;
}

function drawGauntlet(x, y) {
  drawCircle(x, y, 13, SILVER);
  myContext.beginPath();
  myContext.arc(x, y, 13, Math.PI * 0.15, Math.PI * 0.85);
  myContext.lineWidth = 4;
  myContext.strokeStyle = GOLD;
  myContext.stroke();
  myContext.strokeStyle = OUTLINE;
}

// left arm with the fist on the hip
function drawKnightLeftArm() {
  drawKnightArm(-60, 14, -108, 24, -80, 56);
  drawGauntlet(-79, 56);
}

// silver shoulder plates make the Knight look strong
function drawKnightShoulders() {
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(side * 44, 2);
    myContext.quadraticCurveTo(side * 68, -20, side * 92, 0);
    myContext.quadraticCurveTo(side * 98, 22, side * 84, 32);
    myContext.quadraticCurveTo(side * 64, 20, side * 44, 20);
    myContext.closePath();
    var steel = myContext.createLinearGradient(0, -18, 0, 32);
    steel.addColorStop(0, "#ffffff");
    steel.addColorStop(1, "#9aa6bf");
    myContext.fillStyle = steel;
    myContext.fill();
    myContext.lineWidth = 5;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();
    // gold rim and a rivet
    myContext.beginPath();
    myContext.moveTo(side * 50, 15);
    myContext.quadraticCurveTo(side * 68, 18, side * 84, 26);
    myContext.lineWidth = 4;
    myContext.strokeStyle = GOLD;
    myContext.stroke();
    myContext.strokeStyle = OUTLINE;
    drawCircle(side * 70, 2, 4, GOLD);
  }
}

// hood with big bat ears; the top keeps the two bumps of a tooth
// and the face is left open
function drawKnightHood() {
  // the ears are drawn first so the hood covers the bottom of them
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(side * 84, -92);
    myContext.quadraticCurveTo(side * 112, -122, side * 112, -186);
    myContext.quadraticCurveTo(side * 74, -168, side * 50, -136);
    myContext.closePath();
    myContext.fillStyle = KNIGHT_BLUE;
    myContext.fill();
    myContext.lineWidth = 5;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();

    // teal inside of the ear with two little folds, like a bat
    myContext.beginPath();
    myContext.moveTo(side * 80, -108);
    myContext.quadraticCurveTo(side * 100, -130, side * 104, -170);
    myContext.quadraticCurveTo(side * 76, -156, side * 62, -136);
    myContext.closePath();
    myContext.fillStyle = "#25b5a8";
    myContext.fill();
    myContext.beginPath();
    myContext.moveTo(side * 74, -124);
    myContext.lineTo(side * 92, -146);
    myContext.moveTo(side * 82, -116);
    myContext.lineTo(side * 98, -132);
    myContext.lineWidth = 3;
    myContext.strokeStyle = "#157a71";
    myContext.stroke();
  }

  myContext.beginPath();
  myContext.moveTo(-84, -26);
  myContext.bezierCurveTo(-94, -86, -86, -142, -40, -144);
  myContext.quadraticCurveTo(-14, -144, 0, -120);
  myContext.quadraticCurveTo(14, -144, 40, -144);
  myContext.bezierCurveTo(86, -142, 94, -86, 84, -26);
  myContext.bezierCurveTo(76, -60, 58, -84, 0, -84);
  myContext.bezierCurveTo(-58, -84, -76, -60, -84, -26);
  myContext.closePath();
  var gradient = myContext.createLinearGradient(0, -145, 0, -20);
  gradient.addColorStop(0, "#4b57d6");
  gradient.addColorStop(1, KNIGHT_DARK);
  myContext.fillStyle = gradient;
  myContext.fill();
  myContext.lineWidth = 5;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  // gold trim around the face
  myContext.beginPath();
  myContext.moveTo(79, -32);
  myContext.bezierCurveTo(71, -62, 55, -79, 0, -79);
  myContext.bezierCurveTo(-55, -79, -71, -62, -79, -32);
  myContext.lineWidth = 6;
  myContext.strokeStyle = GOLD;
  myContext.stroke();
  myContext.strokeStyle = OUTLINE;

  // shine on the left bump of the hood
  myContext.beginPath();
  myContext.moveTo(-64, -118);
  myContext.quadraticCurveTo(-52, -134, -30, -134);
  myContext.lineWidth = 5;
  myContext.strokeStyle = "rgba(255, 255, 255, 0.5)";
  myContext.stroke();
  myContext.strokeStyle = OUTLINE;
}

function drawKnightFace() {
  // the eyes close for a few frames every 200 frames (a blink)
  var blinking = frameCount % 200 < 7;

  for (var side = -1; side <= 1; side = side + 2) {
    var eyeX = side * 26;
    if (blinking) {
      myContext.beginPath();
      myContext.moveTo(eyeX - 10, -45);
      myContext.quadraticCurveTo(eyeX, -38, eyeX + 10, -45);
      myContext.lineWidth = 4;
      myContext.stroke();
    } else {
      myContext.beginPath();
      myContext.ellipse(eyeX, -46, 11, 14, 0, 0, Math.PI * 2);
      myContext.fillStyle = OUTLINE;
      myContext.fill();
      myContext.beginPath();
      myContext.arc(eyeX + 4, -51, 4.5, 0, Math.PI * 2);
      myContext.arc(eyeX - 4, -40, 2, 0, Math.PI * 2);
      myContext.fillStyle = "#ffffff";
      myContext.fill();
    }

    // brave eyebrows: thick, and lower in the middle
    myContext.beginPath();
    myContext.moveTo(eyeX + side * 15, -69);
    myContext.lineTo(eyeX - side * 12, -58);
    myContext.lineWidth = 7;
    myContext.stroke();
  }

  // confident grin (one side goes higher) showing a row of teeth
  myContext.save();
  myContext.beginPath();
  myContext.moveTo(-18, -27);
  myContext.quadraticCurveTo(2, -2, 20, -31);
  myContext.quadraticCurveTo(0, -23, -18, -27);
  myContext.closePath();
  myContext.fillStyle = "#7a1a35";
  myContext.fill();
  myContext.clip();
  myContext.fillStyle = "#ffffff";
  myContext.fillRect(-20, -34, 42, 11);
  myContext.restore();
  myContext.beginPath();
  myContext.moveTo(-18, -27);
  myContext.quadraticCurveTo(2, -2, 20, -31);
  myContext.quadraticCurveTo(0, -23, -18, -27);
  myContext.closePath();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  // little dimple at the high side of the grin
  myContext.beginPath();
  myContext.arc(25, -31, 5, Math.PI * 0.6, Math.PI * 1.3);
  myContext.lineWidth = 3;
  myContext.stroke();
}

// right arm held up with the glowing rocket toothbrush
function drawKnightBrushArm() {
  drawKnightArm(58, 12, 114, 8, 118, -50);

  // the toothbrush is turned a little to the right with rotate()
  // and made a bit bigger with scale()
  myContext.save();
  myContext.translate(118, -54);
  myContext.rotate(0.42);
  myContext.scale(1.25, 1.25);
  drawRocketBrush();
  myContext.restore();

  // the fist goes on top of the handle
  drawGauntlet(118, -54);
}

// rocket toothbrush: (0, 0) is where the hand holds it
function drawRocketBrush() {
  // glow behind the brush head (gets bigger and smaller)
  var glowSize = 36 + Math.sin(frameCount * 0.1) * 9;
  var glow = myContext.createRadialGradient(10, -88, 2, 10, -88, glowSize);
  glow.addColorStop(0, "rgba(140, 255, 230, 0.95)");
  glow.addColorStop(1, "rgba(140, 255, 230, 0)");
  myContext.beginPath();
  myContext.arc(10, -88, glowSize, 0, Math.PI * 2);
  myContext.fillStyle = glow;
  myContext.fill();

  // rocket flame (flickers)
  var flame = 20 + Math.sin(frameCount * 0.5) * 6;
  myContext.beginPath();
  myContext.moveTo(-10, 28);
  myContext.quadraticCurveTo(0, 28 + flame * 1.7, 10, 28);
  myContext.closePath();
  myContext.fillStyle = "#ff9f1c";
  myContext.fill();
  myContext.beginPath();
  myContext.moveTo(-5, 28);
  myContext.quadraticCurveTo(0, 28 + flame, 5, 28);
  myContext.closePath();
  myContext.fillStyle = "#ffe66d";
  myContext.fill();

  // fins
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(side * 11, 6);
    myContext.lineTo(side * 25, 32);
    myContext.lineTo(side * 10, 28);
    myContext.closePath();
    myContext.fillStyle = "#ff9f1c";
    myContext.fill();
    myContext.lineWidth = 4;
    myContext.stroke();
  }

  // rocket body = the handle
  roundedRect(-12, -42, 24, 72, 12);
  var body = myContext.createLinearGradient(-12, 0, 12, 0);
  body.addColorStop(0, "#ff8a8e");
  body.addColorStop(1, "#e33d48");
  myContext.fillStyle = body;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();

  // round window
  drawCircle(0, -22, 7, "#9fe0ff");
  myContext.beginPath();
  myContext.arc(-2, -24, 2.5, 0, Math.PI * 2);
  myContext.fillStyle = "#ffffff";
  myContext.fill();

  // neck and head of the toothbrush
  roundedRect(-5, -72, 10, 34, 5);
  myContext.fillStyle = "#f4f8ff";
  myContext.fill();
  myContext.stroke();
  roundedRect(-8, -106, 16, 38, 7);
  myContext.fillStyle = "#ffffff";
  myContext.fill();
  myContext.stroke();

  // glowing bristles
  myContext.shadowColor = "rgba(120, 255, 220, 1)";
  myContext.shadowBlur = 16 + Math.sin(frameCount * 0.1) * 8;
  roundedRect(8, -102, 14, 30, 4);
  myContext.fillStyle = "#7fffe0";
  myContext.fill();
  myContext.shadowBlur = 0;
  myContext.lineWidth = 3;
  myContext.stroke();
  for (var i = 0; i < 4; i++) {
    myContext.beginPath();
    myContext.moveTo(11, -96 + i * 7);
    myContext.lineTo(20, -96 + i * 7);
    myContext.lineWidth = 2;
    myContext.stroke();
  }

  // sparkles around the brush
  drawSparkle(34, -112, 7 + Math.sin(frameCount * 0.15) * 3, "#ffffff");
  drawSparkle(-18, -98, 5 + Math.sin(frameCount * 0.15 + 2) * 2, "#ffffff");
  drawSparkle(30, -66, 4 + Math.sin(frameCount * 0.15 + 4) * 2, "#ffffff");
}


// ==========================================================
//  The logo: sun rays + shield + Knight + name ribbon
// ==========================================================
var businessName = "TEETH BITE KNIGHT";

function drawLogo(x, y, size) {
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);

  drawSunRays(0, -20, 300, frameCount * 0.004);
  drawShield(0, -20, popScale(introFrame - 4));

  var bob = 0;
  if (knight.landed) {
    bob = Math.sin(frameCount * 0.05) * 5;
  }
  drawKnight(0, -24 + knight.y + bob, 0.84, { squash: knight.squash });

  drawNameRibbon(0, 168);

  myContext.globalAlpha = subtitleAlpha;
  drawText("KIDS DENTISTRY", 0, 226, 26, "#dfe5ef", OUTLINE);
  myContext.globalAlpha = 1;

  myContext.restore();
}

// soft gold rays that turn slowly behind the shield
function drawSunRays(x, y, radius, angle) {
  var fade = myContext.createRadialGradient(0, 0, 20, 0, 0, radius);
  fade.addColorStop(0, "rgba(242, 193, 78, 0.35)");
  fade.addColorStop(1, "rgba(242, 193, 78, 0)");

  myContext.save();
  myContext.translate(x, y);
  myContext.rotate(angle);
  myContext.fillStyle = fade;
  for (var i = 0; i < 12; i++) {
    myContext.rotate((Math.PI * 2) / 12);
    myContext.beginPath();
    myContext.moveTo(0, 0);
    myContext.lineTo(-34, -radius);
    myContext.lineTo(34, -radius);
    myContext.closePath();
    myContext.fill();
  }
  myContext.restore();
}

function shieldPath() {
  myContext.beginPath();
  myContext.moveTo(-140, -150);
  myContext.quadraticCurveTo(0, -200, 140, -150);
  myContext.lineTo(140, -10);
  myContext.quadraticCurveTo(132, 100, 0, 160);
  myContext.quadraticCurveTo(-132, 100, -140, -10);
  myContext.closePath();
}

// knight shield: gold edge with a dark red inside
function drawShield(x, y, size) {
  if (size <= 0) {
    return;
  }
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);

  shieldPath();
  myContext.fillStyle = GOLD;
  myContext.fill();
  myContext.lineWidth = 6;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  myContext.scale(0.88, 0.88);
  shieldPath();
  var inside = myContext.createLinearGradient(0, -180, 0, 160);
  inside.addColorStop(0, "#a3283c");
  inside.addColorStop(1, "#4e0d18");
  myContext.fillStyle = inside;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();

  myContext.restore();
}

// ribbon with the business name; the letters pop in one at a time
function drawNameRibbon(x, y) {
  myContext.save();
  myContext.translate(x, y);
  myContext.lineJoin = "round";
  myContext.strokeStyle = OUTLINE;

  // the two tails behind the ribbon
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(side * 200, -8);
    myContext.lineTo(side * 285, -8);
    myContext.lineTo(side * 258, 24);
    myContext.lineTo(side * 285, 56);
    myContext.lineTo(side * 200, 56);
    myContext.closePath();
    myContext.fillStyle = "#1a2160";
    myContext.fill();
    myContext.lineWidth = 5;
    myContext.stroke();

    myContext.beginPath();
    myContext.moveTo(side * 232, 36);
    myContext.lineTo(side * 200, 56);
    myContext.lineTo(side * 200, 36);
    myContext.closePath();
    myContext.fillStyle = "#0a0e2e";
    myContext.fill();
    myContext.stroke();
  }

  // the main ribbon bends up a little in the middle
  myContext.beginPath();
  myContext.moveTo(-232, -30);
  myContext.quadraticCurveTo(0, -58, 232, -30);
  myContext.lineTo(232, 36);
  myContext.quadraticCurveTo(0, 8, -232, 36);
  myContext.closePath();
  var ribbon = myContext.createLinearGradient(0, -40, 0, 36);
  ribbon.addColorStop(0, "#3a48a8");
  ribbon.addColorStop(1, "#1b2266");
  myContext.fillStyle = ribbon;
  myContext.fill();
  myContext.lineWidth = 5;
  myContext.stroke();
  // thin gold line along the ribbon
  myContext.beginPath();
  myContext.moveTo(-222, 26);
  myContext.quadraticCurveTo(0, -1, 222, 26);
  myContext.lineWidth = 3;
  myContext.strokeStyle = PANEL_EDGE;
  myContext.stroke();
  myContext.strokeStyle = OUTLINE;

  // letters
  myContext.font = "bold 40px " + FONT;
  myContext.textAlign = "center";
  myContext.textBaseline = "middle";
  var totalWidth = myContext.measureText(businessName).width;
  var shrink = 1;
  if (totalWidth > 420) {
    shrink = 420 / totalWidth;
  }
  var letterX = -totalWidth / 2;
  for (var i = 0; i < businessName.length; i++) {
    var letterWidth = myContext.measureText(businessName[i]).width;
    var centerX = (letterX + letterWidth / 2) * shrink;
    // letters near the middle sit higher, so the text follows the bend of the ribbon
    var bend = (centerX / 232) * (centerX / 232);
    var centerY = -14 + bend * 14;

    myContext.save();
    myContext.translate(centerX, centerY);
    myContext.scale(shrink * popScale(letterTimes[i]), shrink * popScale(letterTimes[i]));
    myContext.lineWidth = 8;
    myContext.strokeStyle = OUTLINE;
    myContext.strokeText(businessName[i], 0, 0);
    myContext.fillStyle = GOLD;
    myContext.fillText(businessName[i], 0, 0);
    myContext.restore();

    letterX = letterX + letterWidth;
  }

  myContext.restore();
}


// ==========================================================
//  START SCREEN
// ==========================================================
var knight = { y: -600, speedY: 0, landed: false, squash: 0 };
var introFrame = 0;
var letterTimes = [];        // how many frames each letter has been showing
var subtitleAlpha = 0;
var logoX = WIDTH / 2;
var logoY = 300;
var logoSize = 1.0;
var panelX = WIDTH + 450;   // the text on the right starts outside the canvas
var startButton = { x: 0, y: 438, w: 300, h: 84 };

var tips = [
  "Brush your teeth two times every day: morning and night!",
  "Brush for two whole minutes. That is like counting to 120!",
  "Use a pea-sized bit of toothpaste with fluoride.",
  "Floss once a day to clean between your teeth.",
  "Apples, carrots and cheese are teeth-friendly snacks.",
  "Too much candy and soda can make holes (cavities) in teeth.",
  "Get a new toothbrush every 3 months.",
  "Visit the dentist every 6 months for a check-up.",
  "Ask a grown-up to help you brush until you are about 8."
];
var tipIndex = 0;

function resetIntro() {
  introFrame = 0;
  knight.y = -600;
  knight.speedY = 0;
  knight.landed = false;
  letterTimes = [];
  for (var i = 0; i < businessName.length; i++) {
    letterTimes.push(0);
  }
  subtitleAlpha = 0;
  logoX = WIDTH / 2;
  logoSize = 1.0;
  panelX = WIDTH + 450;
}

function introFinished() {
  return introFrame > 200;
}

// skips the intro animation and shows the finished start screen
function finishIntro() {
  introFrame = 999;
  knight.y = 0;
  knight.speedY = 0;
  knight.landed = true;
  for (var i = 0; i < letterTimes.length; i++) {
    letterTimes[i] = 20;
  }
  subtitleAlpha = 1;
  logoX = 300;
  logoSize = 0.92;
  panelX = 830;
}

function updateStartScreen() {
  introFrame++;

  // 1) the Knight drops in from the sky and bounces
  if (knight.landed == false) {
    knight.speedY = knight.speedY + 0.9;          // gravity: falls faster every frame
    knight.y = knight.y + knight.speedY;
    if (knight.y > 0) {                            // 0 is the landing spot
      knight.y = 0;
      knight.squash = Math.min(0.3, knight.speedY * 0.012);   // squash flat on landing
      if (knight.speedY > 10) {
        shakeScreen(knight.speedY * 0.3);
      }
      knight.speedY = -knight.speedY * 0.45;       // bounce up with less speed
      if (Math.abs(knight.speedY) < 2) {
        knight.speedY = 0;
        knight.landed = true;
      }
    }
  }

  knight.squash = knight.squash * 0.85;

  // 2) the letters of the name pop in one at a time
  for (var i = 0; i < letterTimes.length; i++) {
    if (introFrame > 60 + i * 4) {
      letterTimes[i]++;
    }
  }

  // 3) "KIDS DENTISTRY" fades in after the name
  if (introFrame > 60 + businessName.length * 4 + 8 && subtitleAlpha < 1) {
    subtitleAlpha = Math.min(1, subtitleAlpha + 0.05);
  }

  // 4) the logo moves to the left and the title panel slides in from the right
  //    (each frame they move 8% of the distance that is left, so they slow down at the end)
  if (introFrame > 165) {
    logoX = logoX + (300 - logoX) * 0.08;
    logoSize = logoSize + (0.92 - logoSize) * 0.08;
    panelX = panelX + (830 - panelX) * 0.08;
  }

  // a new tip every 4 seconds (240 frames)
  if (frameCount % 240 == 0) {
    tipIndex = (tipIndex + 1) % tips.length;
  }
}

function drawStartScreen() {
  drawBackground();
  drawLogo(logoX, logoY, logoSize);
  drawStartPanel(panelX);
  drawTipBar();
  drawSoundButton();
  drawMusicButton();
}

// game title, welcome message, how to play and the Start button
function drawStartPanel(x) {
  drawText("THE GREAT", x, 92, 32, "#dfe5ef", OUTLINE);
  drawTitleText("SMILE RESCUE", x, 150, 68, 500);

  drawPanel(x - 255, 205, 510, 218, 26);

  drawText("Sugar Bugs are attacking smiles!", x, 240, 25, GOLD, null, 470);
  drawText("Help the Teeth Bite Knight finish", x, 274, 22, LIGHT_TEXT, null, 470);
  drawText("5 missions to keep every tooth sparkly.", x, 302, 22, LIGHT_TEXT, null, 470);

  drawText("HOW TO PLAY", x, 340, 20, MINT, null, 470);
  drawText("Click START, pick a mission and follow the tips.", x, 366, 18, SOFT_TEXT, null, 470);
  drawText("Use the mouse, the arrow keys and the Space bar.", x, 388, 18, SOFT_TEXT, null, 470);
  drawText("Press M to turn the music on or off.", x, 410, 18, SOFT_TEXT, null, 470);

  startButton.x = x - startButton.w / 2;
  var pulse = 1 + Math.sin(frameCount * 0.1) * 0.04;
  drawButton(startButton, "START GAME", GOLD_1, GOLD_2, 38, pulse);
  drawText("or press Enter", x, 548, 18, SOFT_TEXT, null);
}

// a dental health tip at the bottom of the screen
function drawTipBar() {
  drawPanel(168, 578, 800, 46, 23);
  drawStar(200, 601, 13, 6, GOLD);
  drawText("TIP: " + tips[tipIndex], 584, 602, 20, LIGHT_TEXT, null, 720);
}

function clickStartScreen() {
  if (isInside(mouseX, mouseY, soundButton)) {
    toggleSound();
    return;
  }
  if (isInside(mouseX, mouseY, musicButton)) {
    toggleMusic();
    return;
  }
  if (introFinished() == false) {
    finishIntro();
    return;
  }
  if (isInside(mouseX, mouseY, startButton)) {
    playSound("click");
    goToMenu();
  }
}

function goToStartScreen() {
  changeScreen(function () {
    gameState = "start";
    finishIntro();
  });
}


// ==========================================================
//  MENU: choose a mission
// ==========================================================
var missions = [
  { id: "brushing", name: "Brushing Mission", info: "Clean the teeth with cool tools!", color: "#4f8fd6", stars: 2 },
  { id: "bugs", name: "Sugar Bug Invasion", info: "Pop the bugs and beat the boss!", color: "#4fa37a", stars: 3 },
  { id: "snacks", name: "Snack Storm", info: "Catch healthy snacks, dodge candy!", color: "#c98a2e", stars: 2 },
  { id: "runner", name: "Smile Runner", info: "Run and jump to the Smile Castle!", color: "#b8566e", stars: 2 },
  { id: "crusader", name: "Cavity Crusader", info: "Explore the mouth and zap bugs!", color: "#7562c2", stars: 3 }
];
var menuCards = [];
var backButton = { x: 28, y: 572, w: 150, h: 52 };

// works out where each card goes: 3 on the top row, 2 on the bottom row
function setupMenu() {
  menuCards = [];
  for (var i = 0; i < missions.length; i++) {
    var cardX = 78 + i * 340;
    var cardY = 128;
    if (i >= 3) {
      cardX = 248 + (i - 3) * 340;
      cardY = 362;
    }
    menuCards.push({ x: cardX, y: cardY, w: 300, h: 206, grow: 0 });
  }
}

function goToMenu() {
  changeScreen(function () {
    gameState = "menu";
  });
}

function updateMenu() {
  // cards grow smoothly when the mouse is over them and shrink back when it leaves
  for (var i = 0; i < menuCards.length; i++) {
    var target = 0;
    if (isInside(mouseX, mouseY, menuCards[i])) {
      target = 1;
    }
    menuCards[i].grow = menuCards[i].grow + (target - menuCards[i].grow) * 0.2;
  }
}

function drawMenu() {
  drawBackground();
  drawTitleText("CHOOSE YOUR MISSION", WIDTH / 2, 66, 54, 760);

  for (var i = 0; i < missions.length; i++) {
    drawMissionCard(missions[i], menuCards[i], i + 1);
  }

  // the Knight cheering in the corner
  drawKnight(1020, 500, 0.5);
  var bubbleText = menuBubbleTexts[Math.floor(frameCount / 150) % menuBubbleTexts.length];
  drawSpeechBubble(1010, 372, bubbleText);

  drawBackButton();
  drawSoundButton();
  drawMusicButton();
}

function drawMissionCard(mission, card, number) {
  var scale = 1 + card.grow * 0.06;

  // scale the card around its own center (translate, scale, translate back)
  myContext.save();
  myContext.translate(card.x + card.w / 2, card.y + card.h / 2);
  myContext.scale(scale, scale);
  myContext.translate(-card.w / 2, -card.h / 2);

  // shadow, dark card, picture area in the mission's colour
  roundedRect(4, 8, card.w, card.h, 24);
  myContext.fillStyle = "rgba(0, 0, 0, 0.3)";
  myContext.fill();
  roundedRect(0, 0, card.w, card.h, 24);
  myContext.fillStyle = "#18204d";
  myContext.fill();
  myContext.lineWidth = 3 + card.grow * 2;
  if (card.grow > 0.5) {
    myContext.strokeStyle = GOLD;
  } else {
    myContext.strokeStyle = PANEL_EDGE;
  }
  myContext.stroke();
  roundedRect(10, 10, card.w - 20, 98, 18);
  var picture = myContext.createLinearGradient(0, 10, 0, 108);
  picture.addColorStop(0, mission.color);
  picture.addColorStop(1, "#1f2858");
  myContext.fillStyle = picture;
  myContext.fill();

  // picture for the mission
  drawMissionIcon(mission.id, card.w / 2, 58);

  // number badge
  drawCircle(30, 30, 17, GOLD);
  drawText("" + number, 30, 31, 20, OUTLINE, null);

  // name, short info and difficulty stars
  drawText(mission.name, card.w / 2, 134, 23, LIGHT_TEXT, null, card.w - 36);
  drawText(mission.info, card.w / 2, 158, 15, SOFT_TEXT, null, card.w - 36);
  for (var s = 0; s < 3; s++) {
    var starColor = "#3b4380";
    if (s < mission.stars) {
      starColor = GOLD;
    }
    drawStar(card.w / 2 - 24 + s * 24, 182, 9, 4, starColor);
  }

  myContext.restore();
}

function drawMissionIcon(id, x, y) {
  if (id == "brushing") {
    drawToothIcon(x, y);
  } else if (id == "bugs") {
    drawSugarBug(x, y + 2, 1.15);
  } else if (id == "snacks") {
    drawSnackIcon(x, y);
  } else if (id == "runner") {
    drawCastleIcon(x, y);
  } else if (id == "crusader") {
    drawDoorIcon(x, y);
  }
}

function drawSpeechBubble(x, y, text) {
  roundedRect(x - 95, y - 26, 190, 50, 22);
  myContext.fillStyle = "#f4f1e8";
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(x - 10, y + 23);
  myContext.lineTo(x + 6, y + 44);
  myContext.lineTo(x + 18, y + 23);
  myContext.fillStyle = "#f4f1e8";
  myContext.fill();
  myContext.stroke();
  drawText(text, x, y, 20, DARK_PURPLE, null, 170);
}

function drawBackButton() {
  drawButton(backButton, "BACK", BLUE_1, BLUE_2, 24);
}

function clickMenu() {
  if (isInside(mouseX, mouseY, soundButton)) {
    toggleSound();
    return;
  }
  if (isInside(mouseX, mouseY, musicButton)) {
    toggleMusic();
    return;
  }
  for (var i = 0; i < menuCards.length; i++) {
    if (isInside(mouseX, mouseY, menuCards[i])) {
      playMission(missions[i].id);
      return;
    }
  }
  if (isInside(mouseX, mouseY, backButton)) {
    goToStartScreen();
  }
}

function getMission(id) {
  for (var i = 0; i < missions.length; i++) {
    if (missions[i].id == id) {
      return missions[i];
    }
  }
  return missions[0];
}

// starts the mission that was picked (each mission has its own file in the "missions" folder)
function playMission(id) {
  playSound("click");
  changeScreen(function () {
    currentMission = id;
    gameState = "playing";
    particles = [];
    smileTip.showing = false;
    if (id == "brushing") {
      startBrushingMission();
    } else if (id == "bugs") {
      startBugMission();
    } else if (id == "snacks") {
      startSnackMission();
    } else if (id == "runner") {
      startRunnerMission();
    } else if (id == "crusader") {
      startCrusaderMission();
    }
  });
}


// ==========================================================
//  Menu pictures (some of these will be used in the games too)
// ==========================================================

// small tooth with a toothbrush and bubbles
function drawToothIcon(x, y) {
  myContext.save();
  myContext.translate(x, y);
  myContext.lineJoin = "round";
  myContext.lineCap = "round";

  myContext.save();
  myContext.scale(0.36, 0.36);
  toothPath();
  myContext.fillStyle = "#ffffff";
  myContext.fill();
  myContext.lineWidth = 11;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  myContext.restore();

  // face
  myContext.fillStyle = OUTLINE;
  myContext.beginPath();
  myContext.arc(-9, -12, 3.5, 0, Math.PI * 2);
  myContext.arc(9, -12, 3.5, 0, Math.PI * 2);
  myContext.fill();
  myContext.beginPath();
  myContext.arc(0, -6, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  myContext.lineWidth = 3;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();

  // toothbrush brushing the side of the tooth
  myContext.save();
  myContext.translate(44, 22);
  myContext.rotate(0.45);
  roundedRect(-6, -10, 12, 62, 6);
  myContext.fillStyle = "#ff5a5f";
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.stroke();
  roundedRect(-7, -32, 14, 24, 4);
  myContext.fillStyle = "#ffffff";
  myContext.fill();
  myContext.stroke();
  roundedRect(-16, -30, 9, 20, 3);
  myContext.fillStyle = "#7fffe0";
  myContext.fill();
  myContext.stroke();
  myContext.restore();

  drawBubble(-38, -24, 9);
  drawBubble(-46, 4, 6);
  drawBubble(42, -34, 7);
  drawSparkle(-30, 30, 7, "#ffffff");
  myContext.restore();
}

// a sugar bug: green blob with candy sprinkles, antennae and little legs
// a sugar bug; topColor and bottomColor are optional (green if not given)
function drawSugarBug(x, y, size, topColor, bottomColor) {
  if (topColor == undefined) {
    topColor = "#9be86f";
    bottomColor = "#3fae47";
  }
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);
  myContext.rotate(Math.sin(frameCount * 0.15) * 0.12);
  myContext.lineJoin = "round";
  myContext.lineCap = "round";
  myContext.strokeStyle = OUTLINE;

  // legs (they wiggle)
  for (var side = -1; side <= 1; side = side + 2) {
    for (var i = 0; i < 3; i++) {
      var kick = Math.sin(frameCount * 0.3 + i) * 4;
      myContext.beginPath();
      myContext.moveTo(side * 24, 4 + i * 10);
      myContext.lineTo(side * 40, 12 + i * 10 + kick);
      myContext.lineWidth = 5;
      myContext.stroke();
    }
  }

  // antennae with candy balls on the ends
  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(side * 9, -24);
    myContext.quadraticCurveTo(side * 12, -42, side * 22, -46);
    myContext.lineWidth = 4;
    myContext.stroke();
    drawCircle(side * 22, -46, 6, PINK);
  }

  // body
  myContext.beginPath();
  myContext.ellipse(0, 4, 30, 28, 0, 0, Math.PI * 2);
  var body = myContext.createLinearGradient(0, -24, 0, 32);
  body.addColorStop(0, topColor);
  body.addColorStop(1, bottomColor);
  myContext.fillStyle = body;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();

  // candy sprinkles on the body
  var sprinkleColors = ["#ff6fa5", "#ffd23f", "#4fc3f7", "#ffffff"];
  var sprinkleSpots = [[-16, 14], [14, 18], [-4, 24], [20, 2], [-22, 0]];
  for (var i = 0; i < sprinkleSpots.length; i++) {
    myContext.beginPath();
    myContext.moveTo(sprinkleSpots[i][0] - 3, sprinkleSpots[i][1] - 2);
    myContext.lineTo(sprinkleSpots[i][0] + 3, sprinkleSpots[i][1] + 2);
    myContext.lineWidth = 3.5;
    myContext.strokeStyle = sprinkleColors[i % sprinkleColors.length];
    myContext.stroke();
  }
  myContext.strokeStyle = OUTLINE;

  // cheeky eyes and eyebrows
  for (var side = -1; side <= 1; side = side + 2) {
    drawCircle(side * 11, -6, 9, "#ffffff");
    myContext.beginPath();
    myContext.arc(side * 11 + 2, -5, 4, 0, Math.PI * 2);
    myContext.fillStyle = OUTLINE;
    myContext.fill();
    myContext.beginPath();
    myContext.moveTo(side * 4, -17);
    myContext.lineTo(side * 18, -21);
    myContext.lineWidth = 4;
    myContext.stroke();
  }

  // grin with one little fang
  myContext.beginPath();
  myContext.moveTo(-10, 10);
  myContext.quadraticCurveTo(0, 20, 10, 10);
  myContext.lineWidth = 3.5;
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(3, 13);
  myContext.lineTo(6, 19);
  myContext.lineTo(8, 12);
  myContext.fillStyle = "#ffffff";
  myContext.fill();

  myContext.restore();
}

function drawApple(x, y, size) {
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);
  myContext.lineJoin = "round";
  myContext.lineCap = "round";
  myContext.strokeStyle = OUTLINE;

  myContext.beginPath();
  myContext.moveTo(0, -16);
  myContext.bezierCurveTo(14, -30, 40, -18, 36, 6);
  myContext.bezierCurveTo(33, 30, 14, 40, 0, 32);
  myContext.bezierCurveTo(-14, 40, -33, 30, -36, 6);
  myContext.bezierCurveTo(-40, -18, -14, -30, 0, -16);
  myContext.closePath();
  var red = myContext.createLinearGradient(0, -24, 0, 36);
  red.addColorStop(0, "#ff6b6b");
  red.addColorStop(1, "#d62839");
  myContext.fillStyle = red;
  myContext.fill();
  myContext.lineWidth = 4;
  myContext.stroke();

  // shine
  myContext.beginPath();
  myContext.ellipse(-17, -4, 5, 9, 0.3, 0, Math.PI * 2);
  myContext.fillStyle = "rgba(255, 255, 255, 0.6)";
  myContext.fill();

  // stem and leaf
  myContext.beginPath();
  myContext.moveTo(0, -16);
  myContext.lineTo(3, -32);
  myContext.lineWidth = 5;
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(4, -28);
  myContext.quadraticCurveTo(16, -42, 28, -32);
  myContext.quadraticCurveTo(16, -22, 4, -28);
  myContext.fillStyle = "#5fd35f";
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.stroke();

  myContext.restore();
}

// wrapped candy (a sugary food)
function drawCandy(x, y, size, color) {
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);
  myContext.lineJoin = "round";
  myContext.strokeStyle = OUTLINE;

  for (var side = -1; side <= 1; side = side + 2) {
    myContext.beginPath();
    myContext.moveTo(side * 14, 0);
    myContext.lineTo(side * 36, -16);
    myContext.quadraticCurveTo(side * 30, 0, side * 36, 16);
    myContext.closePath();
    myContext.fillStyle = color;
    myContext.fill();
    myContext.lineWidth = 4;
    myContext.stroke();
  }

  drawCircle(0, 0, 18, color);
  myContext.beginPath();
  myContext.arc(0, 0, 11, Math.PI * 1.1, Math.PI * 1.6);
  myContext.lineWidth = 4;
  myContext.strokeStyle = "rgba(255, 255, 255, 0.8)";
  myContext.stroke();
  myContext.restore();
}

// ---------- more food (used by Snack Storm and Smile Runner) ----------

// draws any snack by its name
function drawSnack(type, x, y, size) {
  if (type == "apple") {
    drawApple(x, y, size);
  } else if (type == "carrot") {
    drawCarrot(x, y, size);
  } else if (type == "cheese") {
    drawCheese(x, y, size);
  } else if (type == "milk") {
    drawMilk(x, y, size);
  } else if (type == "broccoli") {
    drawBroccoli(x, y, size);
  } else if (type == "candy") {
    drawCandy(x, y, size, "#e0607e");
  } else if (type == "lollipop") {
    drawLollipop(x, y, size);
  } else if (type == "donut") {
    drawDonut(x, y, size);
  } else if (type == "soda") {
    drawSoda(x, y, size);
  } else if (type == "cupcake") {
    drawCupcake(x, y, size);
  }
}

function startFood(x, y, size) {
  myContext.save();
  myContext.translate(x, y);
  myContext.scale(size, size);
  myContext.lineJoin = "round";
  myContext.lineCap = "round";
  myContext.strokeStyle = OUTLINE;
  myContext.lineWidth = 4;
}

function drawCarrot(x, y, size) {
  startFood(x, y, size);
  myContext.rotate(0.5);
  // leaves
  myContext.fillStyle = "#4caf50";
  for (var i = -1; i <= 1; i++) {
    myContext.beginPath();
    myContext.ellipse(i * 7, -32, 5, 12, i * 0.4, 0, Math.PI * 2);
    myContext.fill();
    myContext.stroke();
  }
  // orange body
  myContext.beginPath();
  myContext.moveTo(-13, -22);
  myContext.quadraticCurveTo(0, -30, 13, -22);
  myContext.lineTo(2, 32);
  myContext.quadraticCurveTo(0, 36, -2, 32);
  myContext.closePath();
  myContext.fillStyle = "#f08a24";
  myContext.fill();
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(-8, -8);
  myContext.lineTo(-2, -8);
  myContext.moveTo(3, 6);
  myContext.lineTo(8, 6);
  myContext.lineWidth = 3;
  myContext.stroke();
  myContext.restore();
}

function drawCheese(x, y, size) {
  startFood(x, y, size);
  myContext.beginPath();
  myContext.moveTo(-30, 16);
  myContext.lineTo(30, 16);
  myContext.lineTo(30, -6);
  myContext.lineTo(-30, -20);
  myContext.closePath();
  myContext.fillStyle = "#f6c945";
  myContext.fill();
  myContext.stroke();
  myContext.fillStyle = "#d9a520";
  myContext.beginPath();
  myContext.arc(-10, 4, 5, 0, Math.PI * 2);
  myContext.arc(12, 8, 4, 0, Math.PI * 2);
  myContext.arc(16, -2, 3, 0, Math.PI * 2);
  myContext.fill();
  myContext.restore();
}

function drawMilk(x, y, size) {
  startFood(x, y, size);
  // roof of the carton
  myContext.beginPath();
  myContext.moveTo(-17, -14);
  myContext.lineTo(0, -32);
  myContext.lineTo(17, -14);
  myContext.closePath();
  myContext.fillStyle = "#dfe8f5";
  myContext.fill();
  myContext.stroke();
  // carton
  roundedRect(-17, -14, 34, 46, 4);
  myContext.fillStyle = "#ffffff";
  myContext.fill();
  myContext.stroke();
  roundedRect(-17, 2, 34, 14, 2);
  myContext.fillStyle = "#4f8fd6";
  myContext.fill();
  myContext.stroke();
  // milk drop
  myContext.beginPath();
  myContext.moveTo(0, 18);
  myContext.quadraticCurveTo(8, 28, 0, 30);
  myContext.quadraticCurveTo(-8, 28, 0, 18);
  myContext.fillStyle = "#4f8fd6";
  myContext.fill();
  myContext.restore();
}

function drawBroccoli(x, y, size) {
  startFood(x, y, size);
  roundedRect(-7, 0, 14, 30, 5);
  myContext.fillStyle = "#9ccc65";
  myContext.fill();
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(3, -4);
  myContext.arc(-12, -4, 15, 0, Math.PI * 2);
  myContext.moveTo(27, -4);
  myContext.arc(12, -4, 15, 0, Math.PI * 2);
  myContext.moveTo(15, -18);
  myContext.arc(0, -18, 15, 0, Math.PI * 2);
  myContext.fillStyle = "#3f8f46";
  myContext.fill();
  myContext.stroke();
  myContext.restore();
}

function drawLollipop(x, y, size) {
  startFood(x, y, size);
  roundedRect(-3, 0, 6, 36, 3);
  myContext.fillStyle = "#f4f1e8";
  myContext.fill();
  myContext.stroke();
  drawCircle(0, -10, 22, "#e0607e");
  // swirl
  myContext.beginPath();
  myContext.arc(0, -10, 14, 0, Math.PI * 1.5);
  myContext.arc(0, -10, 7, Math.PI * 1.5, Math.PI * 3, false);
  myContext.lineWidth = 4;
  myContext.strokeStyle = "#ffffff";
  myContext.stroke();
  myContext.restore();
}

function drawDonut(x, y, size) {
  startFood(x, y, size);
  // the ring of dough (evenodd leaves the hole empty)
  myContext.beginPath();
  myContext.arc(0, 0, 28, 0, Math.PI * 2);
  myContext.moveTo(9, 0);
  myContext.arc(0, 0, 9, 0, Math.PI * 2);
  myContext.fillStyle = "#c98a4b";
  myContext.fill("evenodd");
  myContext.stroke();
  // pink icing
  myContext.beginPath();
  myContext.arc(0, -2, 23, 0, Math.PI * 2);
  myContext.moveTo(12, -2);
  myContext.arc(0, -2, 12, 0, Math.PI * 2);
  myContext.fillStyle = "#e88aa6";
  myContext.fill("evenodd");
  // sprinkles
  var colors = ["#ffffff", "#f2c14e", "#4fd1c5"];
  for (var i = 0; i < 6; i++) {
    var angle = i * 1.05;
    myContext.beginPath();
    myContext.moveTo(Math.cos(angle) * 17 - 2, Math.sin(angle) * 17 - 2);
    myContext.lineTo(Math.cos(angle) * 17 + 2, Math.sin(angle) * 17 + 2);
    myContext.lineWidth = 3;
    myContext.strokeStyle = colors[i % 3];
    myContext.stroke();
  }
  myContext.restore();
}

function drawSoda(x, y, size) {
  startFood(x, y, size);
  roundedRect(-16, -26, 32, 54, 7);
  myContext.fillStyle = "#c73a3a";
  myContext.fill();
  myContext.stroke();
  roundedRect(-12, -32, 24, 8, 3);
  myContext.fillStyle = "#c9ced9";
  myContext.fill();
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(-16, 4);
  myContext.quadraticCurveTo(0, -8, 16, 4);
  myContext.lineWidth = 5;
  myContext.strokeStyle = "#ffffff";
  myContext.stroke();
  myContext.restore();
}

function drawCupcake(x, y, size) {
  startFood(x, y, size);
  // paper cup
  myContext.beginPath();
  myContext.moveTo(-22, 0);
  myContext.lineTo(22, 0);
  myContext.lineTo(15, 28);
  myContext.lineTo(-15, 28);
  myContext.closePath();
  myContext.fillStyle = "#5aa9cf";
  myContext.fill();
  myContext.stroke();
  // frosting
  myContext.beginPath();
  myContext.moveTo(-24, 2);
  myContext.quadraticCurveTo(-30, -16, -10, -18);
  myContext.quadraticCurveTo(0, -34, 10, -18);
  myContext.quadraticCurveTo(30, -16, 24, 2);
  myContext.closePath();
  myContext.fillStyle = "#f3b6c8";
  myContext.fill();
  myContext.stroke();
  drawCircle(2, -28, 6, "#c73a3a");
  myContext.restore();
}

// power-ups: a glowing bubble with a picture inside
function drawPowerUp(type, x, y) {
  var glow = myContext.createRadialGradient(x, y, 6, x, y, 40);
  glow.addColorStop(0, "rgba(242, 193, 78, 0.6)");
  glow.addColorStop(1, "rgba(242, 193, 78, 0)");
  myContext.beginPath();
  myContext.arc(x, y, 40, 0, Math.PI * 2);
  myContext.fillStyle = glow;
  myContext.fill();
  drawCircle(x, y, 26, "#22306b");
  myContext.beginPath();
  myContext.arc(x, y, 26, 0, Math.PI * 2);
  myContext.lineWidth = 3;
  myContext.strokeStyle = GOLD;
  myContext.stroke();

  myContext.save();
  myContext.translate(x, y);
  myContext.lineJoin = "round";
  myContext.strokeStyle = OUTLINE;
  if (type == "floss") {
    roundedRect(-12, -12, 24, 24, 6);
    myContext.fillStyle = "#f4f1e8";
    myContext.fill();
    myContext.lineWidth = 3;
    myContext.stroke();
    roundedRect(-12, -12, 24, 8, 4);
    myContext.fillStyle = MINT;
    myContext.fill();
    myContext.stroke();
    myContext.beginPath();
    myContext.moveTo(12, 4);
    myContext.quadraticCurveTo(22, 10, 16, 18);
    myContext.lineWidth = 2;
    myContext.strokeStyle = "#ffffff";
    myContext.stroke();
  } else if (type == "shield") {
    myContext.beginPath();
    myContext.moveTo(-13, -14);
    myContext.lineTo(13, -14);
    myContext.lineTo(13, 0);
    myContext.quadraticCurveTo(12, 12, 0, 17);
    myContext.quadraticCurveTo(-12, 12, -13, 0);
    myContext.closePath();
    myContext.fillStyle = "#5aa9e6";
    myContext.fill();
    myContext.lineWidth = 3;
    myContext.stroke();
    drawSparkle(0, -1, 8, "#ffffff");
  } else if (type == "magnet") {
    myContext.beginPath();
    myContext.arc(0, -2, 12, Math.PI, 0);
    myContext.lineWidth = 9;
    myContext.strokeStyle = OUTLINE;
    myContext.stroke();
    myContext.lineWidth = 6;
    myContext.strokeStyle = "#d64545";
    myContext.stroke();
    myContext.fillStyle = "#dfe5ef";
    myContext.fillRect(-15, -2, 7, 12);
    myContext.fillRect(8, -2, 7, 12);
  } else if (type == "apple") {
    myContext.restore();
    drawApple(x, y + 2, 0.5);
    return;
  }
  myContext.restore();
}

// apple and candy falling out of a cloud
function drawSnackIcon(x, y) {
  myContext.save();
  myContext.translate(x, y);
  drawCloud(0, -34, 0.55);
  var fall = (frameCount % 60) / 60 * 8;
  drawApple(-26, 14 + fall, 0.7);
  drawCandy(34, 20 + fall, 0.62, "#ff6fa5");
  // little speed lines
  myContext.strokeStyle = "rgba(255, 255, 255, 0.9)";
  myContext.lineWidth = 3;
  myContext.lineCap = "round";
  myContext.beginPath();
  myContext.moveTo(-60, -6);
  myContext.lineTo(-60, 14);
  myContext.moveTo(66, -2);
  myContext.lineTo(66, 18);
  myContext.stroke();
  myContext.restore();
}

// Smile Castle (the dentist) with a smiley flag
function drawCastleIcon(x, y) {
  myContext.save();
  myContext.translate(x, y);
  myContext.lineJoin = "round";
  myContext.strokeStyle = OUTLINE;
  myContext.lineWidth = 4;

  // towers: middle one is taller
  var towers = [[-44, -10, 30, 56], [-15, -30, 30, 76], [14, -10, 30, 56]];
  for (var i = 0; i < towers.length; i++) {
    var t = towers[i];
    myContext.fillStyle = "#fff1f7";
    myContext.fillRect(t[0], t[1], t[2], t[3]);
    myContext.strokeRect(t[0], t[1], t[2], t[3]);
    // roof
    myContext.beginPath();
    myContext.moveTo(t[0] - 5, t[1]);
    myContext.lineTo(t[0] + t[2] / 2, t[1] - 26);
    myContext.lineTo(t[0] + t[2] + 5, t[1]);
    myContext.closePath();
    myContext.fillStyle = "#ff6fa5";
    myContext.fill();
    myContext.stroke();
  }

  // door with a smile
  myContext.beginPath();
  myContext.moveTo(-10, 46);
  myContext.lineTo(-10, 26);
  myContext.arc(0, 26, 10, Math.PI, 0);
  myContext.lineTo(10, 46);
  myContext.closePath();
  myContext.fillStyle = "#9d6bff";
  myContext.fill();
  myContext.stroke();

  // flag
  myContext.beginPath();
  myContext.moveTo(0, -56);
  myContext.lineTo(0, -76);
  myContext.stroke();
  var wave = Math.sin(frameCount * 0.12) * 3;
  myContext.beginPath();
  myContext.moveTo(0, -76);
  myContext.quadraticCurveTo(12, -80 + wave, 24, -72);
  myContext.lineTo(0, -64);
  myContext.closePath();
  myContext.fillStyle = GOLD;
  myContext.fill();
  myContext.stroke();

  // windows
  drawCircle(-29, 8, 5, "#9fe0ff");
  drawCircle(29, 8, 5, "#9fe0ff");
  drawCircle(0, -8, 6, "#9fe0ff");
  myContext.restore();
}

// stone doorway with a tooth-shaped window (for the adventure mission)
function drawDoorIcon(x, y) {
  myContext.save();
  myContext.translate(x, y);
  myContext.lineJoin = "round";
  myContext.strokeStyle = OUTLINE;
  myContext.lineWidth = 4;

  // stone arch
  myContext.beginPath();
  myContext.moveTo(-44, 46);
  myContext.lineTo(-44, -4);
  myContext.arc(0, -4, 44, Math.PI, 0);
  myContext.lineTo(44, 46);
  myContext.closePath();
  myContext.fillStyle = "#cfc6e8";
  myContext.fill();
  myContext.stroke();

  // wooden door
  myContext.beginPath();
  myContext.moveTo(-30, 46);
  myContext.lineTo(-30, -2);
  myContext.arc(0, -2, 30, Math.PI, 0);
  myContext.lineTo(30, 46);
  myContext.closePath();
  myContext.fillStyle = "#c98a4b";
  myContext.fill();
  myContext.stroke();
  myContext.beginPath();
  myContext.moveTo(0, -32);
  myContext.lineTo(0, 46);
  myContext.lineWidth = 3;
  myContext.stroke();

  // tooth window
  myContext.save();
  myContext.translate(0, -8);
  myContext.scale(0.12, 0.12);
  toothPath();
  myContext.fillStyle = "#ffffff";
  myContext.fill();
  myContext.lineWidth = 22;
  myContext.stroke();
  myContext.restore();

  // door handle and a sparkle
  drawCircle(-10, 18, 4, GOLD);
  drawSparkle(40, -44, 8 + Math.sin(frameCount * 0.12) * 3, "#ffffff");
  myContext.restore();
}


// ==========================================================
//  MISSIONS: sends update, draw, click and key to the mission
//  that is being played. The missions are in the "missions" folder.
// ==========================================================
// ==========================================================
//  Smile Tips: between levels the Knight gives real advice
//  about looking after your teeth. The game waits until the
//  player clicks GOT IT! (or presses Space or Enter).
// ==========================================================
var smileTip = { showing: false, text: "", timer: 0, ready: false };
var gotItButton = { x: 540, y: 392, w: 220, h: 64 };
var menuBubbleTexts = ["Pick one, hero!", "Brush 2 times a day!", "Brush for 2 minutes!",
                       "Floss every day!", "Drink lots of water!"];

function showSmileTip(text) {
  smileTip.showing = true;
  smileTip.text = text;
  smileTip.timer = 0;
  smileTip.ready = false;
  playSound("star");
}

function updateSmileTip() {
  smileTip.timer++;
  // a key that is still held down from playing does not count
  if (keys[" "] != true && keys["Enter"] != true) {
    smileTip.ready = true;
  }
}

function closeSmileTip() {
  // a short wait, so a click that was meant for the game does not close it
  if (smileTip.timer > 30) {
    smileTip.showing = false;
    playSound("click");
  }
}

function drawSmileTip() {
  var t = smileTip.timer;
  myContext.fillStyle = "rgba(10, 12, 35, " + Math.min(0.6, t * 0.04) + ")";
  myContext.fillRect(0, 0, WIDTH, HEIGHT);

  var grow = popScale(t - 4);
  myContext.save();
  myContext.translate(WIDTH / 2, 320);
  myContext.scale(grow, grow);
  myContext.translate(-WIDTH / 2, -320);

  drawPanel(248, 122, 640, 396, 34);

  // the Knight on the left side of the card
  drawShadow(370, 444, 60);
  drawKnight(370, 366, 0.5, { tilt: Math.sin(frameCount * 0.05) * 0.05 });

  // the advice on the right side
  drawTitleText("SMILE TIP", 650, 168, 44, 360);
  drawSparkle(492, 160, 9 + Math.sin(frameCount * 0.15) * 4, GOLD);
  drawSparkle(808, 160, 9 + Math.cos(frameCount * 0.15) * 4, GOLD);
  wrapText(smileTip.text, 650, 258, 370, 23, LIGHT_TEXT, 31);

  // the 2 + 2 rule is on every card
  roundedRect(474, 320, 352, 46, 16);
  myContext.fillStyle = "rgba(79, 209, 197, 0.14)";
  myContext.fill();
  myContext.lineWidth = 2;
  myContext.strokeStyle = MINT;
  myContext.stroke();
  drawText("Brush 2 times a day, for 2 minutes!", 650, 344, 19, MINT, null, 330);

  var pulse = 1 + Math.sin(frameCount * 0.12) * 0.03;
  drawButton(gotItButton, "GOT IT!", GOLD_1, GOLD_2, 28, pulse);
  drawText("or press Space", 650, 482, 16, SOFT_TEXT, null);
  myContext.restore();
}

function updateMission() {
  // the game waits while a Smile Tip is showing
  if (smileTip.showing) {
    updateSmileTip();
    return;
  }
  if (currentMission == "brushing") {
    updateBrushing();
  } else if (currentMission == "bugs") {
    updateBugMission();
  } else if (currentMission == "snacks") {
    updateSnackMission();
  } else if (currentMission == "runner") {
    updateRunnerMission();
  } else if (currentMission == "crusader") {
    updateCrusaderMission();
  }
}

function drawMission() {
  if (currentMission == "brushing") {
    drawBrushing();
  } else if (currentMission == "bugs") {
    drawBugMission();
  } else if (currentMission == "snacks") {
    drawSnackMission();
  } else if (currentMission == "runner") {
    drawRunnerMission();
  } else if (currentMission == "crusader") {
    drawCrusaderMission();
  }
  if (smileTip.showing) {
    drawSmileTip();
  }
}

function clickMission() {
  // the home button works the same in every mission
  if (isInside(mouseX, mouseY, homeButton)) {
    goToMenu();
    return;
  }
  if (smileTip.showing) {
    if (isInside(mouseX, mouseY, gotItButton)) {
      closeSmileTip();
    }
    return;
  }
  if (currentMission == "brushing") {
    clickBrushing();
  } else if (currentMission == "bugs") {
    clickBugMission();
  } else if (currentMission == "snacks") {
    clickSnackMission();
  } else if (currentMission == "runner") {
    clickRunnerMission();
  } else if (currentMission == "crusader") {
    clickCrusaderMission();
  }
}

function keyMission(key) {
  if (smileTip.showing) {
    if ((key == " " || key == "Enter") && smileTip.ready) {
      closeSmileTip();
    }
    return;
  }
  if (currentMission == "brushing") {
    keyBrushing(key);
  } else if (currentMission == "bugs") {
    keyBugMission(key);
  } else if (currentMission == "runner") {
    keyRunnerMission(key);
  } else if (currentMission == "crusader") {
    keyCrusaderMission(key);
  }
}

// small "home" button in the top-left corner of every mission
var homeButton = { x: 16, y: 14, w: 58, h: 58 };

function drawHomeButton() {
  var grow = 1;
  if (isInside(mouseX, mouseY, homeButton)) {
    grow = 1.1;
  }
  myContext.save();
  myContext.translate(homeButton.x + homeButton.w / 2, homeButton.y + homeButton.h / 2);
  myContext.scale(grow, grow);
  drawPanel(-29, -29, 58, 58, 18);
  // little house
  myContext.beginPath();
  myContext.moveTo(-16, -1);
  myContext.lineTo(0, -15);
  myContext.lineTo(16, -1);
  myContext.closePath();
  myContext.fillStyle = GOLD;
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.strokeStyle = OUTLINE;
  myContext.stroke();
  roundedRect(-11, -2, 22, 17, 3);
  myContext.fillStyle = GOLD;
  myContext.fill();
  myContext.stroke();
  roundedRect(-4, 5, 8, 10, 2);
  myContext.fillStyle = OUTLINE;
  myContext.fill();
  myContext.restore();
}


// ==========================================================
//  END SCREEN (used by every mission)
//  Shows "you win" or "game over", a dental tip,
//  and buttons to play again or go back to the menu.
// ==========================================================
var endInfo = { win: true, title: "", lines: [], tip: "" };
var endTimer = 0;
var playAgainButton = { x: 300, y: 462, w: 260, h: 76 };
var endMenuButton = { x: 586, y: 462, w: 250, h: 76 };

function showEndScreen(win, title, lines, tip) {
  changeScreen(function () {
    endInfo.win = win;
    endInfo.title = title;
    endInfo.lines = lines;
    endInfo.tip = tip;
    endTimer = 0;
    particles = [];
    gameState = "end";
    if (win) {
      playSound("win");
    } else {
      playSound("lose");
    }
  });
}

function updateEndScreen() {
  endTimer++;
  // confetti falls for the first few seconds after a win
  if (endInfo.win && endTimer < 150 && endTimer % 3 == 0) {
    var colors = [GOLD, "#ffffff", MINT, "#7383d6"];
    addParticle("confetti", randomBetween(0, WIDTH), -10, randomBetween(-1, 1), randomBetween(1, 3), 200, randomItem(colors), 14);
  }
  updateParticles();
}

function drawEndScreen() {
  drawBackground();

  var grow = popScale(endTimer);
  myContext.save();
  myContext.translate(WIDTH / 2, 300);
  myContext.scale(grow, grow);
  myContext.translate(-WIDTH / 2, -300);

  drawPanel(208, 60, 720, 500, 36);

  if (endInfo.win) {
    drawTitleText(endInfo.title, WIDTH / 2, 132, 56, 640);
  } else {
    drawText(endInfo.title, WIDTH / 2, 132, 56, "#ff7b7b", OUTLINE, 640);
  }

  for (var i = 0; i < endInfo.lines.length; i++) {
    drawText(endInfo.lines[i], WIDTH / 2, 204 + i * 38, 26, LIGHT_TEXT, null, 640);
  }

  // dental tip box
  roundedRect(268, 296, 600, 130, 26);
  myContext.fillStyle = "#12384a";
  myContext.fill();
  myContext.lineWidth = 3;
  myContext.strokeStyle = MINT;
  myContext.stroke();
  drawStar(310, 330, 18, 8, GOLD);
  drawText("REMEMBER", WIDTH / 2, 328, 24, GOLD, OUTLINE);
  wrapText(endInfo.tip, WIDTH / 2, 380, 540, 23, LIGHT_TEXT, 32);

  drawButton(playAgainButton, "PLAY AGAIN", GOLD_1, GOLD_2, 30);
  drawButton(endMenuButton, "MENU", BLUE_1, BLUE_2, 30);
  myContext.restore();

  // the Knight jumps for joy after a win
  var hop = 0;
  var squash = 0;
  if (endInfo.win) {
    hop = -Math.abs(Math.sin(endTimer * 0.1)) * 34;
    if (hop > -6) {
      squash = 0.1;
    } else {
      squash = -0.05;
    }
  }
  drawShadow(1030, 557, 50 + hop * 0.4);
  drawKnight(1030, 470 + hop, 0.55, { squash: squash, wind: 1.5 });
  drawParticles();
}

function clickEndScreen() {
  if (isInside(mouseX, mouseY, playAgainButton)) {
    playMission(currentMission);
  } else if (isInside(mouseX, mouseY, endMenuButton)) {
    playSound("click");
    goToMenu();
  }
}


// start everything after all the script files have loaded
window.addEventListener("load", main);
