let quotes = {};
let repeat = {};

async function loadQuotes() {
    const response = await fetch("./quotes.json");
    quotes = await response.json();

    for (const mood in quotes) {
        repeat[mood] = [];
    }
}

function generateQuote(mood) {
    if (!quotes[mood]) {
        return null;
    }

    if (repeat[mood].length === quotes[mood].length) {
        repeat[mood] = [];
    }

    let index;

    while (true) {
        index = Math.floor(Math.random() * quotes[mood].length);

        if (!repeat[mood].includes(index)) {
            break;
        }
    }

    repeat[mood].push(index);

    return quotes[mood][index];
}


// GET THE DAILY QUOTE
function getDailyQuote(mood) {

    if (!mood || !quotes[mood]) {
        return null;
    }

    let date = new Date().toDateString();
    let savedDate = localStorage.getItem(mood + "_date");

    if (savedDate === date) {
        return {
            text: localStorage.getItem(mood + "_text"),
            author: localStorage.getItem(mood + "_author")
        };
    }

    let quote = generateQuote(mood);

    if (!quote) {
        return null;
    }

    localStorage.setItem(mood + "_date", date);
    localStorage.setItem(mood + "_text", quote.text);
    localStorage.setItem(mood + "_author", quote.author);

    return quote;
}


// DISPLAY QUOTE ON QUOTE PAGE
function showQuote() {
    const quoteElement = document.getElementById("quote");
    const welcomeElement = document.getElementById("welcome");

    if (!quoteElement || !welcomeElement) {
        return;
    }

    let mood = localStorage.getItem("selectedMood");

    if (!mood) {
        return;
    }

    let savedDate = localStorage.getItem(mood + "_date");
    let date = new Date().toDateString();

    if (savedDate === date) {
        welcomeElement.textContent = "Welcome back!";
    }

    let quote = getDailyQuote(mood);

    if (!quote) {
        return;
    }

    quoteElement.textContent = quote.text + " - " + quote.author;
}


// SNOWFALL
const snowContainer = document.querySelector(".snow-container");

function createSnowflake() {

    if (!snowContainer) {
        return;
    }

    const snowflake = document.createElement("div");

    snowflake.classList.add("snowflake");
    snowflake.innerHTML = "⚪";

    snowflake.style.left = Math.random() * 100 + "vw";

    snowflake.style.fontSize =
        Math.random() * 15 + 10 + "px";

    snowflake.style.opacity = Math.random();

    snowflake.style.animationDuration =
        Math.random() * 5 + 5 + "s";

    snowContainer.appendChild(snowflake);

    setTimeout(() => {
        snowflake.remove();
    }, 10000);
}

if (snowContainer) {
    setInterval(createSnowflake, 150);
}


// FLASHBANG + QUOTE PAPER

// Preload the flashbang GIF so it appears instantly
const flashImage = new Image();
flashImage.src = "flash.gif";

// FLASHBANG SOUND
// Put your sound file next to the other images and name it flashbang.mp3
const FLASH_SOUND_VOLUME = 0.7;   // 0 (silent) to 1 (full volume)

const flashSound = new Audio("flashbang.mp3");
flashSound.preload = "auto";
flashSound.volume = FLASH_SOUND_VOLUME;

// Phones only allow sound that a tap has "unlocked", so we quietly start
// and stop the sound on the tap. It can then play later, when the ball breaks.
function unlockFlashSound() {
    flashSound.muted = true;

    const attempt = flashSound.play();

    if (attempt && attempt.then) {
        attempt
            .then(() => {
                flashSound.pause();
                flashSound.currentTime = 0;
                flashSound.muted = false;
            })
            .catch(() => {
                flashSound.muted = false;
            });
    }
}

// Play the sound from the start (does nothing if the file is missing)
function playFlashSound() {
    flashSound.muted = false;
    flashSound.currentTime = 0;

    const attempt = flashSound.play();

    if (attempt && attempt.catch) {
        attempt.catch(() => {});
    }
}

// EMPTY WALL FOR PHONES
// The phone picture is all tree, so there is nowhere for the quote to go.
// While the flashbang covers the screen, we lay an empty-wall picture over
// it. (The desktop picture already has an empty wall, so nothing changes there.)
const MOBILE_EMPTY_WALL = "mobile_empty.jpg";
const phoneQuery = window.matchMedia("(max-width: 768px)");

if (phoneQuery.matches) {
    const wallPreload = new Image();
    wallPreload.src = MOBILE_EMPTY_WALL;
}

function swapToEmptyWall() {

    if (!phoneQuery.matches) {
        return;
    }

    if (document.querySelector(".hero-empty-wall")) {
        return;
    }

    const hero = document.querySelector(".hero-container") || document.body;

    const wall = document.createElement("img");
    wall.className = "hero-image hero-empty-wall";
    wall.src = MOBILE_EMPTY_WALL;
    wall.alt = "";

    hero.appendChild(wall);
}

