
/* ============================================
   CUSTOMIZATION AND ADJUSTMENT — JAVASCRIPT
   Modify the values below to customize
   images, positions, sizes, and gameplay.
   ============================================ */

const CONFIG = {

    /* ========================================
       A. IMAGE ASSETS
       ======================================== */

    assets: {

        // CUSTOMIZATION: PNG image for Outis.
        runner: "assets/runner.png",

        // CUSTOMIZATION: PNG image for the landmine.
        obstacle1: "assets/obstacle1.png",

        // CUSTOMIZATION: PNG image for barbed wire.
        obstacle2: "assets/obstacle2.png",

        // CUSTOMIZATION: PNG image for the battlefield background.
        background: "assets/background.png",

        // CUSTOMIZATION: PNG image for natural smoke.
        doodad1: "assets/doodad1.png",

        // CUSTOMIZATION: PNG image for battlefield fire.
        doodad2: "assets/doodad2.png"

    },


    /* ========================================
       B. RUNNER
       ======================================== */

    runner: {

        // Horizontal position of Outis.
        x: 135,

        // Vertical adjustment relative to the ground.
        yOffset: 0,

        // Maximum displayed image width.
        maxWidth: 75,

        // Maximum displayed image height.
        maxHeight: 105,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 0,

        // Initial upward jump velocity.
        jumpStrength: 760,

        // Downward gravitational acceleration.
        gravity: 1900,

        // Shrinks the horizontal collision hitbox.
        hitboxPaddingX: 13,

        // Shrinks the vertical collision hitbox.
        hitboxPaddingY: 9

    },


    /* ========================================
       C. OBSTACLE 1 - LANDMINE
       ======================================== */

    obstacle1: {

        // Maximum landmine width.
        maxWidth: 48,

        // Maximum landmine height.
        maxHeight: 38,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 0,

        // Distance above or below the ground.
        groundOffset: 0,

        // Horizontal hitbox padding.
        hitboxPaddingX: 6,

        // Vertical hitbox padding.
        hitboxPaddingY: 5

    },


    /* ========================================
       D. OBSTACLE 2 - BARBED WIRE
       ======================================== */

    obstacle2: {

        // Maximum barbed wire width.
        maxWidth: 115,

        // Maximum barbed wire height.
        maxHeight: 65,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 0,

        // Distance above or below the ground.
        groundOffset: 0,

        // Horizontal hitbox padding.
        hitboxPaddingX: 12,

        // Vertical hitbox padding.
        hitboxPaddingY: 12

    },


    /* ========================================
       E. BACKGROUND
       ======================================== */

    background: {

        // Horizontal background adjustment.
        offsetX: 0,

        // Vertical background adjustment.
        offsetY: 0,

        // Background image scaling multiplier.
        scale: 1,

        // Horizontal background scrolling speed.
        scrollSpeed: 18,

        // Fallback battlefield sky color.
        fallbackColor: "#383b3d",

        // Vertical alignment of the background image.
        alignment: "center"

    },


    /* ========================================
       F. DOODAD 1 - NATURAL SMOKE
       ======================================== */

    doodad1: {

        // Starting horizontal position.
        x: 0,

        // Vertical position of the smoke.
        y: 125,

        // Maximum smoke image width.
        maxWidth: 230,

        // Maximum smoke image height.
        maxHeight: 110,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 0,

        // Repeat smoke across the battlefield.
        repeat: true,

        // Distance between smoke instances.
        spacing: 35,

        // Slow movement for distant smoke.
        scrollSpeed: 32

    },


    /* ========================================
       G. DOODAD 2 - FLICKERING FIRE
       ======================================== */

    doodad2: {

        // Starting horizontal position.
        x: 80,

        // Vertical position near the battlefield ground.
        y: 325,

        // Maximum fire image width.
        maxWidth: 65,

        // Maximum fire image height.
        maxHeight: 85,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 0,

        // Repeat fire decorations.
        repeat: true,

        // Wider distance between fire instances.
        spacing: 430,

        // Fire moves faster than distant smoke.
        scrollSpeed: 85

    },


    /* ========================================
       H. GAMEPLAY
       ======================================== */

    gameplay: {

        // Starting obstacle movement speed.
        startingSpeed: 330,

        // Maximum obstacle movement speed.
        maxSpeed: 760,

        // Speed increase over time.
        difficultyIncrease: 9,

        // Minimum distance between obstacles.
        minObstacleSpacing: 360,

        // Maximum distance between obstacles.
        maxObstacleSpacing: 560

    },


    /* ========================================
       I. DEBUG - HITBOX VISUALIZATION
       ======================================== */

    debug: {

        // Show or hide actual collision hitboxes.
        showHitboxes: false,

        // Color of the runner's collision hitbox.
        runnerHitboxColor: "#00FF00",

        // Color of obstacle collision hitboxes.
        obstacleHitboxColor: "#FF0000",

        // Thickness of hitbox outlines.
        hitboxLineWidth: 2

    }

};


