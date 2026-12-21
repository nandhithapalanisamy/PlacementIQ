from pydantic import BaseModel, EmailStr
from typing import Optional, List

class DepartmentCreate(BaseModel):
    code: str
    name: str
    hod_name: Optional[str] = None

class BatchCreate(BaseModel):
    graduation_year: int
    is_active: bool = True

class UserAdminUpdate(BaseModel):
    role: Optional[str] = None
    is_active: Optional[bool] = None
    name: Optional[str] = None
