// Garrett Bobby Ferguson boss.
// He floats in, spits at you while you're on the ground, and takes damage
// from every trick you land. Beat him before his timer runs out!
class Boss extends Phaser.GameObjects.Image {
    constructor(scene, level) {
        super(scene, 980, 200, 'gbf')
        scene.add.existing(this)
        this.setDepth(5)

        this.level = level
        this.maxHp = 2000 + 1500 * (level - 1)
        this.hp = this.maxHp
        this.timeLeft = 40
        this.attackTimer = 2.5
        this.phase = 'enter'
        this.t = 0
        this.homeX = 660
        this.homeY = 210

        // Health bar under the top HUD
        this.barBg = scene.add.rectangle(400, 104, 404, 20, 0x000000).setDepth(20)
        this.bar = scene.add.rectangle(202, 104, 400, 16, 0xCC2222).setOrigin(0, 0.5).setDepth(21)
        this.label = scene.add.text(400, 104, 'GARRETT BOBBY FERGUSON', {
            fontFamily: 'font1', fontSize: '14px', color: '#FFFFFF'
        }).setOrigin(0.5).setDepth(22)
        this.timerText = scene.add.text(620, 104, '', {
            fontFamily: 'Comic Sans MS', fontSize: '14px', color: '#FFFF66'
        }).setOrigin(0, 0.5).setDepth(22)
    }

    get fighting() { return this.phase === 'fight' }

    step(dt, active) {
        this.t += dt
        // Glide in from the right, then start fighting
        if (this.phase === 'enter') {
            this.x += (this.homeX - this.x) * Math.min(1, dt * 2.5)
            if (Math.abs(this.x - this.homeX) < 3) this.phase = 'fight'
        }
        if (this.phase === 'enter' || this.phase === 'fight') {
            this.y = this.homeY + Math.sin(this.t * 2) * 15
            this.angle = Math.sin(this.t * 1.3) * 6
        }
        if (this.fighting && active) {
            this.timeLeft -= dt
            this.attackTimer -= dt
            if (this.attackTimer <= 0) {
                this.scene.bossSpit(this)
                const base = Math.max(1.3, 2.6 - 0.3 * (this.level - 1))
                this.attackTimer = base * Phaser.Math.FloatBetween(0.8, 1.2)
            }
            if (this.timeLeft <= 0) this.escape()
        }
        if (this.bar.active) {
            this.bar.width = 400 * Math.max(0, this.hp) / this.maxHp
            this.timerText.setText(`${Math.max(0, Math.ceil(this.timeLeft))}s`)
        }
    }

    hit(dmg) {
        if (!this.fighting) return
        this.hp -= dmg
        this.setTint(0xFF4444)
        this.scene.time.delayedCall(150, () => this.clearTint())
        this.scene.cameras.main.shake(120, 0.006)
        if (this.hp <= 0) this.defeat()
    }

    defeat() {
        this.phase = 'dead'
        this.destroyUI()
        this.scene.onBossDefeated(this)
        this.scene.tweens.add({
            targets: this, angle: 720, y: 700, alpha: 0, duration: 1600, ease: 'Quad.In',
            onComplete: () => this.destroy()
        })
    }

    escape() {
        this.phase = 'leave'
        this.destroyUI()
        this.scene.onBossEscaped(this)
        this.scene.tweens.add({
            targets: this, x: 1000, y: 60, duration: 1200, ease: 'Back.In',
            onComplete: () => this.destroy()
        })
    }

    destroyUI() {
        this.barBg.destroy()
        this.bar.destroy()
        this.label.destroy()
        this.timerText.destroy()
    }
}
