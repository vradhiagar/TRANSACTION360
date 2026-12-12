# Transaction360

### Transaction Management & Data Analysis System

Transaction360 is a full-stack transaction management and data analysis system designed to simplify transaction tracking, management, monitoring, and reporting.

The application provides a centralized dashboard where users can manage financial transaction records, monitor transaction statuses, apply filters, and analyze transaction data through interactive charts and summary metrics.

---

## 🌐 Live Demo

**Deployment Status:** Coming Soon

- **Frontend:** To be added after deployment
- **Backend API:** To be added after deployment
- **API Documentation:** To be added after deployment

Deployment links will be updated here once the application is hosted.

---

## ✨ Features

### 1. Dashboard & Analytics
- Total transaction count
- Successful, failed, and pending transaction summaries
- Total requested and processed amounts
- Successful credit and debit analysis
- Net successful transaction amount
- Highest, lowest, and average transaction values
- Success, failure, and pending percentages
- Service-wise and status-wise summaries
- Interactive charts and visual analytics

### 2. Transaction Management
- Create new transactions
- View transaction records
- Update existing transactions
- Delete individual transactions
- Bulk delete multiple transactions
- Export transaction records to CSV

### 3. Search & Filters
- Search by transaction ID
- Search by customer name
- Search by mobile number
- Filter by transaction status
- Filter by transaction type
- Filter by service type
- Filter by date range
- Filter by transaction amount

### 4. Data Validation
- Required field validation
- Mobile number validation
- Positive transaction amount validation
- Transaction type validation
- Service type validation
- Transaction status validation
- Date and amount range validation
- Duplicate transaction ID detection

### 5. Database Management
- PostgreSQL database integration
- Structured transaction records
- Automatic creation and update timestamps
- SQLAlchemy ORM integration

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React |
| Styling | Tailwind CSS, Custom CSS |
| Programming Language | JavaScript |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Data Validation | Pydantic |
| Charts | Recharts |
| API Testing | Swagger UI |

---

## 📁 Project Structure

```text
transaction360/
│
├── backend/
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
│
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   │
│   └── lib/
│       └── api.js
│
├── public/
├── package.json
├── package-lock.json
├── next.config.mjs
├── jsconfig.json
└── README.md
```

---

## 🗄️ Database Structure

**Table Name:** `transaction_management`

| Field | Description |
|---|---|
| id | Primary key |
| transaction_id | Unique transaction reference (duplicate detection supported) |
| customer_name | Customer name |
| mobile_number | Customer mobile number |
| amount | Transaction amount |
| transaction_type | CREDIT / DEBIT |
| service_type | DMT / AEPS / BBPS / UPI |
| status | SUCCESS / FAILED / PENDING |
| remark | Transaction remarks |
| created_at | Record creation timestamp |
| updated_at | Last update timestamp |

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- Python 3
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd transaction360
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python3 -m venv venv
```

Activate it on macOS/Linux:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add your PostgreSQL database connection:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/transaction360
```

Replace the username and password with your local PostgreSQL credentials.

**Important:** Never upload your `.env` file or database credentials to GitHub.

### 4. Run the Backend

From the `backend` directory:

```bash
uvicorn main:app --reload --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger API Documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open a new terminal and navigate to the project root:

```bash
cd transaction360
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/transactions` | Create transaction |
| GET | `/transactions` | Retrieve transactions |
| GET | `/transactions/by-id/{transaction_id}` | Search transaction |
| PUT | `/transactions/{transaction_id}` | Update transaction |
| DELETE | `/transactions/{transaction_id}` | Delete transaction |
| POST | `/transactions/bulk-delete` | Bulk delete |
| GET | `/transactions/summary` | Retrieve analytics summary |

---

## 📊 Analytics & Reporting

Transaction360 calculates key transaction metrics, including:

- Total transaction volume
- Successful, failed, and pending amounts
- Successful credit and debit amounts
- Net successful transaction amount
- Average transaction amount
- Transaction success and failure percentages
- Duplicate transaction ID detection
- Service-wise transaction distribution
- Status-wise transaction distribution

These insights help users understand transaction performance and monitor financial activity.

---

## 🚀 Future Enhancements

- User authentication and role-based access
- Advanced reporting and downloadable PDF reports
- Real-time transaction monitoring
- Improved analytics and trend analysis
- Deployment and cloud database integration
- Automated notifications and alerts

---

## 🔒 Project Scope

Transaction360 is a transaction management and analytics prototype. It manages transaction records and provides reporting functionality; it does not directly process UPI payments or connect to banking payment networks.

---

## 👩‍💻 Author

**Vradhi Agarwal**

B.Tech — Artificial Intelligence & Data Science

K J Somaiya College of Engineering

---

*Built as a practical full-stack project to demonstrate frontend development, backend API design, database integration, transaction management, and data analytics.*