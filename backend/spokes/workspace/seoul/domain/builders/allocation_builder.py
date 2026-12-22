from backend.spokes.workspace.seoul.domain.entities.seoul_entity import SeoulModel


class AllocationBuilder:

    def __init__(self):
        self._model = SeoulModel()

    def district(self, value: str) -> "AllocationBuilder":
        self._model.district = value
        return self

    def cctv_count(self, value: int) -> "AllocationBuilder":
        self._model.cctv_count = value
        return self

    def crime_count(self, value: int) -> "AllocationBuilder":
        self._model.crime_count = value
        return self

    def arrest_count(self, value: int) -> "AllocationBuilder":
        self._model.arrest_count = value
        return self

    def population(self, value: int) -> "AllocationBuilder":
        self._model.population = value
        return self

    def lat(self, value: float) -> "AllocationBuilder":
        self._model.lat = value
        return self

    def lng(self, value: float) -> "AllocationBuilder":
        self._model.lng = value
        return self

    def build(self) -> SeoulModel:
        model = self._model
        self._model = SeoulModel()
        return model
