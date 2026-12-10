const GROUND_TOP = 496      // y where the dirt starts
const BASE_SPEED = 144      // world scroll speed in px/sec at the start
const MAX_SPEED = 330
const MAX_LIVES = 5
const MAX_COMBO = 5

class Play extends Phaser.Scene {
    constructor() {
        super('PlayScene')
    }

    create() {
        this.dt = 0
        this.restY = GROUND_TOP - 32           // player's y when sitting on the ground
        this.aliveTime = 0                     // drives difficulty
        this.nextRampIn = 1.5
        this.combo = 1
        this.coins = 0
        this.deaths = 0
        this.starTime = 0
        this.crashing = false
        this.gameOver = false
        this.invulnerable = false

        this.boss = null
        this.bossLevel = 1
        this.bossCooldown = 45

        this.ramps = []
        this.pickups = []     // coins + power-ups
        this.spits = []       // boss projectiles in flight

        // Background
        this.clouds = this.add.tileSprite(400, 300, 128, 64, 'clouds').setOrigin(0.5, 1).setScale(6.3, 4)
        this.ground = this.add.tileSprite(400, 700, 256, 256, 'ground').setOrigin(0.5, 1).setScale(3.2)

        // Invisible floor for physics
        const floor = this.add.rectangle(400, GROUND_TOP + 50, 1000, 100).setVisible(false)
        this.physics.add.existing(floor, true)

        this.player = new Player(this, 200, this.restY)
        this.physics.add.collider(this.player, floor)

        this.keys = this.input.keyboard.createCursorKeys()

        this.createHUD()
        this.createParticles()

        this.motor = this.sound.add('motor', { volume: 0.3, loop: true })
        this.music = this.sound.add('music', { volume: 0.5, loop: true })
        this.motor.play()
        this.music.play()
        this.events.once('shutdown', () => this.sound.stopAll())
    }

    // ---------------------------------------------------------------- HUD

    createHUD() {
        const seg = game.config.width / 3
        const barH = borderUISize * 2
        const style = { fontFamily: 'Comic Sans MS', fontSize: '20px', color: '#FFFFFF', align: 'center' }

        this.add.rectangle(0, 0, game.config.width, barH, 0x505050).setOrigin(0, 0).setDepth(10)
        this.add.line(0, 0, seg, 0, seg, barH, 0xFFFFFF).setOrigin(0, 0).setDepth(10)
        this.add.line(0, 0, seg * 2, 0, seg * 2, barH, 0xFFFFFF).setOrigin(0, 0).setDepth(10)
        for (const f of [2.1, 2.3, 2.5, 2.7, 2.9]) {
            this.add.image(seg * f, borderUISize, 'bones').setScale(1.5).setDepth(10)
        }

        this.scoreText = this.add.text(seg / 2, borderUISize, '', style).setOrigin(0.5).setDepth(11)
        this.best = HighScores.best()
        this.highText = this.add.text(seg * 1.5, borderUISize, '', style).setOrigin(0.5).setDepth(11)

        // Coins, combo and power-up status just under the bar
        this.add.image(22, barH + 24, 'coin').setScale(1.5).setDepth(11)
        this.coinText = this.add.text(38, barH + 24, '0', {
            fontFamily: 'Comic Sans MS', fontSize: '18px', color: '#FFD700', stroke: '#000000', strokeThickness: 3
        }).setOrigin(0, 0.5).setDepth(11)
        this.comboText = this.add.text(785, barH + 24, '', {
            fontFamily: 'font1', fontSize: '22px', color: '#FFFFFF', stroke: '#000000', strokeThickness: 4
        }).setOrigin(1, 0.5).setDepth(11)
        this.starText = this.add.text(785, barH + 52, '', {
            fontFamily: 'Comic Sans MS', fontSize: '16px', color: '#FFAA00', stroke: '#000000', strokeThickness: 3
        }).setOrigin(1, 0.5).setDepth(11)

        // Shows the trick chain while you're in the air
        this.chainText = this.add.text(0, 0, '', {
            fontFamily: 'Comic Sans MS', fontSize: '14px', color: '#FFFFFF', stroke: '#000000', strokeThickness: 3, align: 'center'
        }).setOrigin(0.5).setDepth(12)

        this.helmets = []
        this.drawLives()
        this.updateScoreHUD()
        this.updateComboHUD()
    }

