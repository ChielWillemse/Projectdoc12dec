// Donkere particle-achtergrond + grote witte trein met meerdere wagons, eenvoudige locomotief, geen tekst of extra elementen
// Treinen komen afwisselend van links of rechts, met 3-10 wagons, nooit tegelijk, altijd minstens 6s ertussen
// Locomotief altijd aan de voorkant, met afgeronde hoek aan de voorzijde

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gradient-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Canvas altijd fullscreen
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // Particle settings
  const PARTICLE_COUNT = 70;
  const particles = [];
  const colors = ['#222', '#333', '#444', '#111', '#1a1a1a'];
  let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  // Particle constructor
  function Particle() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.radius = Math.random() * 2 + 1;
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.vx = (Math.random() - 0.5) * 0.7;
    this.vy = (Math.random() - 0.5) * 0.7;
  }

  Particle.prototype.draw = function () {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.globalAlpha = 0.7;
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  Particle.prototype.update = function () {
    // Interactief: beweeg weg van muis als dichtbij
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 120) {
      this.x -= dx * 0.01;
      this.y -= dy * 0.01;
    }
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
  };

  // Mouse move
  document.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Maak particles aan
  function initParticles() {
    particles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }
  }
  initParticles();

  // Teken lijnen tussen particles die dicht bij elkaar zijn
  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = 'rgba(60, 60, 60, 0.25)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  // Trein-animatie met meerdere wagons, eenvoudige locomotief
  const train = {
    wagonCount: 5,
    wagonWidth: 140,
    wagonHeight: 60,
    spacing: 18,
    x: 0,
    y: null,
    speed: 0,
    visible: false,
    timer: 0,
    interval: 6000, // minimaal 6s tussen treinen
    direction: 1 // 1 = links->rechts, -1 = rechts->links
  };

  function setTrainY() {
    train.y = canvas.height - 110;
  }

  function randomizeTrain() {
    // Random wagon count tussen 3 en 10
    train.wagonCount = Math.floor(Math.random() * 8) + 4;
    // Random richting
    train.direction = Math.random() < 0.5 ? 1 : -1;
    // Startpositie en snelheid
    if (train.direction === 1) {
      train.x = -train.wagonCount * (train.wagonWidth + train.spacing) - 40;
      train.speed = 3 + Math.random() * 2;
    } else {
      train.x = canvas.width + 40;
      train.speed = -(3 + Math.random() * 2);
    }
    setTrainY();
  }

  // Helper: afgeronde hoek aan de voorzijde van de locomotief
  function drawLocomotiveBody(x, y, width, height, radius, direction) {
    ctx.beginPath();
    if (direction === 1) {
      // Rechts afgerond (voorkant rechts)
      ctx.moveTo(x, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x, y + height);
      ctx.lineTo(x, y);
    } else {
      // Links afgerond (voorkant links)
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width, y);
      ctx.lineTo(x + width, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
    }
    ctx.closePath();
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.lineWidth = 3;

  }

  function drawTrain() {
    ctx.save();
    ctx.translate(train.x, train.y);

    for (let w = 0; w < train.wagonCount; w++) {
      // Locomotief altijd aan de voorkant in de rijrichting
      let isLoc = (train.direction === 1 && w === train.wagonCount - 1) || (train.direction === -1 && w === 0);
      let x = w * (train.wagonWidth + train.spacing);

      if (isLoc) {
        // Locomotief met afgeronde hoek aan de voorzijde
        drawLocomotiveBody(
          x,
          0,
          train.wagonWidth,
          train.wagonHeight,
          32,
          train.direction
        );
      } else {
        // Wagon
        ctx.fillStyle = "#fff";
        ctx.lineWidth = 3;
        ctx.fillRect(x, 0, train.wagonWidth, train.wagonHeight);

      }

      // Zwarte ramen (niet doorzichtig)
      ctx.fillStyle = "#000";
      let raamCount = isLoc ? 3 : 4;
      for (let i = 0; i < raamCount; i++) {
        ctx.fillRect(x + 22 + i * 28, 14, 22, 18);
      }

      // Wielen
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(x + 28, train.wagonHeight, 12, 0, Math.PI * 2);
      ctx.arc(x + train.wagonWidth - 28, train.wagonHeight, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Koppelingen tussen wagons
    ctx.strokeStyle = "#63d866";
    ctx.lineWidth = 4;
    for (let w = 1; w < train.wagonCount; w++) {
      let prevX = (w - 1) * (train.wagonWidth + train.spacing) + train.wagonWidth;
      let currX = w * (train.wagonWidth + train.spacing);
      ctx.beginPath();
      ctx.moveTo(prevX, train.wagonHeight - 6);
      ctx.lineTo(currX, train.wagonHeight - 6);
      ctx.stroke();
    }

    ctx.restore();
  }

  function updateTrain() {
    if (!train.visible) {
      train.timer += 16.7;
      if (train.timer > train.interval) {
        train.visible = true;
        randomizeTrain();
        train.timer = 0;
        // Volgende trein pas na deze + minimaal 6s
        train.interval = 6000 + Math.random() * 6000;
      }
    } else {
      train.x += train.speed;
      // Check of de trein volledig uit beeld is
      if (
        (train.direction === 1 && train.x > canvas.width + 40) ||
        (train.direction === -1 && train.x < -train.wagonCount * (train.wagonWidth + train.spacing) - 40)
      ) {
        train.visible = false;
        train.timer = 0;
      }
    }
  }

  // Animatie loop
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Donkere achtergrond
    ctx.fillStyle = '#111';
    ctx.globalAlpha = 0.9;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;

    drawLines();

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }

    updateTrain();
    if (train.visible) drawTrain();

    requestAnimationFrame(animate);
  }

  animate();
  window.addEventListener('resize', () => {
    resize();
    setTrainY();
    initParticles();
  });
  setTrainY();
});

