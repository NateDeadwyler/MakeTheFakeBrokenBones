const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

class Score extends Phaser.Scene {
    constructor() {
        super('ScoreScene')
    }

    create(data) {
        this.score = data.score || 0
        this.coins = data.coins || 0

        this.add.rectangle(400, 300, this.game.config.width, this.game.config.height, 0x000000)
        this.add.sprite(110, 300, 'player', 2).setScale(5)

        this.add.text(400, 60, 'High Scores', {
            fontFamily: 'font1',
            fontSize: '70px',
            color: '#FFFFFF',
        }).setOrigin(0.5)

        this.add.text(400, 125, `Your score: ${this.score.toLocaleString()}     Coins: ${this.coins}`, {
            fontFamily: 'Comic Sans MS',
            fontSize: '20px',
            color: '#FFD700',
        }).setOrigin(0.5)

        this.add.text(400, 575, 'Created by: Nate Deadwyler \nArt by:  Nate Deadwyler \n Music samples from \n Splice.com', {
            fontSize: '10px',
            align: 'center',
        }).setOrigin(0.5)

        if (HighScores.qualifies(this.score)) this.startNameEntry()
        else this.showBoard(-1)
    }

    // ---------------------------------------------------- 3-letter name entry

    startNameEntry() {
        this.letters = [0, 0, 0]
        this.slot = 0
        this.entryUI = []

        this.entryUI.push(this.add.text(400, 200, 'NEW HIGH SCORE!\nEnter your name', {
            fontFamily: 'font1', fontSize: '34px', color: '#FF4444', align: 'center'
        }).setOrigin(0.5))

        this.letterTexts = [0, 1, 2].map(i => this.add.text(330 + i * 70, 320, 'A', {
            fontFamily: 'font1', fontSize: '70px', color: '#FFFFFF'
        }).setOrigin(0.5))
        this.entryUI.push(...this.letterTexts)

        this.cursorBar = this.add.rectangle(330, 365, 50, 6, 0xFFD700)
        this.entryUI.push(this.cursorBar)

        this.entryUI.push(this.add.text(400, 430, 'Type letters or use the arrow keys.  ENTER to save', {
            fontFamily: 'Comic Sans MS', fontSize: '16px', color: '#AAAAAA'
        }).setOrigin(0.5))

        this.keyHandler = (e) => this.onNameKey(e)
        this.input.keyboard.on('keydown', this.keyHandler)
        this.refreshName()
    }

    onNameKey(e) {
        const key = e.key
        if (/^[a-zA-Z]$/.test(key)) {
            this.letters[this.slot] = ALPHABET.indexOf(key.toUpperCase())
            this.slot = Math.min(this.slot + 1, 2)
        } else if (key === 'ArrowUp') {
            this.letters[this.slot] = (this.letters[this.slot] + 1) % 26
        } else if (key === 'ArrowDown') {
            this.letters[this.slot] = (this.letters[this.slot] + 25) % 26
        } else if (key === 'ArrowLeft' || key === 'Backspace') {
            this.slot = Math.max(this.slot - 1, 0)
        } else if (key === 'ArrowRight') {
            this.slot = Math.min(this.slot + 1, 2)
        } else if (key === 'Enter') {
            this.saveName()
            return
        }
        this.sound.play('ui', { volume: 0.2, rate: 1.8 })
        this.refreshName()
    }

    refreshName() {
        this.letterTexts.forEach((t, i) => {
            t.setText(ALPHABET[this.letters[i]])
            t.setColor(i === this.slot ? '#FFD700' : '#FFFFFF')
        })
        this.cursorBar.x = this.letterTexts[this.slot].x
    }

    saveName() {
        this.input.keyboard.off('keydown', this.keyHandler)
        const name = this.letters.map(i => ALPHABET[i]).join('')
        const rank = HighScores.add(name, this.score)
        this.entryUI.forEach(o => o.destroy())
        this.sound.play('ui')
        this.showBoard(rank)
    }

    // ---------------------------------------------------- leaderboard

    showBoard(highlight) {
        HighScores.load().forEach((entry, i) => {
            const t = this.add.text(240, 175 + i * 50, `${i + 1}. ${entry.name}`, {
                fontFamily: 'font1', fontSize: '38px', color: i === highlight ? '#FFD700' : '#FFFFFF'
            })
            const s = this.add.text(600, 175 + i * 50, entry.score.toLocaleString(), {
                fontFamily: 'font1', fontSize: '38px', color: i === highlight ? '#FFD700' : '#FFFFFF'
            }).setOrigin(1, 0)
            if (i === highlight) this.tweens.add({ targets: [t, s], alpha: 0.4, duration: 400, yoyo: true, repeat: -1 })
        })

        this.add.text(400, 480, 'Click to return to Menu', {
            fontFamily: 'font1',
            fontSize: '34px',
            color: '#FFFFFF',
        }).setOrigin(0.5)

        // Short delay so the ENTER that saved your name doesn't skip this screen
        this.time.delayedCall(300, () => {
            const back = () => {
                this.sound.play('ui')
                this.scene.start('MenuScene')
            }
            this.input.once('pointerdown', back)
            this.input.keyboard.once('keydown-ENTER', back)
        })
    }
}