/* ============================================
   END OF CUSTOMIZATION AND ADJUSTMENT
   GAME LOGIC BELOW
   ============================================ */


/* ============================================
   1. HTML ELEMENTS AND CANVAS
   ============================================ */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("scoreDisplay");
const highScoreDisplay = document.getElementById("highScoreDisplay");

const gameOverlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const startButton = document.getElementById("startButton");
const assetStatus = document.getElementById("assetStatus");

const gameTitle = document.getElementById("gameTitle");
const gameDescription = document.getElementById("gameDescription");
const gameInstructions = document.getElementById("gameInstructions");

if (!canvas || !ctx || !startButton) {
    throw new Error("Required game HTML elements could not be found.");
}

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const GROUND_Y = 390;


/* ============================================
   2. GAME STATE
   ============================================ */

let gameStarted = false;
let gameOver = false;

let score = 0;
let highScore = 0;

let gameSpeed = CONFIG.gameplay.startingSpeed;

let lastTime = 0;
let animationFrame = 0;

let obstacleTimer = 0;
let nextObstacleDistance = 450;

let backgroundOffset = 0;
let doodad1Offset = 0;
let doodad2Offset = 0;

let elapsedTime = 0;

let loadedAssetCount = 0;
let failedAssetCount = 0;


/* ============================================
   3. RUNNER OBJECT
   ============================================ */

const runner = {

    x: CONFIG.runner.x,

    y: 0,

    velocityY: 0,

    width: 0,

    height: 0,

    grounded: true,

    animationTime: 0

};


/* ============================================
   4. OBSTACLE COLLECTION
   ============================================ */

let obstacles = [];


/* ============================================
   5. IMAGE LOADING
   ============================================ */

const images = {

    runner: null,
    obstacle1: null,
    obstacle2: null,
    background: null,
    doodad1: null,
    doodad2: null

};

const imageLoaded = {

    runner: false,
    obstacle1: false,
    obstacle2: false,
    background: false,
    doodad1: false,
    doodad2: false

};


function loadImage(key, path) {

    const image = new Image();

    images[key] = image;

    image.onload = function () {

        imageLoaded[key] = true;

        loadedAssetCount++;

        updateAssetStatus();

    };

    image.onerror = function () {

        imageLoaded[key] = false;

        failedAssetCount++;

        updateAssetStatus();

        console.warn(
            "Image not found. Using Canvas fallback:",
            path
        );

    };

    image.src = path;

}


function updateAssetStatus() {

    const total = 6;

    const finished = loadedAssetCount + failedAssetCount;

    if (finished < total) {

        assetStatus.textContent =
            "Preparing battlefield assets... " +
            finished + "/" + total;

    } else if (failedAssetCount === 0) {

        assetStatus.textContent =
            "All battlefield assets loaded.";

    } else {

        assetStatus.textContent =
            "Battlefield ready. Using Canvas graphics for missing images.";

    }

}


function loadAllImages() {

    for (const key of Object.keys(images)) {

        loadImage(key, CONFIG.assets[key]);

    }

}


/* ============================================
   6. IMAGE DIMENSION CALCULATIONS
   ============================================ */

// Fit an image inside maximum dimensions without distortion.

function getImageDimensions(image, maxWidth, maxHeight, fallbackWidth, fallbackHeight) {

    let sourceWidth = fallbackWidth;
    let sourceHeight = fallbackHeight;

    if (image && imageLoaded[getImageKey(image)]) {

        sourceWidth = image.naturalWidth;
        sourceHeight = image.naturalHeight;

    }

    const ratio = Math.min(
        maxWidth / sourceWidth,
        maxHeight / sourceHeight
    );

    return {

        width: sourceWidth * ratio,

        height: sourceHeight * ratio

    };

}


// Find the generic asset identifier for an image.

function getImageKey(image) {

    for (const key in images) {

        if (images[key] === image) {
            return key;
        }

    }

    return null;

}


// Draw an image using its actual displayed dimensions.

function drawImageFit(image, x, y, width, height) {

    if (!image || !image.complete || image.naturalWidth === 0) {
        return false;
    }

    ctx.drawImage(image, x, y, width, height);

    return true;

}


/* ============================================
   7. RUNNER DIMENSIONS AND PHYSICS
   ============================================ */

function getRunnerDimensions() {

    return getImageDimensions(
        images.runner,
        CONFIG.runner.maxWidth,
        CONFIG.runner.maxHeight,
        60,
        100
    );

}


