from io import BytesIO
from pathlib import Path
from zipfile import BadZipFile

import pandas as pd

from backend.spokes.launcher.feature.use_cases.dtos.feature_output_dto import FeatureUploadResult

DATA_DIR = Path(__file__).resolve().parents[2] / "data"
MAX_FILE_BYTES = 10 * 1024 * 1024
PREVIEW_ROW_COUNT = 20
CSV_ENCODINGS = ("utf-8-sig", "cp949")


class FeatureFileError(ValueError):
    """The uploaded file cannot be accepted; the message is shown to the user."""


class FeatureStorageError(Exception):
    """The uploaded file could not be written to DATA_DIR."""


class FeatureService:
    def __init__(self):
        pass

    def read_table(self, file_name: str, content: bytes) -> FeatureUploadResult:
        # Keep only the base name so a crafted name cannot escape DATA_DIR.
        file_name = Path(file_name.replace("\\", "/")).name
        if not content:
            raise FeatureFileError("빈 파일입니다.")
        if len(content) > MAX_FILE_BYTES:
            raise FeatureFileError("10MB 이하의 파일만 올릴 수 있습니다.")

        extension = file_name.lower().rsplit(".", 1)[-1] if "." in file_name else ""
        if extension == "csv":
            table = self._read_csv(content)
        elif extension == "xlsx":
            table = self._read_xlsx(content)
        else:
            raise FeatureFileError("CSV 또는 엑셀(.xlsx) 파일만 올릴 수 있습니다.")

        table = table.fillna("")
        table.columns = [str(column) for column in table.columns]
        saved_name = self._save(file_name, content)
        return FeatureUploadResult(
            file_name=file_name,
            saved_name=saved_name,
            row_count=len(table),
            column_count=len(table.columns),
            columns=list(table.columns),
            preview_rows=table.head(PREVIEW_ROW_COUNT).astype(str).to_dict(orient="records"),
        )

    @staticmethod
    def _save(file_name: str, content: bytes) -> str:
        # Save only files that were read successfully. Never overwrite: add " (n)" instead.
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        original = Path(file_name)
        target = DATA_DIR / original.name
        number = 1
        while target.exists():
            target = DATA_DIR / f"{original.stem} ({number}){original.suffix}"
            number += 1
        try:
            target.write_bytes(content)
        except OSError as error:
            raise FeatureStorageError("파일을 저장하지 못했습니다.") from error
        return target.name

    @staticmethod
    def _read_csv(content: bytes) -> pd.DataFrame:
        # Korean public data is often saved as CP949, so try it after UTF-8.
        for encoding in CSV_ENCODINGS:
            try:
                return pd.read_csv(BytesIO(content), dtype=str, keep_default_na=False, encoding=encoding)
            except UnicodeDecodeError:
                continue
            except (pd.errors.ParserError, pd.errors.EmptyDataError) as error:
                raise FeatureFileError("CSV 파일을 읽을 수 없습니다.") from error
        raise FeatureFileError("CSV 파일의 인코딩을 확인해 주세요. (UTF-8 또는 CP949)")

    @staticmethod
    def _read_xlsx(content: bytes) -> pd.DataFrame:
        # Reads the first sheet only.
        try:
            return pd.read_excel(BytesIO(content), dtype=str, engine="openpyxl")
        except (BadZipFile, ValueError, KeyError, OSError) as error:
            raise FeatureFileError("엑셀 파일을 읽을 수 없습니다.") from error
