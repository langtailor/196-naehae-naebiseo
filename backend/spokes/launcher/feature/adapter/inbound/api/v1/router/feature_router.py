from fastapi import APIRouter, BackgroundTasks, File, HTTPException, UploadFile

router = APIRouter(prefix="/feature")

@router.get("")
def feature():
    return {"message": "Feature engineering page"}

from backend.spokes.launcher.feature.use_cases.dtos.feature_output_dto import FeatureUploadResult
from backend.spokes.launcher.feature.use_cases.interactors.feature_interactor import MAX_FILE_BYTES, FeatureFileError, FeatureService, FeatureStorageError

router = APIRouter(prefix="/feature", tags=["feature"])
feature_service = FeatureService()


@router.post("/lunar-calendar/export")
def export_lunar_csv(background_tasks: BackgroundTasks):
    background_tasks.add_task(feature_service.download_lunar_calendar)
    return {"status": "started"}


@router.post("/upload")
async def upload_feature_file(file: UploadFile = File(...)) -> FeatureUploadResult:
    # Read one byte past the limit so the service can reject oversized files.
    content = await file.read(MAX_FILE_BYTES + 1)
    try:
        return feature_service.read_table(file.filename or "", content)
    except FeatureFileError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    except FeatureStorageError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error