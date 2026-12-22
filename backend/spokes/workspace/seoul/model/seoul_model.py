class SeoulModel:

    def __init__(self):
        self._district: str | None = None
        self._cctv_count: int | None = None
        self._crime_count: int | None = None
        self._arrest_count: int | None = None
        self._population: int | None = None
        self._lat: float | None = None
        self._lng: float | None = None

    @property
    def district(self) -> str | None:
        return self._district

    @district.setter
    def district(self, value: str) -> None:
        self._district = value

    @property
    def cctv_count(self) -> int | None:
        return self._cctv_count

    @cctv_count.setter
    def cctv_count(self, value: int) -> None:
        self._cctv_count = value

    @property
    def crime_count(self) -> int | None:
        return self._crime_count

    @crime_count.setter
    def crime_count(self, value: int) -> None:
        self._crime_count = value

    @property
    def arrest_count(self) -> int | None:
        return self._arrest_count

    @arrest_count.setter
    def arrest_count(self, value: int) -> None:
        self._arrest_count = value

    @property
    def population(self) -> int | None:
        return self._population

    @population.setter
    def population(self, value: int) -> None:
        self._population = value

    @property
    def lat(self) -> float | None:
        return self._lat

    @lat.setter
    def lat(self, value: float) -> None:
        self._lat = value

    @property
    def lng(self) -> float | None:
        return self._lng

    @lng.setter
    def lng(self, value: float) -> None:
        self._lng = value
