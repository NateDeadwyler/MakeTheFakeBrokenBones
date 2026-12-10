// Ramp prefab. The ramp art is 128x128: the slope starts at x=22 and reaches
// the lip at x=110, 64px above the ground.
class Ramp extends Phaser.GameObjects.Image {
    constructor(scene, x, groundTop, size) {
        super(scene, x, groundTop, 'ramp')
        scene.add.existing(this)
        this.setOrigin(0.5, 1).setScale(size.scale).setDepth(2)
        this.power = size.power   // launch speed off the lip
    }

    get startX() { return this.x + (22 - 64) * this.scaleX }
    get lipX() { return this.x + (110 - 64) * this.scaleX }
    get lipHeight() { return 64 * this.scaleY }

    // Height of the ramp surface above the ground at screen x, or -1 if not on it
    surfaceAt(px) {
        if (px < this.startX || px > this.lipX) return -1
        return (px - this.startX) / (this.lipX - this.startX) * this.lipHeight
    }

    slopeAngle() {
        return Phaser.Math.RadToDeg(Math.atan2(this.lipHeight, this.lipX - this.startX)) * 0.8
    }
}

Ramp.SIZES = [
    { name: 'small',  scale: 0.8, power: 260 },
    { name: 'medium', scale: 1.0, power: 300 },
    { name: 'big',    scale: 1.3, power: 330 },
]
