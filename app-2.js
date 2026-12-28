// ==========================================
// MAMA'S TADKA — PHOTOREALISTIC 3D JAR & GAME
// ==========================================

const UNIT_PRICE = 249;
let currentQty = 1;
let selectedFlavorName = "Khatta Meetha Aam";

// 1. DAILY WIN & BUNDLE PRICING LOGIC
function getTodayKey() {
  const now = new Date();
  return `mamas_tadka_10p_${now.getFullYear()}_${now.getMonth() + 1}_${now.getDate()}`;
}

function getTodayCoupon() {
  return localStorage.getItem(getTodayKey());
}

function adjustQty(delta) {
  currentQty = Math.max(1, Math.min(25, currentQty + delta));
  const qtyEl = document.getElementById("qty-num");
  const cartEl = document.getElementById("nav-cart-btn");
  if (qtyEl) qtyEl.innerText = currentQty;
  if (cartEl) cartEl.innerText = `Cart (${currentQty})`;
  updateOrderSummary();
}

function updateOrderSummary() {
  const subtotal = currentQty * UNIT_PRICE;
  let totalDiscount = 0;
  const offerLines = [];

  if (currentQty >= 2) {
    const bundleDiscount = UNIT_PRICE * 0.05;
    totalDiscount += bundleDiscount;
    offerLines.push(`✓ 5% Off One Jar Applied (−₹${bundleDiscount.toFixed(2)})`);
  }

  if (currentQty >= 5) {
    const freeSmallCount = Math.floor(currentQty / 5);
    offerLines.push(`🎁 +${freeSmallCount} Small Achaar Jar${freeSmallCount > 1 ? "s" : ""} FREE!`);
  }

  const coupon = getTodayCoupon();
  if (coupon) {
    totalDiscount += 0.10;
    offerLines.push(`✓ ₹0.10 Daily Game Discount Applied (${coupon})`);
  }

  const payable = Math.max(0, subtotal - totalDiscount);
  const offersEl = document.getElementById("applied-offers");
  const ctaEl = document.getElementById("reserve-cta");
  if (offersEl) offersEl.innerHTML = offerLines.map(line => `<div>${line}</div>`).join("");
  if (ctaEl) ctaEl.innerText = `Reserve Batch 01 — ₹${payable.toFixed(2)}`;
}

function reserveOrder() {
  const freeNote = currentQty >= 5 ? ` + ${Math.floor(currentQty / 5)} FREE Small Achaar Jar(s)` : "";
  const ctaEl = document.getElementById("reserve-cta");
  const finalStr = ctaEl ? ctaEl.innerText.replace("Reserve Batch 01 — ", "") : "";
  alert(
    `Mama's Tadka — Batch 01 Pre-Booking Saved!\n\n` +
    `Variety: ${selectedFlavorName}\n` +
    `Quantity: ${currentQty}x 400g Glass Barni${freeNote}\n` +
    `Total Payable: ${finalStr}`
  );
}

// 2. PHOTOREALISTIC 3D GLASS ACHAAR JAR
let jarGroup, frontLabelMesh, pickleFillMesh;

