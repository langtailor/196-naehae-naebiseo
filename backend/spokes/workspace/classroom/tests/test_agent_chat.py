from urllib.error import HTTPError

import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from backend.shared.auth.login.adapter.inbound.api.v1.router import login_router as auth
from backend.shared.auth.login.use_cases.dtos.login_dto import LoginUser
from backend.spokes.workspace.classroom.adapter.inbound import router
from backend.spokes.workspace.classroom.adapter.outbound import gemini
from backend.spokes.workspace.classroom.adapter.outbound.gemini import AgentReplies
from backend.spokes.workspace.classroom.adapter.outbound.store import ClassroomStore
from backend.spokes.workspace.classroom.use_cases import access, agent_chat
from backend.spokes.workspace.classroom.tests.test_classroom import Memory


class Gemini:
    def __init__(self, replies):
        self.replies = replies
        self.prompts = []

    def __call__(self, prompt):
        self.prompts.append(prompt)
        return AgentReplies(replies=self.replies)


def chat_app(monkeypatch, store, fake):
    app = FastAPI()
    app.include_router(router.router)
    app.dependency_overrides[ClassroomStore] = lambda: store
    monkeypatch.setattr(router, "generate_replies", fake)
    return app


def client_for(app, role, email):
    app.dependency_overrides[auth.current_user] = lambda: LoginUser(role=role, email=email)
    return TestClient(app)


def test_agents_answer_and_each_user_keeps_own_conversation(monkeypatch):
    store = Memory()
    fake = Gemini([
        dict(agent="헤드헌터", text="개발자와 디자이너를 연결해 드릴게요."),
        dict(agent="개발자", text="  먼저 화면을 작게 나눠 보세요.  "),
        dict(agent="개발자", text="중복 답변"),
        dict(agent="없는 사람", text="무시됩니다."),
    ])
    app = chat_app(monkeypatch, store, fake)
    first = client_for(app, "student", "a@example.org")
    empty = first.get("/classroom/agents").json()
    assert empty["messages"] == [] and "헤드헌터" in {a["name"] for a in empty["agents"]}

    result = first.post("/classroom/agents/chat", json={"text": " 포트폴리오를 어떻게 만들까요? "}).json()
    assert [(m["sender"], m["name"], m["text"]) for m in result["messages"]] == [
        ("user", "나", "포트폴리오를 어떻게 만들까요?"),
        ("agent", "헤드헌터", "개발자와 디자이너를 연결해 드릴게요."),
        ("agent", "개발자", "먼저 화면을 작게 나눠 보세요."),
    ]
    assert "포트폴리오를 어떻게 만들까요?" in fake.prompts[0]
    assert first.get("/classroom/agents").json()["messages"] == result["messages"]

    # 다음 질문에는 지난 대화가 함께 전달된다.
    first.post("/classroom/agents/chat", json={"text": "고마워요"})
    assert "헤드헌터: 개발자와 디자이너를 연결해 드릴게요." in fake.prompts[1]

    # 다른 학생과 강사에게는 이 대화가 보이지 않는다.
    assert client_for(app, "student", "b@example.org").get("/classroom/agents").json()["messages"] == []
    admin = client_for(app, "admin", access.GOOGLE_ADMIN_EMAIL)
    assert admin.get("/classroom/agents").json()["messages"] == []
    assert "password" not in str(result)


def test_agent_chat_rejects_bad_requests(monkeypatch):
    store = Memory()
    app = chat_app(monkeypatch, store, Gemini([dict(agent="없는 사람", text="무시")]))
    user = client_for(app, "student", "a@example.org")
    assert user.post("/classroom/agents/chat", json={"text": ""}).status_code == 422
    assert user.post("/classroom/agents/chat", json={"text": "x" * 501}).status_code == 422
    assert user.post("/classroom/agents/chat", json={"text": "   "}).status_code == 422
    # 등록된 에이전트가 하나도 답하지 않으면 실패로 처리하고 아무것도 저장하지 않는다.
    assert user.post("/classroom/agents/chat", json={"text": "안녕"}).status_code == 502
    assert user.get("/classroom/agents").json()["messages"] == []
    stranger = client_for(app, "student", "nobody@example.org")
    assert stranger.get("/classroom/agents").status_code == 403
    # 관리자 역할이어도 강의실에 등록되지 않은 이메일은 들어올 수 없다.
    assert client_for(app, "admin", "a@example.org").get("/classroom/agents").status_code == 200
    assert client_for(app, "admin", "nobody@example.org").get("/classroom/agents").status_code == 403


def test_agent_chat_hourly_limit(monkeypatch):
    store = Memory()
    app = chat_app(monkeypatch, store, Gemini([dict(agent="바리스타", text="잠깐 쉬어 가요.")]))
    user = client_for(app, "student", "a@example.org")
    for _ in range(agent_chat.HOURLY_LIMIT):
        assert user.post("/classroom/agents/chat", json={"text": "안녕"}).status_code == 200
    assert user.post("/classroom/agents/chat", json={"text": "안녕"}).status_code == 429
    assert len(user.get("/classroom/agents").json()["messages"]) == agent_chat.KEEP


def test_gemini_settings_are_required(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.setenv("GEMINI_FREE_MODEL", "gemini-test")
    with pytest.raises(HTTPException) as error:
        gemini.generate_replies("prompt")
    assert error.value.status_code == 503


@pytest.mark.parametrize("code, status", [(402, 503), (429, 503), (500, 502)])
def test_gemini_errors_become_clear_failures(monkeypatch, code, status):
    monkeypatch.setenv("GEMINI_API_KEY", "fixture")
    monkeypatch.setenv("GEMINI_FREE_MODEL", "gemini-test")

    def refuse(request, timeout):
        raise HTTPError(request.full_url, code, "error", None, None)

    monkeypatch.setattr(gemini, "urlopen", refuse)
    with pytest.raises(HTTPException) as error:
        gemini.generate_replies("prompt")
    assert error.value.status_code == status
