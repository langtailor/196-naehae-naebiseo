"""Manage the 17 classroom accounts locally from the backend directory."""
import csv
import os
from pathlib import Path
import secrets
import string
from urllib.parse import urlsplit

STUDENTS = {f"student{i:02}": f"student{i:02}@class.naebiseo.invalid" for i in range(1, 18)}


def manage(action: str, project_ref: str):
    from dotenv import load_dotenv
    from supabase import create_client

    root = Path(__file__).resolve().parents[3]
    load_dotenv(root / ".env")
    url = os.environ["SUPABASE_URL"]
    if urlsplit(url).hostname != f"{project_ref}.supabase.co":
        raise SystemExit("SUPABASE_URL does not match the requested project. No accounts changed.")
    admin = create_client(url, os.environ["SUPABASE_SECRET_KEY"]).auth.admin
    accounts = {u.email: u for u in admin.list_users(page=1, per_page=1000)}
    path = root / f".env.students.{project_ref}.csv"
    if action == "create" and not path.exists():
        if any(email in accounts for email in STUDENTS.values()):
            raise RuntimeError("Existing students detected. Restore the original credentials file.")
        with open(os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), "w") as f:
            writer = csv.writer(f)
            writer.writerow(["username", "password"])
            for name in STUDENTS:
                password = "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(16))
                writer.writerow([name, secrets.choice(string.ascii_uppercase) + secrets.choice(string.digits) + "!" + password])
    if action == "create":
        with path.open() as f:
            passwords = {row["username"]: row["password"] for row in csv.DictReader(f)}
    for name, email in STUDENTS.items():
        user = accounts.get(email)
        if user and user.app_metadata.get("role") != "student":
            raise RuntimeError(f"Unmanaged account: {name}")
        if action == "create":
            if user:
                continue
            admin.create_user({"email": email, "password": passwords[name], "email_confirm": True,
                               "app_metadata": {"role": "student", "enabled": True}})
        elif user:
            admin.update_user_by_id(user.id, {"app_metadata": {"enabled": action == "enable"}})
        print(action, name)


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["create", "disable", "enable"])
    parser.add_argument("--project-ref", required=True)
    args = parser.parse_args()
    manage(args.action, args.project_ref)