function createSpicedPickleTexture(baseHex = "#C84B31") {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  // Rich chili-mustard oil base
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 1024, 1024);

  // Mottled red-orange oil pockets
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 18 + Math.random() * 48;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    const tone = i % 3 === 0 ? "rgba(230, 140, 20, 0.45)" : (i % 2 === 0 ? "rgba(155, 34, 14, 0.5)" : "rgba(217, 95, 24, 0.45)");
    grad.addColorStop(0, tone);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sun-cured raw mango chunks
  for (let i = 0; i < 110; i++) {
    ctx.save();
    ctx.translate(Math.random() * 1024, Math.random() * 1024);
    ctx.rotate(Math.random() * Math.PI);
    ctx.fillStyle = i % 2 === 0 ? "#D98A1C" : "#B86B14";
    ctx.strokeStyle = "#7C2D12";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-24, -16, 48 + Math.random() * 20, 32 + Math.random() * 16, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 500+ Black Kalonji (nigella) & Yellow Mustard Seeds
  for (let i = 0; i < 550; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const isBlackSeed = i % 2 === 0;
    ctx.fillStyle = isBlackSeed ? "#1A120B" : "#FACC15";
    ctx.beginPath();
    ctx.arc(x, y, isBlackSeed ? 3.2 : 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createCottonLabelTexture(flavorTitle, primaryHex = "#E85D1A", accentHex = "#FACC15") {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  // Warm Off-White Cotton Label
  ctx.fillStyle = "#FAF6EE";
  ctx.fillRect(0, 0, 1024, 512);

  // Top & Bottom Vibrant Orange-Terracotta Bands
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 1024, 52);
  ctx.fillRect(0, 460, 1024, 52);

  // Crisp Thin Yellow Accent Stripes Inside Borders
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 62, 1024, 7);
  ctx.fillRect(0, 443, 1024, 7);

  // Brand Title: MAMA'S TADKA
  ctx.fillStyle = primaryHex;
  ctx.font = "bold 62px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("MAMA'S TADKA", 512, 168);

  // Yellow Center Underline
  ctx.fillStyle = accentHex;
  ctx.fillRect(312, 190, 400, 5);

  // Flavor Name
  ctx.fillStyle = "#1C110A";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(flavorTitle.toUpperCase(), 512, 258);

  // Subtitle
  ctx.fillStyle = primaryHex;
  ctx.font = "600 22px sans-serif";
  ctx.fillText("ARTISANAL SUN-DRIED MANGO PICKLE • 400G", 512, 314);

  // Green Indian Vegetarian Mark
  ctx.strokeStyle = "#2E7D32";
  ctx.lineWidth = 4;
  ctx.strokeRect(492, 348, 40, 40);
  ctx.fillStyle = "#2E7D32";
  ctx.beginPath();
  ctx.arc(512, 368, 11, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function initJar3D() {
  const container = document.getElementById("jar-3d-stage");
  if (!container || typeof THREE === "undefined") return;

  const width = container.clientWidth || 350;
  const height = container.clientHeight || 450;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.set(0, 0.2, 6.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  // Studio Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.9));

  const keyLight = new THREE.DirectionalLight(0xFFF8EB, 1.45);
  keyLight.position.set(4, 7, 6);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xFFE4B5, 0.75);
  fillLight.position.set(-5, 3, 4);
  scene.add(fillLight);

  const topLight = new THREE.PointLight(0xFFD700, 1.4, 12);
  topLight.position.set(0, 5, 3);
  scene.add(topLight);

  jarGroup = new THREE.Group();

  // Wide-Mouth Glass Jar Profile (Matches Reference Photo)
  const glassProfile = [
    new THREE.Vector2(0.0, -1.62),
    new THREE.Vector2(0.96, -1.62),
    new THREE.Vector2(1.15, -1.44),
    new THREE.Vector2(1.16, 0.92),
    new THREE.Vector2(0.98, 1.18),
    new THREE.Vector2(0.95, 1.42),
    new THREE.Vector2(1.01, 1.46)
  ];
  const glassGeo = new THREE.LatheGeometry(glassProfile, 64);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.06,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    side: THREE.DoubleSide
  });
  jarGroup.add(new THREE.Mesh(glassGeo, glassMat));

  // Thick Clear Glass Base
  const baseGeo = new THREE.CylinderGeometry(1.12, 0.98, 0.16, 48);
  const baseMat = new THREE.MeshPhysicalMaterial({
    color: 0xF8FAFC,
    transparent: true,
    opacity: 0.55,
    roughness: 0.08,
    clearcoat: 1.0
  });
  const glassBase = new THREE.Mesh(baseGeo, baseMat);
  glassBase.position.y = -1.55;
  jarGroup.add(glassBase);

  // Textured Masala & Mango Core Inside Glass
  const fillGeo = new THREE.CylinderGeometry(1.07, 1.06, 2.52, 48);
  const fillMat = new THREE.MeshStandardMaterial({
    map: createSpicedPickleTexture("#C84B31"),
    roughness: 0.38,
    metalness: 0.05
  });
  pickleFillMesh = new THREE.Mesh(fillGeo, fillMat);
  pickleFillMesh.position.y = -0.22;
  jarGroup.add(pickleFillMesh);

  // Glossy Golden Mustard Oil Meniscus on Top
  const oilTopGeo = new THREE.CylinderGeometry(1.05, 1.05, 0.12, 48);
  const oilTopMat = new THREE.MeshPhysicalMaterial({
    color: 0xD97706,
    transparent: true,
    opacity: 0.9,
    roughness: 0.08,
    clearcoat: 1.0
  });
  const oilTop = new THREE.Mesh(oilTopGeo, oilTopMat);
  oilTop.position.y = 1.04;
  jarGroup.add(oilTop);

  // Front Wrap-Around Paper Label
  const labelGeo = new THREE.CylinderGeometry(1.172, 1.172, 1.38, 64, 1, true, -Math.PI * 0.46, Math.PI * 0.92);
  const labelMat = new THREE.MeshStandardMaterial({
    map: createCottonLabelTexture("Khatta Meetha Aam", "#E85D1A", "#FACC15"),
    roughness: 0.48
  });
  frontLabelMesh = new THREE.Mesh(labelGeo, labelMat);
  frontLabelMesh.position.y = -0.18;
  jarGroup.add(frontLabelMesh);

  // Brushed Gold Metal Twist-Off Lid
  const lidMat = new THREE.MeshStandardMaterial({
    color: 0xE5B80B,
    roughness: 0.24,
    metalness: 0.88
  });
  const lidMain = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.03, 0.34, 64), lidMat);
  lidMain.position.y = 1.56;
  jarGroup.add(lidMain);

  const lidTopBevel = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.03, 0.05, 64), lidMat);
  lidTopBevel.position.y = 1.75;
  jarGroup.add(lidTopBevel);

  const lidBottomBead = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.025, 16, 64), lidMat);
  lidBottomBead.rotation.x = Math.PI / 2;
  lidBottomBead.position.y = 1.40;
  jarGroup.add(lidBottomBead);

  scene.add(jarGroup);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = false;

  window.changeFlavor = function(name, primary, accent, note, btn) {
    selectedFlavorName = name;
    document.querySelectorAll(".flavor-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    const noteEl = document.getElementById("flavor-note-text");
    if (noteEl) noteEl.innerText = note;

    frontLabelMesh.material.map = createCottonLabelTexture(name, primary, accent);
    frontLabelMesh.material.needsUpdate = true;

    pickleFillMesh.material.map = createSpicedPickleTexture(primary);
    pickleFillMesh.material.needsUpdate = true;
  };

  const clock = new THREE.Clock();
  function renderJar() {
    requestAnimationFrame(renderJar);
    const elapsed = clock.getElapsedTime();
    jarGroup.position.y = Math.sin(elapsed * 1.7) * 0.06;
    jarGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.22;
    controls.update();
    renderer.render(scene, camera);
  }
  renderJar();

  window.addEventListener("resize", () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w && h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
  });
}

