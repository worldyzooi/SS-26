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


// WELCOME BACK MESSAGE
// Call this BEFORE getDailyQuote(), because getDailyQuote() saves today's
// date for the mood. If a date is already saved, they've been here in this mood.
function getWelcomeMessage(mood) {

    if (!mood) {
        return "";
    }

    const savedDate = localStorage.getItem(mood + "_date");

    // Never opened a quote in this mood before
    if (!savedDate) {
        return "";
    }

    // Already opened one in this mood today
    if (savedDate === new Date().toDateString()) {
        return "Welcome back! Here's today's quote again.";
    }

    // Came back on a different day feeling the same way
    return "Welcome back! Feeling this way again?";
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

// FLASHBANG GIF
// The GIF plays once and then holds on its last frame. Browsers remember that
// the file already finished, so showing the same file a second time (for
// example after coming back from the star's note) would only show that last
// frame. To avoid it, we keep the file in memory and give the flashbang a
// brand-new address every time, so the GIF always starts from its first frame.
let flashGifBlob = null;

fetch("flash.gif")
    .then(response => response.blob())
    .then(blob => {
        flashGifBlob = blob;
    })
    .catch(() => {});

function makeFlashGifUrl() {

    if (flashGifBlob) {
        return { url: URL.createObjectURL(flashGifBlob), isBlob: true };
    }

    // Fallback if the file hasn't loaded yet: a unique address forces a fresh copy
    return { url: "flash.gif?t=" + Date.now(), isBlob: false };
}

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
function showQuotePaper(quote, welcomeMessage) {

    const paper = document.createElement("div");
    paper.className = "quote-paper";

    // Small "welcome back" line at the top (only for returning moods)
    if (welcomeMessage) {
        const welcomeText = document.createElement("p");
        welcomeText.className = "paper-welcome";
        welcomeText.textContent = welcomeMessage;
        paper.appendChild(welcomeText);
    }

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

// THE NOTE BEHIND THE STAR
// >>> Replace this text with your own words. <<<
// "paragraphs" can have as many paragraphs as you like.
const STAR_NOTE = {
    greeting: "Dear you,",
    paragraphs: [
        "I wanted to leave a little note, because some things are easier to say on a small piece of paper than out loud.",
        "Every time I think of you, I think of someone who makes a room feel lighter just by being in it. You notice the things other people miss, you work harder than you let on, and you have a way of making the people around you feel seen.",
        "I hope this season gives you rest, good food and plenty of reasons to smile. Thank you for being exactly who you are."
    ],
    signature: "— Your Secret Santa"
};

// GO BACK TO THE TREE (from the note)
// The paper fades away, the phone's tree picture comes back, and the balls
// return so the person can still choose one. The star has been opened, so it stays gone.
function backToTree(paper) {

    if (paper.classList.contains("paper-leaving")) {
        return;
    }

    paper.classList.add("paper-leaving");

    // Phones: fade the empty wall away to show the tree again
    const wall = document.querySelector(".hero-empty-wall");

    if (wall) {
        wall.classList.add("fading");
    }

    setTimeout(() => {
        paper.remove();

        if (wall) {
            wall.remove();
        }

        bringBackBalls();
    }, 450);
}

function bringBackBalls() {

    document.querySelectorAll(".snowball").forEach(ornament => {

        // The star was opened already, so it doesn't come back
        if (ornament.id === "star") {
            return;
        }

        // Fade the ball back in
        ornament.style.display = "";
        ornament.style.opacity = "0";
        ornament.style.transition = "opacity 0.6s ease";

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                ornament.style.opacity = "1";
            });
        });

        // Hand control back to the stylesheet afterwards
        setTimeout(() => {
            ornament.style.opacity = "";
            ornament.style.transition = "";
        }, 800);
    });
}

// Paper with the personal note (same style as the quote paper, left-aligned),
// with a "Back to the tree" button at the bottom
function showNotePaper(note) {

    const paper = document.createElement("div");
    paper.className = "quote-paper note-paper";

    // Inner box scrolls if the note is very long, so the tape stays in place
    const scroll = document.createElement("div");
    scroll.className = "note-scroll";

    const greeting = document.createElement("p");
    greeting.className = "note-greeting";
    greeting.textContent = note.greeting;
    scroll.appendChild(greeting);

    note.paragraphs.forEach(text => {
        const paragraph = document.createElement("p");
        paragraph.className = "note-text";
        paragraph.textContent = text;
        scroll.appendChild(paragraph);
    });

    const signature = document.createElement("p");
    signature.className = "note-signature";
    signature.textContent = note.signature;
    scroll.appendChild(signature);

    paper.appendChild(scroll);

    const back = document.createElement("button");
    back.type = "button";
    back.className = "paper-back";
    back.textContent = "← Back to the tree";
    back.addEventListener("click", () => backToTree(paper));
    paper.appendChild(back);

    document.body.appendChild(paper);
}

