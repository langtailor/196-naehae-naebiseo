from fastapi import APIRouter, Depends, HTTPException

from backend.shared.auth.login.adapter.inbound.api.v1.router.login_router import me as require_admin
from ......use_cases.dtos.user_dto import InvitationRequest, InvitationResult, UserDto
from ......use_cases.services.admin_service import AdminService
from .....outbound.repositories.admin_repository import AdminRepositoryConfigError, AdminRepositoryError

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])
admin_service = AdminService()


@router.get("/users")
def list_users() -> list[UserDto]:
    try:
        return admin_service.list_users()
    except AdminRepositoryConfigError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except AdminRepositoryError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@router.post("/users/invitations")
def invite_students(data: InvitationRequest) -> InvitationResult:
    return admin_service.invite_students(data)
