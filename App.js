const cardsContainer = document.getElementById("cards");
const movesElement = document.getElementById("moves");
const matchesElement = document.getElementById("matches");
const messageElement = document.getElementById("message");
const restartButton = document.getElementById("restart");
const timerElement = document.getElementById("timer");

const symbols = [
    "🍓", "🌸", "💜",
    "🍓", "🌸", "💜"
];

let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let lockBoard = false;

let seconds = 0;
let timerInterval = null;
let gameStarted = false;

// الأصوات
function playSound(frequency, duration = 0.15) {
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();

    gain.gain.setValueAtTime(0.1, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + duration
    );

    oscillator.stop(audio.currentTime + duration);

    oscillator.onended = () => audio.close();
}

// تشغيل المؤقت
function startTimer() {
    if (gameStarted) return;

    gameStarted = true;

    timerInterval = setInterval(() => {
        seconds++;

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        timerElement.innerText =
            String(minutes).padStart(2, "0") + ":" +
            String(remainingSeconds).padStart(2, "0");

    }, 1000);
}

// خلط البطاقات
function shuffleCards() {
    return [...symbols].sort(() => Math.random() - 0.5);
}

// إنشاء البطاقات
function createCards() {
    cardsContainer.innerHTML = "";

    shuffleCards().forEach(symbol => {
        const card = document.createElement("div");

        card.classList.add("card");
        card.dataset.symbol = symbol;
        card.innerText = "?";

        card.addEventListener("click", () => flipCard(card));

        cardsContainer.appendChild(card);
    });
}

// قلب البطاقة
function flipCard(card) {

    if (lockBoard) return;
    if (card.classList.contains("flipped")) return;
    if (card.classList.contains("matched")) return;

    startTimer();

    card.classList.add("flipped");
    card.innerText = card.dataset.symbol;

    playSound(450);

    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesElement.innerText = moves;

        checkMatch();
    }
}

// التحقق من التطابق
function checkMatch() {

    const firstCard = flippedCards[0];
    const secondCard = flippedCards[1];

    if (firstCard.dataset.symbol === secondCard.dataset.symbol) {

        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        matchedPairs++;

        matchesElement.innerText = matchedPairs + " / 3";

        flippedCards = [];

        playSound(750, 0.3);

        if (matchedPairs === 3) {
            winGame();
        }

    } else {

        lockBoard = true;

        playSound(220);

        messageElement.innerText = "Try Again! 💗";

        setTimeout(() => {

            firstCard.classList.remove("flipped");
            secondCard.classList.remove("flipped");

            firstCard.innerText = "?";
            secondCard.innerText = "?";

            flippedCards = [];
            lockBoard = false;

            messageElement.innerText = "Find all matching pairs!";

        }, 1000);
    }
}

// الفوز
function winGame() {

    clearInterval(timerInterval);

    messageElement.innerText =
        "Amazing! You Won! 🎉💗";

    document.querySelector(".game-container")
        .classList.add("win-effect");

    playSound(900, 0.5);
}

// إعادة اللعبة
function restartGame() {

    clearInterval(timerInterval);

    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    seconds = 0;

    lockBoard = false;
    gameStarted = false;

    movesElement.innerText = "0";
    matchesElement.innerText = "0 / 3";
    timerElement.innerText = "00:00";
    messageElement.innerText = "Find all matching pairs!";

    document.querySelector(".game-container")
        .classList.remove("win-effect");

    createCards();
}

restartButton.addEventListener("click", restartGame);

createCards();