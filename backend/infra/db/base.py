from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """각 바큇살의 ORM이 테이블 메타데이터를 등록하는 공통 기반 클래스."""
