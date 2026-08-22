/* =========================================
   HIGHWAY RACER ULTIMATE
   STABLE SINGLE GAME LOOP
========================================= */


/* =========================
   ELEMENTS
========================= */

const gameArea =
    document.getElementById("gameArea");

const playerCar =
    document.getElementById("playerCar");

const scoreDisplay =
    document.getElementById("score");

const comboDisplay =
    document.getElementById("combo");

const bestScoreDisplay =
    document.getElementById("bestScore");

const speedDisplay =
    document.getElementById("speed");

const speedFill =
    document.getElementById("speedFill");

const nitroFill =
    document.getElementById("nitroFill");

const nitroStatus =
    document.getElementById("nitroStatus");

const finalScoreDisplay =
    document.getElementById("finalScore");

const finalBestDisplay =
    document.getElementById("finalBest");

const newBestMessage =
    document.getElementById("newBestMessage");

const startScreen =
    document.getElementById("startScreen");

const pauseScreen =
    document.getElementById("pauseScreen");

const gameOverScreen =
    document.getElementById("gameOverScreen");

const countdownScreen =
    document.getElementById("countdownScreen");

const countdownNumber =
    document.getElementById("countdownNumber");

const startButton =
    document.getElementById("startButton");

const restartButton =
    document.getElementById("restartButton");

const resumeButton =
    document.getElementById("resumeButton");

const pauseButton =
    document.getElementById("pauseButton");

const leftButton =
    document.getElementById("leftButton");

const rightButton =
    document.getElementById("rightButton");

const nitroButton =
    document.getElementById("nitroButton");

const mobileControls =
    document.getElementById("mobileControls");

const flashEffect =
    document.getElementById("flashEffect");

const roadLines =
    [
        ...document.querySelectorAll(".road-line")
    ];


/* =========================
   GAME CONSTANTS
========================= */

const CAR_WIDTH = 70;
const CAR_HEIGHT = 100;


/*
   KEEPING THE PROVEN
   LOGICAL COLLISION SIZE
*/

const HITBOX_WIDTH = 36;
const HITBOX_HEIGHT = 52;


const PLAYER_SPEED = 440;

const BASE_SPEED = 290;

const MAX_SPEED = 700;

const NITRO_MAX = 100;

const NITRO_DRAIN = 32;

const NITRO_RECHARGE = 15;


/* =========================
   PLAYER
========================= */

const player = {

    x: 0,

    y: 0,

    width: CAR_WIDTH,

    height: CAR_HEIGHT

};


/* =========================
   GAME STATE
========================= */

let enemies = [];

let score = 0;

let speed = BASE_SPEED;

let gameRunning = false;

let gamePaused = false;

let countdownActive = false;

let animationId = null;

let lastTime = 0;


/* =========================
   COMBO SYSTEM
========================= */

let combo = 1;

let nearMisses = 0;


/* =========================
   NITRO
========================= */

let nitro = NITRO_MAX;

let nitroActive = false;


/* =========================
   SPAWNING
========================= */

let enemySpawnTimer = 0;

let enemySpawnDelay = 1050;


/* =========================
   KEYBOARD
========================= */

const keys = {

    ArrowLeft: false,

    ArrowRight: false,

    Nitro: false

};


/* =========================
   BEST SCORE
========================= */

let bestScore =
    Number(
        localStorage.getItem(
            "highwayRacerBest"
        )
    ) || 0;


bestScoreDisplay.textContent =
    bestScore;


/* =========================
   SOUND ENGINE
========================= */

let audioContext = null;


function initAudio() {

    if (!audioContext) {

        audioContext =
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

    }

}


function playTone(
    frequency,
    duration,
    type = "sine",
    volume = 0.05
) {

    if (!audioContext) return;


    const oscillator =
        audioContext.createOscillator();


    const gain =
        audioContext.createGain();


    oscillator.type =
        type;


    oscillator.frequency.value =
        frequency;


    gain.gain.value =
        volume;


    oscillator.connect(gain);

    gain.connect(
        audioContext.destination
    );


    oscillator.start();


    gain.gain.exponentialRampToValueAtTime(

        0.001,

        audioContext.currentTime +
        duration

    );


    oscillator.stop(

        audioContext.currentTime +
        duration

    );

}


function crashSound() {

    playTone(
        80,
        0.4,
        "sawtooth",
        0.12
    );

}


function bonusSound() {

    playTone(
        600,
        0.12,
        "square",
        0.05
    );


    setTimeout(
        () => {

            playTone(
                850,
                0.15,
                "square",
                0.05
            );

        },
        90
    );

}


/* =========================
   HELPERS
========================= */

