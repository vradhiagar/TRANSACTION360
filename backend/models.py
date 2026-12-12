
from sqlalchemy import Column, Integer, String, Numeric, DateTime
from sqlalchemy.sql import func
from database import Base


class Transaction(Base):
    __tablename__ = "transaction_management"

    id = Column(Integer, primary_key=True, index=True)

    transaction_id = Column(String(50), nullable=False, index=True)
    customer_name = Column(String(100), nullable=False)
    mobile_number = Column(String(20), nullable=False)

    amount = Column(Numeric(12, 2), nullable=False)

    transaction_type = Column(String(20), nullable=False)
    service_type = Column(String(20), nullable=False)
    status = Column(String(20), nullable=False)

    remark = Column(String(255), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
