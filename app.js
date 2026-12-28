// ==========================================
// MAMA'S TADKA — 3D JAR, GAME & BUNDLE LOGIC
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
  document.getElementById("qty-num").innerText = currentQty;
  document.getElementById("nav-cart-btn").innerText = `Cart (${currentQty})`;
  updateOrderSummary();
}

function updateOrderSummary() {
  const subtotal = currentQty * UNIT_PRICE;
  let totalDiscount = 0;
  const offerLines = [];

  // Rule 1: Purchase of 2+ gets 5% off ONE achaar price
  if (currentQty >= 2) {
    const bundleDiscount = UNIT_PRICE * 0.05;
    totalDiscount += bundleDiscount;
    offerLines.push(`✓ 5% Off One Jar Applied (−₹${bundleDiscount.toFixed(2)})`);
  }

  // Rule 2: Purchase of 5+ gets 1 small achaar free
  if (currentQty >= 5) {
    const freeSmallCount = Math.floor(currentQty / 5);
    offerLines.push(`🎁 +${freeSmallCount} Small Achaar Jar${freeSmallCount > 1 ? "s" : ""} FREE!`);
  }

  // Rule 3: 3D Game Win gives ₹0.10 (10 Paise) off once per day
  const coupon = getTodayCoupon();
  if (coupon) {
    totalDiscount += 0.10;
    offerLines.push(`✓ ₹0.10 Daily Game Discount Applied (${coupon})`);
  }

  const payable = Math.max(0, subtotal - totalDiscount);
  document.getElementById("applied-offers").innerHTML = offerLines.map(line => `<div>${line}</div>`).join("");
  document.getElementById("reserve-cta").innerText = `Reserve Batch 01 — ₹${payable.toFixed(2)}`;
}

function reserveOrder() {
  const freeNote = currentQty >= 5 ? ` + ${Math.floor(currentQty / 5)} FREE Small Achaar Jar(s)` : "";
  const finalStr = document.getElementById("reserve-cta").innerText.replace("Reserve Batch 01 — ", "");
  alert(
    `Mama's Tadka — Batch 01 Pre-Booking Saved!\n\n` +
    `Variety: ${selectedFlavorName}\n` +
    `Quantity: ${currentQty}x 400g Glass Barni${freeNote}\n` +
    `Total Payable: ${finalStr}`
  );
}

// 2. REALISTIC 3D TRANSPARENT GLASS ACHAAR JAR
let jarGroup, frontLabelMesh, masalaBaseMat;