function resetRunner() {

    const dimensions = getRunnerDimensions();

    runner.width = dimensions.width;
    runner.height = dimensions.height;

    runner.x = CONFIG.runner.x;

    runner.y = GROUND_Y + CONFIG.runner.yOffset;

    runner.velocityY = 0;

    runner.grounded = true;

    runner.animationTime = 0;

}


function jump() {

    if (!gameStarted || gameOver) {
        return;
    }

    // Prevent double jumping.

    if (!runner.grounded) {
        return;
    }

    runner.velocityY = -CONFIG.runner.jumpStrength;

    runner.grounded = false;

}


function updateRunner(deltaTime) {

    if (!runner.grounded) {

        runner.velocityY += CONFIG.runner.gravity * deltaTime;

        runner.y += runner.velocityY * deltaTime;

        const groundPosition = GROUND_Y + CONFIG.runner.yOffset;

        if (runner.y >= groundPosition) {

            runner.y = groundPosition;

            runner.velocityY = 0;

            runner.grounded = true;

        }

    }

    runner.animationTime += deltaTime * gameSpeed / 150;

}


/* ============================================
   8. RUNNER DRAWING
   ============================================ */

function drawRunner() {

    const dimensions = getRunnerDimensions();

    runner.width = dimensions.width;
    runner.height = dimensions.height;

    const x = runner.x - runner.width / 2 +
        CONFIG.runner.imageOffsetX;

    const y = runner.y - runner.height +
        CONFIG.runner.imageOffsetY;

    if (imageLoaded.runner) {

        drawImageFit(
            images.runner,
            x,
            y,
            runner.width,
            runner.height
        );

    } else {

        drawRunnerFallback(x, y, runner.width, runner.height);

    }

}


