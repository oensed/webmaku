// variables
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const domgraze = document.getElementById('graze');
const domscore = document.getElementById('score')
const domboss = document.getElementById('boss')
let bosskilled = 0;
let score = 0;
let gameOver = false;
const keys = {};
let graze = 0;
let shootCooldown = 0;
let frame = 0;
const enemyBullets = [];
const boss = {
  x: canvas.width / 2 - 25,
  y: 160,
  w: 50,
  h: 50,
  hp: 500,
  maxHp: 500
};
const bx = boss.x + boss.w / 2;
const by = boss.y + boss.h / 2;
const player = { x: 180, y: 540, w: 11, h: 11, speed: 5 };
const bullets = [];
const shiftspeed = player.speed / 2
const defspeed = player.speed


//keys
window.addEventListener('keydown', e => {
  keys[e.code] = true;
});
window.addEventListener('keyup', e => keys[e.code] = false);




function isColliding(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}


function spawnBossBullet(x, y, angle, speed, size = 10, color = '#ff3366') {
  enemyBullets.push({
    x: x - size / 2,
    y: y - size / 2,
    w: size,
    h: size,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    color: color,
    grazed: false
  });
}

const bgCanvas = document.createElement('canvas');
bgCanvas.width = canvas.width;
bgCanvas.height = canvas.height;
const bgCtx = bgCanvas.getContext('2d');

bgCtx.fillStyle = '#090910';
bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

const gridSize = 64;
bgCtx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
bgCtx.lineWidth = 1;

for (let x = 0; x <= bgCanvas.width; x += gridSize) {
  bgCtx.beginPath();
  bgCtx.moveTo(x, 0);
  bgCtx.lineTo(x, bgCanvas.height);
  bgCtx.stroke();
}
for (let y = 1; y <= bgCanvas.height; y += gridSize) {
  bgCtx.beginPath();
  bgCtx.moveTo(0, y);
  bgCtx.lineTo(bgCanvas.width, y);
  bgCtx.stroke();
}

bgCtx.strokeStyle = 'rgba(255, 80, 120, 0.12)';
bgCtx.beginPath();
bgCtx.moveTo(bgCanvas.width / 2, 0);
bgCtx.lineTo(bgCanvas.width / 2, bgCanvas.height);
bgCtx.stroke();


function update() {
  if (gameOver) {
    ctx.fillStyle = 'white';
    ctx.font = '30px sans-serif';
    ctx.fillText('GAME OVER', canvas.width / 2.5, canvas.height / 2);
    return;
  }

  frame++

  if (bosskilled >= 2 && frame % 4 === 0) { //spiral
    for (let i = 0; i < bosskilled; i++) {
      const angle = (frame * 0.04) + (i * (Math.PI * 2 / bosskilled));
      spawnBossBullet(bx, by, angle, 3.5, 10, '#ff00dd');
    }
  }

  if (bosskilled >= 1 && frame % 60 === 0) {  //aimed
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    const aimAngle = Math.atan2(py - by, px - bx);
    const count = 5;
    const spread = 0.15;
    const half = Math.floor(count / 2);
    for (let i = -half; i <= half; i++) {
      spawnBossBullet(bx, by, aimAngle + i * spread, 5.0, 12, '#00e1ff');
    }
  }

  if (frame % 90 === 0) { //ring
    const bulletsInRing = 24;
    for (let i = 0; i < bulletsInRing; i++) {
      const angle = (i * (Math.PI * 2 / bulletsInRing)) + (frame * 0.01);
      spawnBossBullet(bx, by, angle, 3.0, 10, '#cfcc00');
    }
  }


  ctx.drawImage(bgCanvas, 0, 0);
  //hp
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fillRect(20, 15, canvas.width - 40, 6);
  ctx.fillStyle = '#ff4466';
  ctx.fillRect(20, 15, (canvas.width - 40) * (boss.hp / boss.maxHp), 6);



  // player keys
  if (keys['ArrowLeft'] && player.x > 0) player.x -= player.speed;
  if (keys['ArrowRight'] && player.x < canvas.width - player.w) player.x += player.speed;
  if (keys['ArrowUp'] && player.y > 0) player.y -= player.speed;
  if (keys['ArrowDown'] && player.y < canvas.height - player.w) player.y += player.speed;
  player.speed = (keys['ShiftLeft'] || keys['ShiftRight']) ? shiftspeed : defspeed;
  if (shootCooldown > 0) {
    shootCooldown--;
  }
  if (keys['KeyZ'] && shootCooldown === 0) {
    bullets.push({
      x: player.x + player.w / 2 - 3,
      y: player.y,
      w: 6,
      h: 30,
      speed: 12
    });
    shootCooldown = 4;
  }

  // playerbullet
  ctx.fillStyle = 'rgb(107, 49, 49)';
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].y -= bullets[i].speed;
    ctx.fillRect(bullets[i].x, bullets[i].y, bullets[i].w, bullets[i].h);
    if (bullets[i].y < 0) bullets.splice(i, 1);
  }

  // boss
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(boss.x, boss.y, boss.w, boss.h);

  // boss hp
  for (let j = bullets.length - 1; j >= 0; j--) {
    if (isColliding(bullets[j], boss)) {
      bullets.splice(j, 1);
      boss.hp -= 5;
      if (boss.hp <= 0) {
        score += 1000;
        bosskilled++
        domboss.textContent = bosskilled > 5 ? 'boss: CLEAR' : `boss: ${bosskilled}/5`;
        boss.hp = boss.maxHp;
        domscore.textContent = 'score: ' + score + ' (boss*1000+graze*10)';
      }
    }
  }

  if (bosskilled > 5) {
    ctx.fillStyle = 'white';
    ctx.font = '30px sans-serif';
    ctx.fillText('Congratulations!', canvas.width / 2.8, canvas.height / 2);
    return;
  }

  // boss bullet stuff
  const grazeBox = { x: player.x - 27, y: player.y - 27, w: 65, h: 65 };

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const b = enemyBullets[i];
    b.x += b.vx;
    b.y += b.vy;

    // bossbullet
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.w, b.h);

    // graze?
    if (!b.grazed && isColliding(grazeBox, b)) {
      b.grazed = true;
      graze++;
      score = score + 10
      domgraze.textContent = 'graze:' + graze;
      domscore.textContent = 'score: ' + score + ' (boss*1000+graze*10)';
    }

    // killed?
    if (isColliding(player, b)) {
      gameOver = true;
    }

    // del bullet
    if (b.x < -30 || b.x > canvas.width + 30 || b.y < -30 || b.y > canvas.height + 30) {
      enemyBullets[i] = enemyBullets[enemyBullets.length - 1];
      enemyBullets.pop();
    }
  }

  // player
  ctx.beginPath();
  ctx.roundRect(player.x, player.y, player.w, player.h, 3.5);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ff0000';
  ctx.stroke();

  requestAnimationFrame(update);
}

update();
