// Projectile Entity Class
(function (AD) {
  class Projectile {
    constructor(opts) {
      this.x = opts.x;
      this.y = opts.y;
      this.target = opts.target;
      this.lastX = opts.target ? opts.target.x : opts.x;
      this.lastY = opts.target ? opts.target.y : opts.y;
      this.speed = opts.speed || 540;
      this.damage = opts.damage;
      this.damageType = opts.damageType || "physical";
      this.splashRadius = opts.splashRadius || 0;
      this.color = opts.color || "#f8fafc";
      this.accent = opts.accent || "#ffffff";
      this.effect = opts.effect || { type: "none" };
      this.triggerStun = Boolean(opts.triggerStun);
      this.radius = this.splashRadius > 0 ? 7 : 5;
      this.dead = false;
    }

    update(dt, state) {
      if (this.dead) return;

      if (this.target && !this.target.dead && !this.target.reachedEnd) {
        this.lastX = this.target.x;
        this.lastY = this.target.y;
      }

      const dx = this.lastX - this.x;
      const dy = this.lastY - this.y;
      const dist = Math.hypot(dx, dy);
      const step = this.speed * dt;

      if (dist <= step + 4) {
        this.x = this.lastX;
        this.y = this.lastY;
        this.impact(state);
        this.dead = true;
      } else {
        this.x += (dx / dist) * step;
        this.y += (dy / dist) * step;
      }
    }

    applyTowerEffect(enemy, state) {
      let dmg = this.damage;
      let isCrit = false;

      if (this.effect.type === "crit") {
        if (Math.random() < this.effect.chance) {
          dmg = Math.round(dmg * this.effect.multiplier);
          isCrit = true;
        }
      } else if (this.effect.type === "highHpBonus") {
        if (enemy.hp / enemy.maxHp >= this.effect.threshold) {
          dmg = Math.round(dmg * this.effect.bonusMultiplier);
          isCrit = true;
        }
      }

      enemy.takeDamage(dmg, this.damageType, state, isCrit);

      if (enemy.dead) return;

      if (this.effect.type === "slow") {
        enemy.applySlow(this.effect.ratio, this.effect.duration);
      } else if (this.effect.type === "bleed") {
        enemy.applyBleed(this.effect.dps, this.effect.duration);
      }

      if (this.triggerStun && this.effect.type === "stunEvery") {
        enemy.applyStun(this.effect.duration);
      }
    }

    impact(state) {
      if (this.splashRadius > 0) {
        for (const enemy of state.enemies) {
          if (enemy.dead || enemy.reachedEnd) continue;
          const d = Math.hypot(enemy.x - this.x, enemy.y - this.y);
          if (d <= this.splashRadius + enemy.radius) {
            this.applyTowerEffect(enemy, state);
          }
        }
        state.spawnRingEffect(this.x, this.y, this.splashRadius, this.color);
      } else {
        if (this.target && !this.target.dead && !this.target.reachedEnd) {
          this.applyTowerEffect(this.target, state);
        }
        state.spawnRingEffect(this.x, this.y, 18, this.accent);
      }
    }

    draw(ctx) {
      if (this.dead) return;
      ctx.save();
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = this.accent;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  AD.Projectile = Projectile;
})(window.AD = window.AD || {});
