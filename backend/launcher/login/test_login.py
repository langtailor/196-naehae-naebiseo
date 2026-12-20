import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from launcher.login.controller.login_controller import ACCESS_TOKEN_COOKIE, CODE_VERIFIER_COOKIE, router
from launcher.login.service.login_service import GOOGLE_ADMIN_EMAIL
from launcher.login.service.password_hash import hash_password


class GoogleLoginTest(unittest.TestCase):
    def setUp(self):
        app = FastAPI()
        app.include_router(router)
        self.client = TestClient(app, follow_redirects=False)
        self.client.cookies.set(CODE_VERIFIER_COOKIE, "verifier")
        client = patch("launcher.login.service.login_service._create_supabase_client")
        auth = client.start().return_value.auth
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

    @patch.dict("os.environ", SUPABASE_SECRET_KEY="")
    def test_missing_database_config(self):
        response = self.client.post("/auth/demo", json={"username": "tester", "password": "example"})
        self.assertEqual(response.status_code, 503)

    @patch.dict("os.environ", SUPABASE_URL="https://test.invalid", SUPABASE_SECRET_KEY="mock")
    @patch("launcher.login.service.login_service.create_client")
    def test_invalid_rows(self, client):
        query = client.return_value.table.return_value.select.return_value.eq.return_value.limit.return_value
        row = {"username": "tester", "password_hash": hash_password("example")}
        for records in [[], [row, row], [dict(row, password_hash=None)], [dict(row, password_hash="example")]]:
            query.execute.return_value.data = records
            response = self.client.post("/auth/demo", json={"username": "tester", "password": "example"})
            self.assertEqual(response.status_code, 401)

    @patch.dict("os.environ", SUPABASE_URL="https://test.invalid", SUPABASE_SECRET_KEY="mock")
    @patch("launcher.login.service.login_service.create_client")
    def test_demo_is_not_an_admin(self, client):
        credentials = {"username": "tester", "password": "test-only"}
        query = client.return_value.table.return_value.select.return_value
        query.eq.return_value.limit.return_value.execute.return_value.data = [
            {"username": "tester", "password_hash": hash_password("test-only")}
        ]
        self.client.cookies.set("naebiseo_demo", "1")
        self.assertEqual(self.client.get("/auth/session").status_code, 401)
        self.client.cookies.clear()
        for invalid in [{"username": "other"}, {"password": ""}, {"password": "wrong"}]:
            self.assertEqual(self.client.post("/auth/demo", json=credentials | invalid).status_code, 401)
        self.assertEqual(self.client.post("/auth/demo", json=credentials).status_code, 200)
        query.eq.assert_called_with("username", "tester")
        self.assertTrue(self.client.get("/auth/session").json()["demo"])
        token = self.client.cookies.get("naebiseo_demo")
        self.client.cookies.set(ACCESS_TOKEN_COOKIE, "stale-token")
        self.assertEqual(self.client.get("/auth/me").status_code, 401)
        self.client.cookies.delete(ACCESS_TOKEN_COOKIE)
        self.client.post("/auth/logout")
        self.client.cookies.set("naebiseo_demo", token)
        self.assertEqual(self.client.get("/auth/session").status_code, 401)

    @patch.dict("os.environ", DEMO_PASSWORD_HASH="")
    def test_home_demo(self):
        credentials = {"password": "sample-only"}
        self.assertEqual(self.client.post("/auth/demo", json=credentials).status_code, 503)
        with patch.dict("os.environ", DEMO_PASSWORD_HASH=hash_password("sample-only")):
            self.assertEqual(self.client.post("/auth/demo", json={"password": "wrong"}).status_code, 401)
            self.assertEqual(self.client.get("/auth/session").status_code, 401)
            self.assertEqual(self.client.post("/auth/demo", json=credentials).json(), {"demo": True})
            self.assertEqual(self.client.get("/auth/session").json(), {"demo": True})
            self.assertEqual(self.client.get("/auth/me").status_code, 401)
            self.client.post("/auth/logout")
            self.assertEqual(self.client.get("/auth/session").status_code, 401)

    def test_admin(self):
        response = self.client.get("/auth/google/callback?code=example")
        self.assertEqual(response.headers["location"], "/admin")
        self.assertEqual(self.client.get("/auth/me").json(), {"email": GOOGLE_ADMIN_EMAIL})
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
