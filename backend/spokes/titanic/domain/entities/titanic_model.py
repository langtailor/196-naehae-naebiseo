
def _is_missing(value) -> bool:
    # value != value 는 pandas 로 읽은 빈 값(NaN)일 때만 참
    return value is None or value == "" or value != value


class TitanicModel:

    def __init__(
        self,
        passenger_id,
        survived,
        pclass,
        name,
        gender,
        age,
        sib_sp,
        parch,
        ticket,
        fare,
        cabin,
        embarked,
    ):
        self.passenger_id = passenger_id
        self.survived = survived
        self.pclass = pclass
        self.name = name
        self.gender = gender
        self.age = age
        self.sib_sp = sib_sp
        self.parch = parch
        self.ticket = ticket
        self.fare = fare
        self.cabin = cabin
        self.embarked = embarked

    @classmethod
    def from_row(cls, row: dict[str, str]) -> "TitanicModel":
        # CSV 한 행을 모델로 변환. test.csv 에는 Survived 열이 없다.
        return cls(
            passenger_id=int(row["PassengerId"]),
            survived=int(row["Survived"]) if "Survived" in row else None,
            pclass=int(row["Pclass"]),
            name=row["Name"],
            gender=row["Sex"],
            age=row["Age"],
            sib_sp=row["SibSp"],
            parch=row["Parch"],
            ticket=row["Ticket"],
            fare=row["Fare"],
            cabin=row["Cabin"],
            embarked=row["Embarked"],
        )

    def encode_gender(self) -> int:
        return {"male": 1, "female": 2}[self.gender]

    def encode_embarked(self) -> int:
        # 결측치는 S(1)에 포함
        if _is_missing(self.embarked):
            return 1
        return {"S": 1, "C": 2, "Q": 3}[self.embarked]

    def encode_fare(self) -> int:
        # 경계값은 train.csv 요금을 인원수 기준으로 3등분한 값 (상 1, 중 2, 하 3)
        # 결측치는 가장 싼 하(3)로 할당
        if _is_missing(self.fare):
            return 3
        fare = float(self.fare)
        if fare > 26.0:
            return 1
        if fare > 8.6625:
            return 2
        return 3

    def encode_title(self) -> int:
        # "성, 타이틀. 이름" 형식에서 타이틀만 추출
        title = self.name.split(",", 1)[1].split(".", 1)[0].strip()
        return {
            "Mr": 1,
            "Miss": 2, "Mlle": 2, "Ms": 2,
            "Mrs": 3, "Mme": 3,
            "Master": 4,
            # 성직자
            "Rev": 5,
            # 의사·박사·군인
            "Dr": 6, "Col": 6, "Major": 6, "Capt": 6,
            # 귀족
            "Sir": 7, "Lady": 7, "the Countess": 7, "Don": 7, "Dona": 7, "Jonkheer": 7,
        }[title]

    def encode_age(self) -> int:
        # 나이 모름 0, 유아기 1 (0~12세), 청소년기 2 (13~18세), 청년 3 (19~39세), 중년 4 (40~59세), 노년 5 (60세 이상)
        if _is_missing(self.age):
            return 0
        age = float(self.age)
        if age < 13:
            return 1
        if age < 19:
            return 2
        if age < 40:
            return 3
        if age < 60:
            return 4
        return 5

    def to_features(self) -> dict[str, int]:
        # TitanicService 가 기대하는 6개 피처
        return {
            "Pclass": self.pclass,
            "Gender": self.encode_gender(),
            "Title": self.encode_title(),
            "AgeGroup": self.encode_age(),
            "FareBand": self.encode_fare(),
            "Embarked": self.encode_embarked(),
        }

    