function getRoadWidth() {

    return gameArea.clientWidth;

}


function getPlayerMaxX() {

    return Math.max(
        0,
        getRoadWidth() -
        CAR_WIDTH
    );

}


function clamp(
    value,
    min,
    max
) {

    return Math.max(
        min,
        Math.min(max, value)
    );

}


/* =========================
   DRAW PLAYER
========================= */

function drawPlayer() {

    playerCar.style.left =
        player.x + "px";


    playerCar.style.top =
        player.y + "px";

}


/* =========================
   INPUT
========================= */

document.addEventListener(
    "keydown",
    event => {

        const key =
            event.key.toLowerCase();


        if (
            event.key === "ArrowLeft"
        ) {

            keys.ArrowLeft = true;

            event.preventDefault();

        }


        if (
            event.key === "ArrowRight"
        ) {

            keys.ArrowRight = true;

            event.preventDefault();

        }


        if (
            event.code === "Space" ||
            key === "n"
        ) {

            keys.Nitro = true;

            event.preventDefault();

        }


        if (
            key === "p"
        ) {

            if (
                gameRunning &&
                !gamePaused
            ) {

                pauseGame();

            }

            else if (
                gameRunning &&
                gamePaused
            ) {

                resumeGame();

            }

        }

    }
);


document.addEventListener(
    "keyup",
    event => {

        if (
            event.key === "ArrowLeft"
        ) {

            keys.ArrowLeft = false;

        }


        if (
            event.key === "ArrowRight"
        ) {

            keys.ArrowRight = false;

        }


        if (
            event.code === "Space" ||
            event.key.toLowerCase() === "n"
        ) {

            keys.Nitro = false;

        }

    }
);


/* =========================
   MOBILE CONTROLS
========================= */

function bindHoldButton(
    button,
    keyName
) {

    button.addEventListener(
        "pointerdown",
        event => {

            event.preventDefault();

            keys[keyName] = true;

        }
    );


    button.addEventListener(
        "pointerup",
        () => {

            keys[keyName] = false;

        }
    );


    button.addEventListener(
        "pointerleave",
        () => {

            keys[keyName] = false;

        }
    );


    button.addEventListener(
        "pointercancel",
        () => {

            keys[keyName] = false;

        }
    );

}


bindHoldButton(
    leftButton,
    "ArrowLeft"
);


bindHoldButton(
    rightButton,
    "ArrowRight"
);


bindHoldButton(
    nitroButton,
    "Nitro"
);


/* =========================
   PLAYER MOVEMENT
========================= */

function movePlayer(
    deltaTime
) {

    const movement =
        PLAYER_SPEED *
        deltaTime;


    playerCar.classList.remove(
        "turn-left",
        "turn-right"
    );


    if (keys.ArrowLeft) {

        player.x -= movement;

        playerCar.classList.add(
            "turn-left"
        );

    }


    if (keys.ArrowRight) {

        player.x += movement;

        playerCar.classList.add(
            "turn-right"
        );

    }


    player.x =
        clamp(

            player.x,

            0,

            getPlayerMaxX()

        );


    drawPlayer();

}


/* =========================
   NITRO
========================= */

function updateNitro(
    deltaTime
) {

    nitroActive = false;


    if (

        keys.Nitro &&
        nitro > 0 &&
        gameRunning

    ) {

        nitroActive = true;


        nitro -=
            NITRO_DRAIN *
            deltaTime;


        nitro =
            Math.max(
                0,
                nitro
            );

    }

    else {

        nitro +=
            NITRO_RECHARGE *
            deltaTime;


        nitro =
            Math.min(
                NITRO_MAX,
                nitro
            );

    }


    nitroFill.style.width =
        nitro + "%";


    nitroStatus.textContent =
        nitroActive
            ? "BOOST"
            : nitro >= 99
                ? "READY"
                : Math.floor(nitro) + "%";

}


/* =========================
   ENEMY CREATION
========================= */

function createEnemy() {

    const element =
        document.createElement("div");


    element.className =
        "car enemy-car";


    const carTypes = [

        "🚙",
        "🚗",
        "🚕",
        "🏎️",
        "🚓"

    ];


    element.textContent =
        carTypes[
            Math.floor(
                Math.random() *
                carTypes.length
            )
        ];


    const lanes = 4;


    const laneWidth =
        (
            getRoadWidth() -
            CAR_WIDTH
        ) /
        (lanes - 1);


    const lane =
        Math.floor(
            Math.random() *
            lanes
        );


    const enemy = {

        element,

        x:
            lane *
            laneWidth,

        y:
            -CAR_HEIGHT -
            30,

        width:
            CAR_WIDTH,

        height:
            CAR_HEIGHT,

        nearMissChecked:
            false

    };


    element.style.left =
        enemy.x + "px";


    element.style.top =
        enemy.y + "px";


    gameArea.appendChild(
        element
    );


    enemies.push(enemy);

}