    drawLives() {
        this.helmets.forEach(h => h.destroy())
        this.helmets = []
        for (let i = 0; i < this.player.lives; i++) {
            this.helmets.push(this.add.image(60 + i * 60, 550, 'helmet').setScale(2.2).setDepth(11))
        }
    }

    updateScoreHUD() {
        const score = this.player.score
        this.scoreText.setText(`Player 1\n${score.toLocaleString()}`)
        if (score > this.best.score) {
            this.highText.setText(`High Score\n${score.toLocaleString()}`).setColor('#FFD700')
        } else {
            this.highText.setText(`High Score\n${this.best.score.toLocaleString()}`)
        }
        this.coinText.setText(`${this.coins}`)
    }

    updateComboHUD() {
        const colors = ['#FFFFFF', '#FFFFFF', '#66FF66', '#66CCFF', '#FF66FF', '#FFD700']
        this.comboText.setText(this.combo > 1 ? `COMBO x${this.combo}` : '')
        this.comboText.setColor(colors[this.combo])
    }

    popText(x, y, msg, color = '#FFFF00', size = 20) {
        const t = this.add.text(x, y, msg, {
            fontFamily: 'Comic Sans MS', fontSize: `${size}px`, color,
            stroke: '#000000', strokeThickness: 4, align: 'center'
        }).setOrigin(0.5).setDepth(15)
        this.tweens.add({
            targets: t, y: y - 45, alpha: 0, duration: 1100, ease: 'Quad.In',
            onComplete: () => t.destroy()
        })
        return t
    }

    bigText(msg, color = '#FF0000', duration = 1200) {
        const t = this.add.text(400, 300, msg, {
            align: 'center', fontFamily: 'font1', fontSize: '50px', color,
            stroke: '#000000', strokeThickness: 6
        }).setOrigin(0.5).setDepth(30).setScale(0.3)
        this.tweens.add({ targets: t, scale: 1, duration: 250, ease: 'Back.Out' })
        if (duration > 0) this.time.delayedCall(duration, () => t.destroy())
        return t
    }

    createParticles() {
        this.dust = this.add.particles(0, 0, 'dust', {
            emitting: false, speed: { min: 30, max: 110 }, angle: { min: 190, max: 350 },
            lifespan: 450, gravityY: 250, scale: { start: 1.6, end: 0 }
        }).setDepth(3)
        this.sparkle = this.add.particles(0, 0, 'spark', {
            emitting: false, speed: { min: 40, max: 120 }, lifespan: 350, scale: { start: 1.5, end: 0 }
        }).setDepth(13)
        this.splat = this.add.particles(0, 0, 'spit', {
            emitting: false, speed: { min: 40, max: 140 }, angle: { min: 200, max: 340 },
            lifespan: 500, gravityY: 300, scale: { start: 0.6, end: 0 }
        }).setDepth(3)
    }

    // ---------------------------------------------------------------- main loop

    update(time, delta) {
        if (this.gameOver) return
        this.dt = Math.min(delta, 50) / 1000
        const dt = this.dt

        this.playerFSM.step()

        const moving = !this.crashing
        const speed = moving ? this.currentSpeed() : 0
        if (moving) this.aliveTime += dt

        // Scroll the world
        this.ground.tilePositionX += speed * dt / 3.2
        this.clouds.tilePositionX += speed * dt / 3.2 / 6
        const dx = speed * dt
        this.ramps = this.ramps.filter(r => {
            r.x -= dx
            if (r.x < -150) { r.destroy(); return false }
            return true
        })
        this.pickups = this.pickups.filter(p => {
            p.x -= dx
            if (p.x < -40) { p.destroy(); return false }
            return true
        })

        if (moving) {
            this.nextRampIn -= dt
            if (this.nextRampIn <= 0) this.spawnRamp()
            this.checkPickups()
        }

        // Power-up timer
        if (this.starTime > 0) {
            this.starTime -= dt
            this.starText.setText(this.starTime > 0 ? `2X SCORE ${Math.ceil(this.starTime)}s` : '')
            if (this.starTime <= 0) this.player.clearTint()
        }

        this.updateBoss(dt, moving)
        this.updateSpits(dt)
        this.updateChainText()
    }

    currentSpeed() {
        return Math.min(BASE_SPEED + this.aliveTime * 1.8, MAX_SPEED)
    }

