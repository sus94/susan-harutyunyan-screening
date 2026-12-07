import os
from pathlib import Path

import pytest
import requests
from dotenv import load_dotenv

from api.payloads import station_payload
from api.stations_client import StationsClient, describe, station_id_of

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(ENV_FILE)

BASE_URL = os.getenv("OWM_BASE_URL", "https://api.openweathermap.org/data/3.0")


def pytest_sessionstart(session):
    """Stop before running anything if no API key is configured: every test needs one.
    Listing the tests with --collect-only still works without a key."""
    if session.config.option.collectonly or os.getenv("OWM_API_KEY"):
        return
    raise pytest.UsageError(
        "OWM_API_KEY is not set.\n"
        f"  1. Copy api-tests/.env.example to {ENV_FILE}\n"
        "  2. Set OWM_API_KEY=<your key> in it\n"
        "     (get a free key at https://home.openweathermap.org/api_keys)\n"
        "  Or export OWM_API_KEY in your shell or CI variables."
    )


@pytest.fixture(scope="session")
def client():
    """Authenticated client. Deletes every station it created at the end of the session."""
    c = StationsClient(BASE_URL, os.environ["OWM_API_KEY"])
    yield c
    c.cleanup()


@pytest.fixture
def anon_client():
    return StationsClient(BASE_URL, api_key=None)


@pytest.fixture
def bad_key_client():
    return StationsClient(BASE_URL, api_key="0123456789abcdef0123456789abcdef")


@pytest.fixture
def station(client):
    """A freshly created station: (id, payload it was created with).
    Deleted again after the test, so stations don't pile up until session end."""
    payload = station_payload()
    response = client.create(payload)
    assert response.status_code == 201, describe(response)
    station_id = station_id_of(response.json())
    yield station_id, payload
    try:
        client.delete(station_id)  # 404 is fine: the test may have deleted it
    except requests.RequestException:
        pass  # still tracked, so client.cleanup() retries at session end
