from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class TitanicPassengerOrm(Base):
    __tablename__ = "passengers"

    passenger_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    name: Mapped[str]
    gender: Mapped[str]
    age: Mapped[float | None]
    sib_sp: Mapped[int]
    parch: Mapped[int]
    survived: Mapped[bool | None]
    pclass: Mapped[int]
    ticket: Mapped[str]
    fare: Mapped[float | None]
    cabin: Mapped[str | None]
    embarked: Mapped[str | None]
