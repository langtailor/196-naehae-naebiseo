from ...adapter.outbound.repositories.admin_repository import AdminRepository
from ..dtos.user_dto import UserDto


class AdminService:

    def __init__(self):
        self._repository = AdminRepository()

    def list_users(self) -> list[UserDto]:
        # 저장소의 원시 행에서 화면에 필요한 필드만 골라 DTO로 바꾼다.
        return [
            UserDto(
                id=row["id"],
                name=row.get("name"),
                email=row.get("email"),
                team=row.get("team"),
                role=row.get("role"),
                created_at=row["created_at"],
                last_login_at=row.get("last_login_at"),
            )
            for row in self._repository.find_users()
        ]
