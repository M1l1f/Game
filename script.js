const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const startBtn = document.getElementById('startBtn');
    const menuBtn = document.getElementById('menuBtn');

    const player = {
      x: canvas.width / 2 - 16,
      y: canvas.height - 60,
      w: 32,
      h: 32,
      speed: 5
    };

    let bullets = [];
    let enemies = [];
    let score = 0;
    let gameOver = false;
    let gameStarted = false;
    let enemyInterval;

    const keys = {};
    document.addEventListener('keydown', e => keys[e.code] = true);
    document.addEventListener('keyup', e => keys[e.code] = false);

    function spawnEnemy() {
      const x = Math.random() * (canvas.width - 32);
      enemies.push({ x, y: -40, w: 32, h: 32, speed: 2 + Math.random() * 2 });
    }

    function update() {
      if (!gameStarted || gameOver) return;

      if (keys['ArrowLeft'] && player.x > 0) player.x -= player.speed;
      if (keys['ArrowRight'] && player.x < canvas.width - player.w) player.x += player.speed;
      if (keys['Space']) {
        if (bullets.length === 0 || Date.now() - bullets[bullets.length - 1].time > 250) {
          let b = { x: player.x + player.w/2 - 2, y: player.y, w: 4, h: 10, time: Date.now() };
          bullets.push(b);
        }
      }

      bullets.forEach(b => b.y -= 7);
      bullets = bullets.filter(b => b.y > -10);

      enemies.forEach(e => e.y += e.speed);
      enemies = enemies.filter(e => e.y < canvas.height + 50);

      bullets.forEach((b, bi) => {
        enemies.forEach((e, ei) => {
          if (b.x < e.x + e.w && b.x + b.w > e.x &&
              b.y < e.y + e.h && b.y + b.h > e.y) {
            enemies.splice(ei, 1);
            bullets.splice(bi, 1);
            score += 10; // начисление 10 очков за врага
          }
        });
      });

      enemies.forEach(e => {
        if (player.x < e.x + e.w && player.x + player.w > e.x &&
            player.y < e.y + e.h && player.y + player.h > e.y) {
          gameOver = true;
          clearInterval(enemyInterval);
          menuBtn.style.display = 'inline-block';
        }
      });
    }

    function drawPixelPlane(x, y, color = '#0f0') {
      ctx.fillStyle = color;
      ctx.fillRect(x+12, y, 8, 8);
      ctx.fillRect(x+8, y+8, 16, 8);
      ctx.fillRect(x, y+16, 32, 8);
      ctx.fillRect(x+12, y+24, 8, 8);
    }

    function drawEnemyPlane(x, y) {
      ctx.fillStyle = '#f00';
      ctx.fillRect(x+12, y, 8, 8);
      ctx.fillRect(x+8, y+8, 16, 8);
      ctx.fillRect(x, y+16, 32, 8);
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!gameStarted) {
        ctx.fillStyle = '#fff';
        ctx.font = '24px monospace';
        ctx.fillText('Нажмите "Играть", чтобы начать', 30, canvas.height / 2 - 40);

        ctx.font = '16px monospace';
        ctx.fillText('Управление:', 30, canvas.height / 2 + 10);
        ctx.fillText('← → — движение', 30, canvas.height / 2 + 30);
        ctx.fillText('Пробел — выстрел', 30, canvas.height / 2 + 50);
        return;
      }

      drawPixelPlane(player.x, player.y);

      ctx.fillStyle = '#0ff';
      bullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));

      enemies.forEach(e => drawEnemyPlane(e.x, e.y));

      ctx.fillStyle = '#fff';
      ctx.font = '20px monospace';
      ctx.fillText('Счёт: ' + score, 10, 30);

      if (gameOver) {
        ctx.fillStyle = 'red';
        ctx.font = '36px monospace';
        ctx.fillText('GAME OVER', canvas.width/2 - 110, canvas.height/2);
      }
    }

    function gameLoop() {
      update();
      draw();
      requestAnimationFrame(gameLoop);
    }

    startBtn.addEventListener('click', () => {
      if (!gameStarted) {
        gameStarted = true;
        startBtn.style.display = 'none';
        menuBtn.style.display = 'none';
        enemyInterval = setInterval(spawnEnemy, 1000);
      }
    });

    menuBtn.addEventListener('click', () => {
      bullets = [];
      enemies = [];
      score = 0;
      gameOver = false;
      gameStarted = false;
      player.x = canvas.width / 2 - 16;
      startBtn.style.display = 'inline-block';
      menuBtn.style.display = 'none';
    });

    gameLoop();