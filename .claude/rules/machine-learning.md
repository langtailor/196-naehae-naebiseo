---
paths:
  - "backend/titanic/**"
---

# Machine Learning Rules

각 절은 일반 원칙을 먼저 쓰고, `backend/titanic`에 어떻게 적용되는지를 **적용**에 정리한다.

## 1. Pipeline

- 데이터 수집, 전처리, 모델링, 학습, 평가, 예측, 결과 출력을 단계별로 분리한다.
- 각 단계의 선행 조건을 명확히 정의한다. 조건을 어기면 예외를 발생시킨다.
- 데이터나 전략이 바뀌면 그에 의존하는 결과를 초기화한다.

**적용** (`service/titanic_service.py`의 `TitanicService`)

| 단계 | 메서드 | 선행 조건 |
|---|---|---|
| 수집 | `extract_service.read_train()`, `read_csv("test.csv")` | 없음 |
| 전처리 | `preprocess()` | 없음 |
| 모델링 | `modeling(strategy)` | 없음 |
| 학습·평가 | `learning(strategy=None)` | `preprocess()` |
| 예측 | `postprocessing(strategy=None)` | `preprocess()`와 전략 선택 |
| 결과 출력 | `submit(output_path=None)` | `postprocessing()` |

- 선행 조건을 어기면 `RuntimeError`가 발생한다.
- `preprocess()`나 `modeling()`을 다시 호출하면 `estimator`와 `predictions`를 `None`으로 되돌린다.

## 2. Preprocessing

- 피처 인코딩 로직을 중복 구현하지 않는다.
- 데이터의 특성(측정 척도)과 알고리즘에 맞는 전처리를 고른다.
- 전처리 과정에서 데이터 누수가 생기지 않게 한다.
- 학습과 추론에 같은 전처리 규칙을 적용한다.

**적용**
- 인코딩은 `model/titanic_model.py`의 `TitanicModel.encode_*`에만 둔다. train과 test 모두 `from_row(row).to_features()`를 거친다.
  - 피처는 6개이고 열 순서는 `FEATURE_COLUMNS`를 따른다: `Pclass`, `Gender`, `Title`, `AgeGroup`, `FareBand`, `Embarked`
  - 결측치 규칙: Embarked는 S(1), Fare는 하(3), Age는 "모름"(0)
- 척도별 변환은 `LearningStrategy.create_pipeline()`의 `ColumnTransformer`에서 한다.
  - 명목형 `Gender`, `Title`, `Embarked` → `OneHotEncoder(handle_unknown="ignore")`
  - 서열형 `Pclass`, `AgeGroup`, `FareBand` → `StandardScaler()`
- 누수 방지: 스케일러와 인코더를 `Pipeline` 안에 두어 교차검증 폴드마다 학습 폴드에만 fit한다. test.csv로 통계를 계산하지 않는다. FareBand 경계값(26.0, 8.6625)은 train.csv에서 구한 고정 상수다.
- 인코딩이 끝난 train/test에는 결측치가 없어야 한다.

## 3. Design Pattern

- 알고리즘을 교체하고 비교할 때는 전략 패턴을 쓴다.
- 공통 처리와 알고리즘별 구현을 분리한다.
- 서비스 코드가 특정 알고리즘에 직접 결합되지 않게 한다.

**적용** (`strategy/`)
- `LearningStrategy`(`learning_stragtegy.py`)가 공통 처리를 맡는다: `create_pipeline()`(전처리 + 모델)과 `execute()`(평가).
- 하위 전략은 `__init__`에서 `super().__init__("이름")`을 호출하고 `create_model()`만 구현한다.
- `TitanicService`는 `LearningStrategy` 타입에만 의존한다. 새 전략은 `TitanicService.strategies`에 등록한다.
- 현재 전략은 DecisionTree, RandomForest, LogisticRegression, NaiveBayes, SVM, XGBoost 6개다.

