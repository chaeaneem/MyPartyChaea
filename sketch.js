// 알고리즘의 거미줄 (The Algorithmic Web) — 선택의 착각과 데이터 포획
// 우리는 인터넷과 알고리즘을 자유롭게 탐색한다고 믿지만,
// 사실은 보이지 않는 데이터 거미줄 위를 걸으며 취향과 행동을 포획당하고 있다.

const CODE =
  "if(user.idle){feed.push(next)} while(true){scroll();like++;} " +
  "watchTime+=1; track(click); return recommend(history); " +
  "01001110 11010010 #forYou autoplay=true; retain(user); ";
const BIND_CODE = "retain(user);hold();stay();";
const TOKENS = ["0", "1", "like", "#", "++", "{}", "feed", "next", "▶", "♥", "→", "for", "you", "∞"];
const INTERESTS = ["cats", "food", "travel", "music", "news", "shopping", "games", "beauty"];

const MAX_WRAP = 320; // 이만큼 감기면 완전히 포획
const CAPTURE_LEVEL = 0.4; // 거미줄이 이만큼 데이터가 되면 포획
const LOOSEN_WHEN_STILL = false; // 가만히 있으면 고치가 풀릴지

let web;
let spider;
let data;
let sound;
let logs = [];
let windOn = false;
let emitBudget = 0;
let lastWrapped = 0;
let escapes = 0; // 탈출한 횟수

function setup() {
  createCanvas(720, 600);
  textFont("monospace");
  textAlign(CENTER, CENTER);
  sound = new DataSound();
  resetScene();
}

function resetScene() {
  web = new Web(width / 2, height / 2 - 10, 260, 14, 10);
  data = new ParticleSystem(550);
  spider = new Spider(width / 2, height / 2 + 110); // 눈 아래에서 시작 (눈이 가려지지 않게)
  logs = [];
  lastWrapped = 0;
  escapes = 0;
  addLog("session.start() // welcome, you are free");
}

function draw() {
  background(10, 12, 14);
  let watched = web.dataLevel();
  let choice = createVector(constrain(mouseX, 0, width), constrain(mouseY, 0, height));
  // 선택의 착각: 내가 고른 방향(마우스)이 감시가 커질수록 알고리즘(중심의 눈) 쪽으로 휜다
  let target = p5.Vector.lerp(choice, web.center.position, watched * 0.9);

  // --- 힘 ---
  if (spider.state === "caught") {
    if (mouseIsPressed) spider.struggle(); // 반응 = 발버둥
    else web.pluck(mouseX, mouseY, pmouseX, pmouseY);
  }
  web.applyForce(createVector(0, 0.02)); // 약한 중력
  web.grow(0.00012); // 가만히 있어도 알고리즘은 자란다
  if (windOn) {
    let w = createVector(map(noise(frameCount * 0.01), 0, 1, -0.15, 0.15), 0);
    web.applyForce(w);
    data.applyForce(w);
  }

  // --- 업데이트 ---
  web.update();
  spider.update(web, target);

  // 포획: 거미줄이 충분히 데이터가 되면
  if (spider.state === "walking" && spider.cooldown <= 0 && watched > CAPTURE_LEVEL) {
    spider.capture(web);
    sound.capture();
    addLog(escapes === 0 ? "capture(user) // freedom was a feature" : `capture(user) // welcome back (${escapes})`);
  }

  // 탈출: 발버둥쳐서 게이지가 차면 실을 끊고 빠져나옴
  if (spider.state === "caught" && spider.escapeMeter >= 1) {
    for (let n of web.nearestNodes(spider.position, 8, 80, spider.body)) {
      n.velocity.add(p5.Vector.random2D().mult(5)); // 끊어지는 충격
    }
    spider.release(web);
    data.releaseAll();
    sound.escape();
    escapes++;
    // 기록은 다 지워지지 않는다 → 탈출할수록 다시 잡히는 속도가 빨라짐
    let keep = min(0.9, 0.5 + escapes * 0.1);
    for (let s of web.springs) s.data *= keep;
    addLog("user.logout() // see you soon");
  }

  if (spider.state === "caught") {
    emitBudget += 0.25 + spider.struggleLevel * 3;
    while (emitBudget >= 1) {
      data.addParticle(web.randomPointNear(spider.position, 150), random(TOKENS));
      emitBudget--;
    }
  }

  writeLogs();

  // --- 소리 ---
  sound.update(watched);
  sound.struggle(spider.struggleLevel);
  if (spider.stepped) sound.typeTick();
  if (spider.wrapped > lastWrapped) sound.dataBlip();
  lastWrapped = spider.wrapped;

  // --- 그리기 ---
  textSize(10);
  web.display();
  drawWatcher(watched);
  spider.display(watched);
  data.run(spider);
  drawTracker(watched);
  drawLogs();
  drawHUD(watched);
}

