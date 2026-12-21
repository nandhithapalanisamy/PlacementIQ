from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from app.utils.security import decode_access_token
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.utils.helpers import parse_object_id, clean_doc

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials or session expired",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
    user_id: str = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    
    db = get_database()
    user = db[COLLECTIONS["USERS"]].find_one({"_id": parse_object_id(user_id)})
    if user is None:
        raise credentials_exception
    if not user.get("is_active", True):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User account is deactivated")
    
    cleaned_user = clean_doc(user)
    # If student, attach student_id if present
    if cleaned_user.get("role") == "student":
        student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": parse_object_id(user_id)})
        if student:
            cleaned_user["student_profile"] = clean_doc(student)
            cleaned_user["student_id"] = str(student["_id"])
    return cleaned_user

def require_role(allowed_roles: list[str]):
    def role_checker(current_user: dict = Depends(get_current_user)):
        user_role = current_user.get("role")
        if user_role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied: Required role in {allowed_roles}, but your role is '{user_role}'"
            )
        return current_user
    return role_checker
