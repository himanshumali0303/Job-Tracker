from rest_framework import serializers
from django.utils import timezone
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core import exceptions as django_exceptions
from .models import JobApplication


class JobApplicationSerializer(serializers.ModelSerializer):

    class Meta:
        model = JobApplication
        fields = "__all__"

        read_only_fields = ["id", "created_at", "user"]

        extra_kwargs = {
            "company_name": {
                "error_messages": {
                    "required": "Company name is required.",
                    "blank": "Company name cannot be empty."
                }
            },
            "job_role": {
                "error_messages": {
                    "required": "Job role is required.",
                    "blank": "Job role cannot be empty."
                }
            }
        }

    def validate_applied_date(self, value):

        if value > timezone.localdate():
            raise serializers.ValidationError(
                "Applied date cannot be in the future."
            )

        return value


class RegisterSerializer(serializers.ModelSerializer):

    email = serializers.EmailField(
        required=True,
        allow_blank=False,
        error_messages={
            "required": "Email is required.",
            "blank": "Email cannot be empty.",
            "invalid": "Enter a valid email address."
        }
    )

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        error_messages={
            "required": "Password is required.",
            "blank": "Password cannot be empty.",
            "min_length": "Password must be at least 8 characters long."
        }
    )

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]
        read_only_fields = ["id"]
        extra_kwargs = {
            "username": {
                "error_messages": {
                    "required": "Username is required.",
                    "blank": "Username cannot be empty.",
                    "unique": "A user with this username already exists."
                }
            }
        }

    def validate_username(self, value):
        normalized_username = value.strip()
        if User.objects.filter(username__iexact=normalized_username).exists():
            raise serializers.ValidationError(
                "A user with this username already exists."
            )
        return normalized_username

    def validate_email(self, value):
        # Email ko lowercase karke duplicate check karte hain
        normalized_email = value.strip().lower()
        if User.objects.filter(email__iexact=normalized_email).exists():
            raise serializers.ValidationError(
                "A user with this email already exists."
            )
        return normalized_email

    def validate_password(self, value):
        # Django ke AUTH_PASSWORD_VALIDATORS (common/numeric password check) run karta hai
        try:
            validate_password(value)
        except django_exceptions.ValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"]
        )
        return user