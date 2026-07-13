import requests


OLLAMA_URL = "http://localhost:11434/api/generate"

MODEL = "llama3.2:3b"


def generate_ai_reviews(business_name, business_type, rating):

    prompt = f"""
You are generating Google Reviews.

Business Name:
{business_name}

Business Type:
{business_type}

Customer Rating:
{rating}/5

Generate EXACTLY five different Google reviews.

STRICT RULES:

- Output ONLY the reviews.
- No introduction.
- No headings.
- No explanation.
- No numbering.
- No bullet points.
- No quotation marks.
- One review per line.
- 20-30 words each.

If you output anything other than the five reviews, your answer is incorrect.
"""

    response = requests.post(

        OLLAMA_URL,

        json={

            "model": MODEL,

            "prompt": prompt,

            "stream": False

        }

    )

    response.raise_for_status()

    text = response.json()["response"]

    reviews = [

        line.strip()

        for line in text.split("\n")

        if line.strip()

    ]

    return reviews