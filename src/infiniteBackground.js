import { SCORE_TO_WIN } from "./endGame.js";

const TIME_LIMIT = 60; // Duración del nivel en segundos
const MAX_COINS = 5;

export class InfiniteBackgroundScene extends Phaser.Scene {
  constructor() {
    super({ key: "InfiniteBackgroundScene" });
  }

  preload() {
    // Carga de imágenes
    this.load.image("obstacle", "assets/Gota.png");
    this.load.image("coin", "assets/Bellota_Burbuja.png");
    this.load.image("background2", "assets/Fondo2.jpg");
    this.load.image("heart", "assets/Face.png");
    this.load.audio("audio_lvl_2", "sounds/sound-level2.mp3");
    this.load.audio("coinSound", "sounds/Itemcollectable.mp3"); // Sonido para recoger moneda
    this.load.audio("hitSound", "sounds/Golpe.mp3"); // Sonido para golpe

    // Obstáculos de las fases 2 y 3
    this.load.image("slowObstacle", "assets/Ramita.png");
    this.load.image("leafObstacle", "assets/Hoja.png");
    this.load.spritesheet("Fly_Antonia", "assets/Fly_Antonia.png", {
      frameWidth: 142,
      frameHeight: 300,
    });
  }

  // init() se ejecuta en cada inicio de la escena, así que aquí se reinicia
  // todo el estado de la partida (el constructor solo corre una vez).
  init(data) {
    this.lives = data.lives || 1;
    this.score = 0;
    this.timeLimit = TIME_LIMIT;
    this.firstThird = Math.floor(TIME_LIMIT / 3);
    this.secondThird = Math.floor((2 * TIME_LIMIT) / 3);
    this.leafObstaclesActive = false;
    this.slowObstaclesActive = false;
    this.speedScreen = 0.2;
    this.isOver = false;
  }

  create() {
    this.sound.stopAll();
    // Música de fondo
    this.music = this.sound.add("audio_lvl_2", { loop: true });
    this.music.play();
    // Sonidos de interacción
    this.coinSound = this.sound.add("coinSound");
    this.hitSound = this.sound.add("hitSound");

    const { width, height } = this.scale;

    // Fondo infinito
    this.backgroundTile = this.add
      .tileSprite(0, 0, width, height, "background2")
      .setOrigin(0, 0);

    // Animación de vuelo (compartida con endGame)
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
      .sprite(width / 2, height - 200, "Fly_Antonia")
      .setScale(0.5);
    this.player.setCollideWorldBounds(true);
    this.player.play("fly", true);

    // Grupos de obstáculos y monedas
    this.obstacles = this.physics.add.group();
    this.slowObstacles = this.physics.add.group();
    this.leafObstacles = this.physics.add.group();
    this.coins = this.physics.add.group();

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys();

    // Texto de puntaje
    this.scoreText = this.add.text(10, 10, "Frutos: 0", {
      fontSize: "20px",
      fill: "#fff",
    });

    // Mostrar corazones (vidas)
    this.hearts = [];
    for (let i = 0; i < this.lives; i++) {
      const heart = this.add
        .image(10 + i * 40, 40, "heart")
        .setScale(0.07)
        .setOrigin(0, 0);
      this.hearts.push(heart);
    }

    // Texto de tiempo
    this.timerText = this.add.text(300, 10, `Tiempo: ${this.timeLimit}`, {
      fontSize: "20px",
      fill: "#fff",
    });

    // Colisiones y solapamientos
    this.physics.add.collider(this.player, this.obstacles, this.hitObstacle, null, this);
    this.physics.add.collider(this.player, this.slowObstacles, this.hitObstacle, null, this);
    this.physics.add.collider(this.player, this.leafObstacles, this.hitObstacle, null, this);
    this.physics.add.overlap(this.player, this.coins, this.collectCoin, null, this);

    // Crea 3 monedas al inicio
    for (let i = 0; i < 3; i++) {
      this.spawnSingleCoin();
    }

    // Cada segundo: rellenar monedas y limpiar lo que salió de pantalla
    this.time.addEvent({
      delay: 1000,
      callback: this.checkAndSpawnCoins,
      callbackScope: this,
      loop: true,
    });

    // A los 4 segundos, crea 2 monedas más
    this.time.delayedCall(4000, () => {
      for (let i = 0; i < 2; i++) {
        this.spawnSingleCoin();
      }
    });

    // Temporizador para generar obstáculos
    this.time.addEvent({
      delay: 1000,
      callback: this.spawnObstacle,
      callbackScope: this,
      loop: true,
    });

    // Temporizador principal (cuenta atrás)
    this.time.addEvent({
      delay: 1000,
      callback: this.updateTimer,
      callbackScope: this,
      loop: true,
    });
  }

