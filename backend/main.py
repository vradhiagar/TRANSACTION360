
from datetime import date, datetime, time, timedelta
from decimal import Decimal
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import func

import models
import schemas
from database import engine, get_db


# Create the assignment table if it does not exist
models.Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Transaction360 API",
    description="Transaction Management and Data Analysis System",
    version="2.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request model for bulk deletion
class BulkDeleteRequest(BaseModel):
    transaction_ids: list[str] = Field(min_length=1)


@app.get("/")
def home():
    return {
        "message": "Transaction360 API is running",
        "status": "healthy"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


# --------------------------------------------------
# 1. ADD TRANSACTION
# --------------------------------------------------

@app.post(
    "/transactions",
    response_model=schemas.TransactionResponse
)
def create_transaction(
    transaction: schemas.TransactionCreate,
    db: Session = Depends(get_db)
):
    db_transaction = models.Transaction(
        **transaction.model_dump()
    )

    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)

    return db_transaction


# --------------------------------------------------
# 2. VIEW AND FILTER TRANSACTIONS
# --------------------------------------------------

@app.get(
    "/transactions",
    response_model=list[schemas.TransactionResponse]
)
def get_transactions(
    transaction_id: Optional[str] = None,
    customer_name: Optional[str] = None,
    mobile_number: Optional[str] = None,
    status: Optional[str] = None,
    transaction_type: Optional[str] = None,
    service_type: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    min_amount: Optional[Decimal] = None,
    max_amount: Optional[Decimal] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Transaction)

    if transaction_id:
        query = query.filter(
            models.Transaction.transaction_id == transaction_id
        )

    if customer_name:
        query = query.filter(
            models.Transaction.customer_name.ilike(
                f"%{customer_name}%"
            )
        )

    if mobile_number:
        query = query.filter(
            models.Transaction.mobile_number.contains(mobile_number)
        )

    if status:
        if status not in ["SUCCESS", "FAILED", "PENDING"]:
            raise HTTPException(400, "Invalid transaction status")

        query = query.filter(
            models.Transaction.status == status
        )

    if transaction_type:
        if transaction_type not in ["CREDIT", "DEBIT"]:
            raise HTTPException(400, "Invalid transaction type")

        query = query.filter(
            models.Transaction.transaction_type == transaction_type
        )

    if service_type:
        if service_type not in ["DMT", "AEPS", "BBPS", "UPI"]:
            raise HTTPException(400, "Invalid service type")

        query = query.filter(
            models.Transaction.service_type == service_type
        )

    if start_date and end_date and start_date > end_date:
        raise HTTPException(400, "Start date cannot be after end date")

    if start_date:
        start_datetime = datetime.combine(start_date, time.min)
        query = query.filter(
            models.Transaction.created_at >= start_datetime
        )

    if end_date:
        end_datetime = datetime.combine(
            end_date + timedelta(days=1), time.min
        )
        query = query.filter(
            models.Transaction.created_at < end_datetime
        )

    if min_amount is not None and min_amount < 0:
        raise HTTPException(400, "Minimum amount cannot be negative")

    if max_amount is not None and max_amount < 0:
        raise HTTPException(400, "Maximum amount cannot be negative")

    if (
        min_amount is not None
        and max_amount is not None
        and min_amount > max_amount
    ):
        raise HTTPException(400, "Minimum amount cannot exceed maximum amount")

    if min_amount is not None:
        query = query.filter(
            models.Transaction.amount >= min_amount
        )

    if max_amount is not None:
        query = query.filter(
            models.Transaction.amount <= max_amount
        )

    return query.order_by(
        models.Transaction.created_at.desc()
    ).all()


# --------------------------------------------------
# 3. SEARCH TRANSACTION BY ID
# --------------------------------------------------

@app.get(
    "/transactions/by-id/{transaction_id}",
    response_model=schemas.TransactionResponse
)
def get_transaction(
    transaction_id: str,
    db: Session = Depends(get_db)
):
    transaction = (
        db.query(models.Transaction)
        .filter(
            models.Transaction.transaction_id == transaction_id
        )
        .order_by(models.Transaction.created_at.desc())
        .first()
    )

    if not transaction:
        raise HTTPException(404, "Transaction not found")

    return transaction


# --------------------------------------------------
# 4. UPDATE TRANSACTION
# --------------------------------------------------

@app.put(
    "/transactions/{transaction_id}",
    response_model=schemas.TransactionResponse
)
def update_transaction(
    transaction_id: str,
    updated_data: schemas.TransactionUpdate,
    db: Session = Depends(get_db)
):
    transaction = (
        db.query(models.Transaction)
        .filter(
            models.Transaction.transaction_id == transaction_id
        )
        .order_by(models.Transaction.created_at.desc())
        .first()
    )

    if not transaction:
        raise HTTPException(404, "Transaction not found")

    changes = updated_data.model_dump(exclude_unset=True)

    if not changes:
        raise HTTPException(400, "No update data provided")

    for key, value in changes.items():
        if value is None and key != "remark":
            raise HTTPException(400, f"{key} cannot be empty")

        setattr(transaction, key, value)

    db.commit()
    db.refresh(transaction)

    return transaction


