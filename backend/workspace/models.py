from django.conf import settings
from django.db import models


class OwnedRecord(models.Model):
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="%(class)s_records",
        null=False,
        blank=False,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        abstract = True


class Client(OwnedRecord):
    name = models.CharField(max_length=140)
    company = models.CharField(max_length=160, blank=True)
    email = models.EmailField(blank=True)
    initials = models.CharField(max_length=4, blank=True)
    color = models.CharField(max_length=20, default="blue")

    def __str__(self):
        return self.name


class Project(OwnedRecord):
    STATUS = [
        ("Planning", "Planning"),
        ("In progress", "In progress"),
        ("In review", "In review"),
        ("Completed", "Completed"),
    ]
    name = models.CharField(max_length=180)
    client = models.CharField(max_length=160, blank=True)
    status = models.CharField(max_length=30, choices=STATUS, default="Planning")
    progress = models.PositiveSmallIntegerField(default=0)
    due_date = models.DateField(null=True, blank=True)
    color = models.CharField(max_length=20, default="blue")

    def __str__(self):
        return self.name


class Task(OwnedRecord):
    PRIORITY = [("Low", "Low"), ("Medium", "Medium"), ("High", "High")]
    STATUS = [("Todo", "Todo"), ("In progress", "In progress"), ("Done", "Done")]
    title = models.CharField(max_length=220)
    project = models.CharField(max_length=180, blank=True)
    priority = models.CharField(max_length=10, choices=PRIORITY, default="Medium")
    status = models.CharField(max_length=20, choices=STATUS, default="Todo")
    due_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return self.title


class RevenueEntry(OwnedRecord):
    label = models.CharField(max_length=160)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    occurred_on = models.DateField()

    class Meta:
        ordering = ["occurred_on"]

    def __str__(self):
        return f"{self.label} ({self.amount})"


class ActivityEvent(OwnedRecord):
    CATEGORY = [
        ("project", "Project"),
        ("client", "Client"),
        ("task", "Task"),
        ("revenue", "Revenue"),
    ]
    title = models.CharField(max_length=180)
    detail = models.CharField(max_length=240, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY, default="project")

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title
