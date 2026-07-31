document.addEventListener("DOMContentLoaded", () => {
  const workSection = document.querySelector(".work");
  const textContainer = document.querySelector(".text-container");
  const cardsContainer = document.querySelector(".cards");

  // Guard against missing DOM elements
  if (!workSection || !textContainer || !cardsContainer) return;

  const lenis = new Lenis();

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const moveDistance = window.innerWidth * 5;
  let currentXPosition = 0;

  const lerp = (start, end, t) => start * (1 - t) + end * t;

  // ----- Canvas Grid -----
  const gridCanvas = document.createElement("canvas");
  gridCanvas.id = "grid-canvas";
  workSection.appendChild(gridCanvas);
  const gridCtx = gridCanvas.getContext("2d");

  const resizeGridCanvas = () => {
    const dpr = window.devicePixelRatio || 1;
    gridCanvas.width = window.innerWidth * dpr;
    gridCanvas.height = window.innerHeight * dpr;
    gridCanvas.style.width = `${window.innerWidth}px`;
    gridCanvas.style.height = `${window.innerHeight}px`;
    gridCtx.scale(dpr, dpr);
  };

  const drawGrid = (scrollProgress = 0) => {
    gridCtx.clearRect(0, 0, gridCanvas.width, gridCanvas.height);
    gridCtx.fillStyle = "black";
    gridCtx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    gridCtx.fillStyle = "#f40c3f";

    const dotSize = 1;
    const spacing = 30;
    const rows = Math.ceil(window.innerHeight / spacing);
    const cols = Math.ceil(window.innerWidth / spacing) + 15;

    const offset = (scrollProgress * spacing * 10) % spacing;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        gridCtx.beginPath();
        gridCtx.arc(
          x * spacing - offset,
          y * spacing,
          dotSize,
          0,
          Math.PI * 2
        );
        gridCtx.fill();
      }
    }
  };

  // ----- THREE.JS Setup -----
  const lettersScene = new THREE.Scene();
  const lettersCamera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  lettersCamera.position.z = 20;

  const lettersRenderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
  });
  lettersRenderer.setSize(window.innerWidth, window.innerHeight);
  lettersRenderer.setClearColor(0x000000, 0);
  lettersRenderer.setPixelRatio(window.devicePixelRatio);
  lettersRenderer.domElement.id = "letters-canvas";
  workSection.appendChild(lettersRenderer.domElement);

  // ----- Animated Text Paths -----
  const createTextAnimationPath = (yPos, amplitude) => {
    const points = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      points.push(
        new THREE.Vector3(
          -25 + 50 * t,
          yPos + Math.sin(t * Math.PI) * -amplitude,
          (1 - Math.pow(Math.abs(t - 0.5) * 2, 2)) * -5
        )
      );
    }

    const curve = new THREE.CatmullRomCurve3(points);
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(100)),
      new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 1 })
    );
    line.curve = curve;
    return line;
  };

  const paths = [
    createTextAnimationPath(7.5, 1.5),
    createTextAnimationPath(2.5, 0.8),
    createTextAnimationPath(-2.5, 0.8),
    createTextAnimationPath(-7.5, 1.5),
  ];

  paths.forEach(line => lettersScene.add(line));

  const lettersPositions = new Map();
  const letters = ["E", "V", "E", "N", "T", "S"];
  const lineSpeedMultipliers = [0.8, 1, 0.7, 0.9];

  paths.forEach((line, index) => {
    line.letterElements = letters.map((char, i) => {
      const el = document.createElement("div");
      el.className = "letter";
      el.textContent = char;
      textContainer.appendChild(el);
      lettersPositions.set(el, {
        current: { x: 0, y: 0 },
        target: { x: 0, y: 0 }
      });
      return el;
    });
  });

  const updateTargetPositions = (scrollProgress) => {
    paths.forEach((line, index) => {
      line.letterElements.forEach((el, i) => {
        const point = line.curve.getPoint(
          (i / 14 + scrollProgress * lineSpeedMultipliers[index]) % 1
        );
        const vector = point.clone().project(lettersCamera);
        const position = lettersPositions.get(el);
        position.target = {
          x: (vector.x * 0.5 + 0.5) * window.innerWidth,
          y: (vector.y * -0.5 + 0.5) * window.innerHeight
        };
      });
    });
  };

  const updateLetterPositions = () => {
    lettersPositions.forEach((position, element) => {
      const dx = position.target.x - position.current.x;
      const dy = position.target.y - position.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // If the target jumped across the screen (wrap-around), jump instantly
      if (distance > window.innerWidth * 0.5) {
        position.current.x = position.target.x;
        position.current.y = position.target.y;
      } else {
        position.current.x = lerp(position.current.x, position.target.x, 0.07);
        position.current.y = lerp(position.current.y, position.target.y, 0.07);
      }
      
      element.style.transform = `translate(-50%, -50%) translate3d(${position.current.x}px, ${position.current.y}px, 0)`;
    });
  };

  let targetXPosition = 0;
  const updateCardsTarget = (scrollProgress) => {
    targetXPosition = -moveDistance * scrollProgress;
  };

  const updateCardsPosition = () => {
    currentXPosition = lerp(currentXPosition, targetXPosition, 0.07);
    gsap.set(cardsContainer, { x: currentXPosition });
  };

  const animate = () => {
    updateLetterPositions();
    updateCardsPosition();
    lettersRenderer.render(lettersScene, lettersCamera);
    requestAnimationFrame(animate);
  };

  // Initialize
  resizeGridCanvas();
  drawGrid(0);

  const workTrigger = ScrollTrigger.create({
    trigger: ".work",
    start: "top top",
    end: "+=700%",
    pin: true,
    scrub: 1,
    onUpdate: (self) => {
      updateTargetPositions(self.progress);
      updateCardsTarget(self.progress);
      drawGrid(self.progress);
    },
  });

  updateTargetPositions(0);
  animate();

  window.addEventListener("resize", () => {
    const progress = workTrigger ? workTrigger.progress : 0;
    resizeGridCanvas();
    drawGrid(progress);
    
    lettersCamera.aspect = window.innerWidth / window.innerHeight;
    lettersCamera.updateProjectionMatrix();
    lettersRenderer.setSize(window.innerWidth, window.innerHeight);
    
    updateTargetPositions(progress);
  });
});