/* =========================
   HITBOX SYSTEM
========================= */

function getHitbox(car) {

    const offsetX =
        (
            car.width -
            HITBOX_WIDTH
        ) / 2;


    const offsetY =
        (
            car.height -
            HITBOX_HEIGHT
        ) / 2;


    return {

        left:
            car.x +
            offsetX,

        right:
            car.x +
            offsetX +
            HITBOX_WIDTH,

        top:
            car.y +
            offsetY,

        bottom:
            car.y +
            offsetY +
            HITBOX_HEIGHT

    };

}


/* =========================
   COLLISION
========================= */

function isColliding(
    a,
    b
) {

    const hitboxA =
        getHitbox(a);


    const hitboxB =
        getHitbox(b);


    return (

        hitboxA.left <
        hitboxB.right &&

        hitboxA.right >
        hitboxB.left &&

        hitboxA.top <
        hitboxB.bottom &&

        hitboxA.bottom >
        hitboxB.top

    );

}


/* =========================
   NEAR MISS
========================= */

function checkNearMiss(
    enemy
) {

    if (
        enemy.nearMissChecked
    ) return;


    const playerCenter =
        player.x +
        player.width / 2;


    const enemyCenter =
        enemy.x +
        enemy.width / 2;


    const horizontalDistance =
        Math.abs(
            playerCenter -
            enemyCenter
        );


    const verticalDistance =
        Math.abs(
            (
                enemy.y +
                enemy.height / 2
            ) -

            (
                player.y +
                player.height / 2
            )
        );


    /*
       Close but not collision.
    */

    if (

        verticalDistance < 65 &&

        horizontalDistance >

        HITBOX_WIDTH / 2 &&

        horizontalDistance < 75

    ) {

        enemy.nearMissChecked =
            true;


        nearMisses++;


        if (
            nearMisses % 3 === 0
        ) {

            combo =
                Math.min(
                    5,
                    combo + 1
                );

        }


        score +=
            100 *
            combo;


        comboDisplay.textContent =
            "x" + combo;


        showBonus(
            "NEAR MISS +" +
            (
                100 *
                combo
            ),
            enemy.x,
            enemy.y
        );


        bonusSound();

    }

}


/* =========================
   MOVE ENEMIES
========================= */

function moveEnemies(
    deltaTime
) {

    for (

        let i =
            enemies.length - 1;

        i >= 0;

        i--

    ) {

        const enemy =
            enemies[i];


        const enemySpeed =
            speed *
            deltaTime;


        enemy.y +=
            enemySpeed;


        enemy.element.style.top =
            enemy.y + "px";


        if (

            isColliding(
                player,
                enemy
            )

        ) {

            gameOver();

            return;

        }


        checkNearMiss(
            enemy
        );


        if (

            enemy.y >

            gameArea.clientHeight +
            CAR_HEIGHT

        ) {

            enemy.element.remove();

            enemies.splice(
                i,
                1
            );

        }

    }

}


/* =========================
   ROAD MOVEMENT
========================= */

function moveRoad(
    deltaTime
) {

    const movement =
        speed *
        deltaTime;


    roadLines.forEach(
        line => {

            let y =
                Number(
                    line.dataset.y
                );


            y += movement;


            if (

                y >

                gameArea.clientHeight

            ) {

                y =
                    -120;

            }


            line.dataset.y =
                y;


            line.style.top =
                y + "px";

        }
    );

}


/* =========================
   ENEMY SPAWNING
========================= */

function updateSpawning(
    deltaTime
) {

    enemySpawnTimer +=
        deltaTime *
        1000;


    if (

        enemySpawnTimer >=
        enemySpawnDelay

    ) {

        createEnemy();


        enemySpawnTimer = 0;

    }

}


/* =========================
   SCORE
========================= */

