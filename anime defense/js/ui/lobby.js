// Lobby, Map Preview, Loadout, Gacha & Enemy Index UI Controller
(function (AD) {
  const SINGLE_PULL_COST = 50;
  const MULTI_PULL_COST = 225;
  const PITY_MAX = 10;

  function initLobby(app) {
    const els = {
      totalStars: document.getElementById("lobby-total-stars"),
      totalGems: document.getElementById("lobby-total-gems"),
      resetBtn: document.getElementById("btn-reset-save"),
      openGachaBtn: document.getElementById("btn-open-gacha"),
      openEnemyIndexBtn: document.getElementById("btn-open-enemy-index"),
      levelNodes: document.getElementById("level-nodes"),
      levelTitle: document.getElementById("selected-level-title"),
      levelSubtitle: document.getElementById("selected-level-subtitle"),
      levelDesc: document.getElementById("selected-level-desc"),
      levelMeta: document.getElementById("selected-level-meta"),
      mapPreviewCanvas: document.getElementById("lobby-map-preview"),
      openLoadoutBtn: document.getElementById("btn-open-loadout"),
      startBattleBtn: document.getElementById("btn-start-battle"),
      loadoutWarning: document.getElementById("lobby-loadout-warning"),
      equippedPreview: document.getElementById("lobby-equipped-preview"),
      // Loadout Modal
      loadoutModal: document.getElementById("loadout-modal"),
      closeLoadoutBtn: document.getElementById("btn-close-loadout"),
      modalGems: document.getElementById("modal-gems"),
      equippedSlots: document.getElementById("equipped-slots"),
      slotStatus: document.getElementById("loadout-slot-status"),
      towerCatalog: document.getElementById("tower-catalog"),
      // Gacha Modal
      gachaModal: document.getElementById("gacha-modal"),
      closeGachaBtn: document.getElementById("btn-close-gacha"),
      gachaGems: document.getElementById("gacha-gems"),
      gachaPityText: document.getElementById("gacha-pity-text"),
      gachaCollectionText: document.getElementById("gacha-collection-text"),
      gachaX1Btn: document.getElementById("btn-gacha-x1"),
      gachaX5Btn: document.getElementById("btn-gacha-x5"),
      gachaResults: document.getElementById("gacha-results"),
      // Enemy Index Modal
      enemyIndexModal: document.getElementById("enemy-index-modal"),
      closeEnemyIndexBtn: document.getElementById("btn-close-enemy-index"),
      enemyIndexGrid: document.getElementById("enemy-index-grid")
    };

    function getTotalStars() {
      const starsMap = app.saveData.levelStars || {};
      return Object.values(starsMap).reduce((sum, val) => sum + (Number(val) || 0), 0);
    }

    function getShapeInfo(shapeObj) {
      const key = shapeObj && shapeObj.type ? shapeObj.type : "single";
      return AD.SHAPE_META[key] || { label: key, icon: "🎯" };
    }

    function getRarityInfo(rarityKey) {
      return AD.RARITY_META[rarityKey] || AD.RARITY_META.R;
    }

    function renderTopBar() {
      const maxStars = AD.LEVELS.length * 3;
      els.totalStars.textContent = `${getTotalStars()} / ${maxStars}`;
      els.totalGems.textContent = `${app.saveData.gems}`;
      els.modalGems.textContent = `${app.saveData.gems}`;
      if (els.gachaGems) {
        els.gachaGems.textContent = `${app.saveData.gems}`;
      }
    }

    function renderMapPreview(level) {
      const canvas = els.mapPreviewCanvas;
      if (!canvas || !level) return;
      const ctx = canvas.getContext("2d");
      const w = canvas.width;
      const h = canvas.height;
      const scaleX = w / (AD.CANVAS_WIDTH || 1200);
      const scaleY = h / (AD.CANVAS_HEIGHT || 680);

      const palettes = AD.THEME_PALETTES || {};
      const palette = palettes[level.theme] || {
        bgTop: "#132a1d",
        bgBottom: "#0b1912",
        roadOuter: "#3b2f26",
        roadInner: "#5c4938",
        accent: "#22c55e"
      };

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, palette.bgTop);
      grad.addColorStop(1, palette.bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.scale(scaleX, scaleY);

      // Subtle tactical grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 2;
      for (let gx = 0; gx <= 1200; gx += 120) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 680);
        ctx.stroke();
      }
      for (let gy = 0; gy <= 680; gy += 120) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(1200, gy);
        ctx.stroke();
      }

      // Path
      const path = level.path || [];
      if (path.length > 1) {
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

        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
        ctx.lineWidth = 3;
        ctx.setLineDash([14, 14]);
        ctx.beginPath();
        path.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        ctx.setLineDash([]);

        // Start & End markers (clamped inside view)
        const start = path[0];
        const end = path[path.length - 1];
        const sx = Math.max(24, Math.min(1176, start.x));
        const sy = Math.max(24, Math.min(656, start.y));
        const ex = Math.max(24, Math.min(1176, end.x));
        const ey = Math.max(24, Math.min(656, end.y));

        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.arc(sx, sy, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(ex, ey, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Build Plots
      for (const plot of level.buildPlots || []) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(plot.x, plot.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    function renderLevelList() {
      els.levelNodes.innerHTML = "";
      AD.LEVELS.forEach((lvl) => {
        const unlocked = lvl.id <= app.saveData.unlockedLevel;
        const stars = app.saveData.levelStars[String(lvl.id)] || 0;
        const isSelected = lvl.id === app.selectedLevelId;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `level-node theme-${lvl.theme} ${unlocked ? "unlocked" : "locked"} ${isSelected ? "selected" : ""}`;
        btn.disabled = !unlocked;

        const starHtml = unlocked
          ? `<div class="node-stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>`
          : `<div class="node-lock">🔒 Khóa</div>`;

        btn.innerHTML = `
          <div class="node-badge">Màn ${lvl.id}</div>
          <div class="node-name">${lvl.name}</div>
          ${starHtml}
        `;

        if (unlocked) {
          btn.addEventListener("click", () => {
            app.selectedLevelId = lvl.id;
            renderLevelList();
            renderSelectedLevelInfo();
          });
        }

        els.levelNodes.appendChild(btn);
      });
    }

    function renderSelectedLevelInfo() {
      const lvl = AD.LEVELS.find((l) => l.id === app.selectedLevelId) || AD.LEVELS[0];
      const stars = app.saveData.levelStars[String(lvl.id)] || 0;
      const isCleared = stars > 0;
      const rewardGems = isCleared ? lvl.replayGems : lvl.firstClearGems;

      els.levelTitle.textContent = `Màn ${lvl.id}: ${lvl.name}`;
      els.levelSubtitle.textContent = lvl.subtitle;
      els.levelDesc.textContent = lvl.description;
      els.levelMeta.innerHTML = `
        <span class="meta-pill">💰 Vàng đầu trận: ${lvl.startGold}</span>
        <span class="meta-pill">👾 Số đợt: ${lvl.waves.length}</span>
        <span class="meta-pill">💎 Thưởng: +${rewardGems} Ngọc</span>
        <span class="meta-pill">⭐ Kỷ lục: ${stars}/3</span>
      `;

      renderMapPreview(lvl);

      els.equippedPreview.innerHTML = "";
      for (let i = 0; i < 4; i++) {
        const id = app.saveData.equippedTowers[i];
        const tower = id ? AD.TOWER_MAP[id] : null;
        const chip = document.createElement("div");
        chip.className = `mini-chip ${tower ? "" : "empty"}`;
        if (tower) {
          const rarity = getRarityInfo(tower.rarity);
          chip.style.borderColor = rarity.color;
          chip.innerHTML = `
            <span class="chip-dot" style="background:${tower.color}">${tower.badge}</span>
            <span class="chip-name">${tower.name}</span>
            <span class="rarity-badge rarity-${rarity.label}">${rarity.label}</span>
          `;
        } else {
          chip.textContent = "Trống";
        }
        els.equippedPreview.appendChild(chip);
      }

      const validLoadout = app.saveData.equippedTowers.length === 4;
      els.startBattleBtn.disabled = !validLoadout;
      els.loadoutWarning.style.display = validLoadout ? "none" : "block";
    }

    function renderLoadoutModal() {
      renderTopBar();

      els.equippedSlots.innerHTML = "";
      for (let i = 0; i < 4; i++) {
        const id = app.saveData.equippedTowers[i];
        const tower = id ? AD.TOWER_MAP[id] : null;
        const slot = document.createElement("div");
        slot.className = `equipped-slot ${tower ? "filled" : "empty"}`;

        if (tower) {
          const rarity = getRarityInfo(tower.rarity);
          slot.style.borderColor = rarity.color;
          slot.innerHTML = `
            <div class="slot-avatar" style="background:${tower.color}; box-shadow: 0 0 14px ${tower.color}66">${tower.badge}</div>
            <div class="slot-info">
              <div class="slot-name">${tower.name} <span class="rarity-badge rarity-${rarity.label}">${rarity.label}</span></div>
              <div class="slot-cost">💰 ${tower.cost}</div>
            </div>
            <button type="button" class="slot-remove" title="Tháo khỏi đội hình">✕</button>
          `;
          slot.querySelector(".slot-remove").addEventListener("click", () => {
            app.saveData.equippedTowers = app.saveData.equippedTowers.filter((tid) => tid !== tower.id);
            app.saveData = AD.saveGame(app.saveData);
            renderLoadoutModal();
            renderSelectedLevelInfo();
          });
        } else {
          slot.innerHTML = `<div class="slot-empty-text">Ô trống #${i + 1}<br><small>Chọn bên dưới</small></div>`;
        }
        els.equippedSlots.appendChild(slot);
      }

      const eqLen = app.saveData.equippedTowers.length;
      if (eqLen === 4) {
        els.slotStatus.textContent = "Đội hình hợp lệ (4/4 nhân vật). Sẵn sàng chiến đấu!";
        els.slotStatus.className = "slot-status ok";
      } else {
        els.slotStatus.textContent = `Cần chọn đủ 4 nhân vật (${eqLen}/4) để vào trận.`;
        els.slotStatus.className = "slot-status warn";
      }

      els.towerCatalog.innerHTML = "";
      AD.ALL_TOWERS.forEach((tower) => {
        const isUnlocked = app.saveData.unlockedTowers.includes(tower.id);
        const isEquipped = app.saveData.equippedTowers.includes(tower.id);
        const shapeInfo = getShapeInfo(tower.attackShape);
        const rarity = getRarityInfo(tower.rarity);

        let actionHtml = "";
        if (!isUnlocked) {
          actionHtml = `
            <button type="button" class="btn-card btn-gacha-link">
              🎰 Mở khóa qua Gacha
            </button>
          `;
        } else if (isEquipped) {
          actionHtml = `<button type="button" class="btn-card btn-unequip">✓ Đang trang bị (Tháo)</button>`;
        } else {
          const slotsFull = app.saveData.equippedTowers.length >= 4;
          actionHtml = `
            <button type="button" class="btn-card btn-equip" ${slotsFull ? "disabled" : ""}>
              ${slotsFull ? "Đội hình đầy (4/4)" : "+ Trang bị"}
            </button>
          `;
        }

        const branchInfo = tower.upgradeTree
          ? `<div class="card-branches">🌿 Nhánh: <span>${tower.upgradeTree.branchA.name}</span> / <span>${tower.upgradeTree.branchB.name}</span></div>`
          : "";

        const card = document.createElement("div");
        card.className = `tower-card rarity-card-${rarity.label} ${isUnlocked ? "" : "locked"} ${isEquipped ? "equipped" : ""}`;
        card.innerHTML = `
          <div class="card-header">
            <div class="card-avatar" style="background:${tower.color}">${tower.badge}</div>
            <div class="card-title-col">
              <div class="card-name-row">
                <span class="card-name">${tower.name}</span>
                <span class="rarity-badge rarity-${rarity.label}">${rarity.label}</span>
              </div>
              <div class="card-title">${tower.title} · <span class="anime-tag">${tower.anime}</span></div>
            </div>
          </div>
          <div class="card-badges-row">
            <span class="card-role">${tower.role}</span>
            <span class="shape-pill">${shapeInfo.icon} ${shapeInfo.label}</span>
          </div>
          <div class="card-stats">
            <span>⚔️ ${tower.damage}</span>
            <span>🎯 ${tower.range}</span>
            <span>⚡ ${tower.fireRate}/s</span>
            <span>💰 ${tower.cost}</span>
          </div>
          ${branchInfo}
          <p class="card-desc">${tower.description}</p>
          <div class="card-actions">${actionHtml}</div>
        `;

        const actionBtn = card.querySelector(".card-actions button");
        if (actionBtn) {
          actionBtn.addEventListener("click", () => {
            if (!isUnlocked) {
              closeLoadout();
              openGacha();
            } else if (isEquipped) {
              app.saveData.equippedTowers = app.saveData.equippedTowers.filter((id) => id !== tower.id);
              app.saveData = AD.saveGame(app.saveData);
              renderLoadoutModal();
              renderSelectedLevelInfo();
            } else if (app.saveData.equippedTowers.length < 4) {
              app.saveData.equippedTowers.push(tower.id);
              app.saveData = AD.saveGame(app.saveData);
              renderLoadoutModal();
              renderSelectedLevelInfo();
            }
          });
        }

        els.towerCatalog.appendChild(card);
      });
    }

    // === GACHA SYSTEM ===
    function rollRarity(forceMinSR) {
      const nextPity = (app.saveData.gachaPity || 0) + 1;
      if (nextPity >= PITY_MAX) {
        app.saveData.gachaPity = 0;
        return "SSR";
      }

      let rarity = "R";
      if (forceMinSR) {
        const srWeight = AD.RARITY_META.SR.rate;
        const ssrWeight = AD.RARITY_META.SSR.rate;
        const total = srWeight + ssrWeight;
        rarity = Math.random() * total < ssrWeight ? "SSR" : "SR";
      } else {
        const r = Math.random();
        if (r < AD.RARITY_META.SSR.rate) rarity = "SSR";
        else if (r < AD.RARITY_META.SSR.rate + AD.RARITY_META.SR.rate) rarity = "SR";
        else rarity = "R";
      }

      app.saveData.gachaPity = rarity === "SSR" ? 0 : nextPity;
      return rarity;
    }

    function executePull(count) {
      const cost = count === 5 ? MULTI_PULL_COST : SINGLE_PULL_COST;
      if (app.saveData.gems < cost) return;

      app.saveData.gems -= cost;
      const results = [];
      let gotHighRarity = false;

      for (let i = 0; i < count; i++) {
        const isLastOfMulti = count === 5 && i === count - 1;
        const forceMinSR = isLastOfMulti && !gotHighRarity;
        const rarity = rollRarity(forceMinSR);
        if (rarity === "SR" || rarity === "SSR") {
          gotHighRarity = true;
        }

        const pool = AD.ALL_TOWERS.filter((t) => t.rarity === rarity);
        const picked = pool[Math.floor(Math.random() * pool.length)] || AD.ALL_TOWERS[0];
        const isNew = !app.saveData.unlockedTowers.includes(picked.id);
        let refundGems = 0;

        if (isNew) {
          app.saveData.unlockedTowers.push(picked.id);
        } else {
          refundGems = getRarityInfo(picked.rarity).dupGems;
          app.saveData.gems += refundGems;
        }

        results.push({ tower: picked, isNew, refundGems });
      }

      app.saveData = AD.saveGame(app.saveData);
      renderGachaModal(results);
      renderTopBar();
    }

    function renderGachaModal(results = null) {
      renderTopBar();
      const pity = app.saveData.gachaPity || 0;
      const unlockedCount = app.saveData.unlockedTowers.length;
      const totalCount = AD.ALL_TOWERS.length;

      els.gachaPityText.textContent = `Bảo hiểm SSR: ${pity} / ${PITY_MAX}`;
      els.gachaCollectionText.textContent = `Sưu tập: ${unlockedCount} / ${totalCount} nhân vật`;
      els.gachaX1Btn.disabled = app.saveData.gems < SINGLE_PULL_COST;
      els.gachaX5Btn.disabled = app.saveData.gems < MULTI_PULL_COST;

      if (!results) return;

      els.gachaResults.innerHTML = "";
      results.forEach((item) => {
        const { tower, isNew, refundGems } = item;
        const rarity = getRarityInfo(tower.rarity);
        const shapeInfo = getShapeInfo(tower.attackShape);

        const card = document.createElement("div");
        card.className = `pull-card rarity-card-${rarity.label} ${isNew ? "is-new" : "is-dup"}`;
        card.innerHTML = `
          <div class="pull-top">
            <span class="rarity-badge rarity-${rarity.label}">${rarity.label}</span>
            <span class="pull-tag ${isNew ? "new" : "dup"}">${isNew ? "✨ MỚI" : `+${refundGems} 💎`}</span>
          </div>
          <div class="pull-avatar" style="background:${tower.color}; box-shadow: 0 0 18px ${rarity.color}55">${tower.badge}</div>
          <div class="pull-name">${tower.name}</div>
          <div class="pull-sub">${tower.anime}</div>
          <div class="pull-shape">${shapeInfo.icon} ${shapeInfo.label}</div>
        `;
        els.gachaResults.appendChild(card);
      });
    }

    function renderEnemyIndex() {
      if (!els.enemyIndexGrid) return;
      els.enemyIndexGrid.innerHTML = "";

      AD.ENEMY_LIST.forEach((enemy) => {
        const armorPct = Math.round((enemy.armor || 0) * 100);
        const mrPct = Math.round((enemy.magicResist || 0) * 100);
        const card = document.createElement("div");
        card.className = `enemy-card ${enemy.isBoss ? "boss-card" : ""}`;

        card.innerHTML = `
          <div class="enemy-card-head">
            <div class="enemy-avatar" style="background:${enemy.color}; border-color:${enemy.outline}"></div>
            <div class="enemy-head-text">
              <div class="enemy-name">${enemy.name}</div>
              <span class="enemy-tier ${enemy.isBoss ? "boss-tier" : ""}">${enemy.tier || "Chú Linh"}</span>
            </div>
          </div>
          <div class="enemy-stats-grid">
            <span>❤️ HP gốc: <b>${enemy.maxHp}</b></span>
            <span>💨 Tốc độ: <b>${enemy.speed}</b></span>
            <span>🛡️ Giáp VL: <b>${armorPct}%</b></span>
            <span>✨ Kháng Phép: <b>${mrPct}%</b></span>
            <span>💰 Thưởng: <b>+${enemy.reward}</b></span>
            <span>💔 Trừ mạng: <b>-${enemy.lifePenalty}</b></span>
          </div>
          <p class="enemy-desc">${enemy.description || ""}</p>
        `;

        els.enemyIndexGrid.appendChild(card);
      });
    }

    function openLoadout() {
      renderLoadoutModal();
      els.loadoutModal.classList.remove("hidden");
    }

    function closeLoadout() {
      els.loadoutModal.classList.add("hidden");
      renderSelectedLevelInfo();
    }

    function openGacha() {
      renderGachaModal();
      els.gachaModal.classList.remove("hidden");
    }

    function closeGacha() {
      els.gachaModal.classList.add("hidden");
      renderTopBar();
      renderSelectedLevelInfo();
    }

    function openEnemyIndex() {
      renderEnemyIndex();
      els.enemyIndexModal.classList.remove("hidden");
    }

    function closeEnemyIndex() {
      els.enemyIndexModal.classList.add("hidden");
    }

    els.openLoadoutBtn.addEventListener("click", openLoadout);
    els.closeLoadoutBtn.addEventListener("click", closeLoadout);
    els.loadoutModal.addEventListener("click", (e) => {
      if (e.target === els.loadoutModal) closeLoadout();
    });

    if (els.openGachaBtn) {
      els.openGachaBtn.addEventListener("click", openGacha);
    }
    if (els.closeGachaBtn) {
      els.closeGachaBtn.addEventListener("click", closeGacha);
    }
    if (els.gachaModal) {
      els.gachaModal.addEventListener("click", (e) => {
        if (e.target === els.gachaModal) closeGacha();
      });
    }
    if (els.gachaX1Btn) {
      els.gachaX1Btn.addEventListener("click", () => executePull(1));
    }
    if (els.gachaX5Btn) {
      els.gachaX5Btn.addEventListener("click", () => executePull(5));
    }

    if (els.openEnemyIndexBtn) {
      els.openEnemyIndexBtn.addEventListener("click", openEnemyIndex);
    }
    if (els.closeEnemyIndexBtn) {
      els.closeEnemyIndexBtn.addEventListener("click", closeEnemyIndex);
    }
    if (els.enemyIndexModal) {
      els.enemyIndexModal.addEventListener("click", (e) => {
        if (e.target === els.enemyIndexModal) closeEnemyIndex();
      });
    }

    els.startBattleBtn.addEventListener("click", () => {
      if (app.saveData.equippedTowers.length !== 4) {
        openLoadout();
        return;
      }
      app.startGame(app.selectedLevelId);
    });

    els.resetBtn.addEventListener("click", () => {
      if (window.confirm("Bạn có chắc muốn đặt lại toàn bộ tiến trình, sao và ngọc?")) {
        app.saveData = AD.resetSave();
        app.selectedLevelId = 1;
        if (els.gachaResults) {
          els.gachaResults.innerHTML = `<div class="gacha-placeholder">Nhấn Quay để triệu hồi nhân vật anime mới!</div>`;
        }
        refresh();
      }
    });

    function refresh() {
      if (app.selectedLevelId > app.saveData.unlockedLevel) {
        app.selectedLevelId = app.saveData.unlockedLevel;
      }
      renderTopBar();
      renderLevelList();
      renderSelectedLevelInfo();
    }

    return {
      refresh,
      openLoadout,
      closeLoadout,
      openGacha,
      closeGacha,
      openEnemyIndex,
      closeEnemyIndex
    };
  }

  AD.initLobby = initLobby;
})(window.AD = window.AD || {});
