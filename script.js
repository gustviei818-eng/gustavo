const courses = {
  informatica: {
    name: "Informática",
    icon: "💻",
    image: "imagens/informatica.png",
    color: "#e53935"
  },
  contabilidade: {
    name: "Contabilidade",
    icon: "📊",
    image: "imagens/contabilidade.png",
    color: "#8c4ce7"
  },
  agropecuaria: {
    name: "Agropecuária",
    icon: "🌱",
    image: "imagens/agropecuaria.png",
    color: "#25a745"
  },
  financas: {
    name: "Finanças",
    icon: "💰",
    image: "imagens/financas.png",
    color: "#f39219"
  },
  administracao: {
    name: "Administração",
    icon: "📋",
    image: "imagens/administracao.png",
    color: "#1976d2"
  }
};

const selectionScreen = document.querySelector("#selectionScreen");
const raceScreen = document.querySelector("#raceScreen");
const resultScreen = document.querySelector("#resultScreen");

const coursePlayer1 = document.querySelector("#coursePlayer1");
const coursePlayer2 = document.querySelector("#coursePlayer2");

const previewPlayer1 = document.querySelector("#previewPlayer1");
const previewPlayer2 = document.querySelector("#previewPlayer2");

function updateCoursePreview() {
  const course1 = courses[coursePlayer1.value];
  const course2 = courses[coursePlayer2.value];

  previewPlayer1.src = course1.image;
  previewPlayer1.alt = course1.name;

  previewPlayer2.src = course2.image;
  previewPlayer2.alt = course2.name;
}

coursePlayer1.addEventListener("change", updateCoursePreview);
coursePlayer2.addEventListener("change", updateCoursePreview);

updateCoursePreview();
const startButton = document.querySelector("#startButton");
const restartButton = document.querySelector("#restartButton");
const selectionMessage = document.querySelector("#selectionMessage");

const countdown = document.querySelector("#countdown");
const raceStatus = document.querySelector("#raceStatus");

const resultTitle = document.querySelector("#resultTitle");
const resultMessage = document.querySelector("#resultMessage");

const carPlayer1 = document.querySelector("#carPlayer1");
const carPlayer2 = document.querySelector("#carPlayer2");

const player1Name = document.querySelector("#player1Name");
const player2Name = document.querySelector("#player2Name");

const player1Speed = document.querySelector("#player1Speed");
const player2Speed = document.querySelector("#player2Speed");

const progress1 = document.querySelector("#progress1");
const progress2 = document.querySelector("#progress2");

const track = document.querySelector(".race-track");

let gameRunning = false;
let animationId = null;
let lastFrame = 0;
let startX = 0;
let finishX = 0;

const keysPressed = new Set();

let players = [];

function createPlayer(number, courseId) {
  const course = courses[courseId];

  return {
    number,
    courseId,
    course,
    speed: 0,
    distance: 0,
    acceleration: 0,
    braking: 0,
    nitro: 0,
    maxSpeed: 340,
    finished: false
  };
}

// Atualiza a seleção dos cursos.
function updateSelection() {
  const sameCourse =
    coursePlayer1.value === coursePlayer2.value;

  startButton.disabled = sameCourse;

  if (sameCourse) {
    selectionMessage.textContent =
      "Escolha dois cursos diferentes para competir!";
  } else {
    selectionMessage.textContent = "";
  }
}

coursePlayer1.addEventListener("change", updateSelection);
coursePlayer2.addEventListener("change", updateSelection);

updateSelection();

// Teclado dos jogadores.
document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (
    ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
      .includes(key)
  ) {
    event.preventDefault();
  }

  if (
    event.code === "ShiftRight" ||
    event.code === "ShiftLeft"
  ) {
    event.preventDefault();
  }

  keysPressed.add(key);
  keysPressed.add(event.code);

  if (gameRunning) {
    updateNitroVisual();
  }
});

document.addEventListener("keyup", (event) => {
  keysPressed.delete(event.key.toLowerCase());
  keysPressed.delete(event.code);

  updateNitroVisual();
});

window.addEventListener("blur", () => {
  keysPressed.clear();
  updateNitroVisual();
});

function updateNitroVisual() {
  if (!players.length) return;

  carPlayer1.classList.toggle(
    "nitro",
    keysPressed.has("d") && gameRunning
  );

  carPlayer2.classList.toggle(
    "nitro",
    keysPressed.has("ShiftRight") && gameRunning
  );
}

// Começar a partida.
startButton.addEventListener("click", startRace);
restartButton.addEventListener("click", resetGame);

async function startRace() {
  if (
    coursePlayer1.value === coursePlayer2.value ||
    gameRunning
  ) {
    updateSelection();
    return;
  }

  startButton.disabled = true;

  selectionScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  raceScreen.classList.remove("hidden");

  players = [
    createPlayer(1, coursePlayer1.value),
    createPlayer(2, coursePlayer2.value)
  ];

  configureCars();
  resetCars();

  countdown.textContent = "3";
  raceStatus.textContent = "Preparem os motores!";

  await wait(1000);

  countdown.textContent = "2";
  await wait(1000);

  countdown.textContent = "1";
  await wait(1000);

  countdown.textContent = "JÁ!";
  raceStatus.textContent = "ACELEREM!";

  await wait(400);

  beginDriving();
}

