# Persona 사주 API

저장소 루트에서 Python 3.10 이상, FastAPI와 Pydantic 2 환경을 사용합니다.

```sh
python -m pip install -r persona/requirements.txt
python -m uvicorn backend.spokes.guest.persona.main:app --host 127.0.0.1 --port 8081
```

내비서의 기존 API와 별도로 실행합니다. Next.js는 빌드 시 PERSONA_API_URL을 읽어
/api/persona/saju/* 요청을 이 서버의 /saju/*로 전달합니다. 로컬 기본 주소는
http://127.0.0.1:8081 입니다. 배포 시에는 별도로 실행한 Persona 서버의 주소를 지정합니다.

- POST /saju/analyze 에 양력 날짜와 24시간제 시각을 보냅니다. 예시는 `{"date":"2000-01-07","time":"10:00"}`입니다.
- POST /saju/report 는 같은 입력에 `"fictional_adult_practice":true` 확인이 필요합니다. 가상 정보로만 실습합니다. 외부에는 오행 개수와 십성만 보냅니다.
- 서버 환경변수 GEMINI_API_KEY와 GEMINI_FREE_MODEL을 모두 지정해야 외부 요청을 보냅니다. 결제 미활성 프로젝트와 무료 모델을 사용하세요. 서버는 Google의 결제 설정을 조회하지 않습니다. 설정이 없거나 모델 호출 또는 응답 검증에 실패하면 null을 반환하고 화면에 Mock 예시가 표시됩니다.

## 계산 기준

1970~2020년 CSV의 일진을 사용하며 자정에 일주가 바뀝니다. 월별 절입 시각은
Astropy의 UTC 시간 변환과 ERFA의 epv00, 광행차 보정, 세차·장동 및 황도 변환으로
태양의 겉보기 지심 황경이 285도부터 매달 30도씩 증가하는 시각을 근사해
한국 표준시로 기록했습니다. 입춘이 연주 경계입니다. 출생지 및 서머타임 보정은 생략합니다.
천간과 지지의 대표 오행을 각각 한 번씩 세고, 정미년 세운은 丁과 未의 본기 己를 사용합니다.

테스트는 httpx가 설치된 환경에서 `python -m unittest persona.test_saju`로 실행합니다.
