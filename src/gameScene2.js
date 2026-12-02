export class gameScene2 extends Phaser.Scene {
  constructor() {
    super({ key: "gameScene2" });

    // Referencias a objetos y variables necesarias
    this.backgroundTile = null;
    this.player = null;
    this.cursors = null;
    this.buble = null;
    // this.bug = null;
    this.bugs = null; // Grupo de mosquitos
  }

  init(data) {
    // Recibe las vidas desde la escena anterior
    this.lives = data.lives || 0; // Asegúrate de manejar un valor por defecto
  }

  preload() {
    // Carga de imágenes
    this.load.audio("hitSound", "sounds/Golpe.mp3"); // Sonido para golpe
    this.load.image("heart", "assets/Face.png"); 
    this.load.image("background21", "assets/Fondod.png");
    this.load.image("flotante", "assets/pisoFlotante.png");
    this.load.image("flotante2", "assets/pisoFlotante2.png");
    this.load.image("ground", "assets/piso.png");
    this.load.image("buble", "assets/buble.png");
    this.load.image("bug", "assets/mosquito.png"); // Carga el sprite del bicho
    this.load.spritesheet("dude", "assets/Pushing.png", {
      frameWidth: 218.5,
      frameHeight: 220,
    });
    this.load.audio("forestSound", "sounds/cool.mp3"); // Asegúrate de usar la ruta correcta
  }

  create() {
    this.sound.stopAll();
    this.isDead = false;
    this.invulnerable = false;
    this.hitSound = this.sound.add("hitSound");
    // Fondo infinito
    // this.add.image(400, 300, "background");
    this.physics.world.gravity.y = 300;

    this.add.image(510, 300, "background21").setScale(1.1, 1.3);

    this.platforms = this.physics.add.staticGroup();
    this.createInitialPlatforms();

    this.hearts = [];
    for (let i = 0; i < this.lives; i++) {
      const heart = this.add
        .image(10 + i * 40, 40, "heart")
        .setScale(0.07)
        .setOrigin(0, 0);
      this.hearts.push(heart);
    }

    // this.platforms.create(350, 568, "ground").setScale(3).refreshBody();
    this.player = this.physics.add.sprite(100, 200, "dude");
    this.player.setScale(0.5);

    this.player.setBounce(0.2);
    this.player.setCollideWorldBounds(true);
    this.physics.world.setBoundsCollision(true, true, true, true);

    this.buble = this.physics.add.sprite(390, 0, "buble");
    this.buble.setDisplaySize(100, 100);
    // Crear grupo de insectos
    this.bugs = this.physics.add.group();

    this.time.addEvent({
      delay: 8000, // Cada 4 segundos
      callback: this.spawnBug,
      callbackScope: this,
      loop: true,
    });

    // // Configurar bicho
    // this.bug = this.physics.add.sprite(400, 300, "bug");
    // this.bug.setScale(0.1);

    // this.bug.setBounce(1); // Rebote total
    // this.bug.setCollideWorldBounds(true); // Colisiona con bordes
    // this.bug.setVelocity(200, 150); // Velocidad inicial

    if (!this.anims.exists("right")) this.anims.create({
      key: "right",
      frames: this.anims.generateFrameNumbers("dude", { start: 0, end: 7 }),
      frameRate: 10,
      repeat: -1,
    });

    if (!this.anims.exists("turn")) this.anims.create({
      key: "turn",
      frames: [{ key: "dude", frame: 8 }],
      frameRate: 20,
    });

    if (!this.anims.exists("left")) this.anims.create({
      key: "left",
      frames: this.anims.generateFrameNumbers("dude", { start: 9, end: 16 }),
      frameRate: 10,
      repeat: -1,
    });

    this.cursors = this.input.keyboard.createCursorKeys();
    this.spaceBar = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );

    this.burbles = this.physics.add.group();

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.burbles, this.platforms);
    this.physics.add.collider(this.bugs, this.platforms);
    this.physics.add.overlap(
      this.player,
      this.bugs,
      this.onPlayerCollision,
      null,
      this
    );

    this.physics.add.collider(this.buble, this.platforms);
    this.physics.add.collider(
      this.player,
      this.buble,
      this.pushBuble,
      null,
      this
    );
    // this.physics.add.collider(
    //   this.bug,
    //   this.player,
    //   this.onPlayerCollision,
    //   null,
    //   this
    // );

    // Reproduce el sonido de fondo en loop
    this.forestSound = this.sound.add("forestSound", {
      loop: true,
      volume: 0.2,
    });
    this.forestSound.play();
  }

  update() {
    // Movimiento del jugador
    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-160);

      this.player.anims.play("left", true);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(160);

      this.player.anims.play("right", true);
    } else {
      this.player.setVelocityX(0);

      this.player.anims.play("turn");
    }

    // Salto con flecha hacia arriba o espacio
    if (
      (this.cursors.up.isDown || this.spaceBar.isDown) &&
      this.player.body.blocked.down
    ) {
      this.player.setVelocityY(-300); // Ajusta la fuerza del salto
    }

    if (this.buble.body.velocity.x > 0) {
      this.buble.setVelocityX(this.buble.body.velocity.x * 0.98); // Desacelerar
    } else if (this.buble.body.velocity.x < 0) {
      this.buble.setVelocityX(this.buble.body.velocity.x * 0.98); // Desacelerar
    }
    if (this.buble.x >= this.scale.width - 50) {
      // La burbuja llegó al borde derecho: siguiente nivel
      if (this.forestSound) {
        this.forestSound.stop();
      }
      this.scene.start("gameScene3", { lives: this.lives });
      return;
    }

    if (this.buble.x <= 20) {
      // Evita que la burbuja salga por el lado izquierdo
      this.buble.setVelocityX(0);
      this.buble.x = 20;
    }
  }

  pushBuble() {
    // Empujar buble cuando el jugador lo toque
    if (this.player.body.touching.right && this.buble.body.touching.left) {
      this.buble.setVelocityX(10); // Empuja hacia la derecha
    } else if (
      this.player.body.touching.left &&
      this.buble.body.touching.right
    ) {
      this.buble.setVelocityX(-200); // Empuja hacia la izquierda
    }
  }
  onPlayerCollision(player, bug) {
    // Ignorar golpes mientras dura la invulnerabilidad o si ya perdió
    if (this.invulnerable || this.isDead) {
      return;
    }

    bug.destroy();
    this.hitSound.play(); // Reproduce el sonido de golpe
    this.lives--;

    if (this.hearts[this.lives]) {
      this.hearts[this.lives].destroy();
    }

    if (this.lives <= 0) {
      this.isDead = true;
      this.scene.start("gameOver", { resultado: "perdiste", score: 0 });
      return;
    }

    // Un segundo de invulnerabilidad con parpadeo
    this.invulnerable = true;
    this.tweens.add({
      targets: this.player,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.player.setAlpha(1);
        this.invulnerable = false;
      },
    });
  }
  createInitialPlatforms() {
    this.platforms.create(500, 780, "ground").setScale(3).refreshBody();

    this.platforms
      .create(400, 380, "flotante2")
      .setScale(0.7, 0.1)
      .refreshBody();
    //this.add.image(310, 380, "flotante2").setOrigin(0.1, 0.1);
    this.add.image(400, 380, "flotante2").setScale(0.8, 1); // Escala 50% en x, 100% en y

    this.platforms
      .create(690, 450, "flotante2")
      .setScale(0.4, 0.1)
      .refreshBody();
    this.add.image(720, 450, "flotante2").setScale(0.6, 0.8);
  }

  spawnBug() {
    const bug = this.bugs.create(
      Phaser.Math.Between(50, this.scale.width - 50),
      Phaser.Math.Between(50, 300),
      "bug"
    );
    bug.setScale(0.1); // Reducir tamaño del insecto
    bug.setBounce(1); // Rebote total
    bug.setCollideWorldBounds(true); // Rebote en los bordes del canvas
    bug.setVelocity(
      Phaser.Math.Between(-200, 200), // Velocidad aleatoria en el eje X
      Phaser.Math.Between(-200, 200) // Velocidad aleatoria en el eje Y
    );
    bug.body.setAllowGravity(false); // Desactiva la gravedad para el insecto
  }

}

export default gameScene2;
