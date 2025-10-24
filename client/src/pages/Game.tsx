import { useEffect, useRef } from 'react';
import Phaser from 'phaser';

export default function Game() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (gameRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 1024,
      height: 600,
      parent: containerRef.current || undefined,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 400 },
          debug: false,
        },
      },
      scene: IndoGameScene,
      render: {
        pixelArt: true,
        antialias: false,
      },
    };

    gameRef.current = new Phaser.Game(config);

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return (
    <div className="w-full h-screen bg-black flex flex-col items-center justify-center">
      <div className="text-white text-center mb-4">
        <h1 className="text-3xl font-bold">Indo LeLong Legs: The Great Stride</h1>
        <p className="text-sm mt-2">Arrow Keys to Move | Space to Jump</p>
      </div>
      <div ref={containerRef} className="border-4 border-white" />
    </div>
  );
}

// Game Scene
class IndoGameScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Sprite;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private platforms?: Phaser.Physics.Arcade.StaticGroup;
  private goalPlatforms?: Phaser.Physics.Arcade.StaticGroup;
  private isJumping = false;
  private gameOver = false;
  private score = 0;
  private scoreText?: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'IndoGameScene' });
  }

  preload() {
    // Create pixel art assets dynamically
    this.createIndoSprite();
  }

  create() {
    // Add background
    this.add.rectangle(512, 300, 1024, 600, 0x1a1a2e);

    // Create platform groups
    this.platforms = this.physics.add.staticGroup();
    this.goalPlatforms = this.physics.add.staticGroup();

    // Ground
    const ground = this.add.rectangle(512, 570, 1024, 60, 0x00ff00);
    this.physics.add.existing(ground, true);
    this.platforms?.add(ground);

    // Platforms - Progressive difficulty
    const plat1 = this.add.rectangle(200, 480, 150, 40, 0x0088ff);
    this.physics.add.existing(plat1, true);
    this.platforms?.add(plat1);

    const plat2 = this.add.rectangle(400, 400, 120, 40, 0x0088ff);
    this.physics.add.existing(plat2, true);
    this.platforms?.add(plat2);

    const plat3 = this.add.rectangle(600, 320, 120, 40, 0x0088ff);
    this.physics.add.existing(plat3, true);
    this.platforms?.add(plat3);

    const plat4 = this.add.rectangle(800, 240, 120, 40, 0x0088ff);
    this.physics.add.existing(plat4, true);
    this.platforms?.add(plat4);

    // Extra challenge platform
    const plat5 = this.add.rectangle(900, 180, 100, 40, 0x0088ff);
    this.physics.add.existing(plat5, true);
    this.platforms?.add(plat5);

    // Goal platform - at the top right
    const goal = this.add.rectangle(950, 80, 100, 40, 0xffff00);
    this.physics.add.existing(goal, true);
    this.goalPlatforms?.add(goal);

    // Add decorative elements
    this.add.text(950, 30, '★ GOAL ★', {
      fontSize: '16px',
      color: '#ffff00',
    }).setOrigin(0.5);

    // Create player (Indo with long legs)
    this.player = this.physics.add.sprite(100, 400, 'indo_stand');
    this.player.setBounce(0.1);
    this.player.setCollideWorldBounds(true);
    this.player.setScale(2);
    
    // Animation counter
    this.data.set('animationCounter', 0);

    // Collisions
    this.physics.add.collider(this.player, this.platforms, () => {
      this.isJumping = false;
    });

    // Check for goal
    this.physics.add.overlap(this.player, this.goalPlatforms, () => {
      this.winGame();
    });

    // Keyboard input
    this.cursors = this.input.keyboard?.createCursorKeys();
    this.input.keyboard?.on('keydown-SPACE', () => this.jump());

    // Score display
    this.scoreText = this.add.text(16, 16, `Score: ${this.score}`, {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'monospace',
    });

    // Reset button
    this.add.text(1024 - 180, 16, 'R: Reset', {
      fontSize: '14px',
      color: '#ffff00',
      fontFamily: 'monospace',
    });

    this.input.keyboard?.on('keydown-R', () => this.scene.restart());
  }

  update() {
    if (this.gameOver || !this.player || !this.cursors) return;

    // Movement with acceleration
    let isMoving = false;
    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-220);
      this.player.setFlipX(true);
      isMoving = true;
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(220);
      this.player.setFlipX(false);
      isMoving = true;
    } else {
      this.player.setVelocityX(0);
      this.player.setTexture('indo_stand');
    }
    
    // Animation loop for walking
    if (isMoving) {
      let counter = this.data.get('animationCounter') || 0;
      counter++;
      this.data.set('animationCounter', counter);
      
      const frames = ['indo_walk1', 'indo_walk2', 'indo_walk3'];
      const frameIndex = Math.floor((counter / 10) % frames.length);
      this.player.setTexture(frames[frameIndex]);
    }

    // Fall off the world
    if (this.player.y > 600) {
      this.gameOver = true;
      this.add.text(512, 300, 'GAME OVER!', {
        fontSize: '48px',
        color: '#ff0000',
      }).setOrigin(0.5);
      this.add.text(512, 360, 'Press R to Restart', {
        fontSize: '24px',
        color: '#ffffff',
      }).setOrigin(0.5);
    }
  }

  private createIndoSprite() {
    // Create multiple animation frames
    const frames = ['stand', 'walk1', 'walk2', 'walk3'];
    
    frames.forEach((frameName, frameIndex) => {
      const texture = this.textures.createCanvas(`indo_${frameName}`, 32, 48);
      if (texture) {
        const ctx = texture.getContext();
        if (ctx) {
          // Head
          ctx.fillStyle = '#ffaa00';
          ctx.fillRect(8, 0, 16, 12);
          // Sunglasses
          ctx.fillStyle = '#000000';
          ctx.fillRect(10, 4, 3, 2);
          ctx.fillRect(19, 4, 3, 2);
          // White shirt
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(6, 12, 20, 10);
          // Khaki shorts
          ctx.fillStyle = '#d4a574';
          ctx.fillRect(8, 22, 16, 6);
          // Long legs with animation
          ctx.fillStyle = '#ffaa00';
          if (frameIndex === 0) {
            // Standing
            ctx.fillRect(10, 28, 4, 20);
            ctx.fillRect(18, 28, 4, 20);
          } else if (frameIndex === 1) {
            // Walking - left leg forward
            ctx.fillRect(8, 28, 4, 20);
            ctx.fillRect(18, 28, 4, 20);
          } else if (frameIndex === 2) {
            // Walking - right leg forward
            ctx.fillRect(10, 28, 4, 20);
            ctx.fillRect(20, 28, 4, 20);
          } else {
            // Walking - neutral
            ctx.fillRect(10, 28, 4, 20);
            ctx.fillRect(18, 28, 4, 20);
          }
          // White shoes
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(9, 48, 6, 2);
          ctx.fillRect(17, 48, 6, 2);
          texture.refresh();
        }
      }
    });
    
    // Use the standing frame as default
    // Store frame names for animation
    this.data.set('indoFrames', frames);
    this.data.set('currentFrame', 0);
  }

  private jump() {
    if (!this.player || this.isJumping || this.gameOver) return;

    // Check if player is on ground
    if (this.player.body && (this.player.body as any).touching.down) {
      this.player.setVelocityY(-400); // Stronger jump for long legs
      this.isJumping = true;
    }
  }

  private winGame() {
    this.gameOver = true;
    this.score += 100;
    if (this.scoreText) {
      this.scoreText.setText(`Score: ${this.score}`);
    }
    this.add.text(512, 300, 'YOU WIN!', {
      fontSize: '48px',
      color: '#00ff00',
    }).setOrigin(0.5);
    this.add.text(512, 360, 'Press R to Continue', {
      fontSize: '24px',
      color: '#ffffff',
    }).setOrigin(0.5);
  }
}

