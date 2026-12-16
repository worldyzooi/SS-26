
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
    let quote = generateQuote(mood);

    if (quote != null) {
        document.getElementById("quote").textContent =
            quote.text + " - " + quote.author;
    }
}

loadQuotes().then(showQuote);
