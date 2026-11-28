import os
import secrets
import sys
from copy import copy
from datetime import date
from decimal import Decimal

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django
django.setup()
print("SEED: Django initialized", flush=True)

from django.contrib.auth import get_user_model
from rest_framework.authtoken.models import Token
from workspace.models import ActivityEvent, Client, Project, RevenueEntry, Task

User = get_user_model()
print("SEED: starting account setup", flush=True)
demo_user, _ = User.objects.get_or_create(
    username="demo",
    defaults={"email": "demo@asterloom27.example"},
)
demo_user.email = "demo@asterloom27.example"
demo_user.set_password(secrets.token_urlsafe(32))
demo_user.save()
Token.objects.get_or_create(user=demo_user)

viewer_user, _ = User.objects.get_or_create(
    username="viewer",
    defaults={"email": "viewer@asterloom27.example"},
)
viewer_user.email = "viewer@asterloom27.example"
viewer_user.set_password("AsterloomViewer!2026")
viewer_user.save()
Token.objects.get_or_create(user=viewer_user)

admin_password = os.getenv("VORNEX_ADMIN_PASSWORD", "").strip()
admin_user = None
if admin_password:
    admin_user, _ = User.objects.get_or_create(
        username="vornex-01",
        defaults={"email": "vornex-01@asterloom27.example"},
    )
    admin_user.email = "vornex-01@asterloom27.example"
    admin_user.set_password(admin_password)
    admin_user.is_staff = True
    admin_user.is_superuser = True
    admin_user.save()
    Token.objects.get_or_create(user=admin_user)
    print("SEED: private admin account and token ready", flush=True)
else:
    print("SEED: VORNEX_ADMIN_PASSWORD is not configured; private admin account skipped", flush=True)
print("SEED: accounts and tokens ready", flush=True)

if (
    "--reset" not in sys.argv
    and Project.objects.filter(owner=demo_user).exists()
    and Project.objects.filter(owner=viewer_user).exists()
    and (admin_user is None or Project.objects.filter(owner=admin_user).exists())
):
    print("Sample workspaces already exist; skipping seed. Use --reset to rebuild.")
    raise SystemExit(0)

for model in (ActivityEvent, RevenueEntry, Client, Project, Task):
    model.objects.filter(owner__isnull=True).delete()
    model.objects.filter(owner=demo_user).delete()

print("SEED: clearing previous demo records", flush=True)
clients = [
    ("Taylor Bennett", "Alder & Row", "taylor.bennett@alderandrow.example", "TB", "violet"),
    ("Morgan Ellis", "Cedarline Systems", "morgan.ellis@cedarline.example", "ME", "blue"),
    ("Riley Chen", "Fieldnote Studio", "riley.chen@fieldnotestudio.example", "RC", "orange"),
    ("Casey Patel", "Waypoint Freight", "casey.patel@waypointfreight.example", "CP", "green"),
]
for name, company, email, initials, color in clients:
    Client.objects.create(
        owner=demo_user, name=name, company=company, email=email,
        initials=initials, color=color,
    )

print("SEED: clients created", flush=True)
projects = [
    ("Website redesign", "Alder & Row", "In progress", 72, date(2026, 12, 4), "violet"),
    ("Client finance portal", "Cedarline Systems", "In review", 88, date(2026, 12, 8), "blue"),
    ("Brand and commerce refresh", "Fieldnote Studio", "Planning", 24, date(2026, 12, 14), "orange"),
    ("Shipment visibility portal", "Waypoint Freight", "In progress", 56, date(2026, 12, 19), "green"),
]
for name, client, status, progress, due_date, color in projects:
    Project.objects.create(
        owner=demo_user, name=name, client=client, status=status,
        progress=progress, due_date=due_date, color=color,
    )

print("SEED: projects created", flush=True)
tasks = [
    ("Finalize homepage wireframes", "Website redesign", "High", "In progress", date(2026, 11, 28)),
    ("Review API documentation", "Client finance portal", "Medium", "Todo", date(2026, 11, 29)),
    ("Prepare brand presentation", "Brand and commerce refresh", "High", "Todo", date(2026, 11, 30)),
    ("QA responsive layouts", "Shipment visibility portal", "Low", "Done", date(2026, 11, 26)),
    ("Send project update", "Website redesign", "Medium", "In progress", date(2026, 11, 28)),
]
for title, project, priority, status, due_date in tasks:
    Task.objects.create(
        owner=demo_user, title=title, project=project,
        priority=priority, status=status, due_date=due_date,
    )

print("SEED: tasks created", flush=True)
today = date.today()
monthly_amounts = [Decimal("12800"), Decimal("13800"), Decimal("14250"), Decimal("15900"),
                   Decimal("16400"), Decimal("17250"), Decimal("18100"), Decimal("18750"),
                   Decimal("19400"), Decimal("21300"), Decimal("22900"), Decimal("24850")]
for offset, amount in enumerate(reversed(monthly_amounts)):
    month_index = today.year * 12 + today.month - 1 - offset
    year, month_zero = divmod(month_index, 12)
    month_start = date(year, month_zero + 1, 1)
    RevenueEntry.objects.create(
        owner=demo_user,
        label=f"Demo revenue  -  {month_start.strftime('%b %Y')}",
        amount=amount,
        occurred_on=month_start,
    )

print("SEED: revenue entries created", flush=True)
events = [
    ("Workspace seeded", "Sample projects, clients, tasks and revenue are ready.", "project"),
    ("Project created", "Website redesign  -  Alder & Row", "project"),
    ("Client added", "Taylor Bennett  -  Alder & Row", "client"),
    ("Task completed", "QA responsive layouts  -  Shipment visibility portal", "task"),
]
for title, detail, category in events:
    ActivityEvent.objects.create(owner=demo_user, title=title, detail=detail, category=category)

# Give public visitors an isolated copy of the sample workspace.
print("SEED: activity events created; cloning viewer workspace", flush=True)
for model in (ActivityEvent, RevenueEntry, Client, Project, Task):
    model.objects.filter(owner=viewer_user).delete()
    for record in model.objects.filter(owner=demo_user):
        duplicate = copy(record)
        duplicate.pk = None
        duplicate.owner = viewer_user
        duplicate.save()

print("SEED: viewer workspace cloned", flush=True)

if admin_user is not None:
    for model in (ActivityEvent, RevenueEntry, Client, Project, Task):
        model.objects.filter(owner=admin_user).delete()
        for record in model.objects.filter(owner=demo_user):
            duplicate = copy(record)
            duplicate.pk = None
            duplicate.owner = admin_user
            duplicate.save()
    print("SEED: private admin workspace cloned", flush=True)
print("ASTERLOOM 27 demo workspace seeded.", flush=True)
print("Public read-only demo: viewer / AsterloomViewer!2026")
