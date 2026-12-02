export class CinematicScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CinematicScene' });
  }

  preload() {
    // Cargar el video
    this.load.video('introVideo', 'assets/Scene_1.mp4');
  }

  create() {
    // Crear el video en la escena
    const cameraWidth = this.cameras.main.width;
    const cameraHeight = this.cameras.main.height;

    // Video centrado y escalado al ancho de la pantalla (los videos son de 854x480)
    const video = this.add.video(cameraWidth / 2, cameraHeight / 2, 'introVideo');
    video.setOrigin(0.5);
    video.setScale(cameraWidth / 854);

     // Reproducir el video sin audio (en el inicio)
     video.setMute(true); // Mute al inicio
     video.play();
 
     // Desmutear el video después de 1 segundo
     this.time.delayedCall(1000, () => {
       video.setMute(false); // Desmutear el video después de 1 segundo
     });
    // Cuando el video termine, cambiar a la escena del juego
    video.on('complete', () => {
      this.scene.start('gameScene'); // Cambia 'gameScene' por el nombre de tu escena principal
    });

    // Opción para omitir la cinemática al presionar una tecla
    this.input.keyboard.once('keydown-SPACE', () => {
      video.stop(); // Detener el video
      this.scene.start('gameScene'); // Cambiar a la escena del juego
    });

    // Mostrar un texto para indicar cómo omitir la cinemática
    this.add
      .text(
        cameraWidth / 2,
        cameraHeight - 50,
        'Presiona ESPACIO para omitir',
        {
          font: '20px Arial',
          fill: '#ffffff',
        }
      )
      .setOrigin(0.5);
  }
}

export default CinematicScene;
