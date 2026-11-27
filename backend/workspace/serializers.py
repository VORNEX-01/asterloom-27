from rest_framework import serializers
from .models import ActivityEvent, Client, Project, RevenueEntry, Task


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = ["id", "name", "company", "email", "initials", "color", "created_at"]
        read_only_fields = ["id", "created_at"]


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ["id", "name", "client", "status", "progress", "due_date", "color", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_progress(self, value):
        if value > 100:
            raise serializers.ValidationError("Progress cannot exceed 100%.")
        return value


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ["id", "title", "project", "priority", "status", "due_date", "created_at"]
        read_only_fields = ["id", "created_at"]


class RevenueEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = RevenueEntry
        fields = ["id", "label", "amount", "occurred_on", "created_at"]
        read_only_fields = ["id", "created_at"]


class ActivityEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityEvent
        fields = ["id", "title", "detail", "category", "created_at"]
        read_only_fields = fields
