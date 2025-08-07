# Member Management API

A REST API for managing member registrations with phone numbers as unique identifiers.

## File Structure
```
member-management-api/
├── package.json
├── server.js
├── schema.sql
├── README.md
├── members.db (created automatically)
└── member-api-postman-collection.json
```

## Features

- ✅ Register new members with unique phone numbers
- ✅ Retrieve member information by phone number
- ✅ Update membership types
- ✅ Delete members
- ✅ Input validation and error handling
- ✅ RESTful design with appropriate HTTP status codes


### Prerequisites
- Node.js 
- npm or yarn

### Installation

1. **Create project directory and navigate to it:**
```bash
mkdir member-management-api
cd member-management-api
```

2. **Create all files** (copy the code from the artifacts above):
   - `package.json`
   - `server.js`
   - `schema.sql`

3. **Install dependencies:**
```bash
npm install
```

4. **Start the server:**
```bash
npm start
```

The API will be running at `http://localhost:3000`

### Development Mode
```bash
npm run dev
```

## API Endpoints

### Base URL: `http://localhost:3000`

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| POST | `/members` | Register new member | `{name, phone, date_registration, membership_type}` |
| GET | `/members/:phone` | Get member by phone | None |
| PUT | `/members/:phone` | Update membership type | `{membership_type}` |
| DELETE | `/members/:phone` | Delete member | None |

### Member Object Structure
```json
{
  "name": "string (required, 2-255 chars)",
  "phone": "string (required, unique, valid format)",
  "date_registration": "string (required, YYYY-MM-DD format)",
  "membership_type": "string (Regular|Silver|Platinum, default: Regular)"
}
```

## Testing

### Using Postman
1. Import the collection from `member-api-postman-collection.json`
2. Run the requests in order to test the full workflow

### Test Scenarios Covered
- ✅ Successful member registration
- ✅ Duplicate phone number rejection
- ✅ Member retrieval
- ✅ Membership type updates
- ✅ Member deletion
- ✅ Input validation errors
- ✅ Not found scenarios