function drawRunnerFallback(x, y, width, height) {

    const running = runner.grounded;

    const movement = running
        ? Math.sin(runner.animationTime * 2.8) * 4
        : 0;

    const centerX = x + width / 2;

    const centerY = y + height / 2;

    ctx.save();

    ctx.translate(centerX, centerY);

    // Slight body movement during running.

    ctx.rotate(running ? movement * 0.008 : -0.05);

    // Shadow.

    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";

    ctx.beginPath();

    ctx.ellipse(
        0,
        height * 0.46,
        width * 0.35,
        5,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Legs.

    const legMovement = running ? movement : 0;

    ctx.strokeStyle = "#272a2c";

    ctx.lineWidth = 9;

    ctx.lineCap = "round";

    ctx.beginPath();

    ctx.moveTo(-9, height * 0.22);

    ctx.lineTo(-13 + legMovement, height * 0.39);

    ctx.lineTo(-18 + legMovement, height * 0.43);

    ctx.moveTo(9, height * 0.22);

    ctx.lineTo(14 - legMovement, height * 0.39);

    ctx.lineTo(19 - legMovement, height * 0.43);

    ctx.stroke();

    // Boots.

    ctx.fillStyle = "#17191b";

    ctx.fillRect(-24 + legMovement, height * 0.40, 18, 8);

    ctx.fillRect(12 - legMovement, height * 0.40, 18, 8);

    // Body and military coat.

    ctx.fillStyle = "#3e4545";

    ctx.beginPath();

    ctx.moveTo(-17, -height * 0.19);

    ctx.lineTo(17, -height * 0.19);

    ctx.lineTo(21, height * 0.24);

    ctx.lineTo(-20, height * 0.24);

    ctx.closePath();

    ctx.fill();

    // Coat detail.

    ctx.fillStyle = "#a36b42";

    ctx.fillRect(-12, -height * 0.12, 24, 5);

    ctx.fillRect(-3, -height * 0.12, 6, height * 0.31);

    // Belt.

    ctx.fillStyle = "#1d2020";

    ctx.fillRect(-18, height * 0.12, 36, 5);

    // Arms.

    ctx.strokeStyle = "#343b3b";

    ctx.lineWidth = 8;

    ctx.beginPath();

    ctx.moveTo(-15, -height * 0.13);

    ctx.lineTo(-25, height * 0.03 + movement);

    ctx.moveTo(15, -height * 0.13);

    ctx.lineTo(25, height * 0.02 - movement);

    ctx.stroke();

    // Neck.

    ctx.fillStyle = "#d2a58a";

    ctx.fillRect(-5, -height * 0.31, 10, 12);

    // Head.

    ctx.fillStyle = "#d8ae96";

    ctx.beginPath();

    ctx.arc(
        0,
        -height * 0.35,
        14,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Hair.

    ctx.fillStyle = "#393a37";

    ctx.beginPath();

    ctx.arc(
        0,
        -height * 0.39,
        15,
        Math.PI,
        Math.PI * 2
    );

    ctx.fill();

    ctx.fillRect(-14, -height * 0.40, 28, 8);

    // Eyes.

    ctx.fillStyle = "#30231e";

    ctx.fillRect(-7, -height * 0.36, 3, 2);

    ctx.fillRect(4, -height * 0.36, 3, 2);

    // Military shoulder detail.

    ctx.fillStyle = "#b9783c";

    ctx.fillRect(-19, -height * 0.17, 8, 5);

    ctx.restore();

}


/* ============================================
   9. OBSTACLE DIMENSIONS
   ============================================ */

function getObstacleDimensions(type) {

    const settings = CONFIG[type];

    if (type === "obstacle1") {

        return getImageDimensions(
            images.obstacle1,
            settings.maxWidth,
            settings.maxHeight,
            48,
            38
        );

    }

    return getImageDimensions(
        images.obstacle2,
        settings.maxWidth,
        settings.maxHeight,
        115,
        65
    );

}


/* ============================================
   10. OBSTACLE GENERATION
   ============================================ */

function createObstacle() {

    // Randomly select one of the two obstacle types.

    const type = Math.random() < 0.5
        ? "obstacle1"
        : "obstacle2";

    const dimensions = getObstacleDimensions(type);

    obstacles.push({

        type: type,

        x: WIDTH + dimensions.width / 2 + 10,

        width: dimensions.width,

        height: dimensions.height,

        passed: false

    });

}


function updateObstacles(deltaTime) {

    obstacleTimer += gameSpeed * deltaTime;

    if (obstacleTimer >= nextObstacleDistance) {

        createObstacle();

        obstacleTimer = 0;

        const minimum = CONFIG.gameplay.minObstacleSpacing;

        const maximum = CONFIG.gameplay.maxObstacleSpacing;

        nextObstacleDistance =
            minimum + Math.random() * (maximum - minimum);

    }

    for (const obstacle of obstacles) {

        obstacle.x -= gameSpeed * deltaTime;

        if (!obstacle.passed && obstacle.x < runner.x) {

            obstacle.passed = true;

            score += 1;

            updateScoreDisplay();

        }

    }

    // Remove obstacles that have moved off-screen.

    obstacles = obstacles.filter(function (obstacle) {

        return obstacle.x + obstacle.width > -30;

    });

}


/* ============================================
   11. OBSTACLE DRAWING
   ============================================ */

function drawObstacle(obstacle) {

    const type = obstacle.type;

    const settings = CONFIG[type];

    const dimensions = getObstacleDimensions(type);

    obstacle.width = dimensions.width;

    obstacle.height = dimensions.height;

    const x = obstacle.x - obstacle.width / 2 +
        settings.imageOffsetX;

    const y = GROUND_Y - obstacle.height +
        settings.groundOffset +
        settings.imageOffsetY;

    if (imageLoaded[type]) {

        drawImageFit(
            images[type],
            x,
            y,
            obstacle.width,
            obstacle.height
        );

    } else if (type === "obstacle1") {

        drawLandmineFallback(
            x,
            y,
            obstacle.width,
            obstacle.height
        );

    } else {

        drawBarbedWireFallback(
            x,
            y,
            obstacle.width,
            obstacle.height
        );

    }

}


function drawLandmineFallback(x, y, width, height) {

    ctx.save();

    // Shadow.

    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";

    ctx.beginPath();

    ctx.ellipse(
        x + width / 2,
        GROUND_Y + 1,
        width * 0.55,
        5,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Metal body.

    ctx.fillStyle = "#424746";

    ctx.beginPath();

    ctx.ellipse(
        x + width / 2,
        y + height * 0.65,
        width * 0.46,
        height * 0.30,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Outer rim.

    ctx.strokeStyle = "#8b8170";

    ctx.lineWidth = 3;

    ctx.stroke();

    // Top plate.

    ctx.fillStyle = "#555c58";

    ctx.beginPath();

    ctx.ellipse(
        x + width / 2,
        y + height * 0.45,
        width * 0.40,
        height * 0.25,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Warning marking.

    ctx.fillStyle = "#d8782e";

    ctx.fillRect(
        x + width * 0.35,
        y + height * 0.39,
        width * 0.30,
        4
    );

    ctx.fillRect(
        x + width * 0.35,
        y + height * 0.51,
        width * 0.30,
        4
    );

    // Small center detail.

    ctx.fillStyle = "#242727";

    ctx.beginPath();

    ctx.arc(
        x + width / 2,
        y + height * 0.46,
        4,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

}


function drawBarbedWireFallback(x, y, width, height) {

    ctx.save();

    // Supporting posts.

    ctx.fillStyle = "#5c5549";

    ctx.fillRect(
        x + 4,
        y + height * 0.25,
        5,
        height * 0.75
    );

    ctx.fillRect(
        x + width - 9,
        y + height * 0.25,
        5,
        height * 0.75
    );

    // Wire lines.

    ctx.strokeStyle = "#9a8e7b";

    ctx.lineWidth = 2.5;

    for (let i = 0; i < 3; i++) {

        const lineY = y + height * (0.35 + i * 0.22);

        ctx.beginPath();

        ctx.moveTo(x + 5, lineY);

        ctx.lineTo(x + width - 5, lineY);

        ctx.stroke();

    }

    // Barbed points.

    ctx.strokeStyle = "#c2b5a2";

    ctx.lineWidth = 2;

    const count = 6;

    for (let i = 0; i < count; i++) {

        const pointX = x + 12 + i * (width - 24) / (count - 1);

        const pointY = y + height * 0.57;

        ctx.beginPath();

        ctx.moveTo(pointX - 6, pointY - 7);

        ctx.lineTo(pointX + 6, pointY + 7);

        ctx.moveTo(pointX - 6, pointY + 7);

        ctx.lineTo(pointX + 6, pointY - 7);

        ctx.stroke();

    }

    // Ground shadow.

    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";

    ctx.fillRect(
        x,
        GROUND_Y - 2,
        width,
        5
    );

    ctx.restore();

}


/* ============================================
   12. COLLISION HITBOX CALCULATIONS
   ============================================ */

// All collision calculations use these exact rectangles.
// Image offsets are included in the rectangles.

function getRunnerHitbox() {

    const x = runner.x - runner.width / 2 +
        CONFIG.runner.imageOffsetX;

    const y = runner.y - runner.height +
        CONFIG.runner.imageOffsetY;

    return {

        x: x + CONFIG.runner.hitboxPaddingX,

        y: y + CONFIG.runner.hitboxPaddingY,

        width: Math.max(
            0,
            runner.width - CONFIG.runner.hitboxPaddingX * 2
        ),

        height: Math.max(
            0,
            runner.height - CONFIG.runner.hitboxPaddingY * 2
        )

    };

}


function getObstacleHitbox(obstacle) {

    const settings = CONFIG[obstacle.type];

    const x = obstacle.x - obstacle.width / 2 +
        settings.imageOffsetX;

    const y = GROUND_Y - obstacle.height +
        settings.groundOffset +
        settings.imageOffsetY;

    return {

        x: x + settings.hitboxPaddingX,

        y: y + settings.hitboxPaddingY,

        width: Math.max(
            0,
            obstacle.width - settings.hitboxPaddingX * 2
        ),

        height: Math.max(
            0,
            obstacle.height - settings.hitboxPaddingY * 2
        )

    };

}


function checkCollision(first, second) {

    return (

        first.x < second.x + second.width &&

        first.x + first.width > second.x &&

        first.y < second.y + second.height &&

        first.y + first.height > second.y

    );

}


function checkAllCollisions() {

    const runnerHitbox = getRunnerHitbox();

    for (const obstacle of obstacles) {

        const obstacleHitbox = getObstacleHitbox(obstacle);

        if (checkCollision(runnerHitbox, obstacleHitbox)) {

            endGame();

            return;

        }

    }

}


/* ============================================
   13. HITBOX DEBUG DRAWING
   ============================================ */

function drawHitboxes() {

    if (!CONFIG.debug.showHitboxes) {
        return;
    }

    ctx.save();

    ctx.lineWidth = CONFIG.debug.hitboxLineWidth;

    // Runner hitbox.

    const runnerHitbox = getRunnerHitbox();

    ctx.strokeStyle = CONFIG.debug.runnerHitboxColor;

    ctx.strokeRect(
        runnerHitbox.x,
        runnerHitbox.y,
        runnerHitbox.width,
        runnerHitbox.height
    );

    // Both obstacle hitboxes.

    ctx.strokeStyle = CONFIG.debug.obstacleHitboxColor;

    for (const obstacle of obstacles) {

        const obstacleHitbox = getObstacleHitbox(obstacle);

        ctx.strokeRect(
            obstacleHitbox.x,
            obstacleHitbox.y,
            obstacleHitbox.width,
            obstacleHitbox.height
        );

    }

    ctx.restore();

}


/* ============================================
   14. BACKGROUND RENDERING
   ============================================ */

function drawBackground() {

    const image = images.background;

    if (!imageLoaded.background) {

        drawBackgroundFallback();

        return;

    }

    const scale = Math.max(
        WIDTH / image.naturalWidth,
        HEIGHT / image.naturalHeight
    ) * CONFIG.background.scale;

    const drawWidth = image.naturalWidth * scale;

    const drawHeight = image.naturalHeight * scale;

    const alignment = CONFIG.background.alignment;

    let drawY;

    if (alignment === "top") {

        drawY = 0;

    } else if (alignment === "bottom") {

        drawY = HEIGHT - drawHeight;

    } else {

        drawY = (HEIGHT - drawHeight) / 2;

    }

    drawY += CONFIG.background.offsetY;

    const offset = backgroundOffset % drawWidth;

    // Tile the complete background horizontally.
    // Two images are enough to cover the viewport.

    for (let i = -1; i <= 1; i++) {

        const drawX =
            i * drawWidth - offset + CONFIG.background.offsetX;

        if (drawX < WIDTH && drawX + drawWidth > 0) {

            ctx.drawImage(
                image,
                drawX,
                drawY,
                drawWidth,
                drawHeight
            );

        }

    }

}


function drawBackgroundFallback() {

    ctx.fillStyle = CONFIG.background.fallbackColor;

    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Distant battlefield skyline.

    ctx.fillStyle = "#303334";

    ctx.beginPath();

    ctx.moveTo(0, 260);

    ctx.lineTo(90, 225);

    ctx.lineTo(155, 250);

    ctx.lineTo(230, 205);

    ctx.lineTo(330, 245);

    ctx.lineTo(430, 210);

    ctx.lineTo(540, 250);

    ctx.lineTo(640, 215);

    ctx.lineTo(760, 250);

    ctx.lineTo(850, 205);

    ctx.lineTo(960, 245);

    ctx.lineTo(960, 390);

    ctx.lineTo(0, 390);

    ctx.closePath();

    ctx.fill();

    // Distant ruined structures.

    ctx.fillStyle = "#242728";

    for (let i = 0; i < 8; i++) {

        const x = i * 145 - (backgroundOffset * 0.25) % 145;

        ctx.fillRect(x, 270, 85, 120);

        ctx.fillRect(x + 10, 245, 65, 25);

        ctx.fillStyle = "#b55b32";

        ctx.fillRect(x + 22, 290, 5, 12);

        ctx.fillRect(x + 54, 310, 5, 12);

        ctx.fillStyle = "#242728";

    }

    // Ground.

    ctx.fillStyle = "#34302c";

    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);

    ctx.fillStyle = "#51463b";

    ctx.fillRect(0, GROUND_Y, WIDTH, 4);

    // Ground details.

    ctx.fillStyle = "#625044";

    for (let i = 0; i < 15; i++) {

        const x = (
            i * 93 - backgroundOffset
        ) % WIDTH;

        ctx.fillRect(x < 0 ? x + WIDTH : x, 420, 20, 2);

    }

}


/* ============================================
   15. DOODAD 1 - SMOKE RENDERING
   ============================================ */

function drawDoodad1() {

    const settings = CONFIG.doodad1;

    const dimensions = getImageDimensions(
        images.doodad1,
        settings.maxWidth,
        settings.maxHeight,
        230,
        110
    );

    const width = dimensions.width;

    const height = dimensions.height;

    const startX = settings.x + settings.imageOffsetX;

    const y = settings.y + settings.imageOffsetY;

    const offset = doodad1Offset;

    if (!settings.repeat) {

        drawDoodad1Instance(
            startX - offset,
            y,
            width,
            height
        );

        return;

    }

    const spacing = Math.max(0, settings.spacing);

    const step = width + spacing;

    if (step <= 0) {
        return;
    }

    const offsetX = offset % step;

    const firstX = startX - offsetX;

    const count = Math.ceil(WIDTH / step) + 2;

    for (let i = -1; i < count; i++) {

        drawDoodad1Instance(
            firstX + i * step,
            y,
            width,
            height
        );

    }

}


function drawDoodad1Instance(x, y, width, height) {

    if (imageLoaded.doodad1) {

        drawImageFit(
            images.doodad1,
            x,
            y,
            width,
            height
        );

        return;

    }

    drawSmokeFallback(x, y, width, height);

}


function drawSmokeFallback(x, y, width, height) {

    ctx.save();

    ctx.globalAlpha = 0.27;

    ctx.fillStyle = "#929494";

    const clouds = [

        [0.20, 0.65, 0.22],

        [0.42, 0.48, 0.25],

        [0.65, 0.62, 0.27],

        [0.82, 0.42, 0.19]

    ];

    for (const cloud of clouds) {

        ctx.beginPath();

        ctx.ellipse(
            x + width * cloud[0],
            y + height * cloud[1],
            width * cloud[2],
            height * cloud[2] * 0.55,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

    ctx.globalAlpha = 0.13;

    ctx.fillStyle = "#c2c3c1";

    ctx.beginPath();

    ctx.ellipse(
        x + width * 0.5,
        y + height * 0.35,
        width * 0.30,
        height * 0.25,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

}


/* ============================================
   16. DOODAD 2 - FLICKERING FIRE
   ============================================ */

function drawDoodad2() {

    const settings = CONFIG.doodad2;

    const dimensions = getImageDimensions(
        images.doodad2,
        settings.maxWidth,
        settings.maxHeight,
        65,
        85
    );

    const width = dimensions.width;

    const height = dimensions.height;

    const startX = settings.x + settings.imageOffsetX;

    const y = settings.y + settings.imageOffsetY;

    const offset = doodad2Offset;

    if (!settings.repeat) {

        drawDoodad2Instance(
            startX - offset,
            y,
            width,
            height
        );

        return;

    }

    const spacing = Math.max(0, settings.spacing);

    const step = width + spacing;

    if (step <= 0) {
        return;
    }

    const offsetX = offset % step;

    const firstX = startX - offsetX;

    const count = Math.ceil(WIDTH / step) + 2;

    for (let i = -1; i < count; i++) {

        drawDoodad2Instance(
            firstX + i * step,
            y,
            width,
            height
        );

    }

}


function drawDoodad2Instance(x, y, width, height) {

    // Deterministic flickering based on elapsed game time
    // and the position of the decoration.

    const flicker = Math.sin(
        elapsedTime * 8 + x * 0.035
    );

    const opacity = 0.65 + (flicker + 1) * 0.15;

    ctx.save();

    ctx.globalAlpha = opacity;

    if (imageLoaded.doodad2) {

        drawImageFit(
            images.doodad2,
            x,
            y,
            width,
            height
        );

    } else {

        drawFireFallback(x, y, width, height, flicker);

    }

    ctx.restore();

}


function drawFireFallback(x, y, width, height, flicker) {

    const flameHeight = height * (0.75 + flicker * 0.06);

    // Outer flame.

    ctx.fillStyle = "#b93622";

    ctx.beginPath();

    ctx.moveTo(x + width * 0.15, y + height);

    ctx.quadraticCurveTo(
        x - width * 0.05,
        y + height * 0.40,
        x + width * 0.43,
        y + height * 0.05
    );

    ctx.quadraticCurveTo(
        x + width * 0.40,
        y + height * 0.55,
        x + width * 0.85,
        y + height * 0.25
    );

    ctx.quadraticCurveTo(
        x + width * 1.05,
        y + height * 0.75,
        x + width * 0.85,
        y + height
    );

    ctx.closePath();

    ctx.fill();

    // Inner orange flame.

    ctx.fillStyle = "#ed762e";

    ctx.beginPath();

    ctx.moveTo(x + width * 0.30, y + height);

    ctx.quadraticCurveTo(
        x + width * 0.25,
        y + height * 0.45,
        x + width * 0.55,
        y + height * 0.35
    );

    ctx.quadraticCurveTo(
        x + width * 0.75,
        y + height * 0.65,
        x + width * 0.70,
        y + height
    );

    ctx.closePath();

    ctx.fill();

    // Yellow center.

    ctx.fillStyle = "#ffca56";

    ctx.beginPath();

    ctx.ellipse(
        x + width * 0.51,
        y + height * 0.82,
        width * 0.14,
        flameHeight * 0.18,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

}


/* ============================================
   17. WORLD UPDATE
   ============================================ */

function updateWorld(deltaTime) {

    elapsedTime += deltaTime;

    // Gradually increase obstacle speed.

    gameSpeed = Math.min(
        CONFIG.gameplay.maxSpeed,

        CONFIG.gameplay.startingSpeed +
        elapsedTime * CONFIG.gameplay.difficultyIncrease
    );

    backgroundOffset +=
        CONFIG.background.scrollSpeed * deltaTime;

    doodad1Offset +=
        CONFIG.doodad1.scrollSpeed * deltaTime;

    doodad2Offset +=
        CONFIG.doodad2.scrollSpeed * deltaTime;

    updateRunner(deltaTime);

    updateObstacles(deltaTime);

    checkAllCollisions();

}


/* ============================================
   18. SCORE AND HIGH SCORE
   ============================================ */

function loadHighScore() {

    try {

        highScore = Number(
            localStorage.getItem("limbusRunnerHighScore")
        ) || 0;

    } catch (error) {

        highScore = 0;

        console.warn("High score storage is unavailable.");

    }

    updateScoreDisplay();

}


function saveHighScore() {

    if (score > highScore) {

        highScore = score;

        try {

            localStorage.setItem(
                "limbusRunnerHighScore",
                String(highScore)
            );

        } catch (error) {

            console.warn("Could not save high score.");

        }

    }

    updateScoreDisplay();

}


function updateScoreDisplay() {

    scoreDisplay.textContent = score;

    highScoreDisplay.textContent = highScore;

}


/* ============================================
   19. GAME START
   ============================================ */

function startGame() {

    if (gameStarted && !gameOver) {
        return;
    }

    gameStarted = true;

    gameOver = false;

    score = 0;

    gameSpeed = CONFIG.gameplay.startingSpeed;

    elapsedTime = 0;

    obstacleTimer = 0;

    nextObstacleDistance =
        CONFIG.gameplay.minObstacleSpacing +
        Math.random() * (
            CONFIG.gameplay.maxObstacleSpacing -
            CONFIG.gameplay.minObstacleSpacing
        );

    backgroundOffset = 0;

    doodad1Offset = 0;

    doodad2Offset = 0;

    obstacles = [];

    resetRunner();

    updateScoreDisplay();

    gameOverlay.style.display = "none";

    assetStatus.textContent = "Outis has entered the battlefield.";

    // Restart the frame timer to avoid a large first delta.

    lastTime = performance.now();

    if (!animationFrame) {

        animationFrame = requestAnimationFrame(gameLoop);

    }

}


/* ============================================
   20. GAME OVER
   ============================================ */

function endGame() {

    if (gameOver) {
        return;
    }

    gameOver = true;

    gameStarted = false;

    saveHighScore();

    overlayTitle.textContent = "The War Has Ended";

    overlayMessage.textContent =
        "Outis survived " + score +
        " obstacle" + (score === 1 ? "" : "s") +
        ". Final score: " + score +
        ". High score: " + highScore + ".";

    startButton.textContent =
        startButton.dataset.restartText;

    gameOverlay.style.display = "flex";

    assetStatus.textContent = "Battlefield run completed.";

}


/* ============================================
   21. DRAW THE COMPLETE GAME
   ============================================ */

function renderGame() {

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Background is the furthest layer.

    drawBackground();

    // Distant smoke.

    drawDoodad1();

    // Ground and nearby fire.

    if (!imageLoaded.background) {

        ctx.fillStyle = "#34302c";

        ctx.fillRect(
            0,
            GROUND_Y,
            WIDTH,
            HEIGHT - GROUND_Y
        );

    }

    drawDoodad2();

    // Obstacles.

    for (const obstacle of obstacles) {

        drawObstacle(obstacle);

    }

    // Runner.

    drawRunner();

    // Actual collision hitboxes, if enabled.

    drawHitboxes();

}


/* ============================================
   22. MAIN GAME LOOP
   ============================================ */

function gameLoop(currentTime) {

    animationFrame = 0;

    const rawDelta = lastTime
        ? (currentTime - lastTime) / 1000
        : 0;

    // Limit large frame delays after switching tabs.

    const deltaTime = Math.min(rawDelta, 0.05);

    lastTime = currentTime;

    if (gameStarted && !gameOver) {

        updateWorld(deltaTime);

    }

    renderGame();

    // Continue using one requestAnimationFrame loop.

    animationFrame = requestAnimationFrame(gameLoop);

}


/* ============================================
   23. PLAYER INPUT
   ============================================ */

// Keyboard controls.

document.addEventListener("keydown", function (event) {

    if (
        event.code === "Space" ||
        event.code === "ArrowUp"
    ) {

        event.preventDefault();

        if (!event.repeat) {

            jump();

        }

    }

});


// Mouse and touchscreen controls.

canvas.addEventListener("pointerdown", function (event) {

    if (event.button !== undefined && event.button !== 0) {
        return;
    }

    jump();

});


// Start and Restart button.

startButton.addEventListener("click", function () {

    startButton.textContent =
        startButton.dataset.restartText;

    startGame();

});


/* ============================================
   24. INITIALIZATION
   ============================================ */

function initializeGame() {

    // Set up initial runner dimensions and position.

    resetRunner();

    // Load saved high score.

    loadHighScore();

    // Load all six optional image assets.

    loadAllImages();

    // Prepare the initial overlay.

    gameOverlay.style.display = "flex";

    overlayTitle.textContent = "The War Awaits";

    // Initial button label comes directly from HTML.

    startButton.textContent =
        startButton.dataset.startText;

    // Draw the initial battlefield.

    renderGame();

    // Start the only animation loop.

    lastTime = performance.now();

    animationFrame = requestAnimationFrame(gameLoop);

}


// Wait until the HTML document is ready.

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeGame,
        { once: true }
    );

} else {

    initializeGame();

}
