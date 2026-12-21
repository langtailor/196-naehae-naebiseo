import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.spokes.launcher.login.controller.login_controller import ACCESS_TOKEN_COOKIE, CODE_VERIFIER_COOKIE, router
from backend.spokes.launcher.login.service.login_service import GOOGLE_ADMIN_EMAIL
from backend.spokes.launcher.login.service.students import STUDENTS


class GoogleLoginTest(unittest.TestCase):
    def setUp(self):
        app = FastAPI()
        app.include_router(router)
        self.client = TestClient(app, follow_redirects=False)
        self.client.cookies.set(CODE_VERIFIER_COOKIE, "verifier")
        client = patch("backend.spokes.launcher.login.service.login_service._create_supabase_client")
        auth = client.start().return_value.auth
        self.auth = auth
        self.addCleanup(client.stop)
        self.identity = SimpleNamespace(
            provider="google", identity_data={"email": GOOGLE_ADMIN_EMAIL, "email_verified": True}
        )
        self.user = SimpleNamespace(
            email=GOOGLE_ADMIN_EMAIL, email_confirmed_at="confirmed", identities=[self.identity]
        )
        auth.exchange_code_for_session.return_value = SimpleNamespace(
            user=self.user, session=SimpleNamespace(access_token="test-token", expires_in=3600)
        )
        auth.get_user.return_value = SimpleNamespace(user=self.user)

    def test_shared_password_removed(self):
        self.assertEqual(self.client.post("/auth/demo", json={"password": "test"}).status_code, 404)
        self.assertEqual(self.client.post("/auth/student", json={"password": "test"}).status_code, 422)
        for name in ("tester", "student00", "student18", "student1"):
            result = self.client.post("/auth/student", json={"username": name, "password": "test"})
            self.assertEqual(result.status_code, 401)
        self.auth.sign_in_with_password.assert_not_called()

    def test_student(self):
        student = SimpleNamespace(email=STUDENTS["student01"], app_metadata={"role": "student", "enabled": True})
        self.auth.sign_in_with_password.return_value = SimpleNamespace(
            user=student, session=SimpleNamespace(access_token="student-token", expires_in=3600)
        )
        self.auth.get_user.return_value = SimpleNamespace(user=student)
        credentials = {"username": "student01", "password": "example"}
        self.assertEqual(self.client.post("/auth/student", json=credentials).json(), {"role": "student"})
        self.assertEqual(self.client.get("/auth/session").json(), {"role": "student"})
        self.assertEqual(self.client.get("/auth/me").status_code, 403)
        for metadata in ({"role": "student", "enabled": False}, {"role": "admin", "enabled": True}, {}):
            student.app_metadata = metadata
            self.assertEqual(self.client.get("/auth/session").status_code, 403)
            self.assertEqual(self.client.post("/auth/student", json=credentials).status_code, 401)
        self.client.post("/auth/logout")
        self.assertEqual(self.client.get("/auth/session").status_code, 401)

    def test_admin(self):
        response = self.client.get("/auth/google/callback?code=example")
        self.assertEqual(response.headers["location"], "/admin")
        self.assertEqual(self.client.get("/auth/me").json(), {"email": GOOGLE_ADMIN_EMAIL, "role": "admin"})
        self.assertEqual(self.client.get("/auth/session").json(), {"role": "admin"})
        self.user.email = "other@example.org"
        self.assertEqual(self.client.get("/auth/me").status_code, 403)

    def assert_denied(self):
        response = self.client.get("/auth/google/callback?code=example")
        self.assertEqual(response.headers["location"], "/login?error=google_denied")
        self.assertNotIn(ACCESS_TOKEN_COOKIE, response.cookies)

    def test_other_account(self):
        self.user.email = self.identity.identity_data["email"] = "taylor@langtiailor.com"
        self.assert_denied()

    def test_unverified(self):
        self.identity.identity_data["email_verified"] = False
        self.assert_denied()

    def test_non_google(self):
        self.identity.provider = "email"
        self.assert_denied()

    def test_linked_other_account(self):
        self.identity.identity_data["email"] = "other@example.org"
        self.assert_denied()
