from core.database import Base
from datetime import datetime
from sqlalchemy import Column, DateTime, Integer, String


class Trip_items(Base):
    __tablename__ = "trip_items"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, index=True, nullable=False)
    trip_id = Column(Integer, index=True, nullable=False)
    destination_id = Column(Integer, index=True, nullable=False)
    destination_name = Column(String, nullable=True)
    destination_image = Column(String, nullable=True)
    visit_date = Column(String, nullable=True)
    notes = Column(String, nullable=True)
    order_index = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.now)
    updated_at = Column(DateTime(timezone=True), default=datetime.now, onupdate=datetime.now)