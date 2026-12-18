(function (cfg) {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const domGraze = document.getElementById('graze');
  const domScore = document.getElementById('score');
  const domBoss = document.getElementById('boss');
  ctx.imageSmoothingEnabled = false;
  const playerImg = cfg.visuals.playerSprite ? new Image() : null;
  if (playerImg) playerImg.src = cfg.visuals.playerSprite;
  let bossImg = null;
  let currentBossSprite = null;
  function updateBossSprite(src) {
    if (src === currentBossSprite) return;
    currentBossSprite = src;
    bossImg = src ? new Image() : null;
    if (bossImg) bossImg.src = src;
  }
  updateBossSprite(cfg.visuals.bossSprite);
  const state = {
    bossKilled: 0,
    score: 0,
    graze: 0,
    gameOver: false,
    victory: false,
    shootCooldown: 0,
    frame: 0,
    uiDirty: true
  };

  const keys = {};
  window.addEventListener('keydown', e => keys[e.code] = true);
  window.addEventListener('keyup', e => keys[e.code] = false);

  const boss = {
    x: cfg.boss.startX,
    y: cfg.boss.startY,
    w: cfg.boss.w,
    h: cfg.boss.h,
    hp: cfg.boss.maxHp,
    maxHp: cfg.boss.maxHp
  };

  const player = {
    x: cfg.player.startX,
    y: cfg.player.startY,
    halfHitbox: cfg.player.hitboxSize / 2,
    halfSprite: cfg.player.spriteSize / 2,
    grazeBox: cfg.player.grazeRadius,
    isFocused: false
  };

  const enemyPool = Array.from({ length: cfg.engine.maxEnemyBullets }, () => ({
    active: false, x: 0, y: 0, w: 0, h: 0, vx: 0, vy: 0, color: '', grazed: false
  }));
  let activeEnemyCount = 0;

  const playerPool = Array.from({ length: cfg.engine.maxPlayerBullets }, () => ({
    active: false, x: 0, y: 0, w: 6, h: 30, speed: cfg.player.bulletSpeed
  }));
  let activePlayerCount = 0;

  function spawnBossBullet(x, y, angle, speed, size = 10, color = '#ff3366') {
    if (activeEnemyCount >= enemyPool.length) return;
    const b = enemyPool[activeEnemyCount++];
    b.active = true;
    b.x = x - size / 2;
    b.y = y - size / 2;
    b.w = size;
    b.h = size;
    b.vx = Math.cos(angle) * speed;
    b.vy = Math.sin(angle) * speed;
    b.color = color;
    b.grazed = false;
  }

  function spawnPlayerBullet(x, y) {
    if (activePlayerCount >= playerPool.length) return;
    const b = playerPool[activePlayerCount++];
    b.active = true;
    b.x = x - b.w / 2;
    b.y = y - b.h / 2;
  }

  function killEnemyBullet(index) {
    activeEnemyCount--;
    const temp = enemyPool[index];
    enemyPool[index] = enemyPool[activeEnemyCount];
    enemyPool[activeEnemyCount] = temp;
    temp.active = false;
  }

  function killPlayerBullet(index) {
    activePlayerCount--;
    const temp = playerPool[index];
    playerPool[index] = playerPool[activePlayerCount];
    playerPool[activePlayerCount] = temp;
    temp.active = false;
  }

  function isColliding(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = canvas.width;
  bgCanvas.height = canvas.height;
  const bgCtx = bgCanvas.getContext('2d');

  bgCtx.fillStyle = cfg.visuals.bgColor;
  bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

  bgCtx.strokeStyle = cfg.visuals.gridColor;
  bgCtx.lineWidth = 1;
  for (let x = 0; x <= bgCanvas.width; x += cfg.visuals.gridSize) {
    bgCtx.beginPath();
    bgCtx.moveTo(x, 0);
    bgCtx.lineTo(x, bgCanvas.height);
    bgCtx.stroke();
  }
  for (let y = 0; y <= bgCanvas.height; y += cfg.visuals.gridSize) {
    bgCtx.beginPath();
    bgCtx.moveTo(0, y);
    bgCtx.lineTo(bgCanvas.width, y);
    bgCtx.stroke();
  }

  bgCtx.strokeStyle = cfg.visuals.centerLineColor;
  bgCtx.beginPath();
  bgCtx.moveTo(bgCanvas.width / 2, 0);
  bgCtx.lineTo(bgCanvas.width / 2, bgCanvas.height);
  bgCtx.stroke();

  function update() {
    if (state.gameOver || state.victory) return;

    state.frame++;

    cfg.updatePatterns({
      frame: state.frame,
      phase: state.bossKilled,
      bx: boss.x + boss.w / 2,
      by: boss.y + boss.h / 2,
      px: player.x,
      py: player.y,
      spawn: spawnBossBullet
    });

    player.isFocused = !!(keys['ShiftLeft'] || keys['ShiftRight']);
    const speed = player.isFocused ? cfg.player.focusSpeed : cfg.player.speed;
    const margin = player.halfSprite;


    if (keys['ArrowLeft'] && player.x - margin > 0) player.x -= speed;
    if (keys['ArrowRight'] && player.x + margin < canvas.width) player.x += speed;
    if (keys['ArrowUp'] && player.y - margin > 0) player.y -= speed;
    if (keys['ArrowDown'] && player.y + margin < canvas.height) player.y += speed;

    if (state.shootCooldown > 0) state.shootCooldown--;
    if (keys['KeyZ'] && state.shootCooldown === 0) {
      spawnPlayerBullet(player.x, player.y - player.halfSprite);
      state.shootCooldown = cfg.player.shootCooldown;
    }

    for (let i = activePlayerCount - 1; i >= 0; i--) {
      const b = playerPool[i];
      b.y -= b.speed;

      if (b.y + b.h < 0) {
        killPlayerBullet(i);
        continue;
      }

      if (isColliding(b.x, b.y, b.w, b.h, boss.x, boss.y, boss.w, boss.h)) {
        killPlayerBullet(i);
        boss.hp -= cfg.player.bulletDamage;
        if (boss.hp <= 0) {
          state.score += cfg.boss.killScore;
          state.bossKilled++;
          state.uiDirty = true;

          if (state.bossKilled > cfg.boss.phasesToWin) {
            state.victory = true;
          } else {
            boss.hp = boss.maxHp;
          }
        }
      }
    }

    const pHitX = player.x - player.halfHitbox;
    const pHitY = player.y - player.halfHitbox;
    const pHitSize = cfg.player.hitboxSize;

    const gX = player.x - player.grazeBox;
    const gY = player.y - player.grazeBox;
    const gSize = player.grazeBox * 2;

    for (let i = activeEnemyCount - 1; i >= 0; i--) {
      const b = enemyPool[i];
      b.x += b.vx;
      b.y += b.vy;

      if (!b.grazed && isColliding(gX, gY, gSize, gSize, b.x, b.y, b.w, b.h)) {
        b.grazed = true;
        state.graze++;
        state.score += cfg.boss.grazeScore;
        state.uiDirty = true;
      }

      if (isColliding(pHitX, pHitY, pHitSize, pHitSize, b.x, b.y, b.w, b.h)) {
        state.gameOver = true;
      }

      if (b.x < -40 || b.x > canvas.width + 40 || b.y < -40 || b.y > canvas.height + 40) {
        killEnemyBullet(i);
      }
    }

    if (state.uiDirty) {
      domGraze.textContent = `graze: ${state.graze}`;
      domScore.textContent = `score: ${state.score} (boss*${cfg.boss.killScore}+graze*${cfg.boss.grazeScore})`;
      domBoss.textContent = state.victory ? 'boss: CLEAR' : `boss: ${state.bossKilled}/${cfg.boss.phasesToWin}`;
      state.uiDirty = false;
    }
  }

  const colorBatches = new Map();

  function draw() {
    updateBossSprite(cfg.visuals.bossSprite);
    ctx.drawImage(bgCanvas, 0, 0);

    if (state.gameOver || state.victory) {
      ctx.fillStyle = 'white';
      ctx.font = '30px sans-serif';
      ctx.textAlign = 'center';
      const text = state.gameOver ? 'GAME OVER' : 'Congratulations!';
      ctx.fillText(text, canvas.width / 2, canvas.height / 2);
      ctx.textAlign = 'start';
      return;
    }

    ctx.font = "20px sans-serif";
    ctx.fillStyle = "gray";
    ctx.fillText(cfg.boss.name, 20, 50);

    ctx.fillStyle = cfg.visuals.hpBarBg;
    ctx.fillRect(20, 15, canvas.width - 40, 6);
    ctx.fillStyle = cfg.visuals.hpBarFill;
    ctx.fillRect(20, 15, (canvas.width - 40) * Math.max(0, boss.hp / boss.maxHp), 6);

    ctx.fillStyle = cfg.visuals.playerBulletColor;
    for (let i = 0; i < activePlayerCount; i++) {
      const b = playerPool[i];
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    colorBatches.clear();
    for (let i = 0; i < activeEnemyCount; i++) {
      const b = enemyPool[i];
      let list = colorBatches.get(b.color);
      if (!list) {
        list = [];
        colorBatches.set(b.color, list);
      }
      list.push(b);
    }

    for (const [color, list] of colorBatches) {
      ctx.fillStyle = color;
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        ctx.fillRect(b.x, b.y, b.w, b.h);
      }
    }

    ctx.beginPath();

    const hoverY = Math.sin(state.frame * 0.05) * 4;
    const hoverX = Math.sin(state.frame * 0.05) * 6;

    if (bossImg && bossImg.complete && bossImg.naturalWidth > 0) {
      const w = bossImg.naturalWidth;
      const h = bossImg.naturalHeight;
      const x = Math.round(boss.x + boss.w / 2 - w / 2 + hoverX);
      const y = Math.round(boss.y + boss.h / 2 - h / 2 + hoverY);
      ctx.drawImage(bossImg, x, y, w, h);
    } else {
      ctx.fillStyle = cfg.visuals.bossColor;
      ctx.fillRect(boss.x, boss.y + hoverY, boss.w, boss.h);
    }

    if (playerImg && playerImg.complete && playerImg.naturalWidth > 0) {
      const w = playerImg.naturalWidth;
      const h = playerImg.naturalHeight;
      const x = Math.round(player.x - w / 2);
      const y = Math.round(player.y - h / 2);
      ctx.drawImage(playerImg, x, y, w, h);
    }

    if (player.isFocused) {
      ctx.fillStyle = cfg.visuals.playerStroke;
      ctx.beginPath();
      ctx.arc(player.x, player.y, cfg.player.hitboxSize, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = cfg.visuals.playerColor;
      ctx.beginPath();
      ctx.arc(player.x, player.y, cfg.player.hitboxSize / 1.5 - ctx.lineWidth, 0, 2 * Math.PI);
      ctx.fill();
    }
  }



  const STEP = 1000 / cfg.engine.targetFps;
  let lastTime = performance.now();
  let accumulator = 0;
  let tpsCount = 0;
  let fpsCount = 0;
  let fpsTimer = performance.now();

  function gameLoop(now) {
    requestAnimationFrame(gameLoop);
    const delta = Math.min(now - lastTime, 100);
    lastTime = now;
    accumulator += delta;

    while (accumulator >= STEP) {
      update();
      accumulator -= STEP;
      tpsCount++;
    }



    draw();
    fpsCount++;

    if (now - fpsTimer >= 1000) {
      document.title = `Webmaku | TPS: ${tpsCount} | FPS: ${fpsCount} | Bullets: ${activeEnemyCount}`;
      tpsCount = 0;
      fpsCount = 0;
      fpsTimer = now;
    }
  }
  domGraze.textContent = 'Graze: 0';
  domScore.textContent = `Score: 0 (boss*${cfg.boss.killScore}+graze*${cfg.boss.grazeScore})`;
  domBoss.textContent = `Boss: 0/${cfg.boss.phasesToWin}`;
  requestAnimationFrame(gameLoop);
}
)(WebmakuConfig);