// Personalização dos carros.
function configureCars() {
  const p1 = players[0];
  const p2 = players[1];

  carPlayer1.className = `car ${p1.courseId}`;
  carPlayer2.className = `car ${p2.courseId}`;

  const img1 = document.createElement("img");
  img1.src = p1.course.image;
  img1.alt = p1.course.name;

  const img2 = document.createElement("img");
  img2.src = p2.course.image;
  img2.alt = p2.course.name;

  carPlayer1.replaceChildren(img1);
  carPlayer2.replaceChildren(img2);

  player1Name.textContent =
    `J1 - ${p1.course.name.toUpperCase()}`;

  player2Name.textContent =
    `J2 - ${p2.course.name.toUpperCase()}`;
}

// Posição inicial dos carros.
function resetCars() {
  const carWidth = carPlayer1.offsetWidth;

  startX = Math.min(170, track.clientWidth * 0.28);

  finishX =
    track.clientWidth - 45 - 34 - carWidth - 8;

  players.forEach((player, index) => {
    player.distance = 0;
    player.speed = 0;
    player.finished = false;

    const car = index === 0 ? carPlayer1 : carPlayer2;

    car.style.left = `${startX}px`;
  });

  player1Speed.textContent = "0 km/h";
  player2Speed.textContent = "0 km/h";

  progress1.style.width = "0%";
  progress2.style.width = "0%";
}

// Início da corrida.
function beginDriving() {
  gameRunning = true;
  lastFrame = 0;

  keysPressed.clear();

  animationId = requestAnimationFrame(gameLoop);
}

// Motor da corrida.
function gameLoop(timestamp) {
  if (!gameRunning) return;

  if (!lastFrame) lastFrame = timestamp;

  const deltaTime = Math.min(
    (timestamp - lastFrame) / 1000,
    0.04
  );

  lastFrame = timestamp;

  updatePlayer(players[0], deltaTime);
  updatePlayer(players[1], deltaTime);

  updateDisplay();

  const winner = players.find(player => player.finished);

  if (winner) {
    finishRace(winner);
    return;
  }

  animationId = requestAnimationFrame(gameLoop);
}

// Física e controles de cada jogador.
function updatePlayer(player, deltaTime) {
  if (player.finished) return;

  const isPlayer1 = player.number === 1;

  const accelerating = isPlayer1
    ? keysPressed.has("w")
    : keysPressed.has("arrowup");

  const braking = isPlayer1
    ? keysPressed.has("s")
    : keysPressed.has("arrowdown");

  const usingNitro = isPlayer1
    ? keysPressed.has("d")
    : keysPressed.has("ShiftRight");

  // Aceleração.
  if (accelerating) {
    player.speed += 210 * deltaTime;
  } else {
    player.speed -= 65 * deltaTime;
  }

  // Frenagem.
  if (braking) {
    player.speed -= 250 * deltaTime;
  }

  // Nitro.
  const maximumSpeed = usingNitro ? 520 : player.maxSpeed;

  if (usingNitro && accelerating) {
    player.speed += 320 * deltaTime;
  }

  player.speed = Math.max(
    0,
    Math.min(player.speed, maximumSpeed)
  );

  // Movimento do carro.
  player.distance += player.speed * deltaTime;

  if (player.distance >= finishX - startX) {
    player.distance = finishX - startX;
    player.finished = true;
    return;
  }
}

// Atualização visual.
function updateDisplay() {
  players.forEach((player, index) => {
    const car = index === 0 ? carPlayer1 : carPlayer2;

    const speedElement =
      index === 0 ? player1Speed : player2Speed;

    const progressElement =
      index === 0 ? progress1 : progress2;

    const currentPosition =
      startX + player.distance;

    car.style.left = `${currentPosition}px`;

    const percentage =
      (player.distance / (finishX - startX)) * 100;

    progressElement.style.width =
      `${Math.min(percentage, 100)}%`;

    const kmh = Math.round(player.speed * 0.8);

    speedElement.textContent = `${kmh} km/h`;
  });
}

// Final da corrida.
function finishRace(winner) {
  gameRunning = false;

  cancelAnimationFrame(animationId);

  keysPressed.clear();

  countdown.textContent = "🏆";
  raceStatus.textContent = "Corrida encerrada!";

  const winnerName = winner.course.name;
  const playerNumber = winner.number;

  window.setTimeout(() => {
    raceScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");

    resultTitle.textContent =
      `${winner.course.icon} ${winnerName} VENCEU!`;

    resultMessage.textContent =
      `O Jogador ${playerNumber} cruzou a linha de chegada primeiro!`;

  }, 900);
}

// Reiniciar a partida.
function resetGame() {
  gameRunning = false;

  cancelAnimationFrame(animationId);

  keysPressed.clear();

  players = [];

  raceScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  selectionScreen.classList.remove("hidden");

  countdown.textContent = "3";
  raceStatus.textContent = "Preparem os motores!";

  coursePlayer1.value = "informatica";
  coursePlayer2.value = "contabilidade";

  carPlayer1.className = "car";
  carPlayer2.className = "car";

  carPlayer1.textContent = "🏎️";
  carPlayer2.textContent = "🏎️";

  updateSelection();
  updateCoursePreview();
}

function wait(milliseconds) {
  return new Promise(resolve => {
    window.setTimeout(resolve, milliseconds);
  });
}
