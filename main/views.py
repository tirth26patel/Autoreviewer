from django.shortcuts import render

# Create your views here.
from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt
import json
import traceback
from  . ollama_service import generate_ai_reviews
# -------------------------------------------------
# CHANGE THIS FOR EVERY CLIENT
# Later we'll move this into database/settings
# -------------------------------------------------
import os
# from dotenv import load_dotenv

# load_dotenv()

# OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
# print("API KEY FOUND:", bool(OPENAI_API_KEY))
GOOGLE_REVIEW_URL = os.getenv("GOOGLE_REVIEW_URL")
BUSINESS_NAME = os.getenv("BUSINESS_NAME")
BUSINESS_TYPE = os.getenv("BUSINESS_TYPE")

# from openai import OpenAI

# client = OpenAI(api_key=OPENAI_API_KEY)

GOOGLE_REVIEW_URL = "https://search.google.com/local/writereview?placeid=ChIJe03u1M2EXjkRIEQBg3Wpoes"
# GOOGLE_REVIEW_URL = "https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID"



# reviews = [
#     line.strip()
#     for line in text.split("\n")
#     if line.strip()
# ]

# -------------------------------------------------
# Rating Page
# -------------------------------------------------

def rating_page(request):
    return render(request, "rating.html")


# -------------------------------------------------
# Responses Page
# -------------------------------------------------

def responses_page(request):

    reviews = request.session.get("generated_reviews", [])

    context = {
        "reviews": reviews,
        "google_review_url": GOOGLE_REVIEW_URL,
    }

    return render(request, "responses.html", context)


# -------------------------------------------------
# Generate Reviews (Temporary Dummy Version)
# -------------------------------------------------

@csrf_exempt
@require_POST
def generate_reviews(request):

    try:


        data = json.loads(request.body)

        rating = int(data.get("rating"))
            
        # prompt = f"""
        # You are writing Google Reviews.

        # Business Name:
        # {BUSINESS_NAME}

        # Business Type:
        # {BUSINESS_TYPE}

        # Customer Rating:
        # {rating}

        # Generate exactly five unique Google reviews.

        # Requirements:

        # - 20–35 words
        # - Natural
        # - Human sounding
        # - No emojis
        # - No numbering
        # - No quotation marks

        # Return one review per line.
        # """
        # response = client.responses.create(
        # model="gpt-4.1-mini",
        # input=prompt
        # )
        # text = response.output_text

        # reviews = [
        # line.strip()
        # for line in text.split("\n")
        # if line.strip()
        # ]
        reviews = generate_ai_reviews(

            BUSINESS_NAME,

            BUSINESS_TYPE,

            rating

        )


        # -----------------------------------------
        # Temporary responses
        # Later these will come from OpenAI
        # -----------------------------------------

        # if rating == 5:

        #     reviews = [

        #         "Excellent service! Highly recommended.",

        #         "Amazing experience. Friendly staff and quick service.",

        #         "Very professional and reliable. Will visit again.",

        #         "Outstanding quality and excellent customer support.",

        #         "Great experience from start to finish."

        #     ]

        # elif rating == 4:

        #     reviews = [

        #         "Very good experience overall.",

        #         "Satisfied with the service.",

        #         "Nice staff and quality work.",

        #         "Everything was smooth and professional.",

        #         "Would definitely recommend."

        #     ]

        # elif rating == 3:

        #     reviews = [

        #         "Average experience overall.",

        #         "Service was okay.",

        #         "Could improve in some areas.",

        #         "Good but has room for improvement.",

        #         "Satisfied with some aspects."

        #     ]

        # elif rating == 2:

        #     reviews = [

        #         "Service needs improvement.",

        #         "Expected a better experience.",

        #         "Some issues should be addressed.",

        #         "Not completely satisfied.",

        #         "Hope to see improvements."

        #     ]

        # else:

        #     reviews = [

        #         "Unfortunately my experience was not good.",

        #         "Needs significant improvement.",

        #         "Customer service should improve.",

        #         "Did not meet expectations.",

        #         "Would like to see better service."

        #     ]

        print("Generated reviews:", reviews)

        request.session["generated_reviews"] = reviews

        print("Session reviews:", request.session["generated_reviews"])
        
        request.session["rating"] = rating

        return JsonResponse({
            "success": True,
            "reviews": reviews
        })

    except Exception as e:

        traceback.print_exc()

        return JsonResponse({
            "success": False,
            "error": str(e)
        }, status=500)


# -------------------------------------------------
# API to Return Reviews
# -------------------------------------------------

# def get_reviews(request):

#     return JsonResponse({

#         "reviews": request.session.get("generated_reviews", []),

#         "google_review_url": GOOGLE_REVIEW_URL

#     })

def get_reviews(request):

    return JsonResponse({
        "reviews": request.session.get(
            "generated_reviews",
            []
        ),
        "google_review_url": GOOGLE_REVIEW_URL
    })
# -------------------------------------------------
# Optional Health Check
# -------------------------------------------------

def health(request):

    return JsonResponse({
        "status": "ok"
    })