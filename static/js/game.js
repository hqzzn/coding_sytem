// Celestial symbols for 8 pairs (16 cards total)
const SYMBOLS = ["☀️", "🌙", "🪐", "☄️", "⭐", "🌌", "🌠", "🌑"];

let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let turns = 0;
let timer = 0;
let timerInterval = null;
let gameStarted = false;
let isDealing = false;

document.addEventListener("DOMContentLoaded", () => {
    loadLeaderboard();
    setupInitialGrid();
});

// Render an initial blank grid of cards
function setupInitialGrid() {
    const grid = document.getElementById("card-grid");
    grid.innerHTML = "";
    for (let i = 0; i < 16; i++) {
        const cardWrapper = document.createElement("div");
        cardWrapper.className = "game-card-wrapper";
        
        const front = document.createElement("div");
        front.className = "game-card-front";
        
        const back = document.createElement("div");
        back.className = "game-card-back";
        
        cardWrapper.appendChild(front);
        cardWrapper.appendChild(back);
        grid.appendChild(cardWrapper);
    }
}

// Fetch and display leaderboard from API
async function loadLeaderboard() {
    try {
        const response = await fetch("/api/leaderboard");
        const scores = await response.json();
        
        const tbody = document.getElementById("leaderboard-body");
        tbody.innerHTML = "";
        
        if (scores.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">まだ天体の記録はありません。最初の記録を残しましょう！</td></tr>`;
            return;
        }

        scores.forEach((score, idx) => {
            const tr = document.createElement("tr");
            
            let rankClass = "";
            let rankText = idx + 1;
            if (idx === 0) rankClass = "rank-gold";
            else if (idx === 1) rankClass = "rank-silver";
            else if (idx === 2) rankClass = "rank-bronze";

            tr.innerHTML = `
                <td class="${rankClass}">${rankText}</td>
                <td>${escapeHtml(score.name)}</td>
                <td>${score.turns}手</td>
                <td>${score.time}秒</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Failed to load leaderboard:", error);
    }
}

// Shuffle elements using Fisher-Yates algorithm
function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

// Start a new game session
function startGame() {
    if (isDealing) return;
    
    // Reset stats
    turns = 0;
    timer = 0;
    matchedPairs = 0;
    flippedCards = [];
    document.getElementById("game-turns").innerText = turns;
    document.getElementById("game-timer").innerText = "00:00";
    
    if (timerInterval) clearInterval(timerInterval);

    // Prepare card symbols
    const doubledSymbols = [...SYMBOLS, ...SYMBOLS];
    const shuffledSymbols = shuffle(doubledSymbols);
    
    // Create card structures
    cards = shuffledSymbols.map((symbol, index) => ({
        id: index,
        symbol: symbol,
        isFlipped: false,
        isMatched: false
    }));

    // Render Grid
    const grid = document.getElementById("card-grid");
    grid.innerHTML = "";
    isDealing = true;

    cards.forEach((card, index) => {
        const cardWrapper = document.createElement("div");
        cardWrapper.className = "game-card-wrapper";
        cardWrapper.setAttribute("data-id", card.id);
        
        const front = document.createElement("div");
        front.className = "game-card-front";
        
        const back = document.createElement("div");
        back.className = "game-card-back";
        back.innerText = card.symbol;
        
        cardWrapper.appendChild(front);
        cardWrapper.appendChild(back);
        
        // Handle Card Click
        cardWrapper.addEventListener("click", () => handleCardClick(cardWrapper));
        
        grid.appendChild(cardWrapper);
    });

    // Animate: brief preview of all cards for 1.8 seconds (Ritual preview)
    setTimeout(() => {
        const allCardWrappers = document.querySelectorAll(".game-card-wrapper");
        allCardWrappers.forEach(w => w.classList.add("flipped"));
        
        setTimeout(() => {
            allCardWrappers.forEach(w => w.classList.remove("flipped"));
            isDealing = false;
            gameStarted = true;
            startTimer();
        }, 1800);
    }, 200);

    // Update Start Button Text
    document.getElementById("start-button").querySelector(".btn-text").innerText = "星をシャッフルする ↺";
}

// Start Timer Interval
function startTimer() {
    timerInterval = setInterval(() => {
        timer++;
        const mins = String(Math.floor(timer / 60)).padStart(2, '0');
        const secs = String(timer % 60).padStart(2, '0');
        document.getElementById("game-timer").innerText = `${mins}:${secs}`;
    }, 1000);
}

// Card Click Event Handler
function handleCardClick(cardWrapper) {
    if (!gameStarted || isDealing) return;
    
    const cardId = parseInt(cardWrapper.getAttribute("data-id"));
    const card = cards[cardId];

    // Ignore if already flipped or matched, or 2 cards already flipped
    if (card.isFlipped || card.isMatched || flippedCards.length >= 2) return;

    // Flip the card visually
    cardWrapper.classList.add("flipped");
    card.isFlipped = true;
    flippedCards.push({ card, wrapper: cardWrapper });

    if (flippedCards.length === 2) {
        checkMatch();
    }
}

// Check if the two flipped cards match
function checkMatch() {
    turns++;
    document.getElementById("game-turns").innerText = turns;

    const [first, second] = flippedCards;
    
    if (first.card.symbol === second.card.symbol) {
        // Matched
        first.card.isMatched = true;
        second.card.isMatched = true;
        first.wrapper.classList.add("matched");
        second.wrapper.classList.add("matched");
        
        matchedPairs++;
        flippedCards = [];

        // Check Victory
        if (matchedPairs === SYMBOLS.length) {
            handleWin();
        }
    } else {
        // Not Matched, flip back after a brief delay
        isDealing = true; // Temporary disable clicks
        setTimeout(() => {
            first.wrapper.classList.remove("flipped");
            second.wrapper.classList.remove("flipped");
            first.card.isFlipped = false;
            second.card.isFlipped = false;
            flippedCards = [];
            isDealing = false;
        }, 1000);
    }
}

// Handle Game Victory
async function handleWin() {
    gameStarted = false;
    clearInterval(timerInterval);

    // Compute rank title
    let rank = "見習い占星術師";
    if (turns <= 10) rank = "宇宙の開拓者 🌌";
    else if (turns <= 13) rank = "星座の守護者 🌟";
    else if (turns <= 16) rank = "星読みの徒 🔭";

    document.getElementById("victory-turns").innerText = turns;
    document.getElementById("victory-time").innerText = timer;
    document.getElementById("victory-rank-name").innerText = `称号: ${rank}`;

    // Show Victory Overlay
    document.getElementById("victory-modal").style.display = "flex";

    // Post to Leaderboard API
    const playerNameInput = document.getElementById("player-name");
    const name = playerNameInput.value.trim() || "アストロ";

    try {
        await fetch("/api/leaderboard", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                turns: turns,
                time: timer
            })
        });
        loadLeaderboard();
    } catch (error) {
        console.error("Failed to update leaderboard:", error);
    }
}

// Reset Game from modal
function closeVictoryAndReset() {
    document.getElementById("victory-modal").style.display = "none";
    startGame();
}

// Helper: Escape user names for HTML display safety
function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
