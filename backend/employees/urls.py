from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import EmployeeViewSet, dashboard_stats

router = DefaultRouter()
router.register("employees", EmployeeViewSet, basename="employee")

urlpatterns = [
    path("dashboard/stats/", dashboard_stats, name="dashboard-stats"),
    path("", include(router.urls)),
]
