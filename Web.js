// 방사형 거미줄: 바퀴살(spoke) + 동심원 고리(ring) 스프링 네트워크
class Web {
  constructor(cx, cy, radius = 250, spokes = 14, rings = 10) {
    this.nodes = [];
    this.springs = [];

    this.center = new WebNode(cx, cy);
    this.nodes.push(this.center);

    let grid = [];
    for (let r = 1; r <= rings; r++) {
      let row = [];
      for (let i = 0; i < spokes; i++) {
        let ang = (i / spokes) * TWO_PI + random(-0.08, 0.08);
        let rad = (r / rings) * radius * random(0.94, 1.04);
        let node = new WebNode(cx + cos(ang) * rad, cy + sin(ang) * rad, 1, r === rings);
        row.push(node);
        this.nodes.push(node);
      }
      grid.push(row);
    }

    for (let r = 0; r < rings; r++) {
      for (let i = 0; i < spokes; i++) {
        let inner = r === 0 ? this.center : grid[r - 1][i];
        this.springs.push(new Spring(inner, grid[r][i], 0.22, 0.9)); // 바퀴살
        this.springs.push(new Spring(grid[r][i], grid[r][(i + 1) % spokes], 0.16, 0.94)); // 고리
      }
    }
  }

  applyForce(force) {
    for (let n of this.nodes) n.applyForce(force);
  }

  // 마우스로 실 튕기기: 마우스 근처 마디에 마우스 속도만큼 힘
  pluck(x, y, px, py) {
    let v = createVector(x - px, y - py);
    if (v.mag() < 0.5) return;
    v.limit(8).mult(0.25);
    for (let n of this.nodes) {
      let d = dist(x, y, n.position.x, n.position.y);
      if (d < 40) n.applyForce(p5.Vector.mult(v, 1 - d / 40));
    }
  }

  // 거미의 무게: 주변 마디를 아래로 살짝 누름
  press(p, radius, amount) {
    for (let n of this.nodes) {
      let d = p5.Vector.dist(n.position, p);
      if (d < radius) n.applyForce(createVector(0, amount * (1 - d / radius)));
    }
  }

  // 거미가 지나간 자리의 실이 데이터로 바뀐다 (기록·추적)
  infect(p, radius, amount) {
    for (let s of this.springs) {
      let mid = p5.Vector.lerp(s.a.position, s.b.position, 0.5);
      let d = p5.Vector.dist(mid, p);
      if (d < radius) s.data = min(1, s.data + amount * (1 - d / radius));
    }
  }

  // 거미가 없어도 알고리즘은 조금씩 자란다
  grow(amount) {
    for (let s of this.springs) s.data = min(1, s.data + amount);
  }

  // 거미줄 전체가 얼마나 데이터가 되었는지 (0~1) = 감시 정도
  dataLevel() {
    let sum = 0;
    for (let s of this.springs) sum += s.data;
    return sum / this.springs.length;
  }

  update() {
    for (let s of this.springs) s.update();
    for (let n of this.nodes) n.update();
  }

  display() {
    for (let s of this.springs) s.display();
  }

  // 점에서 가장 가까운 실 위의 점과 그 거리
  closestPoint(p) {
    let best = { point: p.copy(), dist: Infinity };
    for (let s of this.springs) {
      let a = s.a.position;
      let ab = p5.Vector.sub(s.b.position, a);
      let t = constrain(p5.Vector.sub(p, a).dot(ab) / max(ab.magSq(), 0.0001), 0, 1);
      let c = p5.Vector.add(a, ab.mult(t));
      let d = p5.Vector.dist(p, c);
      if (d < best.dist) best = { point: c, dist: d };
    }
    return best;
  }

  distanceToThread(p) {
    return this.closestPoint(p).dist;
  }

  nearestNodes(p, count, maxDist, exclude = null) {
    return this.nodes
      .filter((n) => n !== exclude && !n.pinned && p5.Vector.dist(n.position, p) < maxDist)
      .sort((m, n) => p5.Vector.dist(m.position, p) - p5.Vector.dist(n.position, p))
      .slice(0, count);
  }

  // 거미 몸통을 거미줄에 묶음 (몸통도 하나의 마디가 됨). 묶는 실은 처음부터 데이터
  attach(body) {
    let near = this.nearestNodes(body.position, 4, 70, body);
    this.nodes.push(body);
    for (let n of near) {
      this.springs.push(new Spring(body, n, 0.12, 0.8, BIND_CODE, 1));
    }
  }

  detach(body) {
    this.nodes = this.nodes.filter((n) => n !== body);
    this.springs = this.springs.filter((s) => s.a !== body && s.b !== body);
  }

  // 데이터가 태어날 위치: 거미 근처 실 위의 아무 점
  randomPointNear(p, range) {
    let candidates = this.springs.filter((s) => p5.Vector.dist(s.a.position, p) < range);
    if (candidates.length === 0) return p.copy();
    let s = random(candidates);
    return p5.Vector.lerp(s.a.position, s.b.position, random());
  }
}