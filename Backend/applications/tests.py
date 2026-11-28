from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import JobApplication

PASSWORD = 'StrongPass!234'


class AuthAndJobApiTests(APITestCase):
    def register_and_login(
        self,
        username='alice',
        email='alice@example.com',
    ):
        self.client.post(
            reverse('register'),
            {'username': username, 'email': email, 'password': PASSWORD},
            format='json',
        )
        response = self.client.post(
            reverse('login'),
            {'username': username, 'password': PASSWORD},
            format='json',
        )
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )
        return User.objects.get(username=username)

    def job_payload(self, **overrides):
        payload = {
            'company_name': 'Acme Corp',
            'job_role': 'Backend Developer',
            'location': 'Remote',
            'applied_date': '2024-01-15',
            'status': 'applied',
            'description': '',
        }
        payload.update(overrides)
        return payload

    def test_register_login_and_create_job(self):
        user = self.register_and_login()

        response = self.client.post(
            reverse('job-list-create'), self.job_payload(), format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['user'], user.id)
        self.assertEqual(JobApplication.objects.count(), 1)

    def test_future_date_and_empty_company_are_rejected(self):
        self.register_and_login()

        response = self.client.post(
            reverse('job-list-create'),
            self.job_payload(company_name='', applied_date='2099-01-01'),
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('company_name', response.data)
        self.assertIn('applied_date', response.data)

    def test_users_only_see_and_modify_their_own_jobs(self):
        self.register_and_login()
        created = self.client.post(
            reverse('job-list-create'), self.job_payload(), format='json'
        )
        job_id = created.data['id']

        self.client.credentials()
        self.register_and_login('bob', 'bob@example.com')

        list_response = self.client.get(reverse('job-list-create'))
        detail_response = self.client.get(
            reverse('job-detail', args=[job_id])
        )

        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(list_response.data, [])
        self.assertEqual(detail_response.status_code, status.HTTP_404_NOT_FOUND)

    def test_duplicate_username_and_email_are_rejected(self):
        self.register_and_login()
        self.client.credentials()

        response = self.client.post(
            reverse('register'),
            {
                'username': 'alice',
                'email': 'alice@example.com',
                'password': PASSWORD,
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('username', response.data)
        self.assertIn('email', response.data)