    // ---------------------------------------------------------------- ramps + pickups

    rampUnder(x) {
        return this.ramps.find(r => r.surfaceAt(x) >= 0)
    }

    spawnRamp() {
        const difficulty = Math.min(this.aliveTime / 90, 1)
        const roll = Math.random()
        let size = Ramp.SIZES[1]
        if (roll < 0.4 - difficulty * 0.2) size = Ramp.SIZES[0]
        else if (roll > 0.8 - difficulty * 0.3) size = Ramp.SIZES[2]

        const ramp = new Ramp(this, 900, GROUND_TOP, size)
        this.ramps.push(ramp)

        const speed = this.currentSpeed()
        const flight = this.flightTime(ramp)
        const rideTime = (ramp.lipX - ramp.startX) / speed
        const gap = Phaser.Math.FloatBetween(0.9, 2.0) - difficulty * 0.4
        this.nextRampIn = rideTime + flight + Math.max(0.6, gap)

        this.spawnCoinArc(ramp, speed, flight)

        // Sometimes drop a row of coins on the ground between ramps
        const groundStart = ramp.lipX + speed * (flight + 0.5)
        const nextRampX = 900 + speed * this.nextRampIn
        if (Math.random() < 0.4 && groundStart + 220 < nextRampX - 100) {
            for (let i = 0; i < 5; i++) this.addCoin(groundStart + i * 45, this.restY)
        }
    }

    flightTime(ramp) {
        const g = this.physics.world.gravity.y
        const v = ramp.power
        return (v + Math.sqrt(v * v + 2 * g * ramp.lipHeight)) / g
    }

    // Lay coins along the path the bike will fly, so a clean jump collects them
    spawnCoinArc(ramp, speed, flight) {
        const g = this.physics.world.gravity.y
        const v = ramp.power
        const positions = []
        for (let t = 0.35; t < flight - 0.25; t += 0.35) {
            positions.push([ramp.lipX + speed * t, this.restY - ramp.lipHeight - v * t + 0.5 * g * t * t])
        }
        // Small chance the coin at the top of the arc is a power-up instead
        const apex = Math.floor(positions.length / 2)
        let powerUp = null
        const roll = Math.random()
        if (roll < 0.08 && this.player.lives < MAX_LIVES) powerUp = 'helmet'
        else if (roll < 0.18) powerUp = 'star'

        positions.forEach(([x, y], i) => {
            if (i === apex && powerUp) this.addPowerUp(x, y, powerUp)
            else this.addCoin(x, y)
        })
    }

    addCoin(x, y) {
        const c = this.add.image(x, y, 'coin').setScale(1.5).setDepth(3)
        c.kind = 'coin'
        this.tweens.add({ targets: c, scaleX: 0.3, duration: 350, yoyo: true, repeat: -1, ease: 'Sine.InOut' })
        this.pickups.push(c)
    }

    addPowerUp(x, y, kind) {
        const p = this.add.image(x, y, kind).setScale(kind === 'helmet' ? 1.6 : 1.8).setDepth(3)
        p.kind = kind
        this.tweens.add({ targets: p, angle: { from: -12, to: 12 }, duration: 400, yoyo: true, repeat: -1 })
        this.pickups.push(p)
    }

    checkPickups() {
        const px = this.player.x, py = this.player.y
        this.pickups = this.pickups.filter(p => {
            if (Phaser.Math.Distance.Between(px, py, p.x, p.y) > 36) return true
            this.collect(p)
            p.destroy()
            return false
        })
    }

    collect(p) {
        this.sparkle.explode(8, p.x, p.y)
        if (p.kind === 'coin') {
            this.coins++
            const pts = 25 * this.combo * (this.starTime > 0 ? 2 : 1)
            this.player.score += pts
            this.sound.play('ui', { volume: 0.15, rate: 2 })
        } else if (p.kind === 'helmet') {
            this.player.lives = Math.min(this.player.lives + 1, MAX_LIVES)
            this.drawLives()
            this.popText(p.x, p.y - 20, '+1 HELMET!', '#66FF66', 22)
            this.sound.play('ui', { volume: 0.4, rate: 0.8 })
        } else if (p.kind === 'star') {
            this.starTime = 10
            this.player.setTint(0xFFE066)
            this.popText(p.x, p.y - 20, '2X SCORE!', '#FFAA00', 22)
            this.sound.play('ui', { volume: 0.4, rate: 0.8 })
        }
        this.updateScoreHUD()
    }

