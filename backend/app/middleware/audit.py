from datetime import datetime, timezone
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.utils.helpers import parse_object_id

def log_audit_event(user_id: str, action: str, resource: str, details: str = "", ip_address: str = "127.0.0.1"):
    try:
        db = get_database()
        doc = {
            "user_id": parse_object_id(user_id) if user_id else None,
            "action": action,
            "resource": resource,
            "details": details,
            "ip_address": ip_address,
            "timestamp": datetime.now(timezone.utc)
        }
        db[COLLECTIONS["AUDIT_LOGS"]].insert_one(doc)
    except Exception as e:
        # Never break main request on audit log failure
        print(f"Warning: Failed to write audit log: {e}")
