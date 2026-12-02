from django.db.models import Count
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from .models import Employee
from .serializers import DashboardStatsSerializer, EmployeeSerializer


class EmployeeViewSet(viewsets.ModelViewSet):
    queryset = Employee.objects.all()
    serializer_class = EmployeeSerializer
    filterset_fields = ["department", "employment_status"]
    search_fields = [
        "employee_number",
        "first_name",
        "last_name",
        "email",
        "phone_number",
        "department",
        "job_title",
    ]
    ordering_fields = ["employee_number", "first_name", "last_name", "hire_date"]


@extend_schema(responses=DashboardStatsSerializer)
@api_view(["GET"])
@permission_classes([AllowAny])
def dashboard_stats(request):
    employees = Employee.objects.all()
    status_counts = {
        row["employment_status"]: row["count"]
        for row in employees.values("employment_status").annotate(count=Count("id"))
    }
    recent_employees = employees.order_by("-created_at", "-id")[:5]

    return Response(
        {
            "total_employees": employees.count(),
            "active_employees": status_counts.get(
                Employee.EmploymentStatus.ACTIVE, 0
            ),
            "inactive_employees": status_counts.get(
                Employee.EmploymentStatus.INACTIVE, 0
            ),
            "total_departments": employees.values("department").distinct().count(),
            "employee_statistics": [
                {"status": status, "count": count}
                for status, count in status_counts.items()
            ],
            "recent_employees": EmployeeSerializer(
                recent_employees, many=True
            ).data,
        }
    )
