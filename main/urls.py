from django.urls import path
from . import views

urlpatterns = [

    path("", views.rating_page, name="rating"),

    path("responses/", views.responses_page, name="responses"),

    # path("generate-reviews/", views.generate_reviews, name="generate_reviews"),

    # path("get-reviews/", views.get_reviews, name="get_reviews"),
    path("generate-reviews/",views.generate_reviews,name="generate_reviews"),

    path("get-reviews/",views.get_reviews,name="get_reviews"),
    
    path("health/", views.health, name="health"),
]