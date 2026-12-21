from datetime import datetime, date
from bson import ObjectId
from fastapi import HTTPException, status

def clean_doc(doc):
    """
    Recursively converts BSON ObjectId, datetime, date to JSON-serializable types.
    Also ensures '_id' is mirrored or converted to 'id' string.
    """
    if doc is None:
        return None
    if isinstance(doc, list):
        return [clean_doc(item) for item in doc]
    if isinstance(doc, dict):
        cleaned = {}
        for k, v in doc.items():
            if isinstance(v, ObjectId):
                cleaned[k] = str(v)
            elif isinstance(v, (datetime, date)):
                cleaned[k] = v.isoformat()
            elif isinstance(v, (dict, list)):
                cleaned[k] = clean_doc(v)
            else:
                cleaned[k] = v
        if "_id" in cleaned and "id" not in cleaned:
            cleaned["id"] = cleaned["_id"]
        return cleaned
    if isinstance(doc, ObjectId):
        return str(doc)
    if isinstance(doc, (datetime, date)):
        return doc.isoformat()
    return doc

def clean_docs(docs):
    return [clean_doc(d) for d in docs]

def parse_object_id(id_str: str) -> ObjectId:
    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid ID format: '{id_str}'. Must be a 24-character hexadecimal string."
        )