function updateScore(
    deltaTime
) {

    let scoreMultiplier =
        combo;


    if (nitroActive) {

        scoreMultiplier *=
            1.5;

    }


    score +=

        deltaTime *
        55 *
        scoreMultiplier;


    const displayedScore =
        Math.floor(score);


    scoreDisplay.textContent =
        displayedScore;


    const level =
        Math.floor(
            displayedScore /
            500
        );


    const normalSpeed =

        BASE_SPEED +

        level *
        42;


    speed =

        nitroActive

            ? Math.min(
                MAX_SPEED,
                normalSpeed *
                1.55
            )

            : Math.min(
                MAX_SPEED,
                normalSpeed
            );


    const displaySpeed =
        Math.floor(
            1 +
            (
                speed -
                BASE_SPEED
            ) /
            45
        );


    speedDisplay.textContent =
        displaySpeed;


    const speedPercentage =

        (
            speed /
            MAX_SPEED
        ) *
        100;


    speedFill.style.width =

        Math.min(
            100,
            speedPercentage
        ) + "%";


    enemySpawnDelay =

        Math.max(

            380,

            1050 -

            level *
            65

        );

}


/* =========================
   PARTICLES
========================= */

function createCrashParticles() {

    for (

        let i = 0;

        i < 30;

        i++

    ) {

        const particle =
            document.createElement(
                "div"
            );


        particle.className =
            "particle";


        particle.style.left =

            (
                player.x +
                CAR_WIDTH / 2
            ) + "px";


        particle.style.top =

            (
                player.y +
                CAR_HEIGHT / 2
            ) + "px";


        const x =

            (
                Math.random() -
                0.5
            ) *
            220;


        const y =

            (
                Math.random() -
                0.5
            ) *
            220;


        particle.style.setProperty(
            "--x",
            x + "px"
        );


        particle.style.setProperty(
            "--y",
            y + "px"
        );


        gameArea.appendChild(
            particle
        );


        setTimeout(
            () => {

                particle.remove();

            },
            800
        );

    }

}


/* =========================
   BONUS TEXT
========================= */

function showBonus(
    text,
    x,
    y
) {

    const bonus =
        document.createElement(
            "div"
        );


    bonus.className =
        "bonus-text";


    bonus.textContent =
        text;


    bonus.style.left =
        x + "px";


    bonus.style.top =
        y + "px";


    gameArea.appendChild(
        bonus
    );


    setTimeout(
        () => {

            bonus.remove();

        },
        1000
    );

}


/* =========================
   GAME LOOP
========================= */

function gameLoop(
    currentTime
) {

    if (

        !gameRunning ||
        gamePaused

    ) {

        return;

    }


    let deltaTime =

        (
            currentTime -
            lastTime
        ) / 1000;


    deltaTime =

        Math.min(
            deltaTime,
            0.05
        );


    lastTime =
        currentTime;


    movePlayer(
        deltaTime
    );


    updateNitro(
        deltaTime
    );


    updateScore(
        deltaTime
    );


    moveEnemies(
        deltaTime
    );


    if (!gameRunning) {

        return;

    }


    moveRoad(
        deltaTime
    );


    updateSpawning(
        deltaTime
    );


    animationId =
        requestAnimationFrame(
            gameLoop
        );

}


/* =========================
   ROAD RESET
========================= */

function resetRoad() {

    const positions = [

        -150,
        50,
        250,
        450,
        650,
        850

    ];


    roadLines.forEach(
        (
            line,
            index
        ) => {

            line.dataset.y =
                positions[index];


            line.style.top =
                positions[index] +
                "px";

        }
    );

}


/* =========================
   CLEAR ENEMIES
========================= */

function clearEnemies() {

    enemies.forEach(
        enemy => {

            enemy.element.remove();

        }
    );


    enemies = [];

}


/* =========================
   COUNTDOWN
========================= */

function startCountdown() {

    countdownActive = true;

    countdownScreen.classList.remove(
        "hidden"
    );


    let count = 3;


    function showCount() {

        countdownNumber.textContent =
            count;


        countdownNumber.style.animation =
            "none";


        void countdownNumber.offsetWidth;


        countdownNumber.style.animation =
            "";


        if (

            count > 0

        ) {

            playTone(
                500,
                0.1,
                "square",
                0.04
            );


            count--;


            setTimeout(
                showCount,
                800
            );

        }

        else {

            countdownNumber.textContent =
                "GO!";


            playTone(
                850,
                0.25,
                "square",
                0.08
            );


            setTimeout(
                () => {

                    countdownScreen.classList.add(
                        "hidden"
                    );


                    countdownActive =
                        false;


                    beginGame();

                },
                500
            );

        }

    }


    showCount();

}


/* =========================
   START GAME
========================= */

