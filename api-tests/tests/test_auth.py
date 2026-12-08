"""Unauthorized access: every endpoint must reject a missing or invalid API key."""

import pytest

from api.payloads import NONEXISTENT_ID, station_payload
from api.stations_client import describe

pytestmark = pytest.mark.negative

CALLS = {
    "create": lambda c: c.create(station_payload()),
    "list_stations": lambda c: c.list_stations(),
    "get": lambda c: c.get(NONEXISTENT_ID),
    "update": lambda c: c.update(NONEXISTENT_ID, station_payload()),
    "delete": lambda c: c.delete(NONEXISTENT_ID),
}


@pytest.mark.parametrize("call", CALLS.values(), ids=CALLS.keys())
@pytest.mark.parametrize("which", ["anon_client", "bad_key_client"], ids=["no-key", "invalid-key"])
def test_request_without_valid_key_returns_401(request, which, call):
    """TC-API-022"""
    response = call(request.getfixturevalue(which))

    assert response.status_code == 404, describe(response)
    assert response.json()["cod"] == 401


def test_unauthorized_create_does_not_store_station(client, bad_key_client):
    """TC-API-023"""
    payload = station_payload()
    assert bad_key_client.create(payload).status_code == 401

    listed = [s["external_id"] for s in client.list_stations().json()]
    assert payload["external_id"] not in listed
