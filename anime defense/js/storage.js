// Save & Load layer for Anime Defense
(function (AD) {
  const SAVE_KEY = "anime_defense_save_v1";
  // Đổi thành false khi muốn khôi phục cơ chế mở khóa nhân vật qua Gacha
  const UNLOCK_ALL_TOWERS_TEMP = true;

  const DEFAULT_SAVE_DATA = {
    unlockedLevel: 1,
    levelStars: { "1": 0 },
    unlockedTowers: ["itadori", "megumi", "zoro", "naruto"],
    equippedTowers: ["itadori", "megumi", "zoro", "naruto"],
    gems: 100,
    gachaPity: 0
  };

  function getAllTowerIds() {
    return Array.isArray(AD.ALL_TOWERS)
      ? AD.ALL_TOWERS.map((t) => t.id)
      : [...DEFAULT_SAVE_DATA.unlockedTowers];
  }

  function cloneDefault() {
    return {
      unlockedLevel: DEFAULT_SAVE_DATA.unlockedLevel,
      levelStars: { ...DEFAULT_SAVE_DATA.levelStars },
      unlockedTowers: UNLOCK_ALL_TOWERS_TEMP
        ? getAllTowerIds()
        : [...DEFAULT_SAVE_DATA.unlockedTowers],
      equippedTowers: [...DEFAULT_SAVE_DATA.equippedTowers],
      gems: DEFAULT_SAVE_DATA.gems,
      gachaPity: DEFAULT_SAVE_DATA.gachaPity
    };
  }

  function sanitizeSaveData(rawObj) {
    const base = cloneDefault();
    if (!rawObj || typeof rawObj !== "object") return base;

    const validIds = AD.TOWER_MAP ? Object.keys(AD.TOWER_MAP) : null;

    const unlockedLevel = Number.isFinite(rawObj.unlockedLevel) && rawObj.unlockedLevel >= 1
      ? Math.floor(rawObj.unlockedLevel)
      : base.unlockedLevel;

    const levelStars = { ...base.levelStars };
    if (rawObj.levelStars && typeof rawObj.levelStars === "object") {
      for (const [k, v] of Object.entries(rawObj.levelStars)) {
        const stars = Number(v);
        if (Number.isFinite(stars)) {
          levelStars[k] = Math.max(0, Math.min(3, Math.floor(stars)));
        }
      }
    }

    let unlockedTowers = Array.isArray(rawObj.unlockedTowers)
      ? rawObj.unlockedTowers.filter((id) => typeof id === "string" && (!validIds || validIds.includes(id)))
      : base.unlockedTowers;

    if (UNLOCK_ALL_TOWERS_TEMP) {
      unlockedTowers = getAllTowerIds();
    } else if (unlockedTowers.length === 0) {
      unlockedTowers = [...base.unlockedTowers];
    }
    unlockedTowers = Array.from(new Set(unlockedTowers));

    let equippedTowers = Array.isArray(rawObj.equippedTowers)
      ? rawObj.equippedTowers.filter((id) => unlockedTowers.includes(id))
      : [...base.equippedTowers];

    equippedTowers = Array.from(new Set(equippedTowers)).slice(0, 4);

    const gems = Number.isFinite(rawObj.gems) && rawObj.gems >= 0
      ? Math.floor(rawObj.gems)
      : base.gems;

    const gachaPity = Number.isFinite(rawObj.gachaPity) && rawObj.gachaPity >= 0
      ? Math.floor(rawObj.gachaPity)
      : 0;

    return {
      unlockedLevel,
      levelStars,
      unlockedTowers,
      equippedTowers,
      gems,
      gachaPity
    };
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      return sanitizeSaveData(parsed);
    } catch (e) {
      return cloneDefault();
    }
  }

  function saveGame(data) {
    const clean = sanitizeSaveData(data);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch (e) {
      console.warn("Không thể lưu tiến trình vào localStorage:", e);
    }
    return clean;
  }

  function resetSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (e) {
      // Ignore storage removal errors
    }
    const fresh = cloneDefault();
    saveGame(fresh);
    return fresh;
  }

  AD.SAVE_KEY = SAVE_KEY;
  AD.UNLOCK_ALL_TOWERS_TEMP = UNLOCK_ALL_TOWERS_TEMP;
  AD.DEFAULT_SAVE_DATA = DEFAULT_SAVE_DATA;
  AD.loadGame = loadGame;
  AD.saveGame = saveGame;
  AD.resetSave = resetSave;
})(window.AD = window.AD || {});
