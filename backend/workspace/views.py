from django.db import connection
from django.http import JsonResponse
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission, SAFE_METHODS, IsAuthenticated
from rest_framework.response import Response

from .models import ActivityEvent, Client, Project, RevenueEntry, Task
from .serializers import (
    ActivityEventSerializer,
    ClientSerializer,
    ProjectSerializer,
    RevenueEntrySerializer,
    TaskSerializer,
)


class DemoAccessPermission(BasePermission):
    """Keep the public portfolio visitor account read-only."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.username != "viewer" or request.method in SAFE_METHODS


class OwnedViewSet(viewsets.ModelViewSet):
    permission_classes = [DemoAccessPermission]

    def get_queryset(self):
        return super().get_queryset().filter(owner=self.request.user)

    def log_activity(self, title, detail, category):
        ActivityEvent.objects.create(
            owner=self.request.user,
            title=title,
            detail=detail,
            category=category,
        )


class ClientViewSet(OwnedViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer

    def perform_create(self, serializer):
        client = serializer.save(owner=self.request.user)
        self.log_activity("Client added", f"{client.name}  -  {client.company}", "client")

    def perform_update(self, serializer):
        client = serializer.save()
        self.log_activity("Client updated", client.name, "client")

    def perform_destroy(self, instance):
        self.log_activity("Client removed", instance.name, "client")
        instance.delete()


class ProjectViewSet(OwnedViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer

    def perform_create(self, serializer):
        project = serializer.save(owner=self.request.user)
        self.log_activity("Project created", project.name, "project")

    def perform_update(self, serializer):
        project = serializer.save()
        self.log_activity("Project updated", project.name, "project")

    def perform_destroy(self, instance):
        self.log_activity("Project removed", instance.name, "project")
        instance.delete()


class TaskViewSet(OwnedViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer

    def perform_create(self, serializer):
        task = serializer.save(owner=self.request.user)
        self.log_activity("Task created", task.title, "task")

    def perform_update(self, serializer):
        task = serializer.save()
        self.log_activity("Task updated", task.title, "task")

    def perform_destroy(self, instance):
        self.log_activity("Task removed", instance.title, "task")
        instance.delete()


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard(request):
    owner = request.user
    projects = Project.objects.filter(owner=owner).order_by("-created_at")
    clients = Client.objects.filter(owner=owner).order_by("-created_at")
    tasks = Task.objects.filter(owner=owner).order_by("-created_at")
    revenue = RevenueEntry.objects.filter(owner=owner).order_by("occurred_on")
    activity = ActivityEvent.objects.filter(owner=owner).order_by("-created_at")[:8]
    return Response({
        "projects": ProjectSerializer(projects, many=True).data,
        "contacts": ClientSerializer(clients, many=True).data,
        "tasks": TaskSerializer(tasks, many=True).data,
        "revenue": RevenueEntrySerializer(revenue, many=True).data,
        "activity": ActivityEventSerializer(activity, many=True).data,
        "counts": {
            "projects": projects.count(),
            "active_projects": projects.exclude(status="Completed").count(),
            "clients": clients.count(),
            "tasks": tasks.count(),
            "completed_tasks": tasks.filter(status="Done").count(),
        },
    })


def health(request):
    if request.method != "GET":
        return JsonResponse({"status": "method_not_allowed"}, status=405)
    try:
        connection.ensure_connection()
    except Exception:
        return JsonResponse({"status": "unavailable"}, status=503)
    return JsonResponse({"status": "ok"})
