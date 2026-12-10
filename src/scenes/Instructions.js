class Instructions extends Phaser.Scene {
    constructor() {
        super('InstructionsScene')
    }

    create() {
        this.add.rectangle(400, 300, this.game.config.width, this.game.config.height, 0x313131)
        this.add.sprite(110, 300, 'player', 2).setScale(6)

        this.add.text(400, 60, 'Instructions', {
            fontFamily: 'Comic Sans MS',
            fontSize: '70px',
            color: '#FFFFFF'
        }).setOrigin(0.5)

        const body = { fontFamily: 'Comic Sans MS', fontSize: '15px', color: '#FFFFFF', lineSpacing: 2 }
        this.add.text(225, 125,
            'IN THE AIR\n' +
            '  LEFT / RIGHT  - spin (backflips & frontflips)\n' +
            '  UP  - Superman (huge points, takes a while!)\n' +
            '  DOWN  - Stand-Up       SPACE  - Kick-Out\n' +
            '  Land a trick on the ground and you crash!\n\n' +
            'ON THE GROUND\n' +
            '  LEFT / RIGHT  - scoot back and forth\n\n' +
            'Land tricks in a row to build your COMBO (up to x5).\n' +
            'Mix flips and tricks for a variety bonus, and land\n' +
            'flat for a PERFECT LANDING. Grab coins, helmets (+1 life)\n' +
            'and stars (2x score).\n\n' +
            'Watch out for GARRETT BOBBY FERGUSON! Dodge his spit\n' +
            'and land tricks to hit him before he gets away.',
            body)

        // Pickup legend
        const legend = { fontFamily: 'Comic Sans MS', fontSize: '15px', color: '#FFD700' }
        this.add.image(280, 500, 'coin').setScale(1.5)
        this.add.text(295, 500, 'Coin', legend).setOrigin(0, 0.5)
        this.add.image(380, 500, 'helmet').setScale(1.2)
        this.add.text(400, 500, '+1 Life', legend).setOrigin(0, 0.5)
        this.add.image(500, 500, 'star').setScale(1.5)
        this.add.text(518, 500, '2x Score', legend).setOrigin(0, 0.5)
        this.add.image(110, 480, 'gbf').setScale(0.5)

        const click = this.add.text(400, 555, 'Click here to start', {
            fontFamily: 'Comic Sans MS',
            fontSize: '24px',
            color: '#FF4444'
        }).setOrigin(0.5)
        this.tweens.add({ targets: click, alpha: 0.4, duration: 600, yoyo: true, repeat: -1 })

        const go = () => {
            this.sound.play('ui')
            this.scene.start('PlayScene')
        }
        this.input.once('pointerdown', go)
        this.input.keyboard.once('keydown-ENTER', go)
    }
}
