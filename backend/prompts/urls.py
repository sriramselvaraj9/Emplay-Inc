from django.urls import path

from .views import prompt_detail_view, prompt_list_create_view

urlpatterns = [
    path("", prompt_list_create_view, name="prompt-list-create"),
    path("<int:prompt_id>/", prompt_detail_view, name="prompt-detail"),
]
