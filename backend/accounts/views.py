import base64
import io
from datetime import timedelta

import pyotp
import qrcode
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.utils import timezone
from .serializers import RegisterSerializer, LoginSerializer, UserSerializer

MAX_FAILED_ATTEMPTS = 5
LOCK_MINUTES = 15


def register_failed_attempt(profile):
    profile.failed_attempts += 1
    if profile.failed_attempts >= MAX_FAILED_ATTEMPTS:
        profile.locked_until = timezone.now() + timedelta(minutes=LOCK_MINUTES)
        profile.failed_attempts = 0
    profile.save()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        username = serializer.validated_data['username']
        password = serializer.validated_data['password']
        code = serializer.validated_data.get('code', '')

        user = authenticate(username=username, password=password)
        if user is None:
            existing = User.objects.filter(username=username).first()
            if existing:
                register_failed_attempt(existing.profile)
            return Response(
                {'error': 'Invalid username or password.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        profile = user.profile
        if profile.locked_until and profile.locked_until > timezone.now():
            return Response(
                {'error': 'Account locked. Try again after 15 minutes.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        if profile.mfa_enabled:
            if not code:
                return Response({'mfa_required': True})
            totp = pyotp.TOTP(profile.mfa_secret)
            if not totp.verify(code, valid_window=1):
                register_failed_attempt(profile)
                return Response(
                    {'error': 'Invalid MFA code.'},
                    status=status.HTTP_401_UNAUTHORIZED,
                )

        profile.failed_attempts = 0
        profile.locked_until = None
        profile.save()

        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': UserSerializer(user).data,
        })


class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)


class MFASetupView(APIView):
    def post(self, request):
        profile = request.user.profile
        if profile.mfa_enabled:
            return Response(
                {'error': 'MFA is already enabled.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        secret = pyotp.random_base32()
        profile.mfa_secret = secret
        profile.save()
        totp = pyotp.TOTP(secret)
        otpauth_url = totp.provisioning_uri(
            name=request.user.email,
            issuer_name='SecureDoc Vault',
        )
        qr_image = qrcode.make(otpauth_url)
        buffer = io.BytesIO()
        qr_image.save(buffer, format='PNG')
        qr_base64 = base64.b64encode(buffer.getvalue()).decode()
        return Response({
            'secret': secret,
            'otpauth_url': otpauth_url,
            'qr_code': qr_base64,
        })


class MFAVerifySetupView(APIView):
    def post(self, request):
        profile = request.user.profile
        code = request.data.get('code', '')
        if not profile.mfa_secret:
            return Response(
                {'error': 'MFA setup not started.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        totp = pyotp.TOTP(profile.mfa_secret)
        if not totp.verify(code, valid_window=1):
            return Response(
                {'error': 'Invalid code.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        profile.mfa_enabled = True
        profile.save()
        return Response({'message': 'MFA enabled successfully.'})