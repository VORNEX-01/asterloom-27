from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import ActivityEvent, Client, Project, Task


class WorkspaceApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="tester", password="test-password"
        )
        self.client.force_authenticate(user=self.user)

    def test_dashboard_returns_workspace_collections(self):
        Client.objects.create(owner=self.user, name="Test Client", company="Test Co")
        Project.objects.create(owner=self.user, name="Test Project", client="Test Co")
        Task.objects.create(owner=self.user, title="Test Task", project="Test Project")
        response = self.client.get("/api/dashboard/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["contacts"]), 1)
        self.assertEqual(len(response.data["projects"]), 1)
        self.assertEqual(len(response.data["tasks"]), 1)
        self.assertIn("revenue", response.data)
        self.assertIn("activity", response.data)

    def test_project_can_be_created_and_is_owned_by_request_user(self):
        response = self.client.post(
            "/api/projects/",
            {"name": "Launch site", "client": "Acme", "progress": 15},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        project = Project.objects.get()
        self.assertEqual(project.name, "Launch site")
        self.assertEqual(project.owner, self.user)

    def test_project_can_be_deleted_and_activity_is_recorded(self):
        project = Project.objects.create(owner=self.user, name="Remove me")
        response = self.client.delete(f"/api/projects/{project.id}/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Project.objects.filter(pk=project.id).exists())
        self.assertTrue(
            ActivityEvent.objects.filter(
                owner=self.user, title="Project removed"
            ).exists()
        )

    def test_client_can_be_created_updated_and_deleted(self):
        response = self.client.post(
            "/api/contacts/",
            {"name": "Jordan Lee", "company": "Example Co", "email": "jordan@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        client_id = response.data["id"]
        self.assertEqual(Client.objects.get(pk=client_id).owner, self.user)

        response = self.client.patch(
            f"/api/contacts/{client_id}/",
            {"company": "New Company"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["company"], "New Company")

        response = self.client.delete(f"/api/contacts/{client_id}/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Client.objects.filter(pk=client_id).exists())

    def test_task_can_be_created_and_deleted(self):
        response = self.client.post(
            "/api/tasks/",
            {"title": "Prepare launch", "priority": "High", "status": "Todo"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        task_id = response.data["id"]
        self.assertEqual(Task.objects.get(pk=task_id).owner, self.user)

        response = self.client.delete(f"/api/tasks/{task_id}/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Task.objects.filter(pk=task_id).exists())

    def test_task_can_be_moved_and_activity_is_recorded(self):
        task = Task.objects.create(owner=self.user, title="Review build")
        response = self.client.patch(
            f"/api/tasks/{task.id}/", {"status": "Done"}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        task.refresh_from_db()
        self.assertEqual(task.status, "Done")
        self.assertTrue(ActivityEvent.objects.filter(owner=self.user).exists())

    def test_health_endpoint_is_public(self):
        self.client.force_authenticate(user=None)
        response = self.client.get("/health/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()["status"], "ok")

    def test_dashboard_requires_authentication(self):
        self.client.force_authenticate(user=None)
        response = self.client.get("/api/dashboard/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_returns_auth_token(self):
        user = get_user_model().objects.create_user(
            username="login-check", password="sample-pass-123"
        )
        response = self.client.post(
            "/api/auth/login/",
            {"username": "login-check", "password": "sample-pass-123"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data.get("token"))

    def test_users_cannot_read_or_modify_another_users_project(self):
        other = get_user_model().objects.create_user(
            username="other", password="other-password"
        )
        project = Project.objects.create(owner=other, name="Private project")
        response = self.client.get(f"/api/projects/{project.id}/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        response = self.client.patch(
            f"/api/projects/{project.id}/", {"name": "Hijacked"}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_public_viewer_can_read_but_cannot_modify_records(self):
        viewer = get_user_model().objects.create_user(
            username="viewer", password="viewer-password"
        )
        project = Project.objects.create(owner=viewer, name="Public sample")
        self.client.force_authenticate(user=viewer)

        response = self.client.get("/api/projects/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        response = self.client.post(
            "/api/projects/", {"name": "Injected project"}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        response = self.client.patch(
            f"/api/projects/{project.id}/", {"name": "Changed"}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        response = self.client.delete(f"/api/projects/{project.id}/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_progress_is_limited_to_100(self):
        response = self.client.post(
            "/api/projects/", {"name": "Bad progress", "progress": 120}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
