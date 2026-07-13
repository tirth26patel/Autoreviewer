from django.db import models

# Create your models here.
from django.db import models


class BusinessSettings(models.Model):
    business_name = models.CharField(max_length=100)

    google_review_url = models.URLField()

    business_type = models.CharField(
        max_length=100,
        blank=True
    )

    logo = models.ImageField(
        upload_to="logo/",
        blank=True,
        null=True
    )

    ai_prompt = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.business_name