## 4. Training and Evaluation

- 재현 가능한 실험 환경을 구성한다.
- 문제 유형에 맞는 검증 방식과 평가 지표를 고른다.
- 알고리즘은 같은 검증 조건에서 비교한다.
- 기준 모델(Baseline)과 성능을 비교한다.

**적용**
- 재현성: 모델과 교차검증 모두 `random_state=42`로 고정한다.
- 이진 분류이므로 검증은 `StratifiedKFold(n_splits=5, shuffle=True, random_state=42)`, 지표는 `accuracy`로 한다. `error_score="raise"`로 실패를 숨기지 않는다.
- 모든 전략은 `LearningStrategy.execute()` 하나로 평가한다. 전략별로 검증 방식을 바꾸지 않는다.
- Baseline은 다수 클래스(사망) 비율 약 0.616이다. 이 값을 크게 넘지 못하는 전략은 원인을 분석한다.

## 5. Testing

- 파이프라인을 단계별로 테스트한다.
- 입력과 출력의 형태와 유효성을 검증한다.
- 잘못된 실행 순서와 예외 상황을 검증한다.
- 테스트 사이의 상태 의존성을 최소화한다.
- 근거 없는 성능 하한을 두지 않는다.

**적용** (`titanic/test_titanic.py`)
- `backend`에서 실행한다: `python -m pytest titanic/test_titanic.py -v -s`
- import는 `titanic.` 패키지 경로를 쓴다.
- 요청한 단계까지만 테스트한다. 예를 들어 "후처리까지"라면 `submit()`은 제외한다.
- 형태와 유효성
  - preprocess: train 891×6, test 418×6, label 891개, test_ids 418개, 결측치 없음
  - learning: 전략명 집합이 `strategies`와 같고 점수가 0~1 사이다. 전략을 하나 선택하면 그 전략만 평가한다.
  - postprocessing: 예측값이 418개이고 모두 0/1이다. `predictions`와 `estimator`가 저장된다.
- 실행 순서 위반은 새로 만든 `TitanicService`로 `RuntimeError`를 검증한다.
- 상태 의존성: 비용이 큰 `preprocess()`는 module fixture에서 공유한다. 각 테스트는 시작할 때 `modeling()`으로 자기 전략을 직접 설정하고, 앞 테스트의 상태에 기대지 않는다.
- 성능 하한: 근거 없이 하한(예: 0.7)을 걸지 않는다. 점수는 `-s`로 출력해서 확인하고, 기준이 필요하면 사용자와 먼저 정한다.

## 6. Experiment

- 데이터, 피처, 모델, 파라미터, 평가 결과를 기록한다.
- 코드 변경 전후의 성능 차이를 보고한다.
- 성능이 낮으면 원인을 분석하고 개선 방향을 제안한다.

**적용**
- 피처, 전처리, 전략을 바꾸면 아래 표에 측정일과 함께 새 행이나 새 표를 추가하고, 변경 전후 차이를 보고한다.

### 실험 기록

**2026-12-16**: train.csv 891행, 피처 6개(위 2절), 기본 하이퍼파라미터 + `random_state=42`, 5-fold 정확도

| 전략 | 정확도 | Baseline 대비 |
|---|---|---|
| SVM | 0.8260 | +0.210 |
| XGBoost | 0.8159 | +0.200 |
| RandomForest | 0.8148 | +0.199 |
| LogisticRegression | 0.8137 | +0.198 |
| DecisionTree | 0.8059 | +0.190 |
| NaiveBayes | 0.6328 | +0.017 |

- 낮은 성능 분석: NaiveBayes(GaussianNB)는 원-핫으로 만든 0/1 피처에 정규분포 가정을 적용하므로 피처와 모델이 맞지 않는다. 개선 방향으로 `CategoricalNB`(원-핫 없이 정수 인코딩 사용)나 `BernoulliNB` 사용을 검토한다. 아직 적용하지 않았다.
