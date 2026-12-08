// Anime Character Tower Entity Class with Upgrade Trees & Attack Shape Rendering
(function (AD) {
  function normalizeAngleDiff(a, b) {
    let diff = a - b;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  class Tower {
    constructor(def, plot) {
      this.def = def;
      this.plot = plot;
      this.x = plot.x;
      this.y = plot.y;
      this.level = 1;
      this.maxLevel = 3;
      this.branch = null; // "branchA" | "branchB" | null
      this.appliedTiers = [];
      this.investedGold = def.cost;
      this.cooldown = 0;
      this.shotCount = 0;
      this.angle = 0;
      this.recoil = 0;
      this.lastTarget = null;
    }

    getDamage() {
      let dmg = this.def.damage;
      for (const tier of this.appliedTiers) {
        if (tier.mods && tier.mods.damageMult) {
          dmg *= tier.mods.damageMult;
        }
      }
      return Math.round(dmg);
    }

    getRange() {
      let range = this.def.range;
      for (const tier of this.appliedTiers) {
        if (tier.mods && tier.mods.rangeAdd) {
          range += tier.mods.rangeAdd;
        }
      }
      return Math.round(range);
    }

    getFireRate() {
      let rate = this.def.fireRate;
      for (const tier of this.appliedTiers) {
        if (tier.mods && tier.mods.fireRateMult) {
          rate *= tier.mods.fireRateMult;
        }
      }
      return Number(rate.toFixed(2));
    }

    getSplashRadius() {
      let splash = this.def.splashRadius || 0;
      for (const tier of this.appliedTiers) {
        if (tier.mods && tier.mods.splashAdd) {
          splash += tier.mods.splashAdd;
        }
      }
      return Math.round(splash);
    }

    getDamageType() {
      let type = this.def.damageType || "physical";
      for (const tier of this.appliedTiers) {
        if (tier.mods && tier.mods.damageType) {
          type = tier.mods.damageType;
        }
      }
      return type;
    }

    getAttackShape() {
      let shape = { ...(this.def.attackShape || { type: "single" }) };
      for (const tier of this.appliedTiers) {
        if (tier.mods && tier.mods.attackShape) {
          shape = { ...tier.mods.attackShape };
        }
      }
      return shape;
    }

    getEffect() {
      let eff = { ...(this.def.effect || { type: "none" }) };
      for (const tier of this.appliedTiers) {
        if (tier.mods && tier.mods.effect) {
          eff = { ...tier.mods.effect };
        }
      }
      return eff;
    }

    getNextUpgradeOptions() {
      if (this.level >= this.maxLevel || !this.def.upgradeTree) return [];
      const tree = this.def.upgradeTree;
      if (this.level === 1) {
        return [
          { branchKey: "branchA", branchName: tree.branchA.name, tier: tree.branchA.tiers[0] },
          { branchKey: "branchB", branchName: tree.branchB.name, tier: tree.branchB.tiers[0] }
        ];
      }
      if (this.level === 2 && this.branch && tree[this.branch]) {
        return [
          { branchKey: this.branch, branchName: tree[this.branch].name, tier: tree[this.branch].tiers[1] }
        ];
      }
      return [];
    }

    getSellValue() {
      return Math.round(this.investedGold * 0.7);
    }

    upgrade(branchKey) {
      const options = this.getNextUpgradeOptions();
      const chosen = options.find((opt) => opt.branchKey === branchKey);
      if (!chosen) return false;
      this.branch = branchKey;
      this.appliedTiers.push(chosen.tier);
      this.level += 1;
      this.investedGold += chosen.tier.cost;
      return true;
    }

    findTarget(enemies) {
      const range = this.getRange();
      let best = null;
      let bestProgress = -1;

      for (const enemy of enemies) {
        if (enemy.dead || enemy.reachedEnd) continue;
        const dist = Math.hypot(enemy.x - this.x, enemy.y - this.y);
        if (dist <= range + enemy.radius * 0.5 && enemy.progress > bestProgress) {
          bestProgress = enemy.progress;
          best = enemy;
        }
      }
      return best;
    }

    applyDirectHit(enemy, state, triggerStun) {
      let dmg = this.getDamage();
      let isCrit = false;
      const effect = this.getEffect();

      if (effect.type === "crit") {
        if (Math.random() < effect.chance) {
          dmg = Math.round(dmg * effect.multiplier);
          isCrit = true;
        }
      } else if (effect.type === "highHpBonus") {
        if (enemy.hp / enemy.maxHp >= effect.threshold) {
          dmg = Math.round(dmg * effect.bonusMultiplier);
          isCrit = true;
        }
      }

      enemy.takeDamage(dmg, this.getDamageType(), state, isCrit);
      if (enemy.dead) return;

      if (effect.type === "slow") {
        enemy.applySlow(effect.ratio, effect.duration);
      } else if (effect.type === "bleed") {
        enemy.applyBleed(effect.dps, effect.duration);
      }

      if (triggerStun && effect.type === "stunEvery") {
        enemy.applyStun(effect.duration);
      }
    }

    executeShapeAttack(shape, range, triggerStun, state) {
      const enemies = state.enemies;
      if (shape.type === "full_aoe") {
        for (const enemy of enemies) {
          if (enemy.dead || enemy.reachedEnd) continue;
          if (Math.hypot(enemy.x - this.x, enemy.y - this.y) <= range + enemy.radius) {
            this.applyDirectHit(enemy, state, triggerStun);
          }
        }
        state.spawnShapeEffect({
          type: "full_aoe",
          x: this.x,
          y: this.y,
          range,
          color: this.def.color
        });
        return;
      }

      if (shape.type === "cone") {
        const halfAngle = (shape.coneAngle || 1.2) / 2;
        for (const enemy of enemies) {
          if (enemy.dead || enemy.reachedEnd) continue;
          const dx = enemy.x - this.x;
          const dy = enemy.y - this.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= range + enemy.radius) {
            const ang = Math.atan2(dy, dx);
            if (Math.abs(normalizeAngleDiff(ang, this.angle)) <= halfAngle + 0.12) {
              this.applyDirectHit(enemy, state, triggerStun);
            }
          }
        }
        state.spawnShapeEffect({
          type: "cone",
          x: this.x,
          y: this.y,
          range,
          angle: this.angle,
          coneAngle: shape.coneAngle || 1.2,
          color: this.def.color
        });
        return;
      }

      if (shape.type === "rect") {
        const halfW = (shape.rectWidth || 44) / 2;
        const cosA = Math.cos(this.angle);
        const sinA = Math.sin(this.angle);
        for (const enemy of enemies) {
          if (enemy.dead || enemy.reachedEnd) continue;
          const dx = enemy.x - this.x;
          const dy = enemy.y - this.y;
          const along = dx * cosA + dy * sinA;
          const perp = Math.abs(-dx * sinA + dy * cosA);
          if (along >= -enemy.radius && along <= range + enemy.radius && perp <= halfW + enemy.radius) {
            this.applyDirectHit(enemy, state, triggerStun);
          }
        }
        state.spawnShapeEffect({
          type: "rect",
          x: this.x,
          y: this.y,
          range,
          angle: this.angle,
          rectWidth: shape.rectWidth || 44,
          color: this.def.color
        });
      }
    }

    update(dt, state) {
      if (this.recoil > 0) this.recoil = Math.max(0, this.recoil - dt * 5);
      if (this.cooldown > 0) {
        this.cooldown -= dt;
      }

      if (this.cooldown <= 0) {
        const target = this.findTarget(state.enemies);
        this.lastTarget = target;
        if (target) {
          this.angle = Math.atan2(target.y - this.y, target.x - this.x);
          this.shotCount += 1;
          this.recoil = 1;
          this.cooldown = 1 / this.getFireRate();

          const effect = this.getEffect();
          const triggerStun = effect.type === "stunEvery" && this.shotCount % effect.every === 0;
          const shape = this.getAttackShape();
          const range = this.getRange();

          if (shape.type === "full_aoe" || shape.type === "cone" || shape.type === "rect") {
            this.executeShapeAttack(shape, range, triggerStun, state);
          } else {
            state.projectiles.push(
              new AD.Projectile({
                x: this.x + Math.cos(this.angle) * 16,
                y: this.y + Math.sin(this.angle) * 16,
                target,
                speed: this.def.projectileSpeed || 540,
                damage: this.getDamage(),
                damageType: this.getDamageType(),
                splashRadius: shape.type === "circle" ? Math.max(24, this.getSplashRadius()) : 0,
                color: this.def.color,
                accent: this.def.accent,
                effect,
                triggerStun
              })
            );
          }
        }
      }
    }

    static drawShapePreview(ctx, x, y, range, shape, splashRadius, color, angle = 0, targetPos = null) {
      const shapeType = shape ? shape.type : "single";
      ctx.save();

      // Base outer range boundary
      ctx.fillStyle = "rgba(99, 102, 241, 0.08)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(x, y, range, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      if (shapeType === "full_aoe") {
        ctx.fillStyle = `${color}2b`;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(x, y, range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = `${color}88`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(x, y, range * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shapeType === "cone") {
        const coneAngle = shape.coneAngle || 1.25;
        const start = angle - coneAngle / 2;
        const end = angle + coneAngle / 2;
        ctx.fillStyle = `${color}36`;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.arc(x, y, range, start, end);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (shapeType === "rect") {
        const rectW = shape.rectWidth || 44;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillStyle = `${color}36`;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.rect(0, -rectW / 2, range, rectW);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (shapeType === "circle") {
        const r = Math.max(24, splashRadius || 40);
        const cx = targetPos ? targetPos.x : x + Math.cos(angle) * Math.min(range * 0.6, 95);
        const cy = targetPos ? targetPos.y : y + Math.sin(angle) * Math.min(range * 0.6, 95);

        ctx.strokeStyle = `${color}88`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = `${color}38`;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // single target crosshair
        const tx = targetPos ? targetPos.x : x + Math.cos(angle) * Math.min(range * 0.65, 95);
        const ty = targetPos ? targetPos.y : y + Math.sin(angle) * Math.min(range * 0.65, 95);

        ctx.strokeStyle = `${color}aa`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx, ty, 12, 0, Math.PI * 2);
        ctx.moveTo(tx - 16, ty);
        ctx.lineTo(tx + 16, ty);
        ctx.moveTo(tx, ty - 16);
        ctx.lineTo(tx, ty + 16);
        ctx.stroke();
      }

      ctx.restore();
    }

    draw(ctx, isSelected = false) {
      if (isSelected) {
        const targetPos =
          this.lastTarget && !this.lastTarget.dead && !this.lastTarget.reachedEnd
            ? { x: this.lastTarget.x, y: this.lastTarget.y }
            : null;
        Tower.drawShapePreview(
          ctx,
          this.x,
          this.y,
          this.getRange(),
          this.getAttackShape(),
          this.getSplashRadius(),
          this.def.color,
          this.angle,
          targetPos
        );
      }

      ctx.save();
      ctx.translate(this.x, this.y);

      // Pedestal
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = this.branch === "branchA" ? "#facc15" : this.branch === "branchB" ? "#38bdf8" : "#475569";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Character Aura Ring
      const scale = 1 + this.recoil * 0.08;
      ctx.scale(scale, scale);

      ctx.fillStyle = this.def.color;
      ctx.strokeStyle = this.def.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Aim Direction Pointer
      ctx.fillStyle = this.def.accent;
      ctx.beginPath();
      ctx.arc(Math.cos(this.angle) * 17, Math.sin(this.angle) * 17, 4, 0, Math.PI * 2);
      ctx.fill();

      // Character Badge Initials
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.def.badge, 0, 1);

      // Level Stars
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 10px sans-serif";
      ctx.fillText("★".repeat(this.level), 0, -27);

      ctx.restore();
    }
  }

  AD.Tower = Tower;
})(window.AD = window.AD || {});
