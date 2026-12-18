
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

function showQuote() {
    let mood = localStorage.getItem("selectedMood");
    let date = new Date().toDateString();
    let savedDate = localStorage.getItem(mood + "_date");

    let quote;

    if (savedDate === date) {

        document.getElementById("welcome").textContent = "Welcome back!";

        quote = {
            text: localStorage.getItem(mood + "_text"),
            author: localStorage.getItem(mood + "_author")
        };

    } else {

        quote = generateQuote(mood);

        if (quote === null) {
            return;
        }

        localStorage.setItem(mood + "_date", date);
        localStorage.setItem(mood + "_text", quote.text);
        localStorage.setItem(mood + "_author", quote.author);
    }

    document.getElementById("quote").textContent =
        quote.text + " - " + quote.author;
}


// SNOWFALL
const snowContainer = document.querySelector(".snow-container");

function createSnowflake() {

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

setInterval(createSnowflake, 150);


// SNOWBALL OPENING ANIMATION
document.querySelectorAll(".snowball").forEach(ball => {

    ball.addEventListener("click", function () {

        // Prevent clicking another snowball during animation
        if (document.querySelector(".snowball-opening")) {
            return;
        }

        // Get the clicked snowball's position
        const rect = ball.getBoundingClientRect();

        // Hide the original snowball
        ball.style.visibility = "hidden";

        // Create an animation container
        const opening = document.createElement("div");
        opening.className = "snowball-opening";

        opening.style.left = rect.left + "px";
        opening.style.top = rect.top + "px";

        // Put the original snowball inside it
        const image = document.createElement("img");
        image.src = ball.src;

        opening.appendChild(image);
        document.body.appendChild(opening);

        // Move and enlarge it to the centre
        requestAnimationFrame(() => {
            opening.style.left = (window.innerWidth / 2 - 150) + "px";
            opening.style.top = (window.innerHeight / 2 - 150) + "px";
            opening.style.width = "300px";
            opening.style.height = "300px";
        });

        // Start shaking after reaching the centre
setTimeout(() => {
    opening.classList.add("shaking");
}, 700);

// Crack after the shaking animation finishes
setTimeout(() => {

    opening.classList.remove("shaking");

    let leftImage;
    let rightImage;

    if (ball.id === "snowball2") {
        leftImage = "red_left.png";
        rightImage = "red_right.png";
    } else {
        leftImage = "orange_left.png";
        rightImage = "orange_right.png";
    }

    opening.innerHTML = `
        <img src="${leftImage}" class="broken-piece broken-left">
        <img src="${rightImage}" class="broken-piece broken-right">
    `;

    setTimeout(() => {
        opening.remove();
    }, 900);

}, 2600);

    });

});


// LOAD QUOTES
loadQuotes().then(showQuote);
