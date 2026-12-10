class Load extends Phaser.Scene {
    constructor() {
        super('loadScene')
    }

    preload() {
        // images / spritesheets
        this.load.image('ground', './assets/Ground.png')
        this.load.spritesheet('player', './assets/MotorGuy.png', { frameWidth: 32, frameHeight: 32, startFrame: 0, endFrame: 5 })
        this.load.image('ramp', './assets/ramp.png')
        this.load.image('bones', './assets/Bones.png')
        this.load.image('clouds', './assets/clouds.png')
        this.load.image('helmet', './assets/helmet.png')
        this.load.image('gbf', './assets/GBF.png')

        // audio
        this.load.audio('motor', './assets/motor.mp3')
        this.load.audio('music', './assets/GameRock.mp3')
        this.load.audio('ui', './assets/gamesounds.mp3')
    }

    create() {
        this.makeTextures()

        // ANIMATIONS GALORE!
        this.anims.create({
            key: 'drive',
            frames: this.anims.generateFrameNumbers('player', { start: 0, end: 1 }),
            frameRate: 10,
            repeat: -1
        })

        this.anims.create({
            key: 'superman',
            frameRate: 7,
            repeat: 0,
            frames: this.anims.generateFrameNumbers('player', {
                frames: [1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 2, 0]
            }),
        })

        // Down arrow: stand up on the pegs
        this.anims.create({
            key: 'standup',
            frameRate: 8,
            repeat: 0,
            frames: this.anims.generateFrameNumbers('player', { frames: [2, 2, 2, 2, 2, 2, 0] }),
        })

        // Space: kick the legs out behind the bike
        this.anims.create({
            key: 'kickout',
            frameRate: 8,
            repeat: 0,
            frames: this.anims.generateFrameNumbers('player', { frames: [2, 3, 3, 3, 3, 3, 2, 0] }),
        })

        this.anims.create({
            key: 'crash',
            frameRate: 10,
            repeat: 0,
            frames: this.anims.generateFrameNumbers('player', { frames: [2, 2, 2, 2, 5] }),
        })

        this.scene.start('MenuScene')
    }

    // Placeholder pixel art drawn in code. Swap any of these for a PNG
    // by loading an image with the same key in preload() and deleting its block here.
    makeTextures() {
        const g = this.make.graphics({ x: 0, y: 0 }, false)

        // coin
        g.fillStyle(0xB8860B).fillCircle(8, 8, 8)
        g.fillStyle(0xFFD700).fillCircle(8, 8, 6)
        g.fillStyle(0xFFF5A0).fillRect(6, 4, 2, 7)
        g.generateTexture('coin', 16, 16)
        g.clear()

        // star (2x score power-up)
        const star = (cx, cy, outer, inner) => {
            const pts = []
            for (let i = 0; i < 10; i++) {
                const r = i % 2 === 0 ? outer : inner
                const a = -Math.PI / 2 + i * Math.PI / 5
                pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r))
            }
            return pts
        }
        g.fillStyle(0xFF8C00).fillPoints(star(10, 10, 10, 4.5), true)
        g.fillStyle(0xFFFF66).fillPoints(star(10, 10, 6, 2.7), true)
        g.generateTexture('star', 20, 20)
        g.clear()

        // landing dust
        g.fillStyle(0xC8A165).fillRect(0, 0, 4, 4)
        g.generateTexture('dust', 4, 4)
        g.clear()

        // coin sparkle
        g.fillStyle(0xFFFFAA).fillRect(0, 0, 3, 3)
        g.generateTexture('spark', 3, 3)
        g.clear()

        // GBF's spit
        g.fillStyle(0x4E7A27).fillCircle(6, 6, 6)
        g.fillStyle(0x8FCB4A).fillCircle(5, 4, 3)
        g.generateTexture('spit', 12, 12)
        g.destroy()
    }
}
