from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


def attach_legacy_rows_to_demo_user(apps, schema_editor):
    User = apps.get_model(*settings.AUTH_USER_MODEL.split("."))
    demo_user, _ = User.objects.get_or_create(
        username="demo",
        defaults={"password": "!"},
    )
    for model_name in ("Client", "Project", "Task", "ActivityEvent", "RevenueEntry"):
        model = apps.get_model("workspace", model_name)
        model.objects.filter(owner__isnull=True).update(owner_id=demo_user.pk)


class Migration(migrations.Migration):
    dependencies = [
        ("workspace", "0002_client_owner_project_owner_task_owner_activityevent_and_more"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.RunPython(attach_legacy_rows_to_demo_user, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="client",
            name="owner",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="%(class)s_records",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AlterField(
            model_name="project",
            name="owner",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="%(class)s_records",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AlterField(
            model_name="task",
            name="owner",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="%(class)s_records",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AlterField(
            model_name="activityevent",
            name="owner",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="%(class)s_records",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AlterField(
            model_name="revenueentry",
            name="owner",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="%(class)s_records",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
    ]
