from rest_framework.generics import (
    CreateAPIView,
    ListCreateAPIView,
    RetrieveUpdateDestroyAPIView,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .models import JobApplication
from .serializers import JobApplicationSerializer, RegisterSerializer


class JobApplicationListCreateView(ListCreateAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Sirf currently logged-in user ki job applications return karta hai
        return JobApplication.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Nayi job create karte waqt logged-in user ko automatically assign karta hai
        serializer.save(user=self.request.user)


class JobApplicationDetailView(RetrieveUpdateDestroyAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Detail/update/delete bhi sirf logged-in user ke apne jobs par hi allow karega
        return JobApplication.objects.filter(user=self.request.user)


class RegisterView(CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class LoginView(TokenObtainPairView):
    pass


class RefreshTokenView(TokenRefreshView):
    pass