from datetime import timedelta

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Employee


class EmployeeApiTests(APITestCase):
    def setUp(self):
        self.payload = {
            "employee_number": "SH-1001",
            "first_name": "Avery",
            "last_name": "Morgan",
            "email": "avery@example.com",
            "phone_number": "+1 555 0100",
            "department": "Engineering",
            "job_title": "Developer",
            "hire_date": "2023-04-12",
            "employment_status": "ACTIVE",
        }

    def test_create_and_list_employee(self):
        response = self.client.post(
            reverse("employee-list"), self.payload, format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Employee.objects.count(), 1)

        listing = self.client.get(reverse("employee-list"), {"search": "Avery"})
        self.assertEqual(listing.status_code, status.HTTP_200_OK)
        self.assertEqual(listing.data["count"], 1)
        self.assertEqual(listing.data["results"][0]["email"], self.payload["email"])

    def test_duplicate_fields_and_future_hire_date_are_rejected(self):
        Employee.objects.create(
            **{
                **self.payload,
                "hire_date": timezone.localdate() - timedelta(days=1),
            }
        )
        duplicate = self.client.post(
            reverse("employee-list"), self.payload, format="json"
        )
        self.assertEqual(duplicate.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("employee_number", duplicate.data)
        self.assertIn("email", duplicate.data)

        future_payload = {
            **self.payload,
            "employee_number": "SH-1002",
            "email": "future@example.com",
            "hire_date": (timezone.localdate() + timedelta(days=1)).isoformat(),
        }
        future = self.client.post(
            reverse("employee-list"), future_payload, format="json"
        )
        self.assertEqual(future.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("hire_date", future.data)

    def test_update_keeps_existing_unique_values_and_missing_records_return_404(self):
        employee = Employee.objects.create(
            **{
                **self.payload,
                "hire_date": timezone.localdate() - timedelta(days=1),
            }
        )
        update = self.client.put(
            reverse("employee-detail", args=[employee.id]),
            {**self.payload, "job_title": "Senior Developer"},
            format="json",
        )
        self.assertEqual(update.status_code, status.HTTP_200_OK)
        self.assertEqual(update.data["email"], self.payload["email"])

        partial_update = self.client.patch(
            reverse("employee-detail", args=[employee.id]),
            {"job_title": "Engineering Lead"},
            format="json",
        )
        self.assertEqual(partial_update.status_code, status.HTTP_200_OK)
        self.assertEqual(partial_update.data["job_title"], "Engineering Lead")

        missing_url = reverse("employee-detail", args=[99999])
        self.assertEqual(
            self.client.get(missing_url).status_code, status.HTTP_404_NOT_FOUND
        )
        self.assertEqual(
            self.client.put(missing_url, self.payload, format="json").status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.patch(
                missing_url, {"job_title": "Developer"}, format="json"
            ).status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.delete(missing_url).status_code, status.HTTP_404_NOT_FOUND
        )

    def test_department_and_status_filters(self):
        Employee.objects.create(
            **{
                **self.payload,
                "hire_date": timezone.localdate() - timedelta(days=1),
            }
        )
        Employee.objects.create(
            **{
                **self.payload,
                "employee_number": "SH-1002",
                "first_name": "Jordan",
                "email": "jordan@example.com",
                "department": "Operations",
                "employment_status": "INACTIVE",
                "hire_date": timezone.localdate() - timedelta(days=2),
            }
        )

        response = self.client.get(
            reverse("employee-list"),
            {"department": "Operations", "employment_status": "INACTIVE"},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["employee_number"], "SH-1002")

    def test_delete_and_dashboard_statistics(self):
        employee = Employee.objects.create(
            **{
                **self.payload,
                "hire_date": timezone.localdate() - timedelta(days=1),
            }
        )
        stats = self.client.get(reverse("dashboard-stats"))
        self.assertEqual(stats.data["total_employees"], 1)
        self.assertEqual(stats.data["active_employees"], 1)
        self.assertEqual(stats.data["total_departments"], 1)

        deletion = self.client.delete(
            reverse("employee-detail", args=[employee.id])
        )
        self.assertEqual(deletion.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Employee.objects.exists())
