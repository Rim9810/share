// Enemy Definitions (Cursed Spirits & Anime Bosses)
(function (AD) {
  const ENEMY_DEFS = {
    curse_fly: {
      id: "curse_fly",
      name: "Chú Linh Bọ Cánh",
      tier: "Tốc độ",
      maxHp: 65,
      speed: 110,
      armor: 0,
      magicResist: 0,
      reward: 10,
      lifePenalty: 1,
      radius: 13,
      color: "#a3e635",
      outline: "#365314",
      description: "Di chuyển nhanh theo bầy đàn nhưng máu mỏng. Dễ bị dọn sạch bởi AoE Nhỏ hoặc Full AoE."
    },
    curse_grunt: {
      id: "curse_grunt",
      name: "Chú Linh Hạ Cấp",
      tier: "Thường",
      maxHp: 120,
      speed: 74,
      armor: 0.08,
      magicResist: 0,
      reward: 14,
      lifePenalty: 1,
      radius: 16,
      color: "#8b5cf6",
      outline: "#3b0764",
      description: "Chú linh bộ binh tiêu chuẩn, chỉ số cân bằng và giáp nhẹ."
    },
    armored_oni: {
      id: "armored_oni",
      name: "Quỷ Thiết Giáp",
      tier: "Thiết Giáp",
      maxHp: 280,
      speed: 52,
      armor: 0.5,
      magicResist: 0.1,
      reward: 22,
      lifePenalty: 1,
      radius: 19,
      color: "#64748b",
      outline: "#0f172a",
      description: "Giảm 50% sát thương Vật lý. Nên khắc chế bằng sát thương Phép hoặc Sát thương Chuẩn (Toji, Gojo)."
    },
    shadow_ninja: {
      id: "shadow_ninja",
      name: "Ảo Ảnh Ám Sát",
      tier: "Tốc độ cao",
      maxHp: 150,
      speed: 128,
      armor: 0.1,
      magicResist: 0.25,
      reward: 18,
      lifePenalty: 1,
      radius: 15,
      color: "#0ea5e9",
      outline: "#082f49",
      description: "Tốc độ chạy nhanh nhất trong các đợt quái, kháng 25% phép. Cần tháp làm chậm hoặc Choáng."
    },
    special_grade: {
      id: "special_grade",
      name: "Chú Linh Đặc Cấp",
      tier: "Đặc Cấp",
      maxHp: 620,
      speed: 58,
      armor: 0.25,
      magicResist: 0.25,
      reward: 45,
      lifePenalty: 2,
      radius: 22,
      color: "#e11d48",
      outline: "#4c0519",
      description: "Sinh lực cao, kháng 25% cả Vật lý và Phép. Trừ 2 mạng nếu lọt qua cổng."
    },
    mahoraga_boss: {
      id: "mahoraga_boss",
      name: "Ma Hư La (Mahoraga)",
      tier: "BOSS",
      maxHp: 2200,
      speed: 44,
      armor: 0.3,
      magicResist: 0.3,
      reward: 120,
      lifePenalty: 5,
      radius: 27,
      color: "#facc15",
      outline: "#713f12",
      isBoss: true,
      description: "Thức thần tối thượng kháng một phần hiệu ứng Choáng, giáp 30%, trừ 5 mạng nếu thoát được."
    }
  };

  AD.ENEMY_DEFS = ENEMY_DEFS;
  AD.ENEMY_LIST = Object.values(ENEMY_DEFS);
})(window.AD = window.AD || {});
