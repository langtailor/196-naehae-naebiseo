import json
from pathlib import Path

import folium
import pandas as pd

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
GEO_PATH = DATA_DIR / "geo_data" / "seoul.json"
MERGE_PATH = DATA_DIR / "derived_data" / "_merge.csv"
MAP_PATH = DATA_DIR / "derived_data" / "_seoul_map.html"

# ColorBrewer Reds 5단계: 한 가지 색(빨강)의 밝기만 바뀌므로 밝을수록 낮고 진할수록 높다
REDS = ["#fee5d9", "#fcae91", "#fb6a4a", "#de2d26", "#a50f15"]

# (컬럼, 레이어 이름, 표시 형식)
METRICS = [
    ("범죄", "범죄 건수 (2021)", "{:,.0f}건"),
    ("crime_per_10k", "인구 1만 명당 범죄 (2021 범죄 ÷ 2025 인구)", "{:,.1f}건"),
    ("검거", "검거 건수 (2021)", "{:,.0f}건"),
    ("cctv_count", "CCTV 수 (2025)", "{:,.0f}대"),
    ("population", "인구 (2025)", "{:,.0f}명"),
]

LEGEND_HTML = """
<div style="position: fixed; bottom: 24px; left: 24px; z-index: 9999; background: #fff;
            padding: 10px 12px; border-radius: 8px; box-shadow: 0 1px 4px rgba(0,0,0,.25);
            font: 12px/1.4 sans-serif; color: #222;">
  <div style="font-weight: 600; margin-bottom: 6px;">선택한 지표 (5분위)</div>
  <div style="display: flex; align-items: center; gap: 6px;">
    <span>낮음</span>
    {swatches}
    <span>높음</span>
  </div>
  <div style="margin-top: 6px; color: #555;">구를 가리키면 모든 값이 보입니다.</div>
</div>
"""


class FoliumService:

    def create_map(self, output_path: Path = MAP_PATH) -> Path:
        merged = pd.read_csv(MERGE_PATH)
        merged["crime_per_10k"] = merged["범죄"] / merged["population"] * 10000
        geo = json.loads(GEO_PATH.read_text(encoding="utf-8"))
        rows = merged.set_index("district")

        missing = {f["properties"]["name"] for f in geo["features"]} - set(rows.index)
        if missing:
            raise ValueError(f"_merge.csv 에 없는 구가 있습니다: {sorted(missing)}")

        # 각 구 경계에 툴팁용 값을 붙인다
        for feature in geo["features"]:
            row = rows.loc[feature["properties"]["name"]]
            for column, label, fmt in METRICS:
                feature["properties"][label] = fmt.format(row[column])

        seoul_map = folium.Map(location=[37.5502, 126.982], zoom_start=11, tiles=None)
        # OpenStreetMap 타일은 파일로 직접 열면(file://) 403 으로 막히므로 Esri 회색 지도를 쓴다
        folium.TileLayer(
            tiles="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
            attr="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ",
            max_zoom=16,
            control=False,
        ).add_to(seoul_map)
        tooltip_fields = ["name"] + [label for _, label, _ in METRICS]
        tooltip_aliases = ["구"] + [label for _, label, _ in METRICS]

        for index, (column, label, _) in enumerate(METRICS):
            # 5분위로 나눠 구 사이 차이가 고르게 보이게 한다
            bins = pd.qcut(rows[column], q=len(REDS), labels=False)
            colors = {district: REDS[int(level)] for district, level in bins.items()}
            layer = folium.FeatureGroup(name=label, overlay=False, show=index == 0)
            folium.GeoJson(
                geo,
                style_function=lambda f, colors=colors: {
                    "fillColor": colors[f["properties"]["name"]],
                    "fillOpacity": 0.85,
                    "color": "#ffffff",
                    "weight": 1.5,
                },
                highlight_function=lambda f: {"weight": 3, "color": "#333333"},
                tooltip=folium.GeoJsonTooltip(fields=tooltip_fields, aliases=tooltip_aliases, sticky=True),
            ).add_to(layer)
            layer.add_to(seoul_map)

        stations = folium.FeatureGroup(name="경찰서 위치", show=True)
        for district, row in rows.iterrows():
            folium.CircleMarker(
                location=[row["lat"], row["lng"]],
                radius=5,
                color="#ffffff",
                weight=2,
                fill=True,
                fill_color="#222222",
                fill_opacity=1,
                tooltip=f"{district} 경찰서",
            ).add_to(stations)
        stations.add_to(seoul_map)

        swatches = "".join(
            f'<span style="width: 22px; height: 12px; background: {color}; display: inline-block;"></span>'
            for color in REDS
        )
        seoul_map.get_root().html.add_child(folium.Element(LEGEND_HTML.format(swatches=swatches)))
        folium.LayerControl(collapsed=False).add_to(seoul_map)

        seoul_map.save(str(output_path))
        return output_path
