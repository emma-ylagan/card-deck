const suits = ["♠", "♥", "♣", "♦"];
const ranks = [
    "A", "2", "3", "4", "5", "6", "7",
    "8", "9", "10", "J", "Q", "K"
];

let deck = [];
let currentIndex = 0;
let revealed = false;
let animating = false;

const stage = document.getElementById("stage");
const counter = document.getElementById("counter");
const progress = document.getElementById("progress");
const hint = document.getElementById("hint");
const restartButton = document.getElementById("restart");
const discardButton = document.getElementById("discard");

// Create a standard 52-card deck
function createDeck() {
    return suits.flatMap(suit =>
        ranks.map(rank => ({ rank, suit }))
    );
}

// Fisher-Yates shuffle
function shuffle(cards) {
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }

    return cards;
}

// Start a new game
function startGame() {
    deck = shuffle(createDeck());
    currentIndex = 0;
    revealed = false;
    animating = false;

    render();
}

// Reveal the current card
function revealCard() {
    if (revealed || animating) return;

    revealed = true;
    render();
}

// Discard the current card
function discardCard(direction = 1) {
    if (!revealed || animating) return;

    animating = true;

    const card = stage.querySelector(".card");

    card.style.transform =
        `translateX(${direction * 400}px)
         rotate(${direction * 25}deg)`;

    card.style.opacity = "0";

    setTimeout(() => {
        currentIndex++;
        revealed = false;
        animating = false;

        render();
    }, 200);
}

// Update the interface
function render() {
    const remaining = deck.length - currentIndex;

    counter.textContent = `${remaining} cards remaining`;
    progress.style.width =
        `${currentIndex / deck.length * 100}%`;

    restartButton.hidden = true;
    discardButton.hidden = true;

    // End of deck
    if (remaining === 0) {
        stage.innerHTML = `
            <div class="finished">
                <span>♠</span>
                Deck complete!
            </div>
        `;

        hint.textContent = "All 52 cards drawn.";
        restartButton.hidden = false;

        return;
    }

    const { rank, suit } = deck[currentIndex];

    // Face-down card
    if (!revealed) {
        stage.innerHTML = `
            <div class="card back"
                 role="button"
                 tabindex="0"
                 aria-label="Reveal card">
                <div class="pattern">
                    <div class="medallion">
                        <span>♥</span>
                    </div>
                </div>
            </div>
        `;

        hint.textContent = "Tap the card to reveal";
    }

    // Face-up card
    else {
        const isRed = suit === "♥" || suit === "♦";

        stage.innerHTML = `
            <div class="card ${isRed ? "red" : ""}"
                 role="button"
                 tabindex="0"
                 aria-label="${rank} ${suit}">
                <div class="corner">
                    ${rank}<br>${suit}
                </div>

                <div class="center">${suit}</div>

                <div class="corner bottom">
                    ${rank}<br>${suit}
                </div>
            </div>
        `;

        hint.textContent = "← Swipe to discard →";
        discardButton.hidden = false;
    }

    addCardGestures();
}

// Handle mobile swipes and desktop dragging
function addCardGestures() {
    const card = stage.querySelector(".card");

    let startX = 0;
    let startY = 0;
    let dragging = false;

    card.addEventListener("pointerdown", event => {
        if (animating) return;

        startX = event.clientX;
        startY = event.clientY;
        dragging = true;

        card.setPointerCapture(event.pointerId);
        card.style.transition = "none";
    });

    card.addEventListener("pointermove", event => {
        if (!dragging || !revealed) return;

        const dx = event.clientX - startX;

        card.style.transform =
            `translateX(${dx}px) rotate(${dx / 12}deg)`;
    });

    card.addEventListener("pointerup", event => {
        if (!dragging) return;

        dragging = false;

        const dx = event.clientX - startX;
        const dy = event.clientY - startY;

        card.style.transition =
            "transform 0.2s, opacity 0.2s";

        if (revealed && Math.abs(dx) > 50) {
            discardCard(Math.sign(dx));
        } else if (
            !revealed &&
            Math.abs(dx) < 20 &&
            Math.abs(dy) < 20
        ) {
            revealCard();
        } else {
            card.style.transform = "";
        }
    });

    card.addEventListener("pointercancel", () => {
        dragging = false;
        card.style.transition = "transform 0.2s";
        card.style.transform = "";
    });

    // Keyboard support
    card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();

            if (!revealed) revealCard();
            else discardCard();
        }

        if (revealed && event.key === "ArrowLeft") {
            discardCard(-1);
        }

        if (revealed && event.key === "ArrowRight") {
            discardCard(1);
        }
    });
}

restartButton.addEventListener("click", startGame);
discardButton.addEventListener("click", () => discardCard());

// Initialize the app
startGame();