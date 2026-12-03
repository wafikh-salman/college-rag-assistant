
from django.urls import path
from .views import DocumentListCreateView, AskQuestionView

urlpatterns = [
    path(
        "documents/",
        DocumentListCreateView.as_view(),
        name="document-list-create",
    ),
    path(
        "ask/",
        AskQuestionView.as_view(),
        name="ask-question",
    ),
]