function createCottonLabelTexture(flavorTitle, primaryHex, accentHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  // Warm Textured Cream Paper
  ctx.fillStyle = "#FBF7F0";
  ctx.fillRect(0, 0, 1024, 512);

  // Top & Bottom Accent Bands
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 1024, 46);
  ctx.fillRect(0, 466, 1024, 46);

  // Inner Gold Foil Frame
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(42, 66, 940, 380);

  // Brand Title Centered
  ctx.fillStyle = primaryHex;
  ctx.font = "bold 58px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("MAMA'S TADKA", 512, 165);

  // Decorative Divider
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(320, 192);
  ctx.lineTo(704, 192);
  ctx.stroke();

  // Flavor Name
  ctx.fillStyle = "#1C110A";
  ctx.font = "bold 42px sans-serif";
  ctx.fillText(flavorTitle.toUpperCase(), 512, 256);

  // Subtitle
  ctx.fillStyle = primaryHex;
  ctx.font = "600 21px sans-serif";
  ctx.fillText("ARTISANAL SUN-CURED MANGO PICKLE • 400G", 512, 314);

  // Indian Vegetarian Mark
  ctx.strokeStyle = "#2E5A27";
  ctx.lineWidth = 4;
  ctx.strokeRect(494, 348, 36, 36);
  ctx.fillStyle = "#2E5A27";
  ctx.beginPath();
  ctx.arc(512, 366, 10, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function initJar3D() {
  const container = document.getElementById("jar-3d-stage");
  if (!container || typeof THREE === "undefined") return;

  const width = container.clientWidth || 350;
  const height = container.clientHeight || 440;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(0, 0.25, 6.1);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Studio Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.95));

  const keyLight = new THREE.DirectionalLight(0xFFF6E5, 1.35);
  keyLight.position.set(4, 7, 6);
  scene.add(keyLight);

  const warmRim = new THREE.PointLight(0xE6A100, 1.6, 12);
  warmRim.position.set(-4, 2, 4);
  scene.add(warmRim);

  jarGroup = new THREE.Group();

  // Fluted Glass Barni Silhouette
  const glassProfile = [
    new THREE.Vector2(0.0, -1.55),
    new THREE.Vector2(0.95, -1.55),
    new THREE.Vector2(1.12, -1.38),
    new THREE.Vector2(1.14, 0.85),
    new THREE.Vector2(0.90, 1.15),
    new THREE.Vector2(0.86, 1.42),
    new THREE.Vector2(0.92, 1.46)
  ];
  const glassGeo = new THREE.LatheGeometry(glassProfile, 48);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.32,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    side: THREE.DoubleSide
  });
  jarGroup.add(new THREE.Mesh(glassGeo, glassMat));

  // Spiced Masala Base Inside Glass
  const fillGeo = new THREE.CylinderGeometry(1.02, 1.0, 2.15, 36);
  masalaBaseMat = new THREE.MeshStandardMaterial({ color: 0xC84B31, roughness: 0.65 });
  const masalaCore = new THREE.Mesh(fillGeo, masalaBaseMat);
  masalaCore.position.y = -0.35;
  jarGroup.add(masalaCore);

  // Visible Raw Mango Chunks & Roasted Spices
  const chunkGeo = new THREE.DodecahedronGeometry(0.23, 1);
  const greenMangoMat = new THREE.MeshStandardMaterial({ color: 0x84CC16, roughness: 0.45 });
  const goldenMangoMat = new THREE.MeshStandardMaterial({ color: 0xEAB308, roughness: 0.45 });
  const spiceMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.8 });

  for (let i = 0; i < 32; i++) {
    const angle = (i / 32) * Math.PI * 6;
    const yPos = -1.25 + (i / 32) * 1.95;
    const rad = 0.78 + (i % 3) * 0.05;
    const mat = i % 4 === 0 ? spiceMat : (i % 2 === 0 ? greenMangoMat : goldenMangoMat);
    const chunk = new THREE.Mesh(chunkGeo, mat);
    chunk.position.set(Math.cos(angle) * rad, yPos, Math.sin(angle) * rad);
    chunk.rotation.set(i, i * 0.6, i * 0.4);
    jarGroup.add(chunk);
  }

  // Golden Kachi Ghani Mustard Oil Top Layer
  const oilGeo = new THREE.CylinderGeometry(1.03, 1.03, 0.22, 36);
  const oilMat = new THREE.MeshPhysicalMaterial({
    color: 0xE6A100,
    transparent: true,
    opacity: 0.86,
    roughness: 0.1
  });
  const oilLayer = new THREE.Mesh(oilGeo, oilMat);
  oilLayer.position.y = 0.84;
  jarGroup.add(oilLayer);

  // Front-Facing Paper Label
  const labelGeo = new THREE.CylinderGeometry(1.155, 1.155, 1.32, 48, 1, true, -Math.PI * 0.44, Math.PI * 0.88);
  const labelMat = new THREE.MeshStandardMaterial({
    map: createCottonLabelTexture("Khatta Meetha Aam", "#C84B31", "#E6A100"),
    roughness: 0.45
  });
  frontLabelMesh = new THREE.Mesh(labelGeo, labelMat);
  frontLabelMesh.position.y = -0.22;
  jarGroup.add(frontLabelMesh);

  // Brushed Gold Metal Twist-Off Lid
  const lidMat = new THREE.MeshStandardMaterial({ color: 0xE6A100, roughness: 0.22, metalness: 0.85 });
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.30, 48), lidMat);
  lid.position.y = 1.50;
  jarGroup.add(lid);

  const lidLip = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.08, 48), lidMat);
  lidLip.position.y = 1.38;
  jarGroup.add(lidLip);

  scene.add(jarGroup);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = false;

  window.changeFlavor = function(name, primary, accent, note, btn) {
    selectedFlavorName = name;
    document.querySelectorAll(".flavor-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("flavor-note-text").innerText = note;

    frontLabelMesh.material.map = createCottonLabelTexture(name, primary, accent);
    frontLabelMesh.material.needsUpdate = true;
    masalaBaseMat.color.set(primary);
  };

  const clock = new THREE.Clock();
  function renderJar() {
    requestAnimationFrame(renderJar);
    const elapsed = clock.getElapsedTime();
    jarGroup.position.y = Math.sin(elapsed * 1.8) * 0.07;
    jarGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.25;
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

  // 3D Brass Bowl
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

  // Check if user already won today's ₹0.10 reward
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
