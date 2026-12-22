import os
from pathlib import Path

import googlemaps
from dotenv import load_dotenv

from backend.spokes.workspace.seoul.adapter.outbound.repositories.csv_crime_repository import CrimeModel


ENV_PATH = Path(__file__).resolve().parents[6] / ".env"

# 구 이름과 같은 이름의 경찰서가 없는 자치구
STATION_NAME_OVERRIDES = {"중구": "서울중부경찰서"}


class GoogleMapSingleton:
    _instance = None

    def __new__(cls):
        # 처음 한 번만 googlemaps.Client 를 만들고 이후에는 같은 객체를 돌려준다
        if cls._instance is None:
            load_dotenv(dotenv_path=ENV_PATH)
            api_key = (os.getenv("GOOGLE_MAP_API_KEY") or "").strip()
            if not api_key:
                raise RuntimeError("GOOGLE_MAP_API_KEY 환경변수가 없습니다.")
            cls._instance = googlemaps.Client(key=api_key)
        return cls._instance


class GMapService:

    def __init__(self):
        pass

    def extract_police_station(self) -> list[dict]:
        # 경찰서 위치 좌표 추출
        districts = CrimeModel().extract()["district"]
        gmaps = GoogleMapSingleton()
        stations = []
        for district in districts:
            station_name = STATION_NAME_OVERRIDES.get(district, f"서울{district[:-1]}경찰서")
            results = gmaps.geocode(station_name, language="ko")
            if not results:
                raise ValueError(f"{station_name} 검색 결과가 없습니다.")
            location = results[0]["geometry"]["location"]
            station = {
                "district": district,
                "station_name": station_name,
                "address": results[0].get("formatted_address"),
                "lat": location["lat"],
                "lng": location["lng"],
            }
            print(f"{district} | {station_name} | 위도 {station['lat']} | 경도 {station['lng']} | {station['address']}")
            stations.append(station)
        return stations
