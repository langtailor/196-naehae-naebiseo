from fastapi import APIRouter, BackgroundTasks

router = APIRouter(prefix="/feature")

@router.get("")
def feature():
    return {"message": "Feature engineering page"}

from launcher.feature.service.feature_service import FeatureService

router = APIRouter(prefix="/feature", tags=["feature"])
feature_service = FeatureService()


@router.post("/lunar-calendar/export")
def export_lunar_csv(background_tasks: BackgroundTasks):
    background_tasks.add_task(feature_service.download_lunar_calendar)
    return {"status": "started"}