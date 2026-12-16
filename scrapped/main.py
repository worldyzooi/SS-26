from fastapi import FastAPI, HTTPException
import json
import random

app = FastAPI()

with open("quotes.json", "r") as file:
    quotes = json.load(file)

repeat = {mood: [] for mood in quotes}

@app.get("/api/moods")
def get_moods():
    return {"moods": list(quotes.keys())}


@app.get("/api/quotes/random")
def get_quote(mood: str):

    mood = mood.lower()

    if mood not in quotes:
        raise HTTPException(
            status_code=404,
            detail="Mood not found"
        )

    available = [
        i for i in range(len(quotes[mood]))
        if i not in repeat[mood]
    ]

    if not available:
        repeat[mood] = []
        available = list(range(len(quotes[mood])))

    selected = random.choice(available)

    repeat[mood].append(selected)

    quote = random.choice(quotes[mood])

    return {
        "mood": mood,
        "quote": quote
    }