// 거미줄 중심의 눈: 처음부터 지켜보고 있고, 감시가 커질수록 더 크고 밝아진다
function drawWatcher(watched) {
  let c = web.center.position;
  let t = constrain(watched / CAPTURE_LEVEL, 0, 1); // 0 → 1 (포획 직전)
  let a = 170 + t * 85; // 처음부터 잘 보이게
  let w = 48 + t * 30;
  let h = w * 0.45;
  push();
  translate(c.x, c.y);

  // 눈 뒤 어두운 바탕: 밝은 거미줄 위에서도 또렷하게
  noStroke();
  fill(10, 12, 14, 220);
  ellipse(0, 0, w * 1.25, h * 2.1);

  // 눈꺼풀 (아몬드 모양)
  noFill();
  stroke(110, 230, 170, a);
  strokeWeight(1.6 + t);
  bezier(-w / 2, 0, -w / 4, -h, w / 4, -h, w / 2, 0);
  bezier(-w / 2, 0, -w / 4, h, w / 4, h, w / 2, 0);

  // 눈동자: 거미를 따라봄
  let look = p5.Vector.sub(spider.position, c);
  look.setMag(min(look.mag() * 0.1, w * 0.2));
  noStroke();
  fill(110, 230, 170, a);
  ellipse(look.x, look.y, h * 0.8, h * 0.8);
  fill(10, 12, 14);
  ellipse(look.x, look.y, h * 0.35, h * 0.35);
  fill(220, 255, 235, a);
  ellipse(look.x - h * 0.12, look.y - h * 0.12, h * 0.12, h * 0.12); // 반짝임
  pop();
}

// 거미에 붙는 추적 표시
function drawTracker(watched) {
  if (watched < 0.08) return;
  let p = spider.position;
  let a = constrain(map(watched, 0.08, CAPTURE_LEVEL, 0, 200), 0, 200);
  let s = spider.wrapRadius() + 16;
  let k = 6;
  stroke(110, 230, 170, a);
  strokeWeight(1);
  for (let sx of [-1, 1]) {
    for (let sy of [-1, 1]) {
      let x = p.x + sx * s;
      let y = p.y + sy * s;
      line(x, y, x - sx * k, y);
      line(x, y, x, y - sy * k);
    }
  }
  noStroke();
  fill(110, 230, 170, a);
  textSize(9);
  textAlign(LEFT, CENTER);
  text(`subject_01  x:${floor(p.x)} y:${floor(p.y)}`, p.x + s + 4, p.y - s);
  textAlign(CENTER, CENTER);
}

function addLog(msg) {
  logs.push(msg);
  if (logs.length > 7) logs.shift();
}

// 거미의 행동이 로그로 쌓인다
function writeLogs() {
  if (frameCount % 25 !== 0) return;
  let p = spider.position;
  if (spider.state === "walking" && spider.body.velocity.mag() > 0.4) {
    addLog(
      random([
        `track(x=${floor(p.x)}, y=${floor(p.y)})`,
        `dwell += ${nf(random(0.2, 3), 1, 2)}s`,
        `interest["${random(INTERESTS)}"]++`,
        "profile.update()",
        "predict(next_move)",
        "suggest(next) // you chose this",
      ])
    );
  } else if (spider.state === "caught" && spider.struggleLevel > 0.3) {
    addLog(random(["engagement++", `feed.push("${random(TOKENS)}")`, "retain(user)", "notify(user)"]));
  }
}

function drawLogs() {
  noStroke();
  textSize(10);
  textAlign(RIGHT, BOTTOM);
  for (let i = 0; i < logs.length; i++) {
    let age = logs.length - 1 - i;
    fill(110, 230, 170, 200 - age * 26);
    text("> " + logs[i], width - 12, height - 12 - age * 14);
  }
  textAlign(CENTER, CENTER);
}

function drawHUD(watched) {
  noStroke();
  textAlign(LEFT, TOP);
  textSize(11);
  fill(110, 230, 170, 160);
  text(
    `> freedom ${floor(spider.freedom() * 100)}%   watched ${floor(watched * 100)}%   wrapped ${spider.wrapped}   escaped ${escapes}`,
    12,
    12
  );
  if (spider.state === "caught") {
    let bar = floor(spider.escapeMeter * 20);
    text(`> escape [${"#".repeat(bar)}${"-".repeat(20 - bar)}]  hold mouse to struggle`, 12, 28);
  }
  if (!sound.started) {
    fill(225, 215, 200, 120);
    text("click to enable sound", 12, 44);
  }
  textAlign(CENTER, CENTER);
  if (spider.state === "caught" && spider.freedom() < 0.08) {
    textSize(13);
    fill(190, 255, 215, 200);
    text("// user.status = 'retained';", width / 2, 70);
  }
}

function mousePressed() {
  sound.start();
}

function keyPressed() {
  sound.start();
  if (key === "w" || key === "W") {
    windOn = !windOn;
  } else if (key === "r" || key === "R") {
    resetScene();
  } else if (key === "m" || key === "M") {
    sound.toggleMute();
  }
}