// Nate Deadwyler
// Created 2/24/25
// Make the Fake: Broken Bonez from Regular Show
// A 2D game where you do tricks to get points and try not to break your bonez!

// Features: coins, combo multiplier, 4 tricks, varied ramps, power-ups,
// a Garrett Bobby Ferguson boss fight, and a saved top-5 leaderboard.
// The game uses audio, a particle emitter, a state machine, tilesprites, a spritesheet, bitmap text/custom font, physics, colliders and more!
let config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    backgroundColor: 0x87CEEB,
    pixelArt: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 200 },
            debug: false
        }
    },
    scene: [Load, Menu, Instructions, Play, Score]
}

const game = new Phaser.Game(config)

let { height, width } = game.config

//Border Size
let borderUISize = game.config.height / 15
let borderPadding = borderUISize / 3


//
