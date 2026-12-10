// Hero prefab
// Rotation is tracked as a running total ("spin") instead of checking for exact angles,
// so flips are never missed no matter how the angle wraps around.

const ROTATE_SPEED = 180          // degrees per second (same feel as the old 3 deg/frame)
const MIN_AIR_TIME = 0.15         // seconds before we start checking for a landing

// name, animation key, base points
const TRICKS = {
    superman: { name: 'SUPERMAN', anim: 'superman', points: 800 },
    standup:  { name: 'STAND-UP', anim: 'standup',  points: 250 },
    kickout:  { name: 'KICK-OUT', anim: 'kickout',  points: 400 },
}

class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player', 0)
        scene.add.existing(this)
        scene.physics.add.existing(this)

        this.setScale(2)
        this.body.setSize(28, 24).setOffset(2, 8)
        this.body.setCollideWorldBounds(true)
        this.setBounce(0.1)
        this.setDepth(4)

        this.groundSpeed = 160
        this.score = 0
        this.lives = 3
        this.resetJump()

        scene.playerFSM = new StateMachine('driving', {
            driving: new DrivingState(),
            air: new AirState(),
            trick: new TrickState(),
            crash: new CrashState(),
        }, [scene, this])
    }

    resetJump() {
        this.spin = 0          // total degrees rotated this jump (negative = backwards)
        this.tricks = []       // tricks completed this jump
        this.airTime = 0
        this.riding = null     // ramp currently being ridden up
    }

    onGround() {
        return this.body.touching.down || this.body.blocked.down
    }

    // A flip counts once you've gone 330 degrees around (the old game's rule)
    flipCount() {
        return Math.floor((Math.abs(this.spin) + 30) / 360)
    }

    rotateFromInput(keys, dt) {
        let d = 0
        if (keys.left.isDown) d -= ROTATE_SPEED * dt
        if (keys.right.isDown) d += ROTATE_SPEED * dt
        this.angle += d
        this.spin += d
    }

    tryStartTrick(scene) {
        const k = scene.keys
        if (Phaser.Input.Keyboard.JustDown(k.up)) return scene.playerFSM.transition('trick', 'superman')
        if (Phaser.Input.Keyboard.JustDown(k.down)) return scene.playerFSM.transition('trick', 'standup')
        if (Phaser.Input.Keyboard.JustDown(k.space)) return scene.playerFSM.transition('trick', 'kickout')
    }
}

class DrivingState extends State {
    enter(scene, player) {
        player.setVelocity(0)
        player.body.allowGravity = true
        player.angle = 0
        player.resetJump()
        player.anims.play('drive', true)
    }

    execute(scene, player) {
        // Riding up a ramp: follow its slope, then launch off the lip
        const ramp = scene.rampUnder(player.x)
        if (ramp) {
            if (!player.riding) {
                player.riding = ramp
                player.body.allowGravity = false
                player.setVelocity(0)
            }
            player.y = scene.restY - ramp.surfaceAt(player.x)
            player.angle = -ramp.slopeAngle()
            return
        }
        if (player.riding) {
            const r = player.riding
            player.riding = null
            player.body.allowGravity = true
            player.setVelocity(0, -r.power)
            this.stateMachine.transition('air')
            return
        }

        // Scoot forward/back on the ground (dodge GBF's spit!)
        const k = scene.keys
        let vx = 0
        if (k.left.isDown) vx -= player.groundSpeed
        if (k.right.isDown) vx += player.groundSpeed
        if (player.x < 80 && vx < 0) vx = 0
        if (player.x > 380 && vx > 0) vx = 0
        player.setVelocityX(vx)
    }
}

class AirState extends State {
    enter(scene, player) {
        player.setVelocityX(0)
        player.anims.play('drive', true)
    }

    execute(scene, player) {
        player.airTime += scene.dt
        player.rotateFromInput(scene.keys, scene.dt)

        if (player.airTime > MIN_AIR_TIME && player.onGround()) {
            scene.land()
            return
        }
        player.tryStartTrick(scene)
    }
}

class TrickState extends State {
    enter(scene, player, trickKey) {
        this.trick = TRICKS[trickKey]
        player.anims.play(this.trick.anim)
        scene.sound.play('ui', { volume: 0.25, rate: 1.4 })
    }

    execute(scene, player) {
        player.airTime += scene.dt
        player.rotateFromInput(scene.keys, scene.dt)

        // Hit the ground mid-trick = crash
        if (player.onGround()) {
            this.stateMachine.transition('crash')
            return
        }

        // Trick finished: bank it and go back to air control
        if (!player.anims.isPlaying) {
            const repeats = player.tricks.filter(t => t.name === this.trick.name).length
            const points = Math.round(this.trick.points * Math.pow(0.5, repeats))
            player.tricks.push({ name: this.trick.name, points })
            scene.popText(player.x, player.y - 50, `${this.trick.name}!`, '#FFFFFF', 18)
            this.stateMachine.transition('air')
        }
    }
}

class CrashState extends State {
    enter(scene, player) {
        player.anims.stop()
        player.angle = 0
        player.body.allowGravity = true
        player.setVelocityX(0)
        player.anims.play('crash')

        const emitter = scene.add.particles(player.x, player.y + 25, 'bones', {
            speed: 50,
            scale: { start: 0.3, end: 0 },
            blendMode: 'ADD',
            lifespan: 500,
            gravityY: -10,
            angle: { min: 180, max: 360 },
        }).setDepth(3)
        scene.time.delayedCall(2000, () => emitter.destroy())

        scene.onCrash()
    }
}
