from django.urls import path
from .views import (
    AuthLoginView, SubmissionListCreateView, SubmissionReviewView, 
    LeaderboardView, CategoriesView
)

urlpatterns = [
    path('login/', AuthLoginView.as_view(), name='login'),
    path('submissions/', SubmissionListCreateView.as_view(), name='submissions'),
    path('submissions/<str:pk>/verify/', SubmissionReviewView.as_view(), name='review-submission'),
    path('leaderboard/', LeaderboardView.as_view(), name='leaderboard'),
    path('categories/', CategoriesView.as_view(), name='categories'),
]