function startGame() {

    initAudio();


    if (animationId) {

        cancelAnimationFrame(
            animationId
        );

    }


    score = 0;

    combo = 1;

    nearMisses = 0;

    speed = BASE_SPEED;

    nitro = NITRO_MAX;

    nitroActive = false;

    enemySpawnTimer = 0;

    enemySpawnDelay = 1050;


    clearEnemies();

    resetRoad();


    player.x =

        (
            getRoadWidth() -
            CAR_WIDTH
        ) / 2;


    player.y =

        gameArea.clientHeight -

        CAR_HEIGHT -

        35;


    drawPlayer();


    scoreDisplay.textContent =
        "0";


    comboDisplay.textContent =
        "x1";


    speedDisplay.textContent =
        "1";


    speedFill.style.width =
        "10%";


    nitroFill.style.width =
        "100%";


    nitroStatus.textContent =
        "READY";


    newBestMessage.classList.add(
        "hidden"
    );


    startScreen.classList.add(
        "hidden"
    );


    pauseScreen.classList.add(
        "hidden"
    );


    gameOverScreen.classList.add(
        "hidden"
    );


    pauseButton.classList.remove(
        "hidden"
    );


    if (

        window.innerWidth <=
        700

    ) {

        mobileControls.classList.remove(
            "hidden"
        );

    }


    startCountdown();

}


/* =========================
   BEGIN ACTUAL GAME
========================= */

function beginGame() {

    gameRunning = true;

    gamePaused = false;


    lastTime =
        performance.now();


    animationId =
        requestAnimationFrame(
            gameLoop
        );

}


/* =========================
   GAME OVER
========================= */

function gameOver() {

    if (!gameRunning) {

        return;

    }


    gameRunning = false;


    cancelAnimationFrame(
        animationId
    );


    keys.ArrowLeft = false;

    keys.ArrowRight = false;

    keys.Nitro = false;


    crashSound();


    createCrashParticles();


    flashEffect.classList.add(
        "flash"
    );


    gameArea.classList.add(
        "shake"
    );


    setTimeout(
        () => {

            flashEffect.classList.remove(
                "flash"
            );


            gameArea.classList.remove(
                "shake"
            );

        },
        500
    );


    const finalScore =
        Math.floor(score);


    finalScoreDisplay.textContent =
        finalScore;


    if (

        finalScore >
        bestScore

    ) {

        bestScore =
            finalScore;


        localStorage.setItem(

            "highwayRacerBest",

            bestScore

        );


        bestScoreDisplay.textContent =
            bestScore;


        newBestMessage.classList.remove(
            "hidden"
        );

    }


    finalBestDisplay.textContent =
        bestScore;


    pauseButton.classList.add(
        "hidden"
    );


    mobileControls.classList.add(
        "hidden"
    );


    setTimeout(
        () => {

            gameOverScreen.classList.remove(
                "hidden"
            );

        },
        550
    );

}


/* =========================
   PAUSE
========================= */

function pauseGame() {

    if (

        !gameRunning ||
        gamePaused

    ) return;


    gamePaused = true;


    cancelAnimationFrame(
        animationId
    );


    keys.ArrowLeft = false;

    keys.ArrowRight = false;

    keys.Nitro = false;


    pauseScreen.classList.remove(
        "hidden"
    );

}


/* =========================
   RESUME
========================= */

function resumeGame() {

    if (

        !gameRunning ||
        !gamePaused

    ) return;


    gamePaused = false;


    pauseScreen.classList.add(
        "hidden"
    );


    lastTime =
        performance.now();


    animationId =
        requestAnimationFrame(
            gameLoop
        );

}


/* =========================
   BUTTON EVENTS
========================= */

startButton.addEventListener(
    "click",
    startGame
);


restartButton.addEventListener(
    "click",
    startGame
);


resumeButton.addEventListener(
    "click",
    resumeGame
);


pauseButton.addEventListener(
    "click",
    pauseGame
);


/* =========================
   WINDOW BLUR
========================= */

window.addEventListener(
    "blur",
    () => {

        if (

            gameRunning &&
            !gamePaused

        ) {

            pauseGame();

        }

    }
);


/* =========================
   RESIZE
========================= */

window.addEventListener(
    "resize",
    () => {

        player.x =
            clamp(

                player.x,

                0,

                getPlayerMaxX()

            );


        player.y =

            gameArea.clientHeight -

            CAR_HEIGHT -

            35;


        drawPlayer();


        if (

            window.innerWidth <=
            700

        ) {

            if (
                gameRunning
            ) {

                mobileControls.classList.remove(
                    "hidden"
                );

            }

        }

        else {

            mobileControls.classList.add(
                "hidden"
            );

        }

    }
);


/* =========================
   INITIAL SETUP
========================= */

resetRoad();


player.x =

    (
        getRoadWidth() -
        CAR_WIDTH
    ) / 2;


player.y =

    gameArea.clientHeight -

    CAR_HEIGHT -

    35;


drawPlayer();