# --------------------------------------------------
# 5. DELETE SINGLE TRANSACTION
# --------------------------------------------------

@app.delete("/transactions/{transaction_id}")
def delete_transaction(
    transaction_id: str,
    db: Session = Depends(get_db)
):
    transaction = (
        db.query(models.Transaction)
        .filter(
            models.Transaction.transaction_id == transaction_id
        )
        .order_by(models.Transaction.created_at.desc())
        .first()
    )

    if not transaction:
        raise HTTPException(404, "Transaction not found")

    db.delete(transaction)
    db.commit()

    return {"message": "Transaction deleted successfully"}


# --------------------------------------------------
# 6. BULK DELETE
# --------------------------------------------------

@app.post("/transactions/bulk-delete")
def bulk_delete_transactions(
    request: BulkDeleteRequest,
    db: Session = Depends(get_db)
):
    deleted_count = (
        db.query(models.Transaction)
        .filter(
            models.Transaction.transaction_id.in_(
                request.transaction_ids
            )
        )
        .delete(synchronize_session=False)
    )

    db.commit()

    return {
        "message": "Bulk deletion completed",
        "deleted_count": deleted_count
    }


# --------------------------------------------------
# 7. TRANSACTION SUMMARY - ALL 20 REQUIREMENTS
# --------------------------------------------------

@app.get("/transactions/summary")
def transaction_summary(
    db: Session = Depends(get_db)
):
    Transaction = models.Transaction

    total = db.query(func.count(Transaction.id)).scalar() or 0

    def count_status(value):
        return (
            db.query(func.count(Transaction.id))
            .filter(Transaction.status == value)
            .scalar() or 0
        )

    def sum_amount(condition=None):
        query = db.query(func.sum(Transaction.amount))

        if condition is not None:
            query = query.filter(condition)

        return query.scalar() or Decimal("0.00")

    successful = count_status("SUCCESS")
    failed = count_status("FAILED")
    pending = count_status("PENDING")

    total_amount = sum_amount()
    successful_amount = sum_amount(
        Transaction.status == "SUCCESS"
    )
    failed_amount = sum_amount(
        Transaction.status == "FAILED"
    )
    pending_amount = sum_amount(
        Transaction.status == "PENDING"
    )

    successful_credit = sum_amount(
        (Transaction.status == "SUCCESS")
        & (Transaction.transaction_type == "CREDIT")
    )

    successful_debit = sum_amount(
        (Transaction.status == "SUCCESS")
        & (Transaction.transaction_type == "DEBIT")
    )

    amounts = db.query(
        func.max(Transaction.amount),
        func.min(Transaction.amount),
        func.avg(Transaction.amount)
    ).one()

    highest = amounts[0]
    lowest = amounts[1]
    average = amounts[2]

    def percentage(value):
        if total == 0:
            return 0
        return round((value / total) * 100, 2)

    # Duplicate transaction ID identification
    duplicate_ids = (
        db.query(
            Transaction.transaction_id,
            func.count(Transaction.id).label("occurrences")
        )
        .group_by(Transaction.transaction_id)
        .having(func.count(Transaction.id) > 1)
        .all()
    )

    # Service-wise summary
    service_summary = (
        db.query(
            Transaction.service_type,
            func.count(Transaction.id).label("count"),
            func.sum(Transaction.amount).label("amount")
        )
        .group_by(Transaction.service_type)
        .all()
    )

    # Status-wise summary
    status_summary = (
        db.query(
            Transaction.status,
            func.count(Transaction.id).label("count"),
            func.sum(Transaction.amount).label("amount")
        )
        .group_by(Transaction.status)
        .all()
    )

    return {
        # a-d: Transaction counts
        "total_transactions": total,
        "successful_transactions": successful,
        "failed_transactions": failed,
        "pending_transactions": pending,

        # e-h: Transaction amounts
        "total_requested_amount": total_amount,
        "total_successful_amount": successful_amount,
        "total_failed_amount": failed_amount,
        "total_pending_amount": pending_amount,

        # i-k: Credit, debit and net amount
        "total_successful_credit_amount": successful_credit,
        "total_successful_debit_amount": successful_debit,
        "net_successful_transaction_amount": (
            successful_credit - successful_debit
        ),

        # l-n: Amount statistics
        "highest_transaction_amount": highest,
        "lowest_transaction_amount": lowest,
        "average_transaction_amount": average,

        # o-q: Percentages
        "success_percentage": percentage(successful),
        "failure_percentage": percentage(failed),
        "pending_percentage": percentage(pending),

        # r: Duplicate transaction IDs
        "duplicate_transaction_ids": [
            {
                "transaction_id": row[0],
                "occurrences": row[1]
            }
            for row in duplicate_ids
        ],

        # s: Service-wise summary
        "service_wise_summary": [
            {
                "service_type": row[0],
                "count": row[1],
                "amount": row[2] or Decimal("0.00")
            }
            for row in service_summary
        ],

        # t: Status-wise summary
        "status_wise_summary": [
            {
                "status": row[0],
                "count": row[1],
                "amount": row[2] or Decimal("0.00")
            }
            for row in status_summary
        ]
    }
