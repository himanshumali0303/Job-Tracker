
from django.urls import path
from .views import (
    JobApplicationListCreateView,
    JobApplicationDetailView,
    RegisterView,
    LoginView,
    RefreshTokenView
)

#     path(
#         'jobs/',
#         JobApplicationListCreateView.as_view(),
#         name='job-list-create'
#     ),

#     path(
#         'jobs/<int:pk>/',
#         JobApplicationDetailView.as_view(),
#         name='job-detail'
#     ),

#     path(
#         'register/',
#         RegisterView.as_view(),
#         name='register'
#     ),

#     path(
#         'login/',
#         LoginView.as_view(),
#         name='login'
#     ),
# ]

urlpatterns = [
    path('jobs/', JobApplicationListCreateView.as_view(), name='job-list-create'),
    path('jobs/<int:pk>/', JobApplicationDetailView.as_view(), name='job-detail'),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('token/refresh/', RefreshTokenView.as_view(), name='token-refresh'),
]