// The flashbang GIF: it fades in over the whole screen the instant the ball
// breaks (hiding the background and the broken pieces). The GIF itself starts
// white and clears to the picture, so no extra white flash is needed.
// Then the paper fades in underneath as the GIF fades away.
// showPaper is a function that puts the right paper on screen (a quote or a note).
function showFlashbang(showPaper) {

    // Skip the flash for people who prefer reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        swapToEmptyWall();
        showPaper();
        return;
    }

    // Sound starts at the same moment as the flash
    playFlashSound();

    const flash = document.createElement("div");
    flash.className = "flashbang";

    // A fresh address, so the GIF starts from its first frame every time
    const gif = makeFlashGifUrl();

    // A blurred copy fills the whole screen (top and bottom included),
    // and a sharp copy on top shows the entire GIF.
    flash.innerHTML = `
        <img class="flash-fill" src="${gif.url}" alt="">
        <img class="flash-gif" src="${gif.url}" alt="">
    `;

    document.body.appendChild(flash);

    // Swap to the empty wall while the screen is fully covered
    setTimeout(() => {
        swapToEmptyWall();
    }, 700);

    // Paper goes in underneath, then is revealed as the flashbang fades
    setTimeout(() => {
        showPaper();
    }, 1400);

    // Remove the flashbang once it has faded out
    setTimeout(() => {
        flash.remove();

        if (gif.isBlob) {
            URL.revokeObjectURL(gif.url);
        }
    }, 2100);
}


// THE STAR (top of the tree)
// Added here so no HTML change is needed. It shares the "snowball" class, so
// it opens with the same animation as the balls (the CSS gives it its own
// idle animation without the bounce). If you ever add <img id="star"> to the
// HTML yourself, this is skipped.
function createStar() {

    const hero = document.querySelector(".hero-container");

    if (!hero || document.getElementById("star")) {
        return;
    }

    const star = document.createElement("img");
    star.id = "star";
    star.className = "snowball star";
    star.src = "star.png";
    star.alt = "A note for you";

    hero.appendChild(star);

    // Preload the two broken halves so the crack never waits for them
    ["star_left.png", "star_right.png"].forEach(src => {
        const piece = new Image();
        piece.src = src;
    });
}

createStar();


// ORNAMENT OPENING ANIMATION (the balls and the star)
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

        // Calculate opening size (the star's picture is smaller, so it grows less)
        const isStar = ball.id === "star";

        const size = isStar
            ? Math.min(window.innerWidth * 0.55, 220)
            : Math.min(window.innerWidth * 0.75, 300);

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
            let revealPaper;

            if (isStar) {

                // The star opens the personal note (it doesn't use up a quote)
                leftImage = "star_left.png";
                rightImage = "star_right.png";

                revealPaper = () => showNotePaper(STAR_NOTE);

            } else {

                if (ball.dataset.color === "red") {
                    leftImage = "red_left.png";
                    rightImage = "red_right.png";
                } else {
                    leftImage = "orange_left.png";
                    rightImage = "orange_right.png";
                }

                // Get the selected mood's daily quote
                let mood = localStorage.getItem("selectedMood");

                // Must come BEFORE getDailyQuote(), which saves today's date
                let welcomeMessage = getWelcomeMessage(mood);
                let quote = getDailyQuote(mood);

                revealPaper = () => showQuotePaper(quote, welcomeMessage);
            }

            // Broken pieces fly apart and fade out
            opening.innerHTML = `
                <img src="${leftImage}"
                     class="broken-piece broken-left">

                <img src="${rightImage}"
                     class="broken-piece broken-right">
            `;

            // The flashbang GIF appears the instant it breaks
            showFlashbang(revealPaper);

            // Once the pieces have faded away, clear them
            setTimeout(() => {
                opening.remove();
            }, 900);

        }, 2600);

    });

});


// LOAD QUOTES
loadQuotes().then(showQuote);