    // ---------------------------------------------------------------- landing + scoring

    updateChainText() {
        const p = this.player
        const state = this.playerFSM.state
        if (state !== 'air' && state !== 'trick') {
            this.chainText.setText('')
            return
        }
        const parts = []
        const flips = p.flipCount()
        if (flips > 0) parts.push(flipName(flips, p.spin))
        p.tricks.forEach(t => parts.push(t.name))
        this.chainText.setText(parts.join(' + '))
        this.chainText.setPosition(p.x, p.y - 55)
    }

    land() {
        const p = this.player
        const angle = p.angle

        // Same landing window as the original game
        if (angle < -50 || angle > 45) {
            this.playerFSM.transition('crash')
            return
        }

        const flips = p.flipCount()
        const parts = []
        let raw = 10
        if (flips > 0) {
            raw += 100 * flips ** 2 + 50
            parts.push(flipName(flips, p.spin))
        }
        p.tricks.forEach(t => { raw += t.points; parts.push(t.name) })

        const fancy = parts.length > 0
        if (parts.length >= 2) raw *= 1 + 0.25 * (parts.length - 1)     // variety bonus
        const perfect = fancy && Math.abs(angle) <= 8
        if (perfect) raw *= 1.25
        raw = Math.round(raw)

        const total = raw * this.combo * (this.starTime > 0 ? 2 : 1)
        p.score += total
        this.updateScoreHUD()

        // Popups
        if (fancy) this.popText(p.x + 60, p.y - 90, parts.join(' + '), '#FFFFFF', 16)
        this.popText(p.x + 60, p.y - 60, `+${total.toLocaleString()}`, '#FFFF00', fancy ? 26 : 18)
        if (perfect) this.popText(p.x + 60, p.y - 120, 'PERFECT LANDING!', '#66FFFF', 18)

        // Boss takes damage from tricks
        if (fancy && this.boss && this.boss.fighting) this.throwBoneAtBoss(total)

        // Combo: keep it alive by landing tricks, a boring landing resets it
        if (fancy) {
            if (this.combo < MAX_COMBO) {
                this.combo++
                this.popText(p.x, p.y - 150, `COMBO x${this.combo}!`, '#FF66FF', 20)
            }
        } else {
            this.combo = 1
        }
        this.updateComboHUD()

        this.dust.explode(14, p.x, GROUND_TOP)
        this.sound.play('ui')
        this.playerFSM.transition('driving')
    }

    // ---------------------------------------------------------------- crashing + lives

    onCrash() {
        if (this.crashing) return
        this.crashing = true
        this.combo = 1
        this.updateComboHUD()
        this.cameras.main.shake(350, 0.015)
        this.cameras.main.flash(150, 255, 80, 80)
        this.motor.pause()
        this.time.delayedCall(700, () => this.loseLife())
    }

    loseLife() {
        this.player.lives--
        this.deaths++
        this.drawLives()
        this.bigText(`${this.deaths * 2 - 1}\nBROKEN BONEZ`, '#FF0000', 1200)

        this.time.delayedCall(1300, () => {
            if (this.player.lives > 0) this.respawn()
            else this.endGame()
        })
    }

    respawn() {
        this.ramps.forEach(r => r.destroy())
        this.pickups.forEach(p => p.destroy())
        this.clearSpits()
        this.ramps = []
        this.pickups = []

        const p = this.player
        p.setPosition(200, this.restY)
        this.playerFSM.transition('driving')
        this.aliveTime *= 0.7
        this.nextRampIn = 1.2
        this.crashing = false
        this.motor.resume()

        // A moment of invulnerability so GBF can't spit on you right away
        this.invulnerable = true
        this.tweens.add({
            targets: p, alpha: 0.3, duration: 120, yoyo: true, repeat: 6,
            onComplete: () => { p.alpha = 1; this.invulnerable = false }
        })
    }

    endGame() {
        this.gameOver = true
        this.time.delayedCall(800, () => {
            this.sound.stopAll()
            this.bigText('GAME OVER', '#FF0000', 0)
            this.time.delayedCall(2000, () => {
                this.scene.start('ScoreScene', { score: this.player.score, coins: this.coins })
            })
        })
    }

    // ---------------------------------------------------------------- boss

