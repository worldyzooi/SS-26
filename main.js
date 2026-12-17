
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

loadQuotes().then(showQuote);
