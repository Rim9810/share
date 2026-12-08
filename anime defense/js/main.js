// Main Game Engine, Scene Management, Canvas Renderer & Game Loop
(function (AD) {
  const CANVAS_WIDTH = 1200;
  const CANVAS_HEIGHT = 680;
  AD.CANVAS_WIDTH = CANVAS_WIDTH;
  AD.CANVAS_HEIGHT = CANVAS_HEIGHT;

  const THEME_PALETTES = {
    forest: {
      bgTop: "#132a1d",
      bgBottom: "#0b1912",
      roadOuter: "#3b2f26",
      roadInner: "#5c4938",
      accent: "#22c55e"
    },
    snow: {
      bgTop: "#172a46",
      bgBottom: "#0f1b2e",
      roadOuter: "#475569",
      roadInner: "#94a3b8",
      accent: "#38bdf8"
    },
    canyon: {
      bgTop: "#361e14",
      bgBottom: "#1f110b",
      roadOuter: "#451a03",
      roadInner: "#78350f",
      accent: "#f59e0b"
    },
    shrine: {
      bgTop: "#271026",
      bgBottom: "#140814",
      roadOuter: "#4c0519",
      roadInner: "#7f1d1d",
      accent: "#f43f5e"
    }
  };

  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");

    const scenes = {
      LOBBY: document.getElementById("scene-lobby"),
      PLAYING: document.getElementById("scene-playing"),
      RESULT: document.getElementById("scene-result")
    };

    const app = {
      canvas,
      ctx,
      currentScene: "LOBBY",
      saveData: AD.loadGame(),
      selectedLevelId: 1,
      battle: null,
      lobbyUI: null,
      hudUI: null,

      setScene(sceneName) {
        this.currentScene = sceneName;
        scenes.LOBBY.classList.toggle("active", sceneName === "LOBBY");
        scenes.PLAYING.classList.toggle("active", sceneName === "PLAYING" || sceneName === "RESULT");
        scenes.RESULT.classList.toggle("active", sceneName === "RESULT");

        if (sceneName !== "PLAYING" && this.hudUI) {
          this.hudUI.hideRadialMenu();
        }
      },

      returnToLobby() {
        this.battle = null;
        this.setScene("LOBBY");
        this.lobbyUI.refresh();
      },

      startGame(levelId) {
        if (!this.saveData.equippedTowers || this.saveData.equippedTowers.length !== 4) {
          this.lobbyUI.openLoadout();
          return;
        }

        const level = AD.LEVELS.find((l) => l.id === levelId);
        if (!level) return;

        this.selectedLevelId = level.id;
        this.battle = {
          level,
          gold: level.startGold,
          lives: level.startLives || 20,
          waveIndex: 0,
          waveStarted: false,
          spawnQueue: [],
          waveTimer: 0,
          enemies: [],
          towers: [],
          projectiles: [],
          effects: [],
          floatingTexts: [],
          selectedPlot: null,
          selectedTower: null,
          previewTowerDef: null,
          speedMultiplier: 1,
          skillCooldown: 0,
          ended: false,
          spawnFloatingText: (x, y, text, color, size = 13) => {
            if (!this.battle) return;
            this.battle.floatingTexts.push({ x, y, text, color, size, life: 0.75, maxLife: 0.75 });
          },
          spawnRingEffect: (x, y, maxRadius, color) => {
            if (!this.battle) return;
            this.battle.effects.push({ type: "ring", x, y, maxRadius, color, life: 0.35, maxLife: 0.35 });
          },
          spawnShapeEffect: (fx) => {
            if (!this.battle) return;
            this.battle.effects.push({ ...fx, life: 0.28, maxLife: 0.28 });
          }
        };

        this.setScene("PLAYING");
        this.hudUI.hideRadialMenu();
        this.hudUI.updateHud();
      },

      triggerNextWave() {
        const b = this.battle;
        if (!b || b.ended) return;
        if (b.waveIndex >= b.level.waves.length) return;
        if (b.spawnQueue.length > 0 || b.enemies.length > 0) return;

        const waveGroups = b.level.waves[b.waveIndex];
        const queue = [];
        let cursor = 0;

        for (const group of waveGroups) {
          cursor += group.delay || 0;
          for (let i = 0; i < group.count; i++) {
            queue.push({
              type: group.type,
              spawnAt: cursor
            });
            cursor += group.interval;
          }
        }

        queue.sort((a, z) => a.spawnAt - z.spawnAt);
        b.spawnQueue = queue;
        b.waveTimer = 0;
        b.waveStarted = true;
        b.waveIndex += 1;
        this.hudUI.updateHud();
      },

      activateGlobalSkill() {
        const b = this.battle;
        if (!b || b.ended || b.skillCooldown > 0 || b.enemies.length === 0) return;

        b.skillCooldown = 25;
        b.spawnRingEffect(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 650, "#a855f7");

        for (const enemy of b.enemies) {
          if (enemy.dead || enemy.reachedEnd) continue;
          enemy.takeDamage(110, "true", b, true);
          if (!enemy.dead) {
            enemy.applyStun(1.25);
          }
        }
        this.hudUI.updateHud();
      },

      buildTowerOnPlot(plot, towerDef) {
        const b = this.battle;
        if (!b || b.ended) return;
        const alreadyOccupied = b.towers.some((t) => t.plot.id === plot.id);
        if (alreadyOccupied || b.gold < towerDef.cost) return;

        b.gold -= towerDef.cost;
        const tower = new AD.Tower(towerDef, plot);
        b.towers.push(tower);
        b.selectedPlot = null;
        b.selectedTower = null;
        b.previewTowerDef = null;
        b.spawnRingEffect(plot.x, plot.y, 44, towerDef.color);
        this.hudUI.hideRadialMenu();
        this.hudUI.updateHud();
      },

      upgradeSelectedTower(branchKey) {
        const b = this.battle;
        if (!b || !b.selectedTower) return;
        const options = b.selectedTower.getNextUpgradeOptions();
        const chosen = options.find((o) => o.branchKey === branchKey);
        if (!chosen || b.gold < chosen.tier.cost) return;

        b.gold -= chosen.tier.cost;
        b.selectedTower.upgrade(branchKey);
        b.spawnRingEffect(b.selectedTower.x, b.selectedTower.y, 58, "#fde047");
        this.hudUI.showTowerMenu(b.selectedTower);
        this.hudUI.updateHud();
      },

      sellSelectedTower() {
        const b = this.battle;
        if (!b || !b.selectedTower) return;
        const refund = b.selectedTower.getSellValue();
        b.gold += refund;
        b.towers = b.towers.filter((t) => t !== b.selectedTower);
        b.selectedTower = null;
        this.hudUI.hideRadialMenu();
        this.hudUI.updateHud();
      },

      finishGame(won) {
        const b = this.battle;
        if (!b || b.ended) return;
        b.ended = true;

        let stars = 0;
        let gemsEarned = 0;

        if (won) {
          if (b.lives >= 18) stars = 3;
          else if (b.lives >= 10) stars = 2;
          else stars = 1;

          const key = String(b.level.id);
          const prevStars = this.saveData.levelStars[key] || 0;
          const isFirstClear = prevStars === 0;

          if (stars > prevStars) {
            this.saveData.levelStars[key] = stars;
          }

          if (b.level.id === this.saveData.unlockedLevel && b.level.id < AD.LEVELS.length) {
            this.saveData.unlockedLevel += 1;
          }

          gemsEarned = isFirstClear ? b.level.firstClearGems : b.level.replayGems;
          this.saveData.gems += gemsEarned;
          this.saveData = AD.saveGame(this.saveData);
        }

        this.hudUI.showResult({
          won,
          level: b.level,
          livesLeft: b.lives,
          stars,
          gemsEarned
        });
      }
    };

    app.selectedLevelId = Math.min(app.saveData.unlockedLevel, AD.LEVELS.length);
    app.lobbyUI = AD.initLobby(app);
    app.hudUI = AD.initHud(app);
    app.lobbyUI.refresh();
    app.setScene("LOBBY");

    // Canvas click handling
    canvas.addEventListener("click", (e) => {
      const b = app.battle;
      if (!b || b.ended || app.currentScene !== "PLAYING") return;

      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
      const y = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;

      // Check existing towers first
      for (const tower of b.towers) {
        if (Math.hypot(x - tower.x, y - tower.y) <= 28) {
          b.selectedTower = tower;
          b.selectedPlot = null;
          b.previewTowerDef = null;
          app.hudUI.showTowerMenu(tower);
          return;
        }
      }

      // Check empty build plots
      for (const plot of b.level.buildPlots) {
        const occupied = b.towers.some((t) => t.plot.id === plot.id);
        if (!occupied && Math.hypot(x - plot.x, y - plot.y) <= 28) {
          b.selectedPlot = plot;
          b.selectedTower = null;
          b.previewTowerDef = null;
          app.hudUI.showBuildMenu(plot);
          return;
        }
      }

      // Clicked empty space
      b.selectedPlot = null;
      b.selectedTower = null;
      b.previewTowerDef = null;
      app.hudUI.hideRadialMenu();
    });

    function updateBattle(dt) {
      const b = app.battle;
      if (!b || b.ended || app.currentScene !== "PLAYING") return;

      const simDt = dt * b.speedMultiplier;

      if (b.skillCooldown > 0) {
        b.skillCooldown = Math.max(0, b.skillCooldown - simDt);
      }

      // Spawn enemies from queue
      if (b.spawnQueue.length > 0) {
        b.waveTimer += simDt;
        const hpScale = 1 + (b.waveIndex - 1) * 0.14;
        while (b.spawnQueue.length > 0 && b.waveTimer >= b.spawnQueue[0].spawnAt) {
          const item = b.spawnQueue.shift();
          const def = AD.ENEMY_DEFS[item.type];
          if (def) {
            b.enemies.push(new AD.Enemy(def, b.level.path, hpScale));
          }
        }
      }

      // Update towers
      for (const tower of b.towers) {
        tower.update(simDt, b);
      }

      // Update projectiles
      for (const proj of b.projectiles) {
        proj.update(simDt, b);
      }
      b.projectiles = b.projectiles.filter((p) => !p.dead);

      // Update enemies
      let hudDirty = false;
      for (const enemy of b.enemies) {
        enemy.update(simDt, b);
        if (enemy.dead) {
          b.gold += enemy.reward;
          b.spawnFloatingText(enemy.x, enemy.y - 16, `+${enemy.reward}💰`, "#fde047", 13);
          hudDirty = true;
        } else if (enemy.reachedEnd) {
          b.lives = Math.max(0, b.lives - enemy.lifePenalty);
          hudDirty = true;
        }
      }
      b.enemies = b.enemies.filter((e) => !e.dead && !e.reachedEnd);

      // Update effects
      for (const fx of b.effects) {
        fx.life -= simDt;
      }
      b.effects = b.effects.filter((fx) => fx.life > 0);

      for (const ft of b.floatingTexts) {
        ft.life -= simDt;
        ft.y -= 28 * simDt;
      }
      b.floatingTexts = b.floatingTexts.filter((ft) => ft.life > 0);

      if (b.lives <= 0) {
        app.finishGame(false);
        return;
      }

      const isFinalWaveDone =
        b.waveStarted &&
        b.waveIndex >= b.level.waves.length &&
        b.spawnQueue.length === 0 &&
        b.enemies.length === 0;

      if (isFinalWaveDone) {
        app.finishGame(true);
        return;
      }

      if (hudDirty || b.skillCooldown > 0 || b.spawnQueue.length === 0) {
        app.hudUI.updateHud();
      }
    }

    function drawBattle() {
      const b = app.battle;
      if (!b) return;

      const palette = THEME_PALETTES[b.level.theme] || THEME_PALETTES.forest;

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      grad.addColorStop(0, palette.bgTop);
      grad.addColorStop(1, palette.bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Subtle tactical grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= CANVAS_WIDTH; gx += 60) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let gy = 0; gy <= CANVAS_HEIGHT; gy += 60) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CANVAS_WIDTH, gy);
        ctx.stroke();
      }

      // Draw Path
      const path = b.level.path;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.strokeStyle = palette.roadOuter;
      ctx.lineWidth = 54;
      ctx.beginPath();
      path.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();

      ctx.strokeStyle = palette.roadInner;
      ctx.lineWidth = 40;
      ctx.beginPath();
      path.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();

      // Path center dashed guide
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 14]);
      ctx.beginPath();
      path.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw hover preview shape on selected empty plot
      if (b.selectedPlot && b.previewTowerDef) {
        AD.Tower.drawShapePreview(
          ctx,
          b.selectedPlot.x,
          b.selectedPlot.y,
          b.previewTowerDef.range,
          b.previewTowerDef.attackShape,
          b.previewTowerDef.splashRadius,
          b.previewTowerDef.color,
          0,
          null
        );
      }

      // Draw Build Plots
      for (const plot of b.level.buildPlots) {
        const occupied = b.towers.some((t) => t.plot.id === plot.id);
        if (occupied) continue;

        const isSelected = b.selectedPlot && b.selectedPlot.id === plot.id;
        ctx.save();
        ctx.translate(plot.x, plot.y);

        ctx.fillStyle = isSelected ? "rgba(99, 102, 241, 0.35)" : "rgba(15, 23, 42, 0.65)";
        ctx.strokeStyle = isSelected ? "#a5b4fc" : palette.accent;
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isSelected ? "#ffffff" : "rgba(255, 255, 255, 0.7)";
        ctx.font = "bold 20px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("+", 0, 1);
        ctx.restore();
      }

      // Draw Towers
      for (const tower of b.towers) {
        tower.draw(ctx, tower === b.selectedTower);
      }

      // Draw Enemies (sorted by y for depth)
      const sortedEnemies = [...b.enemies].sort((a, z) => a.y - z.y);
      for (const enemy of sortedEnemies) {
        enemy.draw(ctx);
      }

      // Draw Projectiles
      for (const proj of b.projectiles) {
        proj.draw(ctx);
      }

      // Draw Attack & Ring Effects
      for (const fx of b.effects) {
        const progress = 1 - fx.life / fx.maxLife;
        const alpha = Math.max(0, 1 - progress);
        ctx.save();

        if (fx.type === "full_aoe") {
          ctx.globalAlpha = alpha * 0.45;
          ctx.fillStyle = fx.color;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, fx.range * (0.4 + 0.6 * progress), 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = alpha * 0.8;
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (fx.type === "cone") {
          const half = (fx.coneAngle || 1.2) / 2;
          ctx.globalAlpha = alpha * 0.55;
          ctx.fillStyle = fx.color;
          ctx.beginPath();
          ctx.moveTo(fx.x, fx.y);
          ctx.arc(fx.x, fx.y, fx.range, fx.angle - half, fx.angle + half);
          ctx.closePath();
          ctx.fill();

          ctx.globalAlpha = alpha * 0.85;
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (fx.type === "rect") {
          const w = fx.rectWidth || 44;
          ctx.translate(fx.x, fx.y);
          ctx.rotate(fx.angle);
          ctx.globalAlpha = alpha * 0.6;
          ctx.fillStyle = fx.color;
          ctx.fillRect(0, -w / 2, fx.range, w);
          ctx.globalAlpha = alpha * 0.9;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.strokeRect(0, -w / 2, fx.range, w);
        } else {
          const r = Math.max(4, (fx.maxRadius || 30) * progress);
          ctx.globalAlpha = alpha * 0.65;
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Draw Floating Damage / Gold Texts
      for (const ft of b.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.fillStyle = ft.color;
        ctx.font = `800 ${ft.size}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    let lastTime = performance.now();
    function loop(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (app.currentScene === "PLAYING" && app.battle) {
        updateBattle(dt);
        drawBattle();
      } else if (app.currentScene === "RESULT" && app.battle) {
        drawBattle();
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  });
})(window.AD = window.AD || {});