    updateBoss(dt, moving) {
        if (!this.boss) {
            if (moving) this.bossCooldown -= dt
            if (this.bossCooldown <= 0) this.spawnBoss()
            return
        }
        if (this.boss.active) this.boss.step(dt, moving && !this.invulnerable)
    }

    spawnBoss() {
        this.boss = new Boss(this, this.bossLevel)
        const warn = this.bigText('WARNING!\nGARRETT BOBBY FERGUSON', '#FF3333', 2200)
        warn.setFontSize(40)
        this.tweens.add({ targets: warn, alpha: 0.3, duration: 200, yoyo: true, repeat: 4 })
        this.cameras.main.shake(400, 0.008)
    }

    bossSpit(boss) {
        const tx = Phaser.Math.Clamp(this.player.x + Phaser.Math.Between(-25, 25), 80, 380)
        const marker = this.add.ellipse(tx, GROUND_TOP + 2, 56, 12, 0xFF0000, 0.6).setDepth(1)
        this.tweens.add({ targets: marker, alpha: 0.15, duration: 150, yoyo: true, repeat: -1 })

        const x0 = boss.x - 30, y0 = boss.y + 40
        const spit = this.add.image(x0, y0, 'spit').setScale(2).setDepth(6)
        this.spits.push({ spit, marker, tx, x0, y0, t: 0, duration: 1.1 })
    }

    // Spit flies toward the marker, speeding up as it falls
    updateSpits(dt) {
        this.spits = this.spits.filter(f => {
            f.t += dt
            const k = Math.min(f.t / f.duration, 1)
            f.spit.x = f.x0 + (f.tx - f.x0) * k
            f.spit.y = f.y0 + (this.restY + 16 - f.y0) * k * k
            f.spit.angle += 360 * dt
            if (k < 1) return true
            this.spitImpact(f)
            return false
        })
    }

    spitImpact(flight) {
        this.splat.explode(10, flight.tx, GROUND_TOP)
        this.clearSpit(flight)

        const p = this.player
        const onGround = this.playerFSM.state === 'driving' && !p.riding
        if (onGround && !this.crashing && !this.invulnerable && Math.abs(p.x - flight.tx) < 36) {
            this.popText(p.x, p.y - 60, 'SPAT ON!', '#88FF44', 24)
            this.playerFSM.transition('crash')
        }
    }

    clearSpit(flight) {
        this.tweens.killTweensOf(flight.marker)
        flight.spit.destroy()
        flight.marker.destroy()
    }

    clearSpits() {
        this.spits.forEach(s => this.clearSpit(s))
        this.spits = []
    }

    throwBoneAtBoss(damage) {
        const boss = this.boss
        const bone = this.add.image(this.player.x, this.player.y, 'bones').setScale(1.5).setDepth(6)
        this.tweens.add({
            targets: bone, x: boss.x, y: boss.y, angle: 720, duration: 450, ease: 'Quad.In',
            onComplete: () => {
                bone.destroy()
                if (boss.fighting) {
                    this.popText(boss.x, boss.y - 80, `-${damage.toLocaleString()}`, '#FF4444', 24)
                    boss.hit(damage)
                }
            }
        })
    }

    onBossDefeated(boss) {
        const bonus = 5000 * boss.level
        this.player.score += bonus
        this.updateScoreHUD()
        this.bigText(`GBF DEFEATED!\n+${bonus.toLocaleString()}`, '#FFD700', 2000)
        this.cameras.main.flash(300, 255, 255, 150)
        this.sound.play('ui', { rate: 0.7 })

        // Coin shower
        for (let i = 0; i < 18; i++) {
            this.addCoin(Phaser.Math.Between(320, 880), Phaser.Math.Between(this.restY - 160, this.restY))
        }
        this.bossLevel++
        this.bossCooldown = 60
        this.time.delayedCall(1700, () => { this.boss = null })
    }

    onBossEscaped() {
        this.bigText('GBF GOT AWAY!', '#FF8844', 1500)
        this.clearSpits()
        this.bossCooldown = 45
        this.time.delayedCall(1300, () => { this.boss = null })
    }
}

function flipName(flips, spin) {
    const kind = spin < 0 ? 'BACKFLIP' : 'FRONTFLIP'
    const prefix = ['', '', 'DOUBLE ', 'TRIPLE ', 'QUAD '][flips] ?? `${flips}x `
    return prefix + kind
}
