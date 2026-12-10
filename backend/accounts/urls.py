from django.urls import path
from .views import RegisterView, LoginView, MeView, MFASetupView, MFAVerifySetupView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('me/', MeView.as_view(), name='me'),
    path('mfa/setup/', MFASetupView.as_view(), name='mfa-setup'),
    path('mfa/verify-setup/', MFAVerifySetupView.as_view(), name='mfa-verify-setup'),
]