export class gameOverWin extends Phaser.Scene {
    constructor() {
        super({ key: 'gameOverWin' });
    }

    init(data) {
        this.currentScore = data.score || 0;
        const storedHighScore = Number(localStorage.getItem('highScore')) || 0;

        if (this.currentScore > storedHighScore) {
            localStorage.setItem('highScore', this.currentScore);
        }
        this.storedHighScore = Math.max(this.currentScore, storedHighScore);
    }

    preload() {
        this.load.image('over_win', 'assets/Win.png');
        this.load.image('button_retry', 'assets/Retry.png');
    }

    create() {
        this.sound.stopAll();
        this.add.image(500, 400, 'over_win').setScale(0.5);

        this.add.text(150, 300, 'Score: ' + this.currentScore, {
            fontSize: '32px',
            fill: '#fff',
            fontFamily: 'Arial'
        });

        this.add.text(650, 300, 'High Score: ' + this.storedHighScore, {
            fontSize: '32px',
            fill: '#fff',
            fontFamily: 'Arial'
        });

        const playAgainButton = this.add.image(500, 700, 'button_retry');

        playAgainButton.setInteractive({ useHandCursor: true });

        playAgainButton.on('pointerdown', () => {
            this.scene.start('gameScene', { lives: 3 });
        });
    }
}

export default gameOverWin;
