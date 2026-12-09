// In-Game HUD, Radial Menus (with Attack Shapes & Upgrade Trees) & Result Popup Controller
(function (AD) {
  function initHud(app) {
    const els = {
      levelName: document.getElementById("hud-level-name"),
      lives: document.getElementById("hud-lives"),
      gold: document.getElementById("hud-gold"),
      wave: document.getElementById("hud-wave"),
      speedBtn: document.getElementById("btn-speed"),
      nextWaveBtn: document.getElementById("btn-next-wave"),
      skillBtn: document.getElementById("btn-global-skill"),
      enemyIndexBtn: document.getElementById("btn-hud-enemy-index"),
      backLobbyBtn: document.getElementById("btn-back-lobby"),
      radialMenu: document.getElementById("radial-menu"),
      canvasStage: document.getElementById("canvas-stage"),
      // Result Popup
      resultTitle: document.getElementById("result-title"),
      resultSubtitle: document.getElementById("result-subtitle"),
      resultStars: document.getElementById("result-stars"),
      resultGems: document.getElementById("result-gems"),
      nextLevelBtn: document.getElementById("btn-result-next"),
      retryBtn: document.getElementById("btn-result-retry"),
      resultLobbyBtn: document.getElementById("btn-result-lobby")
    };

    function getShapeInfo(shapeObj) {
      const key = shapeObj && shapeObj.type ? shapeObj.type : "single";
      return AD.SHAPE_META[key] || { label: key, icon: "🎯" };
    }

    function updateHud() {
      const state = app.battle;
      if (!state || !state.level) return;

      els.levelName.textContent = `Màn ${state.level.id}: ${state.level.name}`;
      els.lives.textContent = `${state.lives}`;
      els.gold.textContent = `${state.gold}`;

      const shownWave = Math.min(state.waveIndex + 1, state.level.waves.length);
      els.wave.textContent = `${state.waveStarted ? shownWave : state.waveIndex} / ${state.level.waves.length}`;

      els.speedBtn.textContent = `Tốc độ: ${state.speedMultiplier}x`;
      els.speedBtn.classList.toggle("active", state.speedMultiplier === 2);

      // Next wave button logic
      const allWavesDone = state.waveIndex >= state.level.waves.length;
      const waveInProgress = state.spawnQueue.length > 0 || state.enemies.length > 0;
      if (!state.waveStarted) {
        els.nextWaveBtn.disabled = false;
        els.nextWaveBtn.textContent = "▶ Bắt đầu Đợt 1";
      } else if (allWavesDone) {
        els.nextWaveBtn.disabled = true;
        els.nextWaveBtn.textContent = "Đợt cuối";
      } else if (waveInProgress) {
        els.nextWaveBtn.disabled = true;
        els.nextWaveBtn.textContent = "Đang giao chiến...";
      } else {
        els.nextWaveBtn.disabled = false;
        els.nextWaveBtn.textContent = `▶ Gọi Đợt ${state.waveIndex + 1}`;
      }

      // Global Skill button
      if (state.skillCooldown > 0) {
        els.skillBtn.disabled = true;
        els.skillBtn.textContent = `⚡ Bành Trướng (${Math.ceil(state.skillCooldown)}s)`;
      } else {
        els.skillBtn.disabled = state.enemies.length === 0;
        els.skillBtn.textContent = "⚡ Bành Trướng Lãnh Địa";
      }
    }

    function hideRadialMenu() {
      if (app.battle) {
        app.battle.previewTowerDef = null;
      }
      els.radialMenu.classList.add("hidden");
      els.radialMenu.innerHTML = "";
    }

    function positionMenu(canvasX, canvasY, width, height) {
      const rect = app.canvas.getBoundingClientRect();
      const scaleX = rect.width / AD.CANVAS_WIDTH;
      const scaleY = rect.height / AD.CANVAS_HEIGHT;

      let left = canvasX * scaleX - width / 2;
      let top = canvasY * scaleY - height / 2;

      left = Math.max(8, Math.min(rect.width - width - 8, left));
      top = Math.max(8, Math.min(rect.height - height - 8, top));

      els.radialMenu.style.left = `${left}px`;
      els.radialMenu.style.top = `${top}px`;
    }

    function showBuildMenu(plot) {
      const state = app.battle;
      if (!state) return;

      els.radialMenu.innerHTML = "";
      els.radialMenu.className = "radial-menu build-mode";

      const title = document.createElement("div");
      title.className = "radial-title";
      title.textContent = "Triệu hồi nhân vật (Di chuột xem tầm)";
      els.radialMenu.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "radial-grid";

      app.saveData.equippedTowers.forEach((towerId) => {
        const def = AD.TOWER_MAP[towerId];
        if (!def) return;

        const shapeInfo = getShapeInfo(def.attackShape);
        const rarity = AD.RARITY_META[def.rarity] || AD.RARITY_META.R;
        const canAfford = state.gold >= def.cost;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `radial-tower-btn ${canAfford ? "" : "cant-afford"}`;
        btn.disabled = !canAfford;
        btn.innerHTML = `
          <span class="rt-badge" style="background:${def.color}">${def.badge}</span>
          <span class="rt-info">
            <strong>${def.name} <span class="rarity-badge rarity-${rarity.label}">${rarity.label}</span></strong>
            <small>💰 ${def.cost} · ${shapeInfo.icon} ${shapeInfo.label}</small>
          </span>
        `;

        btn.addEventListener("mouseenter", () => {
          if (app.battle) app.battle.previewTowerDef = def;
        });
        btn.addEventListener("mouseleave", () => {
          if (app.battle && app.battle.previewTowerDef === def) {
            app.battle.previewTowerDef = null;
          }
        });
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          app.buildTowerOnPlot(plot, def);
        });

        grid.appendChild(btn);
      });

      els.radialMenu.appendChild(grid);
      els.radialMenu.classList.remove("hidden");
      positionMenu(plot.x, plot.y, 280, 235);
    }

    function buildBranchHtml(tower, branchKey, branchData) {
      const isChosenBranch = tower.branch === branchKey;
      const isOtherBranchLocked = tower.branch && tower.branch !== branchKey;
      const state = app.battle;

      const tierNodes = branchData.tiers
        .map((tier) => {
          const isPurchased = isChosenBranch && tower.level >= tier.level;
          const isAvailable =
            !isOtherBranchLocked &&
            ((tower.level === 1 && tier.level === 2) ||
              (isChosenBranch && tower.level === 2 && tier.level === 3));
          const canAfford = state && state.gold >= tier.cost;

          let nodeClass = "tree-node";
          let statusTag = "";
          let disabledAttr = "";

          if (isPurchased) {
            nodeClass += " purchased";
            statusTag = "✓ Đã học";
            disabledAttr = "disabled";
          } else if (isOtherBranchLocked) {
            nodeClass += " locked";
            statusTag = "🔒 Khóa nhánh";
            disabledAttr = "disabled";
          } else if (isAvailable) {
            nodeClass += canAfford ? " available" : " available cant-afford";
            statusTag = `💰 ${tier.cost}`;
            if (!canAfford) disabledAttr = "disabled";
          } else {
            nodeClass += " locked";
            statusTag = `Cấp ${tier.level}`;
            disabledAttr = "disabled";
          }

          return `
            <button type="button" class="${nodeClass}" data-branch="${branchKey}" ${disabledAttr}>
              <div class="tn-top">
                <span class="tn-name">Lv.${tier.level}: ${tier.name}</span>
                <span class="tn-cost">${statusTag}</span>
              </div>
              <div class="tn-desc">${tier.desc}</div>
            </button>
          `;
        })
        .join("");

      return `
        <div class="tree-branch ${isOtherBranchLocked ? "branch-dimmed" : ""} ${isChosenBranch ? "branch-active" : ""}">
          <div class="branch-title">${branchData.name}</div>
          ${tierNodes}
        </div>
      `;
    }

    function showTowerMenu(tower) {
      const state = app.battle;
      if (!state) return;

      const sellValue = tower.getSellValue();
      const shapeInfo = getShapeInfo(tower.getAttackShape());
      const rarity = AD.RARITY_META[tower.def.rarity] || AD.RARITY_META.R;
      const tree = tower.def.upgradeTree;

      els.radialMenu.innerHTML = "";
      els.radialMenu.className = "radial-menu tower-mode";

      const treeHtml = tree
        ? `<div class="upgrade-tree-grid">
            ${buildBranchHtml(tower, "branchA", tree.branchA)}
            ${buildBranchHtml(tower, "branchB", tree.branchB)}
           </div>`
        : "";

      els.radialMenu.innerHTML = `
        <div class="tower-menu-header">
          <div class="radial-title" style="color:${tower.def.accent}">
            ${tower.def.name} <span class="rarity-badge rarity-${rarity.label}">${rarity.label}</span> (Lv.${tower.level}/${tower.maxLevel})
          </div>
          <span class="shape-pill">${shapeInfo.icon} ${shapeInfo.label}</span>
        </div>
        <div class="tower-menu-stats">
          ⚔️ DMG: <b>${tower.getDamage()}</b> · 🎯 Tầm: <b>${tower.getRange()}</b> · ⚡ <b>${tower.getFireRate()}/s</b>
        </div>
        ${treeHtml}
        <div class="tower-menu-footer">
          <button type="button" class="btn-sell">
            💰 Bán (+${sellValue})
          </button>
        </div>
      `;

      els.radialMenu.querySelectorAll(".tree-node.available").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          app.upgradeSelectedTower(btn.dataset.branch);
        });
      });

      const sellBtn = els.radialMenu.querySelector(".btn-sell");
      sellBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        app.sellSelectedTower();
      });

      els.radialMenu.classList.remove("hidden");
      positionMenu(tower.x, tower.y, 350, 290);
    }

    function showResult(result) {
      els.resultTitle.textContent = result.won ? "CHIẾN THẮNG!" : "THẤT BẠI";
      els.resultTitle.className = result.won ? "result-title win" : "result-title lose";
      els.resultSubtitle.textContent = result.won
        ? `Bạn đã bảo vệ thành công ${result.level.name} với ${result.livesLeft} mạng còn lại.`
        : `Chú linh đã tràn qua phòng tuyến tại ${result.level.name}. Hãy điều chỉnh lại vị trí hoặc nhánh nâng cấp tháp!`;

      els.resultStars.innerHTML = result.won
        ? `<span class="earned">${"★".repeat(result.stars)}</span><span class="empty">${"☆".repeat(3 - result.stars)}</span>`
        : `<span class="empty">☆☆☆</span>`;

      els.resultGems.textContent = result.gemsEarned > 0 ? `+${result.gemsEarned} 💎 Ngọc` : "0 💎 Ngọc";

      const hasNextLevel = AD.LEVELS.some((l) => l.id === result.level.id + 1);
      els.nextLevelBtn.style.display = result.won && hasNextLevel ? "inline-flex" : "none";

      app.setScene("RESULT");
    }

    els.speedBtn.addEventListener("click", () => {
      if (!app.battle) return;
      app.battle.speedMultiplier = app.battle.speedMultiplier === 1 ? 2 : 1;
      updateHud();
    });

    els.nextWaveBtn.addEventListener("click", () => {
      app.triggerNextWave();
    });

    els.skillBtn.addEventListener("click", () => {
      app.activateGlobalSkill();
    });

    if (els.enemyIndexBtn) {
      els.enemyIndexBtn.addEventListener("click", () => {
        app.lobbyUI.openEnemyIndex();
      });
    }

    els.backLobbyBtn.addEventListener("click", () => {
      app.returnToLobby();
    });

    els.nextLevelBtn.addEventListener("click", () => {
      const nextId = app.selectedLevelId + 1;
      if (AD.LEVELS.some((l) => l.id === nextId)) {
        app.selectedLevelId = nextId;
        app.startGame(nextId);
      } else {
        app.returnToLobby();
      }
    });

    els.retryBtn.addEventListener("click", () => {
      app.startGame(app.selectedLevelId);
    });

    els.resultLobbyBtn.addEventListener("click", () => {
      app.returnToLobby();
    });

    return {
      updateHud,
      hideRadialMenu,
      showBuildMenu,
      showTowerMenu,
      showResult
    };
  }

  AD.initHud = initHud;
})(window.AD = window.AD || {});