// 3. 3D CATCH-THE-TADKA MINI-GAME (WIN ₹0.10 ONCE PER DAY)
let gScene, gCamera, gRenderer, brassBowl, fallingDrops = [];
let gameActive = false, score = 0, lives = 3, dropInterval, targetBowlX = 0;

function initGame3D() {
  const stage = document.getElementById("game-3d-stage");
  if (!stage || typeof THREE === "undefined") return;

  const w = stage.clientWidth || 320;
  const h = stage.clientHeight || 270;

  gScene = new THREE.Scene();
  gCamera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  gCamera.position.set(0, 1.1, 7.2);

  gRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  gRenderer.setSize(w, h);
  gRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  stage.appendChild(gRenderer.domElement);

  gScene.add(new THREE.AmbientLight(0xffffff, 1.05));
  const dir = new THREE.DirectionalLight(0xFFF3D6, 1.4);
  dir.position.set(3, 7, 5);
  gScene.add(dir);

  brassBowl = new THREE.Group();
  const bowlBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 28, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0xE6A100, metalness: 0.78, roughness: 0.25, side: THREE.DoubleSide })
  );
  const bowlRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.05, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xFDE047, metalness: 0.85, roughness: 0.2 })
  );
  bowlRim.rotation.x = Math.PI / 2;
  brassBowl.add(bowlBody, bowlRim);
  brassBowl.position.set(0, -1.75, 0);
  gScene.add(brassBowl);

  function updateBowlTarget(clientX) {
    if (!gameActive) return;
    const rect = stage.getBoundingClientRect();
    const norm = ((clientX - rect.left) / rect.width) * 2 - 1;
    targetBowlX = Math.max(-2.6, Math.min(2.6, norm * 3.1));
  }

  stage.addEventListener("mousemove", e => updateBowlTarget(e.clientX));
  stage.addEventListener("touchmove", e => {
    if (e.touches.length) updateBowlTarget(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener("keydown", e => {
    if (!gameActive) return;
    if (e.key === "ArrowLeft") targetBowlX = Math.max(-2.6, targetBowlX - 0.55);
    if (e.key === "ArrowRight") targetBowlX = Math.min(2.6, targetBowlX + 0.55);
  });

  const savedCode = getTodayCoupon();
  if (savedCode) {
    document.getElementById("game-status-text").innerHTML = "<b>Today's ₹0.10 Reward Claimed!</b><br>Come back tomorrow to play again.";
    document.getElementById("coupon-tag").style.display = "inline-block";
    document.getElementById("coupon-tag").innerText = savedCode;
    document.getElementById("play-btn").style.display = "none";
  }

  function animateGame() {
    requestAnimationFrame(animateGame);
    brassBowl.position.x += (targetBowlX - brassBowl.position.x) * 0.24;

    if (gameActive) {
      for (let i = fallingDrops.length - 1; i >= 0; i--) {
        const drop = fallingDrops[i];
        drop.mesh.position.y -= drop.speed;
        drop.mesh.rotation.x += 0.06;
        drop.mesh.rotation.z += 0.05;

        if (Math.abs(drop.mesh.position.y - (-1.65)) < 0.42 && Math.abs(drop.mesh.position.x - brassBowl.position.x) < 0.92) {
          gScene.remove(drop.mesh);
          fallingDrops.splice(i, 1);

          if (drop.type === "burnt") {
            lives--;
            document.getElementById("lives-val").innerText = "❤️".repeat(Math.max(0, lives)) || "💔";
            if (lives <= 0) {
              endTadkaGame(false);
              break;
            }
          } else {
            score++;
            document.getElementById("score-val").innerText = score;
            if (score >= 10) {
              endTadkaGame(true);
              break;
            }
          }
          continue;
        }

        if (drop.mesh.position.y < -3.2) {
          gScene.remove(drop.mesh);
          fallingDrops.splice(i, 1);
        }
      }
    }

    gRenderer.render(gScene, gCamera);
  }
  animateGame();
}

function spawnDrop() {
  const roll = Math.random();
  let mesh, type;
  if (roll < 0.52) {
    mesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28, 1),
      new THREE.MeshStandardMaterial({ color: 0x84CC16, roughness: 0.4 })
    );
    mesh.scale.set(1.25, 0.65, 0.8);
    type = "mango";
  } else if (roll < 0.80) {
    mesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.58, 14),
      new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.35 })
    );
    type = "chili";
  } else {
    mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 })
    );
    type = "burnt";
  }
  mesh.position.set((Math.random() - 0.5) * 4.8, 2.9, 0);
  gScene.add(mesh);
  fallingDrops.push({ mesh, type, speed: 0.055 + Math.random() * 0.03 });
}

