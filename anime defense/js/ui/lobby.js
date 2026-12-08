// Lobby, Loadout & Enemy Index UI Controller
(function (AD) {
  function initLobby(app) {
    const els = {
      totalStars: document.getElementById("lobby-total-stars"),
      totalGems: document.getElementById("lobby-total-gems"),
      resetBtn: document.getElementById("btn-reset-save"),
      openEnemyIndexBtn: document.getElementById("btn-open-enemy-index"),
      levelNodes: document.getElementById("level-nodes"),
      levelTitle: document.getElementById("selected-level-title"),
      levelSubtitle: document.getElementById("selected-level-subtitle"),
      levelDesc: document.getElementById("selected-level-desc"),
      levelMeta: document.getElementById("selected-level-meta"),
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

    function renderTopBar() {
      const maxStars = AD.LEVELS.length * 3;
      els.totalStars.textContent = `${getTotalStars()} / ${maxStars}`;
      els.totalGems.textContent = `${app.saveData.gems}`;
      els.modalGems.textContent = `${app.saveData.gems}`;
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

      els.equippedPreview.innerHTML = "";
      for (let i = 0; i < 4; i++) {
        const id = app.saveData.equippedTowers[i];
        const tower = id ? AD.TOWER_MAP[id] : null;
        const chip = document.createElement("div");
        chip.className = `mini-chip ${tower ? "" : "empty"}`;
        if (tower) {
          chip.style.borderColor = tower.color;
          chip.innerHTML = `<span class="chip-dot" style="background:${tower.color}">${tower.badge}</span><span>${tower.name}</span>`;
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

      // Top 4 Equipped Slots
      els.equippedSlots.innerHTML = "";
      for (let i = 0; i < 4; i++) {
        const id = app.saveData.equippedTowers[i];
        const tower = id ? AD.TOWER_MAP[id] : null;
        const slot = document.createElement("div");
        slot.className = `equipped-slot ${tower ? "filled" : "empty"}`;

        if (tower) {
          slot.style.borderColor = tower.color;
          slot.innerHTML = `
            <div class="slot-avatar" style="background:${tower.color}; box-shadow: 0 0 14px ${tower.color}66">${tower.badge}</div>
            <div class="slot-info">
              <div class="slot-name">${tower.name}</div>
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

      // Catalog of ALL_TOWERS
      els.towerCatalog.innerHTML = "";
      AD.ALL_TOWERS.forEach((tower) => {
        const isUnlocked = app.saveData.unlockedTowers.includes(tower.id);
        const isEquipped = app.saveData.equippedTowers.includes(tower.id);
        const shapeInfo = getShapeInfo(tower.attackShape);

        let actionHtml = "";
        if (!isUnlocked) {
          const canBuy = app.saveData.gems >= tower.unlockGems;
          actionHtml = `
            <button type="button" class="btn-card btn-unlock" ${canBuy ? "" : "disabled"}>
              🔒 Mở khóa (${tower.unlockGems} 💎)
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
        card.className = `tower-card ${isUnlocked ? "" : "locked"} ${isEquipped ? "equipped" : ""}`;
        card.innerHTML = `
          <div class="card-header">
            <div class="card-avatar" style="background:${tower.color}">${tower.badge}</div>
            <div>
              <div class="card-name">${tower.name}</div>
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
              if (app.saveData.gems >= tower.unlockGems) {
                app.saveData.gems -= tower.unlockGems;
                app.saveData.unlockedTowers.push(tower.id);
                app.saveData = AD.saveGame(app.saveData);
                renderLoadoutModal();
              }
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
      openEnemyIndex,
      closeEnemyIndex
    };
  }

  AD.initLobby = initLobby;
})(window.AD = window.AD || {});
