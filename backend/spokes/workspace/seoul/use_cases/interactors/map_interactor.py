import json
from pathlib import Path

import pandas as pd

from ..dtos.map_output_dto import DistrictMap

DATA_DIR = Path(__file__).resolve().parents[2] / "adapter" / "outbound" / "data"
GEO_PATH = DATA_DIR / "geo_data" / "seoul.json"
MERGE_PATH = DATA_DIR / "derived_data" / "_merge.csv"


class MapService:

    def district_maps(self) -> list[DistrictMap]:
        merged = pd.read_csv(MERGE_PATH).set_index("district")
        geo = json.loads(GEO_PATH.read_text(encoding="utf-8"))

        district_maps = []
        for feature in geo["features"]:
            district = feature["properties"]["name"]
            if district not in merged.index:
                raise ValueError(f"_merge.csv 에 없는 구가 있습니다: {district}")
            row = merged.loc[district]
            district_maps.append(DistrictMap(
                district=district,
                crime_count=int(row["범죄"]),
                arrest_count=int(row["검거"]),
                crime_per_10k=round(row["범죄"] / row["population"] * 10000, 1),
                cctv_count=int(row["cctv_count"]),
                population=int(row["population"]),
                station_lat=float(row["lat"]),
                station_lng=float(row["lng"]),
                boundary=feature["geometry"]["coordinates"][0],
            ))
        return district_maps
