from backend.shared.mail.gmail_sender import gmail_session
from backend.spokes.workspace.classroom.adapter.outbound.mail import invitation_sender
from backend.spokes.workspace.classroom.adapter.outbound.store import ClassroomStore
from backend.spokes.workspace.classroom.use_cases import access
from ...adapter.outbound.repositories.admin_repository import AdminRepository
from ..dtos.user_dto import InvitationRequest, InvitationResult, UserDto


class AdminService:

    def __init__(self):
        self._repository = AdminRepository()

    def list_users(self) -> list[UserDto]:
        # 저장소의 원시 행에서 화면에 필요한 필드만 골라 DTO로 바꾼다.
        states = access.invitation_states(ClassroomStore())
        return [
            UserDto(
                id=row["id"],
                name=row.get("name"),
                email=row.get("email"),
                team=row.get("team"),
                role=row.get("role"),
                created_at=row["created_at"],
                last_login_at=row.get("last_login_at"),
                invitation_status=states.get(str(row["id"])),
            )
            for row in self._repository.find_users()
        ]

    def invite_students(self, request: InvitationRequest) -> InvitationResult:
        ids = None if request.all_uninvited else [str(user_id) for user_id in request.user_ids]
        store = ClassroomStore()
        # Gmail 로그인을 먼저 확인하고, 한 연결로 모두 보낸다.
        with gmail_session() as send:
            return InvitationResult(**access.invite(store, ids, invitation_sender(send)))
