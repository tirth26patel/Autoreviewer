from django.contrib import admin

# Register your models here.
from django.contrib import admin
from .models import BusinessSettings


@admin.register(BusinessSettings)
class BusinessSettingsAdmin(admin.ModelAdmin):

    list_display = (
        "business_name",
        "business_type",
        "updated_at"
    )