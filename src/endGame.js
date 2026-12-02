// Frutos necesarios para ganar (el mismo criterio que usa InfiniteBackgroundScene)
export const SCORE_TO_WIN = 10;

export class endGame extends Phaser.Scene {
    constructor() {
        super({ key: 'endGame' });
    }

    init(data) {
        this.currentScore = data.score || 0;
    }

    preload() {
        this.load.image('endgame', 'assets/Fondo3F.png');
        this.load.spritesheet("Fly_Antonia", "assets/Fly_Antonia.png", {
            frameWidth: 142,
            frameHeight: 300,
        });
    }

    create() {
        this.sound.stopAll();
        this.add.image(500, 400, 'endgame').setScale(1.05);

        this.time.delayedCall(2000, this.showResult, [], this);

        // Animación de vuelo (compartida con InfiniteBackgroundScene)
        if (!this.anims.exists("fly")) {
            this.anims.create({
                key: "fly",
                frames: this.anims.generateFrameNumbers("Fly_Antonia", {
                    start: 0,
                    end: 14,
                }),
                frameRate: 6,
                repeat: -1,
            });
        }

        // Jugador
        this.player = this.physics.add
            .sprite(this.scale.width / 2, this.scale.height - 200, "Fly_Antonia")
            .setScale(0.5);
        this.player.setCollideWorldBounds(true);
        this.player.play("fly", true);
    }

    showResult() {
        if (this.currentScore >= SCORE_TO_WIN) {
            this.scene.start("gameOverWin", { score: this.currentScore });
        } else {
            this.scene.start("gameOver", { score: this.currentScore });
        }
    }
}

export default endGame;
