// Anime Character Towers Definition with Rarity, Attack Shapes & Upgrade Trees
(function (AD) {
  const SHAPE_META = {
    single: { label: "Đơn mục tiêu", icon: "🎯" },
    circle: { label: "AoE Nhỏ", icon: "⭕" },
    full_aoe: { label: "Full AoE", icon: "🌐" },
    cone: { label: "Hình Nón", icon: "📐" },
    rect: { label: "Hình Chữ Nhật", icon: "▬" }
  };

  const RARITY_META = {
    R: { label: "R", name: "Hiếm", color: "#38bdf8", bg: "rgba(56, 189, 248, 0.16)", rate: 0.62, dupGems: 15 },
    SR: { label: "SR", name: "Siêu Hiếm", color: "#a855f7", bg: "rgba(168, 85, 247, 0.2)", rate: 0.28, dupGems: 30 },
    SSR: { label: "SSR", name: "Cực Hiếm", color: "#facc15", bg: "rgba(250, 204, 21, 0.22)", rate: 0.10, dupGems: 75 }
  };

  const ALL_TOWERS = [
    // === R (6 characters: 4 starters + 2 gacha R) ===
    {
      id: "itadori",
      name: "Yuji Itadori",
      title: "Hắc Thiểm (Black Flash)",
      anime: "Jujutsu Kaisen",
      rarity: "R",
      role: "Sát thương đơn / Chí mạng",
      color: "#ef4444",
      accent: "#fca5a5",
      badge: "YJ",
      cost: 70,
      damage: 28,
      range: 145,
      fireRate: 1.55,
      damageType: "physical",
      splashRadius: 0,
      projectileSpeed: 560,
      attackShape: { type: "single" },
      effect: { type: "crit", chance: 0.25, multiplier: 1.8 },
      description: "Đánh cận-trung tốc độ cao. 25% tung Hắc Thiểm gây 180% sát thương.",
      upgradeTree: {
        branchA: {
          name: "Hắc Thiểm Liên Hoàn",
          tiers: [
            {
              level: 2,
              name: "Kinh Đình Quyền",
              cost: 65,
              desc: "+35% DMG, +15% tốc đánh, 35% chí mạng x2.0",
              mods: { damageMult: 1.35, fireRateMult: 1.15, rangeAdd: 10, effect: { type: "crit", chance: 0.35, multiplier: 2.0 } }
            },
            {
              level: 3,
              name: "Kỷ Lục Hắc Thiểm",
              cost: 120,
              desc: "+50% DMG, +20% tốc đánh, 45% chí mạng x2.3",
              mods: { damageMult: 1.5, fireRateMult: 1.2, rangeAdd: 15, effect: { type: "crit", chance: 0.45, multiplier: 2.3 } }
            }
          ]
        },
        branchB: {
          name: "Ngự Trù Tử Thức Tỉnh",
          tiers: [
            {
              level: 2,
              name: "Giải Trảm Hình Nón",
              cost: 75,
              desc: "Đổi sang AoE Hình Nón 70° kèm Chảy Máu 12 DPS",
              mods: { damageMult: 1.25, rangeAdd: 15, attackShape: { type: "cone", coneAngle: 1.22 }, effect: { type: "bleed", dps: 12, duration: 3.0 } }
            },
            {
              level: 3,
              name: "Xích Huyết Bộc Phát",
              cost: 135,
              desc: "Nón rộng 95°, +50% DMG, Chảy Máu 24 DPS",
              mods: { damageMult: 1.5, rangeAdd: 25, attackShape: { type: "cone", coneAngle: 1.65 }, effect: { type: "bleed", dps: 24, duration: 3.5 } }
            }
          ]
        }
      }
    },
    {
      id: "naruto",
      name: "Naruto Uzumaki",
      title: "Rasengan Liên Hoàn",
      anime: "Naruto",
      rarity: "R",
      role: "AoE nhỏ / Tốc bắn nhanh",
      color: "#f59e0b",
      accent: "#fde68a",
      badge: "NR",
      cost: 85,
      damage: 21,
      range: 175,
      fireRate: 2.1,
      damageType: "magic",
      splashRadius: 40,
      projectileSpeed: 620,
      attackShape: { type: "circle" },
      effect: { type: "none" },
      description: "Phóng Rasengan nổ lan vùng nhỏ với tốc độ cực nhanh.",
      upgradeTree: {
        branchA: {
          name: "Phong Độn: Rasenshuriken",
          tiers: [
            {
              level: 2,
              name: "Đại Ngọc Rasengan",
              cost: 80,
              desc: "+40% DMG, vùng nổ AoE +22px, tầm +15",
              mods: { damageMult: 1.4, splashAdd: 22, rangeAdd: 15 }
            },
            {
              level: 3,
              name: "Rasenshuriken Khổng Lồ",
              cost: 145,
              desc: "+60% DMG, vùng nổ +28px, làm chậm 30%",
              mods: { damageMult: 1.6, splashAdd: 28, rangeAdd: 20, effect: { type: "slow", ratio: 0.3, duration: 1.8 } }
            }
          ]
        },
        branchB: {
          name: "Hiền Nhân Cửu Vĩ",
          tiers: [
            {
              level: 2,
              name: "Ảnh Phân Thân Xung Kích",
              cost: 85,
              desc: "Đổi sang tia Hình Chữ Nhật xuyên thẳng, +25% tốc đánh",
              mods: { damageMult: 1.3, fireRateMult: 1.25, rangeAdd: 20, attackShape: { type: "rect", rectWidth: 42 } }
            },
            {
              level: 3,
              name: "Vĩ Thú Ngọc Hủy Diệt",
              cost: 150,
              desc: "Tia Chữ Nhật rộng 60px, +55% DMG, sát thương chuẩn",
              mods: { damageMult: 1.55, fireRateMult: 1.15, damageType: "true", attackShape: { type: "rect", rectWidth: 60 } }
            }
          ]
        }
      }
    },
    {
      id: "megumi",
      name: "Megumi Fushiguro",
      title: "Thập Chủng Ảnh Pháp Thuật",
      anime: "Jujutsu Kaisen",
      rarity: "R",
      role: "Khống chế / Làm chậm",
      color: "#38bdf8",
      accent: "#bae6fd",
      badge: "MG",
      cost: 95,
      damage: 24,
      range: 165,
      fireRate: 1.15,
      damageType: "magic",
      splashRadius: 48,
      projectileSpeed: 500,
      attackShape: { type: "circle" },
      effect: { type: "slow", ratio: 0.35, duration: 2.2 },
      description: "Triệu hồi thức thần gây nổ phép nhỏ và làm chậm 35% trong 2.2s.",
      upgradeTree: {
        branchA: {
          name: "Ngọc Khuyển: Hỗn",
          tiers: [
            {
              level: 2,
              name: "Móng Vuốt Bóng Tối",
              cost: 85,
              desc: "+50% DMG, +20% tốc đánh, thêm Chảy Máu 14 DPS",
              mods: { damageMult: 1.5, fireRateMult: 1.2, effect: { type: "bleed", dps: 14, duration: 2.8 } }
            },
            {
              level: 3,
              name: "Thần Thú Xé Xác",
              cost: 150,
              desc: "+70% DMG, tầm +25, Chảy Máu 26 DPS",
              mods: { damageMult: 1.7, rangeAdd: 25, effect: { type: "bleed", dps: 26, duration: 3.5 } }
            }
          ]
        },
        branchB: {
          name: "Khảm Hợp Ám Ế Đình",
          tiers: [
            {
              level: 2,
              name: "Vũng Bùn Bóng Tối",
              cost: 90,
              desc: "Mở rộng thành Full AoE toàn tầm, làm chậm 45%",
              mods: { damageMult: 1.2, rangeAdd: 20, attackShape: { type: "full_aoe" }, effect: { type: "slow", ratio: 0.45, duration: 2.6 } }
            },
            {
              level: 3,
              name: "Lãnh Địa Vô Tận",
              cost: 155,
              desc: "Full AoE tầm +35, +40% DMG, làm chậm 60% liên tục",
              mods: { damageMult: 1.4, rangeAdd: 35, attackShape: { type: "full_aoe" }, effect: { type: "slow", ratio: 0.6, duration: 3.0 } }
            }
          ]
        }
      }
    },
    {
      id: "zoro",
      name: "Roronoa Zoro",
      title: "Tam Kiếm Phái",
      anime: "One Piece",
      rarity: "R",
      role: "Quét Hình Nón / Chảy máu",
      color: "#22c55e",
      accent: "#bbf7d0",
      badge: "ZR",
      cost: 110,
      damage: 34,
      range: 145,
      fireRate: 0.95,
      damageType: "physical",
      splashRadius: 0,
      projectileSpeed: 520,
      attackShape: { type: "cone", coneAngle: 1.25 },
      effect: { type: "bleed", dps: 10, duration: 3.0 },
      description: "Chém kiếm khí Hình Nón 72° kèm Chảy Máu 10 HP/s trong 3s.",
      upgradeTree: {
        branchA: {
          name: "Atula Cửu Kiếm",
          tiers: [
            {
              level: 2,
              name: "Quỷ Khí Trảm",
              cost: 95,
              desc: "Nón rộng 100°, +40% DMG, Chảy Máu 18 DPS",
              mods: { damageMult: 1.4, rangeAdd: 15, attackShape: { type: "cone", coneAngle: 1.75 }, effect: { type: "bleed", dps: 18, duration: 3.2 } }
            },
            {
              level: 3,
              name: "Diêm Ma Bá Vương",
              cost: 165,
              desc: "Nón 120°, +55% DMG, Chảy Máu 30 DPS",
              mods: { damageMult: 1.55, fireRateMult: 1.15, rangeAdd: 20, attackShape: { type: "cone", coneAngle: 2.1 }, effect: { type: "bleed", dps: 30, duration: 4.0 } }
            }
          ]
        },
        branchB: {
          name: "Tam Thiên Thế Giới",
          tiers: [
            {
              level: 2,
              name: "Phi Long Xuyên Phá",
              cost: 100,
              desc: "Đổi sang Hình Chữ Nhật dài (+45 tầm), +45% DMG",
              mods: { damageMult: 1.45, rangeAdd: 45, attackShape: { type: "rect", rectWidth: 50 } }
            },
            {
              level: 3,
              name: "Nhất Kích Đoạn Sơn",
              cost: 170,
              desc: "Chữ Nhật rộng 68px, +65% DMG, 30% chí mạng x2.0",
              mods: { damageMult: 1.65, rangeAdd: 30, attackShape: { type: "rect", rectWidth: 68 }, effect: { type: "crit", chance: 0.3, multiplier: 2.0 } }
            }
          ]
        }
      }
    },
    {
      id: "tanjiro",
      name: "Tanjiro Kamado",
      title: "Hơi Thở Của Nước",
      anime: "Demon Slayer",
      rarity: "R",
      role: "Quét Nón / Khống chế",
      color: "#06b6d4",
      accent: "#a5f3fc",
      badge: "TJ",
      cost: 90,
      damage: 27,
      range: 150,
      fireRate: 1.25,
      damageType: "magic",
      splashRadius: 0,
      projectileSpeed: 540,
      attackShape: { type: "cone", coneAngle: 1.15 },
      effect: { type: "slow", ratio: 0.25, duration: 1.8 },
      description: "Vung kiếm thủy lưu theo Hình Nón gây sát thương phép và làm chậm 25%.",
      upgradeTree: {
        branchA: {
          name: "Hỏa Thần Thần Lạc",
          tiers: [
            {
              level: 2,
              name: "Viên Vũ Nhật Luân",
              cost: 85,
              desc: "Nón rộng 95°, +45% DMG, gây Chảy Máu 16 DPS",
              mods: { damageMult: 1.45, rangeAdd: 15, attackShape: { type: "cone", coneAngle: 1.66 }, effect: { type: "bleed", dps: 16, duration: 3.0 } }
            },
            {
              level: 3,
              name: "Thức Thứ 13: Nhật Thực",
              cost: 155,
              desc: "Nón 115°, +60% DMG, +20% tốc đánh, Chảy Máu 28 DPS",
              mods: { damageMult: 1.6, fireRateMult: 1.2, rangeAdd: 20, attackShape: { type: "cone", coneAngle: 2.0 }, effect: { type: "bleed", dps: 28, duration: 3.5 } }
            }
          ]
        },
        branchB: {
          name: "Thủy Lưu Liên Hoàn",
          tiers: [
            {
              level: 2,
              name: "Sinh Sinh Lưu Chuyển",
              cost: 85,
              desc: "Đổi sang Full AoE xoáy nước, làm chậm 40%",
              mods: { damageMult: 1.25, rangeAdd: 20, attackShape: { type: "full_aoe" }, effect: { type: "slow", ratio: 0.4, duration: 2.4 } }
            },
            {
              level: 3,
              name: "Tĩnh Lặng Vô Khuyết",
              cost: 150,
              desc: "Full AoE tầm +30, +45% DMG, làm chậm 55%",
              mods: { damageMult: 1.45, rangeAdd: 30, attackShape: { type: "full_aoe" }, effect: { type: "slow", ratio: 0.55, duration: 2.8 } }
            }
          ]
        }
      }
    },
    {
      id: "deku",
      name: "Izuku Midoriya",
      title: "One For All",
      anime: "My Hero Academia",
      rarity: "R",
      role: "Đơn mục tiêu / Choáng",
      color: "#10b981",
      accent: "#6ee7b7",
      badge: "DK",
      cost: 85,
      damage: 32,
      range: 160,
      fireRate: 1.35,
      damageType: "physical",
      splashRadius: 0,
      projectileSpeed: 640,
      attackShape: { type: "single" },
      effect: { type: "crit", chance: 0.2, multiplier: 1.75 },
      description: "Tung cú đấm siêu tốc đơn mục tiêu với tỷ lệ chí mạng bùng nổ.",
      upgradeTree: {
        branchA: {
          name: "Detroit Smash 100%",
          tiers: [
            {
              level: 2,
              name: "Shoot Style",
              cost: 80,
              desc: "+45% DMG, 35% chí mạng x2.1, +15% tốc đánh",
              mods: { damageMult: 1.45, fireRateMult: 1.15, effect: { type: "crit", chance: 0.35, multiplier: 2.1 } }
            },
            {
              level: 3,
              name: "United States Smash",
              cost: 145,
              desc: "+65% DMG, mỗi đòn thứ 3 gây Choáng 0.8s",
              mods: { damageMult: 1.65, rangeAdd: 15, effect: { type: "stunEvery", every: 3, duration: 0.8 } }
            }
          ]
        },
        branchB: {
          name: "Delaware Air Force",
          tiers: [
            {
              level: 2,
              name: "Sóng Áp Suất",
              cost: 85,
              desc: "Đổi sang Hình Chữ Nhật xuyên hàng (tầm +35)",
              mods: { damageMult: 1.3, rangeAdd: 35, attackShape: { type: "rect", rectWidth: 42 } }
            },
            {
              level: 3,
              name: "Hắc Tiên Xung Kích",
              cost: 155,
              desc: "Chữ Nhật rộng 64px, +55% DMG, làm chậm 35%",
              mods: { damageMult: 1.55, rangeAdd: 25, attackShape: { type: "rect", rectWidth: 64 }, effect: { type: "slow", ratio: 0.35, duration: 2.0 } }
            }
          ]
        }
      }
    },

    // === SR (4 characters) ===
    {
      id: "yuta",
      name: "Yuta Okkotsu",
      title: "Chú Ngôn & Rika",
      anime: "Jujutsu Kaisen",
      rarity: "SR",
      role: "Tia Chữ Nhật / Choáng",
      color: "#a855f7",
      accent: "#e9d5ff",
      badge: "YT",
      cost: 125,
      damage: 42,
      range: 195,
      fireRate: 1.05,
      damageType: "magic",
      splashRadius: 0,
      projectileSpeed: 580,
      attackShape: { type: "rect", rectWidth: 44 },
      effect: { type: "stunEvery", every: 3, duration: 0.65 },
      description: "Bắn tia chú lực Hình Chữ Nhật xuyên hàng. Mỗi đòn thứ 3 làm Choáng 0.65s.",
      upgradeTree: {
        branchA: {
          name: "Ái Quang Hủy Diệt",
          tiers: [
            {
              level: 2,
              name: "Thuần Ái Pháo",
              cost: 110,
              desc: "Tia rộng 62px, +45% DMG, tầm +25",
              mods: { damageMult: 1.45, rangeAdd: 25, attackShape: { type: "rect", rectWidth: 62 } }
            },
            {
              level: 3,
              name: "Rika Toàn Giải Phóng",
              cost: 185,
              desc: "Tia rộng 82px, +60% DMG, Choáng mỗi đòn thứ 2 (0.8s)",
              mods: { damageMult: 1.6, fireRateMult: 1.15, attackShape: { type: "rect", rectWidth: 82 }, effect: { type: "stunEvery", every: 2, duration: 0.8 } }
            }
          ]
        },
        branchB: {
          name: "Chân Ái Lãnh Địa",
          tiers: [
            {
              level: 2,
              name: "Chú Ngôn Diện Rộng",
              cost: 115,
              desc: "Đổi sang Full AoE, Choáng mỗi đòn thứ 2 (0.7s)",
              mods: { damageMult: 1.25, attackShape: { type: "full_aoe" }, effect: { type: "stunEvery", every: 2, duration: 0.7 } }
            },
            {
              level: 3,
              name: "Vạn Kiếm Phục Sao",
              cost: 190,
              desc: "Full AoE tầm +35, +50% DMG, +25% tốc đánh",
              mods: { damageMult: 1.5, fireRateMult: 1.25, rangeAdd: 35, attackShape: { type: "full_aoe" } }
            }
          ]
        }
      }
    },
    {
      id: "toji",
      name: "Toji Fushiguro",
      title: "Thiên Nghịch Mâu",
      anime: "Jujutsu Kaisen",
      rarity: "SR",
      role: "Sát thủ / Xuyên 100% giáp",
      color: "#64748b",
      accent: "#e2e8f0",
      badge: "TF",
      cost: 130,
      damage: 36,
      range: 150,
      fireRate: 1.85,
      damageType: "true",
      splashRadius: 0,
      projectileSpeed: 740,
      attackShape: { type: "single" },
      effect: { type: "highHpBonus", threshold: 0.6, bonusMultiplier: 1.35 },
      description: "Đòn đánh bỏ qua 100% giáp. Gây thêm +35% sát thương lên mục tiêu trên 60% HP.",
      upgradeTree: {
        branchA: {
          name: "Thiên Nghịch Tuyệt Sát",
          tiers: [
            {
              level: 2,
              name: "Ám Sát Thuật",
              cost: 115,
              desc: "+40% DMG, +25% tốc đánh, +55% DMG lên quái >50% HP",
              mods: { damageMult: 1.4, fireRateMult: 1.25, rangeAdd: 15, effect: { type: "highHpBonus", threshold: 0.5, bonusMultiplier: 1.55 } }
            },
            {
              level: 3,
              name: "Vô Lực Phá Giới",
              cost: 190,
              desc: "+55% DMG, +30% tốc đánh, +75% DMG lên quái >40% HP",
              mods: { damageMult: 1.55, fireRateMult: 1.3, rangeAdd: 20, effect: { type: "highHpBonus", threshold: 0.4, bonusMultiplier: 1.75 } }
            }
          ]
        },
        branchB: {
          name: "Du Vân Quét Sạch",
          tiers: [
            {
              level: 2,
              name: "Xích Thần Khí",
              cost: 120,
              desc: "Đổi sang AoE Hình Nón 85° sát thương chuẩn, tầm +25",
              mods: { damageMult: 1.3, rangeAdd: 25, attackShape: { type: "cone", coneAngle: 1.48 } }
            },
            {
              level: 3,
              name: "Cuồng Bạo Đặc Cấp",
              cost: 195,
              desc: "Nón 115° xuyên giáp, +55% DMG, tầm +25",
              mods: { damageMult: 1.55, rangeAdd: 25, attackShape: { type: "cone", coneAngle: 2.0 } }
            }
          ]
        }
      }
    },
    {
      id: "sasuke",
      name: "Sasuke Uchiha",
      title: "Chidori & Rinnegan",
      anime: "Naruto",
      rarity: "SR",
      role: "Tia Chữ Nhật / Khống chế",
      color: "#6366f1",
      accent: "#a5b4fc",
      badge: "SS",
      cost: 130,
      damage: 45,
      range: 190,
      fireRate: 1.05,
      damageType: "magic",
      splashRadius: 0,
      projectileSpeed: 640,
      attackShape: { type: "rect", rectWidth: 46 },
      effect: { type: "stunEvery", every: 4, duration: 0.7 },
      description: "Phóng Lôi Kiếm Chidori hình chữ nhật. Mỗi đòn thứ 4 làm tê liệt mục tiêu.",
      upgradeTree: {
        branchA: {
          name: "Lôi Thần: Kirin",
          tiers: [
            {
              level: 2,
              name: "Thiên Lôi Giáng Thế",
              cost: 120,
              desc: "Đổi sang AoE Nhỏ (95px) sấm sét, +45% DMG, Choáng mỗi đòn thứ 3",
              mods: { damageMult: 1.45, splashAdd: 95, attackShape: { type: "circle" }, effect: { type: "stunEvery", every: 3, duration: 0.8 } }
            },
            {
              level: 3,
              name: "Indra Chi Thỉ",
              cost: 195,
              desc: "Vùng nổ 125px, +60% DMG, sát thương chuẩn",
              mods: { damageMult: 1.6, splashAdd: 30, damageType: "true", attackShape: { type: "circle" } }
            }
          ]
        },
        branchB: {
          name: "Susanoo: Amaterasu",
          tiers: [
            {
              level: 2,
              name: "Hắc Viêm Quét Ngang",
              cost: 115,
              desc: "Đổi sang Hình Nón 90°, thiêu đốt Chảy Máu 22 DPS",
              mods: { damageMult: 1.3, rangeAdd: 15, attackShape: { type: "cone", coneAngle: 1.57 }, effect: { type: "bleed", dps: 22, duration: 3.8 } }
            },
            {
              level: 3,
              name: "Viêm Độn: Gia Cụ Thổ Mệnh",
              cost: 190,
              desc: "Nón 120°, +55% DMG, Chảy Máu 38 DPS",
              mods: { damageMult: 1.55, rangeAdd: 20, attackShape: { type: "cone", coneAngle: 2.1 }, effect: { type: "bleed", dps: 38, duration: 4.2 } }
            }
          ]
        }
      }
    },
    {
      id: "levi",
      name: "Levi Ackerman",
      title: "Vũ Điệu Đoạn Đầu",
      anime: "Attack on Titan",
      rarity: "SR",
      role: "Full AoE / Tốc đánh cao",
      color: "#14b8a6",
      accent: "#99f6e4",
      badge: "LV",
      cost: 135,
      damage: 30,
      range: 150,
      fireRate: 1.65,
      damageType: "physical",
      splashRadius: 0,
      projectileSpeed: 650,
      attackShape: { type: "full_aoe" },
      effect: { type: "crit", chance: 0.25, multiplier: 1.75 },
      description: "Xoay kiếm 360° Full AoE liên tục ở tốc độ cao với tỷ lệ chí mạng 25%.",
      upgradeTree: {
        branchA: {
          name: "Lốc Xoáy Ackerman",
          tiers: [
            {
              level: 2,
              name: "Bộ Cơ Động Siêu Thanh",
              cost: 120,
              desc: "Full AoE tầm +25, +35% DMG, +25% tốc đánh",
              mods: { damageMult: 1.35, fireRateMult: 1.25, rangeAdd: 25, attackShape: { type: "full_aoe" } }
            },
            {
              level: 3,
              name: "Chiến Binh Mạnh Nhất",
              cost: 195,
              desc: "Full AoE tầm +25, +55% DMG, 45% chí mạng x2.1",
              mods: { damageMult: 1.55, rangeAdd: 25, attackShape: { type: "full_aoe" }, effect: { type: "crit", chance: 0.45, multiplier: 2.1 } }
            }
          ]
        },
        branchB: {
          name: "Thương Sét (Thunder Spear)",
          tiers: [
            {
              level: 2,
              name: "Đầu Đạn Xuyên Giáp",
              cost: 125,
              desc: "Đổi sang AoE Nhỏ tầm xa (+55 tầm, nổ 90px), sát thương chuẩn",
              mods: { damageMult: 1.6, rangeAdd: 55, splashAdd: 90, damageType: "true", attackShape: { type: "circle" } }
            },
            {
              level: 3,
              name: "Mưa Thương Sét",
              cost: 200,
              desc: "Vùng nổ 120px sát thương chuẩn, +70% DMG",
              mods: { damageMult: 1.7, splashAdd: 30, damageType: "true", attackShape: { type: "circle" } }
            }
          ]
        }
      }
    },

    // === SSR (4 characters) ===
    {
      id: "sukuna",
      name: "Ryomen Sukuna",
      title: "Phục Ma Ngự Trù Tử",
      anime: "Jujutsu Kaisen",
      rarity: "SSR",
      role: "Full AoE / Hủy diệt",
      color: "#dc2626",
      accent: "#fecaca",
      badge: "SK",
      cost: 155,
      damage: 44,
      range: 170,
      fireRate: 1.0,
      damageType: "physical",
      splashRadius: 0,
      projectileSpeed: 640,
      attackShape: { type: "full_aoe" },
      effect: { type: "bleed", dps: 18, duration: 3.5 },
      description: "Chém Full AoE toàn bộ chú linh trong tầm và gây Chảy Máu nặng.",
      upgradeTree: {
        branchA: {
          name: "Phục Ma Bất Đóng Khung",
          tiers: [
            {
              level: 2,
              name: "Bát - Giải Liên Trảm",
              cost: 140,
              desc: "Full AoE tầm +35, +45% DMG, Chảy Máu 28 DPS",
              mods: { damageMult: 1.45, rangeAdd: 35, attackShape: { type: "full_aoe" }, effect: { type: "bleed", dps: 28, duration: 4.0 } }
            },
            {
              level: 3,
              name: "Vua Nguyền Rủa",
              cost: 220,
              desc: "Full AoE tầm +45, sát thương chuẩn, +60% DMG, 42 DPS",
              mods: { damageMult: 1.6, rangeAdd: 45, damageType: "true", attackShape: { type: "full_aoe" }, effect: { type: "bleed", dps: 42, duration: 4.5 } }
            }
          ]
        },
        branchB: {
          name: "Thần Hỏa: Khai (Fuga)",
          tiers: [
            {
              level: 2,
              name: "Mũi Tên Lửa Bộc Phát",
              cost: 145,
              desc: "Đổi sang cầu lửa AoE Nhỏ (115px), +75% DMG",
              mods: { damageMult: 1.75, rangeAdd: 25, splashAdd: 115, damageType: "magic", attackShape: { type: "circle" } }
            },
            {
              level: 3,
              name: "Hỏa Ngục Thiêu Rụi",
              cost: 230,
              desc: "Vùng nổ 150px, +85% DMG, sát thương chuẩn",
              mods: { damageMult: 1.85, splashAdd: 35, damageType: "true", attackShape: { type: "circle" } }
            }
          ]
        }
      }
    },
    {
      id: "gojo",
      name: "Satoru Gojo",
      title: "Hư Thức: Tử (Hollow Purple)",
      anime: "Jujutsu Kaisen",
      rarity: "SSR",
      role: "Tia Chữ Nhật / Thần cấp",
      color: "#6366f1",
      accent: "#c7d2fe",
      badge: "GJ",
      cost: 180,
      damage: 64,
      range: 225,
      fireRate: 0.85,
      damageType: "true",
      splashRadius: 0,
      projectileSpeed: 540,
      attackShape: { type: "rect", rectWidth: 64 },
      effect: { type: "slow", ratio: 0.5, duration: 2.5 },
      description: "Phóng Tử cầu theo đường Chữ Nhật rộng xuyên giáp và làm chậm 50%.",
      upgradeTree: {
        branchA: {
          name: "Hư Thức: Tử 200%",
          tiers: [
            {
              level: 2,
              name: "Thương & Hách Cộng Hưởng",
              cost: 160,
              desc: "Tia Chữ Nhật rộng 88px, +50% DMG, tầm +30",
              mods: { damageMult: 1.5, rangeAdd: 30, attackShape: { type: "rect", rectWidth: 88 } }
            },
            {
              level: 3,
              name: "Hư Thức Tuyệt Đối",
              cost: 250,
              desc: "Tia rộng 112px, +75% DMG, +20% tốc đánh",
              mods: { damageMult: 1.75, fireRateMult: 1.2, rangeAdd: 35, attackShape: { type: "rect", rectWidth: 112 } }
            }
          ]
        },
        branchB: {
          name: "Vô Lượng Không Xứ",
          tiers: [
            {
              level: 2,
              name: "Vô Hạ Hạn Áp Chế",
              cost: 165,
              desc: "Đổi sang Full AoE, làm chậm 60% toàn vùng",
              mods: { damageMult: 1.25, rangeAdd: 20, attackShape: { type: "full_aoe" }, effect: { type: "slow", ratio: 0.6, duration: 2.8 } }
            },
            {
              level: 3,
              name: "0.2 Giây Vô Lượng",
              cost: 260,
              desc: "Full AoE tầm +40, +55% DMG, mỗi đòn thứ 2 Choáng 1.1s",
              mods: { damageMult: 1.55, rangeAdd: 40, attackShape: { type: "full_aoe" }, effect: { type: "stunEvery", every: 2, duration: 1.1 } }
            }
          ]
        }
      }
    },
    {
      id: "luffy",
      name: "Monkey D. Luffy",
      title: "Gear 5: Thần Mặt Trời Nika",
      anime: "One Piece",
      rarity: "SSR",
      role: "AoE Nhỏ / Khống chế diện rộng",
      color: "#f43f5e",
      accent: "#fecdd3",
      badge: "LF",
      cost: 165,
      damage: 54,
      range: 185,
      fireRate: 0.95,
      damageType: "physical",
      splashRadius: 92,
      projectileSpeed: 540,
      attackShape: { type: "circle" },
      effect: { type: "stunEvery", every: 3, duration: 0.8 },
      description: "Giáng cú đấm khổng lồ AoE Nhỏ làm rung chuyển mặt đất và Choáng theo chu kỳ.",
      upgradeTree: {
        branchA: {
          name: "Nhịp Trống Giải Phóng",
          tiers: [
            {
              level: 2,
              name: "Kaminari Sấm Sét",
              cost: 145,
              desc: "Đổi sang Full AoE, làm chậm 45%, Choáng mỗi đòn thứ 2",
              mods: { damageMult: 1.35, rangeAdd: 25, attackShape: { type: "full_aoe" }, effect: { type: "stunEvery", every: 2, duration: 0.85 } }
            },
            {
              level: 3,
              name: "Tự Do Tuyệt Đối",
              cost: 235,
              desc: "Full AoE tầm +35, +55% DMG, +20% tốc đánh",
              mods: { damageMult: 1.55, fireRateMult: 1.2, rangeAdd: 35, attackShape: { type: "full_aoe" } }
            }
          ]
        },
        branchB: {
          name: "Bajrang Gun",
          tiers: [
            {
              level: 2,
              name: "Haki Bá Vương Bộc Phát",
              cost: 150,
              desc: "Vùng nổ 125px, +65% DMG, sát thương chuẩn",
              mods: { damageMult: 1.65, splashAdd: 33, damageType: "true", attackShape: { type: "circle" } }
            },
            {
              level: 3,
              name: "Cú Đấm Xuyên Đảo",
              cost: 245,
              desc: "Vùng nổ 160px, +85% DMG, sát thương chuẩn",
              mods: { damageMult: 1.85, splashAdd: 35, damageType: "true", attackShape: { type: "circle" } }
            }
          ]
        }
      }
    },
    {
      id: "goku",
      name: "Son Goku",
      title: "Bản Năng Vô Cực",
      anime: "Dragon Ball",
      rarity: "SSR",
      role: "Siêu Tia Chữ Nhật / Sát thương chuẩn",
      color: "#0ea5e9",
      accent: "#e0f2fe",
      badge: "GK",
      cost: 185,
      damage: 68,
      range: 230,
      fireRate: 0.9,
      damageType: "true",
      splashRadius: 0,
      projectileSpeed: 760,
      attackShape: { type: "rect", rectWidth: 68 },
      effect: { type: "crit", chance: 0.25, multiplier: 1.9 },
      description: "Bắn Kamehameha Bản Năng Vô Cực theo Hình Chữ Nhật xuyên 100% giáp.",
      upgradeTree: {
        branchA: {
          name: "Siêu Kamehameha",
          tiers: [
            {
              level: 2,
              name: "Chưởng Lực Hủy Diệt",
              cost: 165,
              desc: "Tia Chữ Nhật rộng 95px, +50% DMG, tầm +35",
              mods: { damageMult: 1.5, rangeAdd: 35, attackShape: { type: "rect", rectWidth: 95 } }
            },
            {
              level: 3,
              name: "Ánh Sáng Toàn Vũ Trụ",
              cost: 260,
              desc: "Tia rộng 125px, +75% DMG, 40% chí mạng x2.2",
              mods: { damageMult: 1.75, rangeAdd: 35, attackShape: { type: "rect", rectWidth: 125 }, effect: { type: "crit", chance: 0.4, multiplier: 2.2 } }
            }
          ]
        },
        branchB: {
          name: "Vô Cực Tốc Độ",
          tiers: [
            {
              level: 2,
              name: "Liên Hoàn Dịch Chuyển",
              cost: 160,
              desc: "Đổi sang Đơn mục tiêu tốc bắn +75%, 50% chí mạng x2.2",
              mods: { damageMult: 1.25, fireRateMult: 1.75, attackShape: { type: "single" }, effect: { type: "crit", chance: 0.5, multiplier: 2.2 } }
            },
            {
              level: 3,
              name: "Thần Lực Tuyệt Đỉnh",
              cost: 255,
              desc: "+60% DMG, +35% tốc đánh, 65% chí mạng x2.5",
              mods: { damageMult: 1.6, fireRateMult: 1.35, attackShape: { type: "single" }, effect: { type: "crit", chance: 0.65, multiplier: 2.5 } }
            }
          ]
        }
      }
    }
  ];

  const TOWER_MAP = {};
  for (const tower of ALL_TOWERS) {
    TOWER_MAP[tower.id] = tower;
  }

  AD.SHAPE_META = SHAPE_META;
  AD.RARITY_META = RARITY_META;
  AD.ALL_TOWERS = ALL_TOWERS;
  AD.TOWER_MAP = TOWER_MAP;
})(window.AD = window.AD || {});
