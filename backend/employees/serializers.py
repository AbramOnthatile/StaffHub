from django.utils import timezone
from rest_framework import serializers

from .models import Employee


class EmployeeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Employee
        fields = [
            "id",
            "employee_number",
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "department",
            "job_title",
            "hire_date",
            "employment_status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_hire_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError(
                "Hire date cannot be in the future."
            )
        return value


class EmployeeStatusCountSerializer(serializers.Serializer):
    status = serializers.CharField()
    count = serializers.IntegerField(min_value=0)


class DashboardStatsSerializer(serializers.Serializer):
    total_employees = serializers.IntegerField(min_value=0)
    active_employees = serializers.IntegerField(min_value=0)
    inactive_employees = serializers.IntegerField(min_value=0)
    total_departments = serializers.IntegerField(min_value=0)
    employee_statistics = EmployeeStatusCountSerializer(many=True)
    recent_employees = EmployeeSerializer(many=True)
