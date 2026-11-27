from django.contrib import admin
from django.urls import include, path
from rest_framework.authtoken.views import obtain_auth_token

from workspace.views import health

urlpatterns = [
    path("health/", health),
    path("admin/", admin.site.urls),
    path("api/auth/login/", obtain_auth_token),
    path("api/", include("workspace.urls")),
]
