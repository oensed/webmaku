const WebmakuConfig = {
    engine: {
        targetFps: 60,
        maxEnemyBullets: 3000, //max bullet
        maxPlayerBullets: 200
    },

    player: {
        startX: 359,
        startY: 540,
        spriteSize: 12,
        hitboxSize: 10,
        grazeRadius: 28,
        speed: 5,
        focusSpeed: 2.5,
        shootCooldown: 4,
        bulletSpeed: 12,
        bulletDamage: 5
    },

    boss: {
        startX: 359,
        startY: 160,
        w: 50,
        h: 50,
        maxHp: 500,
        phasesToWin: 5,
        killScore: 1000,
        grazeScore: 10,
        name: 'bossname'
    },

    visuals: {
        bgColor: '#090910',
        gridSize: 64,
        gridColor: 'rgba(255, 255, 255, 0.04)',
        centerLineColor: 'rgba(255, 80, 120, 0.12)',
        playerColor: '#ffffff',
        playerStroke: '#ff0000',
        playerBulletColor: 'rgb(107, 49, 49)',
        bossColor: '#ff0000',
        hpBarBg: 'rgba(255, 255, 255, 0.2)',
        hpBarFill: '#ff4466',
        bossSprite: 'boss.png',
        playerSprite: 'player.png',
    },

    // attack patterns
    updatePatterns(api) {
        const { frame, phase, bx, by, px, py, spawn } = api;

        // 1. spiral
        if (phase >= 2 && frame % 4 === 0) {
            for (let i = 0; i < phase; i++) {
                const angle = (frame * 0.04) + (i * (Math.PI * 2 / phase));
                spawn(bx, by, angle, 3.5, 10, '#ff00dd');
            }
        }

        // 2. aim
        if (phase >= 1 && frame % 60 === 0) {
            const aimAngle = Math.atan2(py - by, px - bx);
            const count = 5;
            const spread = 0.15;
            const half = Math.floor(count / 2);
            for (let i = -half; i <= half; i++) {
                spawn(bx, by, aimAngle + i * spread, 5.0, 12, '#00e1ff');
            }
        }

        // 3. ring
        if (frame % 90 === 0) {
            const bulletsInRing = 24;
            for (let i = 0; i < bulletsInRing; i++) {
                const angle = (i * (Math.PI * 2 / bulletsInRing)) + (frame * 0.01);
                spawn(bx, by, angle, 3.0, 10, '#cfcc00');
            }
        }
    }
};
