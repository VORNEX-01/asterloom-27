from django.contrib import admin

from .models import ActivityEvent, Client, Project, RevenueEntry, Task


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ("name", "company", "email", "owner", "created_at")
    search_fields = ("name", "company", "email")
    list_filter = ("created_at",)


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("name", "client", "status", "progress", "due_date", "owner")
    list_filter = ("status",)
    search_fields = ("name", "client")


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ("title", "project", "status", "priority", "due_date", "owner")
    list_filter = ("status", "priority")
    search_fields = ("title", "project")


@admin.register(RevenueEntry)
class RevenueEntryAdmin(admin.ModelAdmin):
    list_display = ("label", "amount", "occurred_on", "owner")
    list_filter = ("occurred_on",)
    search_fields = ("label",)


@admin.register(ActivityEvent)
class ActivityEventAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "owner", "created_at")
    list_filter = ("category", "created_at")
    search_fields = ("title", "detail")