function startTadkaGame() {
  if (getTodayCoupon()) return;
  fallingDrops.forEach(d => gScene.remove(d.mesh));
  fallingDrops = [];
  score = 0;
  lives = 3;
  document.getElementById("score-val").innerText = "0";
  document.getElementById("lives-val").innerText = "❤️❤️❤️";
  document.getElementById("game-overlay").style.display = "none";
  gameActive = true;
  dropInterval = setInterval(spawnDrop, 550);
}

function endTadkaGame(won) {
  gameActive = false;
  clearInterval(dropInterval);
  const overlay = document.getElementById("game-overlay");
  overlay.style.display = "flex";

  if (won) {
    const code = "TADKA10P-" + Math.random().toString(36).substring(2, 6).toUpperCase();
    localStorage.setItem(getTodayKey(), code);
    document.getElementById("game-status-text").innerHTML = "<b>You Won ₹0.10 Instant Discount!</b><br>Applied to your jar total (1 win per day).";
    document.getElementById("coupon-tag").style.display = "inline-block";
    document.getElementById("coupon-tag").innerText = code;
    document.getElementById("play-btn").style.display = "none";
    updateOrderSummary();
  } else {
    document.getElementById("game-status-text").innerHTML = `<b>Out of Lives!</b><br>You caught ${score}/10 items. Dodge the black burnt pieces and try again!`;
    document.getElementById("play-btn").innerText = "Try Again";
  }
}

window.addEventListener("DOMContentLoaded", () => {
  updateOrderSummary();
  initJar3D();
  initGame3D();
});
