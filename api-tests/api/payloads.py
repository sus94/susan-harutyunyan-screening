"""Test data builders for station payloads."""

import uuid

# Well-formed MongoDB ObjectId that will never belong to a real station.
NONEXISTENT_ID = "000000000000000000000000"


def station_payload(**overrides):
    """A valid station. Every call gets a unique external_id so runs never collide."""
    payload = {
        "external_id": f"QA_{uuid.uuid4().hex[:12]}",
        "name": "QA Automation Station",
        "latitude": 40.1811,
        "longitude": 44.5136,
        "altitude": 990,
    }
    payload.update(overrides)
    return payload


def without(payload, *keys):
    return {k: v for k, v in payload.items() if k not in keys}
