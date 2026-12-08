"""POST /stations: registering a location."""

import pytest

from api.payloads import station_payload, without
from api.stations_client import describe, station_id_of

# --- Positive --------------------------------------------------------------


@pytest.mark.smoke
def test_create_station_with_valid_data_is_persisted(client):
    """TC-API-001: POST returns 201 with the values sent, and GET returns the same values."""
    payload = station_payload()

    created = client.create(payload)

    assert created.status_code == 201, describe(created)
    created_body = created.json()
    station_id = station_id_of(created_body)
    assert station_id, f"no id in response: {created_body}"
    for field, value in payload.items():
        assert created_body.get(field) == value, f"{field}: sent {value!r}, got {created_body.get(field)!r}"

    fetched = client.get(station_id)

    assert fetched.status_code == 200, describe(fetched)
    stored = fetched.json()
    for field, value in payload.items():
        assert stored.get(field) == value, f"{field}: sent {value!r}, stored {stored.get(field)!r}"


@pytest.mark.parametrize(
    "latitude, longitude",
    [(90, 180), (-90, -180), (0, 0), (89.999999, -179.999999)],
    ids=["max", "min", "zero", "near-max-precision"],
)
def test_create_station_with_boundary_coordinates(client, latitude, longitude):
    """TC-API-004"""
    response = client.create(station_payload(latitude=latitude, longitude=longitude))

    assert response.status_code == 201, describe(response)
    assert response.json()["latitude"] == latitude
    assert response.json()["longitude"] == longitude


def test_create_station_without_optional_altitude(client):
    """TC-API-005"""
    response = client.create(without(station_payload(), "altitude"))

    assert response.status_code == 201, describe(response)


@pytest.mark.parametrize(
    "name",
    ["Երևան Station", "Station 🌦️", "O'Brien & Sons <Weather>", "x" * 255],
    ids=["armenian", "emoji", "special-chars", "long-255"],
)
def test_create_station_preserves_name(client, name):
    """TC-API-006"""
    created = client.create(station_payload(name=name))
    assert created.status_code == 201, describe(created)

    fetched = client.get(station_id_of(created.json()))

    assert fetched.json()["name"] == name


# --- Negative --------------------------------------------------------------


@pytest.mark.negative
@pytest.mark.parametrize(
    "field",
    [
        "external_id",
        "name",
        pytest.param("latitude", marks=pytest.mark.xfail(raises=AssertionError, reason="BUG-API-001: see api-tests/docs/bug-reports.md")),
        pytest.param("longitude", marks=pytest.mark.xfail(raises=AssertionError, reason="BUG-API-001: see api-tests/docs/bug-reports.md")),
    ],
)
def test_create_station_missing_required_field_returns_400(client, field):
    """TC-API-007"""
    response = client.create(without(station_payload(), field))

    assert response.status_code == 400, describe(response)


@pytest.mark.negative
@pytest.mark.parametrize("field", ["external_id", "name"])
@pytest.mark.parametrize(
    "value",
    [
        pytest.param("", id="empty"),
        pytest.param("   ", id="whitespace", marks=pytest.mark.xfail(raises=AssertionError, reason="BUG-API-003: see api-tests/docs/bug-reports.md")),
    ],
)
def test_create_station_blank_text_field_returns_400(client, field, value):
    """TC-API-008"""
    response = client.create(station_payload(**{field: value}))

    assert response.status_code == 400, describe(response)


@pytest.mark.negative
@pytest.mark.parametrize(
    "field, value",
    [
        ("latitude", 90.0001),
        ("latitude", -90.0001),
        ("latitude", 1000),
        ("longitude", 180.0001),
        ("longitude", -180.0001),
        ("longitude", 1000),
    ],
)
def test_create_station_out_of_range_coordinate_returns_400(client, field, value):
    """TC-API-009"""
    response = client.create(station_payload(**{field: value}))

    assert response.status_code == 400, describe(response)


WRONG_TYPES = {"string": "north", "bool": True, "list": [1, 2]}


@pytest.mark.negative
@pytest.mark.parametrize(
    "field, value",
    [
        pytest.param(field, value, id=f"{name}-{field}")
        for field in ["latitude", "longitude", "altitude"]
        for name, value in WRONG_TYPES.items()
    ]
    + [
        pytest.param(field, None, id=f"null-{field}", marks=pytest.mark.xfail(raises=AssertionError, reason="BUG-API-001: see api-tests/docs/bug-reports.md"))
        for field in ["latitude", "longitude"]
    ],
)
def test_create_station_wrong_type_coordinate_returns_400(client, field, value):
    """TC-API-010. `null` altitude is not listed: altitude is optional, and null
    is treated as "not given", which is acceptable."""
    response = client.create(station_payload(**{field: value}))

    assert response.status_code == 400, describe(response)


@pytest.mark.negative
@pytest.mark.parametrize(
    "body",
    ['{"external_id": "QA_bad", "name": ', "", "[]", "not json"],
    ids=["truncated", "empty", "array", "plain-text"],
)
def test_create_station_malformed_body_returns_400(client, body):
    """TC-API-011"""
    response = client.create_raw(body)

    assert response.status_code == 400, describe(response)
