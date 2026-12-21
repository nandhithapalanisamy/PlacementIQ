import logging
from pymongo import MongoClient, ASCENDING, DESCENDING
from app.config.settings import settings
from app.models.collections import COLLECTIONS

logger = logging.getLogger("placementiq.database")

class Database:
    client: MongoClient = None
    db = None
    is_mock: bool = False

    @classmethod
    def connect(cls):
        try:
            logger.info(f"Connecting to MongoDB at {settings.MONGODB_URI}...")
            real_client = MongoClient(settings.MONGODB_URI, serverSelectionTimeoutMS=1500)
            real_client.admin.command("ping")
            cls.client = real_client
            cls.db = cls.client[settings.MONGODB_DB_NAME]
            cls.is_mock = False
            logger.info(f"Successfully connected to MongoDB ({settings.MONGODB_DB_NAME})")
        except Exception as e:
            if settings.MONGODB_FALLBACK_TO_MOCK:
                import mongomock
                logger.warning(f"Could not connect to live MongoDB: {e}. Falling back to high-fidelity in-memory MongoDB engine.")
                cls.client = mongomock.MongoClient()
                cls.db = cls.client[settings.MONGODB_DB_NAME]
                cls.is_mock = True
            else:
                raise e
        cls.ensure_indexes()

    @classmethod
    def ensure_indexes(cls):
        if cls.db is None:
            return
        try:
            # Users
            cls.db[COLLECTIONS["USERS"]].create_index([("email", ASCENDING)], unique=True)
            # Students
            cls.db[COLLECTIONS["STUDENTS"]].create_index([("register_no", ASCENDING)], unique=True)
            cls.db[COLLECTIONS["STUDENTS"]].create_index([("user_id", ASCENDING)])
            cls.db[COLLECTIONS["STUDENTS"]].create_index([("department_id", ASCENDING)])
            cls.db[COLLECTIONS["STUDENTS"]].create_index([("batch_id", ASCENDING)])
            # Student Skills
            cls.db[COLLECTIONS["STUDENT_SKILLS"]].create_index([("student_id", ASCENDING), ("skill_id", ASCENDING)])
            # Applications
            cls.db[COLLECTIONS["APPLICATIONS"]].create_index([("student_id", ASCENDING), ("drive_id", ASCENDING)])
            cls.db[COLLECTIONS["APPLICATIONS"]].create_index([("drive_id", ASCENDING)])
            # Company Drives
            cls.db[COLLECTIONS["COMPANY_DRIVES"]].create_index([("company_id", ASCENDING)])
            cls.db[COLLECTIONS["COMPANY_DRIVES"]].create_index([("status", ASCENDING)])
            # Predictions
            cls.db[COLLECTIONS["PREDICTIONS"]].create_index([("student_id", ASCENDING)])
            # Notifications
            cls.db[COLLECTIONS["NOTIFICATIONS"]].create_index([("user_id", ASCENDING), ("is_read", ASCENDING)])
            # Audit logs
            cls.db[COLLECTIONS["AUDIT_LOGS"]].create_index([("timestamp", DESCENDING)])
            logger.info("MongoDB indexes verified successfully.")
        except Exception as e:
            logger.warning(f"Index creation notice: {e}")

    @classmethod
    def get_db(cls):
        if cls.db is None:
            cls.connect()
        return cls.db

    @classmethod
    def close(cls):
        if cls.client:
            cls.client.close()
            logger.info("MongoDB connection closed.")

def get_database():
    return Database.get_db()
