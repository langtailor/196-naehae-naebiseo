import json
import os
import re
from http.client import HTTPException as HttpClientError
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from fastapi import HTTPException
from pydantic import BaseModel, ValidationError


class AgentReply(BaseModel):
    agent: str
    text: str


class AgentReplies(BaseModel):
    replies: list[AgentReply]


def generate_replies(prompt: str) -> AgentReplies:
    """Gemini에 라운지 에이전트들의 답변을 요청한다. 설정 누락은 503, 호출 실패는 502로 알린다."""
    key = os.getenv("GEMINI_API_KEY")
    model = os.getenv("GEMINI_FREE_MODEL", "")
    if not key or not re.fullmatch(r"gemini-[a-z0-9.-]+", model):
        raise HTTPException(503, "에이전트 채팅 설정(GEMINI_API_KEY, GEMINI_FREE_MODEL)을 확인해 주세요.")
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseJsonSchema": AgentReplies.model_json_schema(),
        },
    }
    request = Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": key},
    )
    try:
        with urlopen(request, timeout=20) as response:
            parts = json.load(response)["candidates"][0]["content"]["parts"]
            return AgentReplies.model_validate_json(parts[-1]["text"])
    except HTTPError as exc:
        # 402·429는 Gemini 크레딧이나 사용 한도가 바닥난 경우다.
        if exc.code in (402, 429):
            raise HTTPException(503, "Gemini 사용 한도 또는 결제 크레딧을 확인해 주세요.") from exc
        raise HTTPException(502, "에이전트가 답하지 못했습니다. 잠시 후 다시 시도해 주세요.") from exc
    except (OSError, HttpClientError, ValueError, ValidationError, TypeError, KeyError, IndexError) as exc:
        raise HTTPException(502, "에이전트가 답하지 못했습니다. 잠시 후 다시 시도해 주세요.") from exc
