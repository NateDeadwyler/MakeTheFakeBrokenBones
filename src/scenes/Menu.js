class Menu extends Phaser.Scene {
    constructor() {
        super('MenuScene')
    }

    create() {
        this.add.rectangle(400, 300, this.game.config.width, this.game.config.height, 0x313131)

        // Character sprite as decoration
        this.add.sprite(150, 300, 'player', 2).setScale(10)

        this.add.text(400, 100, 'Broken Bonez', {
            fontFamily: 'font1',
            fontSize: '90px',
            color: '#FFFFFF'
        }).setOrigin(0.5)

        const best = HighScores.best()
        this.add.text(550, 300, `Best: ${best.name}  ${best.score.toLocaleString()}`, {
            fontFamily: 'font1',
            fontSize: '26px',
            color: '#FFD700'
        }).setOrigin(0.5)

        this.add.text(550, 400, 'One Player', {
            fontFamily: 'font1',
            fontSize: '50px',
            color: '#FFFFFF'
        }).setOrigin(0.5)

        const start = this.add.text(400, 500, 'Click to start', {
            fontFamily: 'font1',
            fontSize: '40px',
            color: '#FF2222',
        }).setOrigin(0.5)
        this.tweens.add({ targets: start, alpha: 0.4, duration: 600, yoyo: true, repeat: -1 })

        const go = () => {
            this.sound.play('ui')
            this.scene.start('InstructionsScene')
        }
        this.input.once('pointerdown', go)
        this.input.keyboard.once('keydown-ENTER', go)
    }
}