// Paper with the quote (no rolling, it just appears)
function showQuotePaper(quote) {

    const paper = document.createElement("div");
    paper.className = "quote-paper";

    const quoteText = document.createElement("p");
    quoteText.className = "paper-quote";

    const authorText = document.createElement("p");
    authorText.className = "paper-author";

    if (quote) {
        quoteText.textContent = quote.text;
        authorText.textContent = "— " + quote.author;
    } else {
        quoteText.textContent = "Your Christmas surprise!";
        authorText.textContent = "";
    }

    paper.appendChild(quoteText);
    paper.appendChild(authorText);

    document.body.appendChild(paper);
}

// The flashbang GIF: it fades in over the whole screen the instant the ball
// breaks (hiding the background and the broken pieces). The GIF itself starts
// white and clears to the picture, so no extra white flash is needed.
// Then the paper fades in underneath as the GIF fades away.
function showFlashbang(quote) {

    // Skip the flash for people who prefer reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        swapToEmptyWall();
        showQuotePaper(quote);
        return;
    }

    // Sound starts at the same moment as the flash
    playFlashSound();

    const flash = document.createElement("div");
    flash.className = "flashbang";

    // A blurred copy fills the whole screen (top and bottom included),
    // and a sharp copy on top shows the entire GIF.
    flash.innerHTML = `
        <img class="flash-fill" src="flash.gif" alt="">
        <img class="flash-gif" src="flash.gif" alt="">
    `;

    document.body.appendChild(flash);

    // Swap to the empty wall while the screen is fully covered
    setTimeout(() => {
        swapToEmptyWall();
    }, 700);

    // Paper goes in underneath, then is revealed as the flashbang fades
    setTimeout(() => {
        showQuotePaper(quote);
    }, 1400);

    // Remove the flashbang once it has faded out
    setTimeout(() => {
        flash.remove();
    }, 2100);
}


// SNOWBALL OPENING ANIMATION
document.querySelectorAll(".snowball").forEach(ball => {

    ball.addEventListener("click", function () {

        // Prevent another snowball from opening
        if (document.querySelector(".snowball-opening")) {
            return;
        }

        // Unlock the flashbang sound while we still have the tap
        unlockFlashSound();

        // Get clicked ornament position
        const rect = ball.getBoundingClientRect();

        // Hide selected ornament
        ball.style.visibility = "hidden";

        // Hide all other ornaments
        document.querySelectorAll(".snowball").forEach(otherBall => {
            if (otherBall !== ball) {
                otherBall.style.display = "none";
            }
        });

        // Create opening container
        const opening = document.createElement("div");
        opening.className = "snowball-opening";

        opening.style.left = rect.left + "px";
        opening.style.top = rect.top + "px";
        opening.style.width = rect.width + "px";
        opening.style.height = rect.height + "px";

        // Add original snowball image
        const image = document.createElement("img");
        image.src = ball.src;

        opening.appendChild(image);
        document.body.appendChild(opening);

        // Calculate opening size
        const size = Math.min(window.innerWidth * 0.75, 300);

        // Move and enlarge to screen centre
        requestAnimationFrame(() => {

            opening.style.left =
                (window.innerWidth / 2 - size / 2) + "px";

            opening.style.top =
                (window.innerHeight / 2 - size / 2) + "px";

            opening.style.width = size + "px";
            opening.style.height = size + "px";

        });


        // Start shaking
        setTimeout(() => {
            opening.classList.add("shaking");
        }, 700);


        // CRACK OPEN: FLASHBANG GIF COVERS THE BREAK, THEN PAPER
        setTimeout(() => {

            opening.classList.remove("shaking");

            let leftImage;
            let rightImage;

            if (ball.dataset.color === "red") {
                leftImage = "red_left.png";
                rightImage = "red_right.png";
            } else {
                leftImage = "orange_left.png";
                rightImage = "orange_right.png";
            }

            // Get the selected mood's daily quote
            let mood = localStorage.getItem("selectedMood");
            let quote = getDailyQuote(mood);

            // Broken pieces fly apart and fade out
            opening.innerHTML = `
                <img src="${leftImage}"
                     class="broken-piece broken-left">

                <img src="${rightImage}"
                     class="broken-piece broken-right">
            `;

            // The flashbang GIF appears the instant the ball breaks
            showFlashbang(quote);

            // Once the pieces have faded away, clear them
            setTimeout(() => {
                opening.remove();
            }, 900);

        }, 2600);

    });

});


// LOAD QUOTES
loadQuotes().then(showQuote);