  update() {
    if (this.isOver) {
      return;
    }

    // Movimiento del jugador
    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-200);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(200);
    } else {
      this.player.setVelocityX(0);
    }

    // Fondo infinito (movimiento vertical)
    this.backgroundTile.tilePositionY -= this.speedScreen;
  }

  randomX() {
    return Phaser.Math.Between(50, this.scale.width - 50);
  }

  // Generar UNA sola moneda (sin superar el máximo)
  spawnSingleCoin() {
    if (this.coins.countActive(true) >= MAX_COINS) {
      return;
    }
    const coin = this.coins.create(this.randomX(), 0, "coin").setScale(0.5);
    coin.setVelocityY(Phaser.Math.Between(100, 150));
  }

  // Genera un obstáculo "normal" (gota)
  spawnObstacle() {
    const obstacle = this.obstacles.create(this.randomX(), 0, "obstacle").setScale(0.5);
    obstacle.setVelocityY(200);
  }

  // Ramitas: caen rápido (fase final)
  spawnSlowObstacle() {
    const slowObstacle = this.slowObstacles
      .create(this.randomX(), 0, "slowObstacle")
      .setScale(0.5);
    slowObstacle.setVelocityY(400);
  }

  // Hojas: caen despacio con movimiento ondulante
  spawnLeafObstacle() {
    const leaf = this.leafObstacles.create(this.randomX(), 0, "leafObstacle").setScale(0.4);
    leaf.setVelocityY(60);

    this.tweens.add({
      targets: leaf,
      x: {
        value: leaf.x + Phaser.Math.Between(-50, 50),
        duration: 1000,
        ease: "Sine.easeInOut",
      },
      repeat: -1,
      yoyo: true,
    });
  }

  // Al chocar con obstáculo
  hitObstacle(player, obstacle) {
    if (this.isOver) {
      return;
    }

    this.hitSound.play();
    obstacle.destroy();
    this.lives--;
    player.setVelocity(0);

    if (this.hearts[this.lives]) {
      this.hearts[this.lives].destroy();
    }

    if (this.lives <= 0) {
      this.finish("gameOver", "perdiste");
    }
  }

  checkAndSpawnCoins() {
    const missing = MAX_COINS - this.coins.countActive(true);
    for (let i = 0; i < missing; i++) {
      this.spawnSingleCoin();
    }

    // Eliminar monedas y obstáculos que ya salieron por abajo
    const bottom = this.scale.height + 50;
    [this.coins, this.obstacles, this.slowObstacles, this.leafObstacles].forEach((group) => {
      group.getChildren().slice().forEach((child) => {
        if (child.y > bottom) {
          child.destroy();
        }
      });
    });
  }

  // Al recolectar moneda
  collectCoin(player, coin) {
    this.coinSound.play();
    coin.destroy();
    this.score++;
    this.scoreText.setText("Frutos: " + this.score);
    this.spawnSingleCoin();
  }

  // Se llama cada segundo para reducir el tiempo
  updateTimer() {
    if (this.isOver) {
      return;
    }

    this.timeLimit--;
    this.timerText.setText(`Tiempo: ${this.timeLimit}`);

    // Cuando quedan 2/3 del tiempo: aparecen las hojas
    if (this.timeLimit === this.secondThird && !this.leafObstaclesActive) {
      this.leafObstaclesActive = true;
      this.speedScreen = 0.6;
      this.time.addEvent({
        delay: 1500,
        callback: this.spawnLeafObstacle,
        callbackScope: this,
        loop: true,
      });
    }

    // Cuando queda 1/3 del tiempo: aparecen las ramitas
    if (this.timeLimit === this.firstThird && !this.slowObstaclesActive) {
      this.slowObstaclesActive = true;
      this.speedScreen = 1;
      this.time.addEvent({
        delay: 1500,
        callback: this.spawnSlowObstacle,
        callbackScope: this,
        loop: true,
      });
    }

    // Si el tiempo se acaba
    if (this.timeLimit <= 0) {
      const resultado = this.score >= SCORE_TO_WIN ? "ganaste" : "perdiste";
      this.finish("endGame", resultado);
    }
  }

  finish(sceneKey, resultado) {
    this.isOver = true;
    this.time.removeAllEvents();
    this.scene.start(sceneKey, { resultado, score: this.score });
  }
}

export default InfiniteBackgroundScene;
