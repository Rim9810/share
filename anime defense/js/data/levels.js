// Levels Definition & Theme Palettes (1200 x 680 logical canvas coordinates)
(function (AD) {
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

  const LEVELS = [
    {
      id: 1,
      name: "Học Viện Chú Thuật",
      subtitle: "Cổng Rừng Chú Linh",
      theme: "forest",
      startGold: 260,
      startLives: 20,
      firstClearGems: 70,
      replayGems: 25,
      description: "Tuyến đường uốn lượn qua khuôn viên rừng rậm. Lý tưởng để làm quen đội hình 4 nhân vật.",
      path: [
        { x: -30, y: 170 },
        { x: 260, y: 170 },
        { x: 260, y: 470 },
        { x: 590, y: 470 },
        { x: 590, y: 210 },
        { x: 930, y: 210 },
        { x: 930, y: 440 },
        { x: 1230, y: 440 }
      ],
      buildPlots: [
        { id: 0, x: 165, y: 255 },
        { id: 1, x: 350, y: 155 },
        { id: 2, x: 355, y: 375 },
        { id: 3, x: 495, y: 380 },
        { id: 4, x: 685, y: 300 },
        { id: 5, x: 780, y: 125 },
        { id: 6, x: 840, y: 315 },
        { id: 7, x: 1030, y: 350 }
      ],
      waves: [
        [{ type: "curse_grunt", count: 7, interval: 1.15 }],
        [
          { type: "curse_grunt", count: 8, interval: 1.0 },
          { type: "curse_fly", count: 5, interval: 0.75, delay: 2.0 }
        ],
        [
          { type: "curse_fly", count: 10, interval: 0.65 },
          { type: "armored_oni", count: 3, interval: 2.0, delay: 1.5 }
        ],
        [
          { type: "curse_grunt", count: 10, interval: 0.8 },
          { type: "shadow_ninja", count: 6, interval: 0.85, delay: 1.5 },
          { type: "armored_oni", count: 4, interval: 1.7, delay: 2.0 }
        ],
        [
          { type: "armored_oni", count: 5, interval: 1.5 },
          { type: "special_grade", count: 2, interval: 3.5, delay: 2.0 },
          { type: "curse_fly", count: 10, interval: 0.55, delay: 1.0 }
        ]
      ]
    },
    {
      id: 2,
      name: "Đèo Tuyết Shibuya",
      subtitle: "Hành Lang Băng Giá",
      theme: "snow",
      startGold: 300,
      startLives: 20,
      firstClearGems: 90,
      replayGems: 35,
      description: "Đường vòng chữ S dài kèm nhiều khúc cua gắt. Tận dụng làm chậm và AoE ở tâm bản đồ.",
      path: [
        { x: -30, y: 520 },
        { x: 240, y: 520 },
        { x: 240, y: 160 },
        { x: 600, y: 160 },
        { x: 600, y: 510 },
        { x: 960, y: 510 },
        { x: 960, y: 200 },
        { x: 1230, y: 200 }
      ],
      buildPlots: [
        { id: 0, x: 145, y: 425 },
        { id: 1, x: 145, y: 240 },
        { id: 2, x: 335, y: 255 },
        { id: 3, x: 485, y: 255 },
        { id: 4, x: 495, y: 420 },
        { id: 5, x: 700, y: 415 },
        { id: 6, x: 860, y: 415 },
        { id: 7, x: 860, y: 245 },
        { id: 8, x: 1065, y: 295 }
      ],
      waves: [
        [
          { type: "curse_fly", count: 10, interval: 0.7 },
          { type: "curse_grunt", count: 6, interval: 1.0, delay: 1.0 }
        ],
        [
          { type: "shadow_ninja", count: 8, interval: 0.75 },
          { type: "armored_oni", count: 4, interval: 1.8, delay: 1.5 }
        ],
        [
          { type: "curse_grunt", count: 14, interval: 0.65 },
          { type: "special_grade", count: 2, interval: 3.0, delay: 2.0 }
        ],
        [
          { type: "armored_oni", count: 7, interval: 1.3 },
          { type: "shadow_ninja", count: 10, interval: 0.6, delay: 1.5 }
        ],
        [
          { type: "special_grade", count: 4, interval: 2.4 },
          { type: "curse_fly", count: 14, interval: 0.5, delay: 1.0 }
        ],
        [
          { type: "armored_oni", count: 8, interval: 1.2 },
          { type: "special_grade", count: 5, interval: 2.0, delay: 2.0 },
          { type: "shadow_ninja", count: 12, interval: 0.55, delay: 1.0 }
        ]
      ]
    },
    {
      id: 3,
      name: "Thung Lũng Tận Cùng",
      subtitle: "Hẻm Núi Song Thác",
      theme: "canyon",
      startGold: 340,
      startLives: 20,
      firstClearGems: 110,
      replayGems: 45,
      description: "Đoạn đường chéo xuyên hẻm núi có nhịp quái dồn dập. Cần kết hợp xuyên giáp và sát thương diện rộng.",
      path: [
        { x: -30, y: 130 },
        { x: 420, y: 130 },
        { x: 420, y: 350 },
        { x: 180, y: 350 },
        { x: 180, y: 550 },
        { x: 760, y: 550 },
        { x: 760, y: 220 },
        { x: 1050, y: 220 },
        { x: 1050, y: 490 },
        { x: 1230, y: 490 }
      ],
      buildPlots: [
        { id: 0, x: 250, y: 220 },
        { id: 1, x: 515, y: 225 },
        { id: 2, x: 300, y: 445 },
        { id: 3, x: 520, y: 445 },
        { id: 4, x: 660, y: 445 },
        { id: 5, x: 660, y: 280 },
        { id: 6, x: 860, y: 315 },
        { id: 7, x: 960, y: 130 },
        { id: 8, x: 955, y: 410 },
        { id: 9, x: 1140, y: 380 }
      ],
      waves: [
        [
          { type: "curse_grunt", count: 12, interval: 0.8 },
          { type: "shadow_ninja", count: 6, interval: 0.7, delay: 1.5 }
        ],
        [
          { type: "armored_oni", count: 6, interval: 1.4 },
          { type: "curse_fly", count: 12, interval: 0.55, delay: 1.0 }
        ],
        [
          { type: "special_grade", count: 3, interval: 2.5 },
          { type: "shadow_ninja", count: 10, interval: 0.65, delay: 1.5 }
        ],
        [
          { type: "armored_oni", count: 9, interval: 1.2 },
          { type: "special_grade", count: 4, interval: 2.2, delay: 1.5 }
        ],
        [
          { type: "curse_fly", count: 18, interval: 0.45 },
          { type: "shadow_ninja", count: 12, interval: 0.5, delay: 1.5 },
          { type: "special_grade", count: 4, interval: 2.0, delay: 1.5 }
        ],
        [
          { type: "special_grade", count: 6, interval: 1.8 },
          { type: "armored_oni", count: 10, interval: 1.1, delay: 1.5 }
        ],
        [
          { type: "mahoraga_boss", count: 1, interval: 1.0 },
          { type: "special_grade", count: 5, interval: 2.0, delay: 2.5 },
          { type: "shadow_ninja", count: 12, interval: 0.5, delay: 2.0 }
        ]
      ]
    },
    {
      id: 4,
      name: "Lãnh Địa Hắc Ám",
      subtitle: "Phục Ma Điện Tối Thượng",
      theme: "shrine",
      startGold: 400,
      startLives: 20,
      firstClearGems: 150,
      replayGems: 60,
      description: "Trận chiến cuối cùng chống lại đại quân Chú Linh Đặc Cấp và Ma Hư La. Tối ưu nâng cấp tháp lên cấp 3.",
      path: [
        { x: -30, y: 340 },
        { x: 200, y: 340 },
        { x: 200, y: 145 },
        { x: 540, y: 145 },
        { x: 540, y: 535 },
        { x: 860, y: 535 },
        { x: 860, y: 185 },
        { x: 1080, y: 185 },
        { x: 1080, y: 375 },
        { x: 1230, y: 375 }
      ],
      buildPlots: [
        { id: 0, x: 115, y: 245 },
        { id: 1, x: 295, y: 240 },
        { id: 2, x: 445, y: 240 },
        { id: 3, x: 445, y: 430 },
        { id: 4, x: 645, y: 255 },
        { id: 5, x: 645, y: 440 },
        { id: 6, x: 765, y: 440 },
        { id: 7, x: 765, y: 255 },
        { id: 8, x: 965, y: 285 },
        { id: 9, x: 965, y: 445 }
      ],
      waves: [
        [
          { type: "shadow_ninja", count: 10, interval: 0.65 },
          { type: "armored_oni", count: 5, interval: 1.4, delay: 1.0 }
        ],
        [
          { type: "curse_fly", count: 16, interval: 0.45 },
          { type: "special_grade", count: 4, interval: 2.2, delay: 1.5 }
        ],
        [
          { type: "armored_oni", count: 10, interval: 1.1 },
          { type: "shadow_ninja", count: 12, interval: 0.55, delay: 1.5 }
        ],
        [
          { type: "special_grade", count: 6, interval: 1.8 },
          { type: "curse_grunt", count: 16, interval: 0.5, delay: 1.0 }
        ],
        [
          { type: "mahoraga_boss", count: 1, interval: 1.0 },
          { type: "armored_oni", count: 8, interval: 1.2, delay: 2.0 }
        ],
        [
          { type: "special_grade", count: 8, interval: 1.5 },
          { type: "shadow_ninja", count: 16, interval: 0.45, delay: 1.5 }
        ],
        [
          { type: "mahoraga_boss", count: 1, interval: 1.0 },
          { type: "special_grade", count: 6, interval: 1.6, delay: 2.0 },
          { type: "curse_fly", count: 20, interval: 0.4, delay: 1.5 }
        ],
        [
          { type: "mahoraga_boss", count: 2, interval: 5.5 },
          { type: "special_grade", count: 8, interval: 1.4, delay: 2.5 },
          { type: "armored_oni", count: 10, interval: 1.0, delay: 1.5 }
        ]
      ]
    }
  ];

  AD.THEME_PALETTES = THEME_PALETTES;
  AD.LEVELS = LEVELS;
})(window.AD = window.AD || {});
