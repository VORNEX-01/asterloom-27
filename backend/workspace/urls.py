from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ClientViewSet, ProjectViewSet, TaskViewSet, dashboard
router = DefaultRouter()
router.register('contacts', ClientViewSet)
router.register('projects', ProjectViewSet)
router.register('tasks', TaskViewSet)
urlpatterns = [path('dashboard/', dashboard), path('', include(router.urls))]
