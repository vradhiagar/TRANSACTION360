
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, Literal
from decimal import Decimal
from datetime import datetime


class TransactionCreate(BaseModel):
    transaction_id: str = Field(min_length=1, max_length=50)
    customer_name: str = Field(min_length=1, max_length=100)
    mobile_number: str = Field(
        min_length=10,
        max_length=15,
        pattern=r"^\+?[0-9]{10,15}$"
    )
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)

    transaction_type: Literal["CREDIT", "DEBIT"]
    service_type: Literal["DMT", "AEPS", "BBPS", "UPI"]
    status: Literal["SUCCESS", "FAILED", "PENDING"]

    remark: Optional[str] = Field(default=None, max_length=255)


class TransactionUpdate(BaseModel):
    customer_name: Optional[str] = Field(
        default=None, min_length=1, max_length=100
    )
    mobile_number: Optional[str] = Field(
        default=None,
        min_length=10,
        max_length=15,
        pattern=r"^\+?[0-9]{10,15}$"
    )
    amount: Optional[Decimal] = Field(
        default=None, gt=0, max_digits=12, decimal_places=2
    )
    transaction_type: Optional[Literal["CREDIT", "DEBIT"]] = None
    service_type: Optional[Literal["DMT", "AEPS", "BBPS", "UPI"]] = None
    status: Optional[Literal["SUCCESS", "FAILED", "PENDING"]] = None
    remark: Optional[str] = Field(default=None, max_length=255)


class TransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    transaction_id: str
    customer_name: str
    mobile_number: str
    amount: Decimal
    transaction_type: str
    service_type: str
    status: str
    remark: Optional[str] = None
    created_at: datetime
    updated_at: datetime
