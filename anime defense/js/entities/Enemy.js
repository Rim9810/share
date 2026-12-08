// Enemy Entity Class
(function (AD) {
  class Enemy {
    constructor(def, path, hpMultiplier = 1) {
      this.def = def;
      this.path = path;
      this.waypointIndex = 1;
      this.x = path[0].x;
      this.y = path[0].y;
      this.maxHp = Math.round(def.maxHp * hpMultiplier);
      this.hp = this.maxHp;
      this.baseSpeed = def.speed;
      this.armor = def.armor || 0;
      this.magicResist = def.magicResist || 0;
      this.reward = def.reward;
      this.lifePenalty = def.lifePenalty || 1;
      this.radius = def.radius || 16;
      this.progress = 0;

      // Status effects
      this.slowTimer = 0;
      this.slowRatio = 0;
      this.stunTimer = 0;
      this.bleedTimer = 0;
      this.bleedDps = 0;
      this.bleedTickAccum = 0;

      this.dead = false;
      this.reachedEnd = false;
      this.hitFlash = 0;
    }

    applySlow(ratio, duration) {
      if (ratio >= this.slowRatio || this.slowTimer <= 0) {
        this.slowRatio = Math.max(this.slowRatio, ratio);
        this.slowTimer = Math.max(this.slowTimer, duration);
      } else {
        this.slowTimer = Math.max(this.slowTimer, duration * 0.5);
      }
    }

    applyStun(duration) {
      const actual = this.def.isBoss ? duration * 0.45 : duration;
      this.stunTimer = Math.max(this.stunTimer, actual);
    }

    applyBleed(dps, duration) {
      this.bleedDps = Math.max(this.bleedDps, dps);
      this.bleedTimer = Math.max(this.bleedTimer, duration);
    }

    takeDamage(rawAmount, damageType = "physical", state = null, isCrit = false) {
      if (this.dead || this.reachedEnd) return 0;

      let multiplier = 1;
      if (damageType === "physical") {
        multiplier = 1 - this.armor;
      } else if (damageType === "magic") {
        multiplier = 1 - this.magicResist;
      } else if (damageType === "true") {
        multiplier = 1;
      }

      const finalDamage = Math.max(1, Math.round(rawAmount * multiplier));
      this.hp -= finalDamage;
      this.hitFlash = 0.12;

      if (state && typeof state.spawnFloatingText === "function") {
        state.spawnFloatingText(
          this.x + (Math.random() - 0.5) * 14,
          this.y - this.radius - 6,
          isCrit ? `${finalDamage}!` : `${finalDamage}`,
          isCrit ? "#facc15" : (damageType === "true" ? "#c084fc" : "#f8fafc"),
          isCrit ? 15 : 12
        );
      }

      if (this.hp <= 0) {
        this.hp = 0;
        this.dead = true;
      }
      return finalDamage;
    }

    update(dt, state) {
      if (this.dead || this.reachedEnd) return;

      if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);

      // Handle Bleed DoT
      if (this.bleedTimer > 0) {
        this.bleedTimer -= dt;
        this.bleedTickAccum += dt;
        if (this.bleedTickAccum >= 0.5) {
          this.bleedTickAccum -= 0.5;
          this.takeDamage(this.bleedDps * 0.5, "true", state, false);
          if (this.dead) return;
        }
        if (this.bleedTimer <= 0) {
          this.bleedDps = 0;
        }
      }

      // Handle Stun
      if (this.stunTimer > 0) {
        this.stunTimer -= dt;
        return;
      }

      // Handle Slow
      let speedMod = 1;
      if (this.slowTimer > 0) {
        this.slowTimer -= dt;
        speedMod = Math.max(0.25, 1 - this.slowRatio);
        if (this.slowTimer <= 0) {
          this.slowRatio = 0;
        }
      }

      const moveDist = this.baseSpeed * speedMod * dt;
      let remaining = moveDist;

      while (remaining > 0 && this.waypointIndex < this.path.length) {
        const target = this.path[this.waypointIndex];
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= remaining) {
          this.x = target.x;
          this.y = target.y;
          this.progress += dist;
          remaining -= dist;
          this.waypointIndex++;
        } else {
          this.x += (dx / dist) * remaining;
          this.y += (dy / dist) * remaining;
          this.progress += remaining;
          remaining = 0;
        }
      }

      if (this.waypointIndex >= this.path.length) {
        this.reachedEnd = true;
      }
    }

    draw(ctx) {
      if (this.dead || this.reachedEnd) return;

      ctx.save();
      ctx.translate(this.x, this.y);

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(0, this.radius * 0.72, this.radius * 0.9, this.radius * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Boss aura
      if (this.def.isBoss) {
        ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Body
      ctx.fillStyle = this.hitFlash > 0 ? "#ffffff" : this.def.color;
      ctx.strokeStyle = this.def.outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cursed Eyes
      ctx.fillStyle = this.stunTimer > 0 ? "#fde047" : "#0f172a";
      ctx.beginPath();
      ctx.arc(-this.radius * 0.32, -this.radius * 0.15, Math.max(2.2, this.radius * 0.16), 0, Math.PI * 2);
      ctx.arc(this.radius * 0.32, -this.radius * 0.15, Math.max(2.2, this.radius * 0.16), 0, Math.PI * 2);
      ctx.fill();

      // Status rings
      if (this.slowTimer > 0) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (this.bleedTimer > 0) {
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (this.stunTimer > 0) {
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⚡", 0, -this.radius - 12);
      }

      // Health bar
      const barW = Math.max(30, this.radius * 2.1);
      const barH = 5;
      const barX = -barW / 2;
      const barY = -this.radius - 11;
      const ratio = Math.max(0, this.hp / this.maxHp);

      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
      ctx.fillStyle = ratio > 0.5 ? "#22c55e" : ratio > 0.25 ? "#f59e0b" : "#ef4444";
      ctx.fillRect(barX, barY, barW * ratio, barH);

      ctx.restore();
    }
  }

  AD.Enemy = Enemy;
})(window.AD = window.AD || {});
