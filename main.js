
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
        console.error("mood not found");
        return null;
    }

    const available = quotes[mood].filter(
        (_, index) => !repeat[mood].includes(index)
    );

    if (available.length === 0) {
        repeat[mood] = [];
    }

    const remaining = quotes[mood].filter(
        (_, index) => !repeat[mood].includes(index)
    );

    const quote = remaining[
        Math.floor(Math.random() * remaining.length)
    ];

    const index = quotes[mood].indexOf(quote);

    repeat[mood].push(index);

    return quote;
}
function showQuote() {
    const quote = generateQuote('happy');

    document.getElementById("quote").textContent = quote;
}
loadQuotes();
