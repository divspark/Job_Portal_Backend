# Corporate Multi-Stage Signup API

This document describes the Corporate multi-stage signup workflow that allows companies to complete their registration in 2 stages, similar to other user profiles in the system.

## Overview

The Corporate signup process is divided into 2 stages:
1. **Stage 1**: Basic company information (company name, email, password, contact details, company type)
2. **Stage 2**: SPOC (Single Point of Contact) information and additional company details

## Authentication

- **Stage 1**: No authentication required (public endpoint)
- **Stage 2**: Requires JWT token from Stage 1 completion
- **Login**: Uses company email and password

**Header for authenticated endpoints:**
```
Authorization: Bearer <jwt_token>
```

## Endpoints

### 1. Stage 1: Basic Company Information

**Endpoint:** `POST /api/v1/corporate/signup/stage1`

**Description:** Register a new corporate account with basic company information.

**Request Body:**
```json
{
  "basicInformation": {
    "companyName": "Tech Solutions Inc",
    "companyEmail": "contact@techsolutions.com",
    "password": "securepassword123",
    "companyType": "Technology",
    "companyContactNumber": {
      "number": "1234567890",
      "countryCode": "+1"
    },
    "websiteURL": "https://techsolutions.com"
  }
}
```

**Response:**
```json
{
  "status": true,
  "message": "Stage 1 completed successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "companyName": "Tech Solutions Inc",
    "companyEmail": "contact@techsolutions.com",
    "role": "corporate",
    "signupProgress": 50,
    "completedStages": [1],
    "currentStage": 2,
    "nextStage": 2,
    "status": "pending",
    "isVerified": false
  }
}
```

**cURL Example:**
```bash
curl -X POST "http://localhost:8006/api/v1/corporate/signup/stage1" \
  -H "Content-Type: application/json" \
  -d '{
    "basicInformation": {
      "companyName": "Tech Solutions Inc",
      "companyEmail": "contact@techsolutions.com",
      "password": "securepassword123",
      "companyType": "Technology",
      "companyContactNumber": {
        "number": "1234567890",
        "countryCode": "+1"
      }
    }
  }'
```

### 2. Stage 2: SPOC Information

**Endpoint:** `POST /api/v1/corporate/signup/stage2`

**Description:** Complete corporate registration with SPOC details.

**Headers:**
```
Authorization: Bearer <token_from_stage1>
Content-Type: application/json
```

**Request Body:**
```json
{
  "spocInformation": {
    "fullName": "John Smith",
    "email": "john.smith@techsolutions.com",
    "contactNumber": {
      "number": "9876543210",
      "countryCode": "+1"
    }
  },
  "companyDetails": {
    "industry": "Software Development",
    "companySize": "50-100",
    "description": "Leading technology solutions provider"
  }
}
```

**Response:**
```json
{
  "status": true,
  "message": "Corporate signup completed successfully!",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "companyName": "Tech Solutions Inc",
    "companyEmail": "contact@techsolutions.com",
    "role": "corporate",
    "signupProgress": 100,
    "completedStages": [1, 2],
    "currentStage": 2,
    "nextStage": null,
    "status": "active",
    "isVerified": false
  }
}
```

**cURL Example:**
```bash
curl -X POST "http://localhost:8006/api/v1/corporate/signup/stage2" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "spocInformation": {
      "fullName": "John Smith",
      "email": "john.smith@techsolutions.com",
      "contactNumber": {
        "number": "9876543210",
        "countryCode": "+1"
      }
    }
  }'
```

### 3. Corporate Login

**Endpoint:** `POST /api/v1/corporate/login`

**Description:** Login with company email and password.

**Request Body:**
```json
{
  "email": "contact@techsolutions.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "status": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "companyName": "Tech Solutions Inc",
    "companyEmail": "contact@techsolutions.com",
    "role": "corporate",
    "signupProgress": 100,
    "completedStages": [1, 2],
    "currentStage": 2,
    "nextStage": null,
    "status": "active",
    "isVerified": false
  }
}
```

**cURL Example:**
```bash
curl -X POST "http://localhost:8006/api/v1/corporate/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "contact@techsolutions.com",
    "password": "securepassword123"
  }'
```

## Progress Tracking

The Corporate signup process includes progress tracking:

- **signupProgress**: Percentage of completion (25% → 50% → 100%)
- **completedStages**: Array of completed stage numbers [1] → [1, 2]
- **currentStage**: Current stage number (1 → 2)
- **nextStage**: Next stage to complete (2 → null when complete)
- **status**: Account status ('pending' → 'active')

## Field Descriptions

### Basic Information (Stage 1)
- `companyName`: Company name (required)
- `companyEmail`: Company email address (required, unique)
- `password`: Account password (required, min 6 characters)
- `companyType`: Type of company (required)
- `companyContactNumber.number`: Company phone number (required)
- `companyContactNumber.countryCode`: Country code for phone (required)
- `websiteURL`: Company website URL (optional)

### SPOC Information (Stage 2)
- `spocInformation.fullName`: Full name of SPOC (required)
- `spocInformation.email`: SPOC email address (required)
- `spocInformation.contactNumber.number`: SPOC phone number (required)
- `spocInformation.contactNumber.countryCode`: Country code for phone (required)
- `companyDetails`: Additional company information (optional)

## Error Responses

### 422 Unprocessable Entity
```json
{
  "status": false,
  "message": "Validation error",
  "errors": {
    "field": "Error description"
  }
}
```

### 401 Unauthorized
```json
{
  "status": false,
  "message": "Authentication required"
}
```

### 409 Conflict
```json
{
  "status": false,
  "message": "Company with this email already exists"
}
```

### 404 Not Found
```json
{
  "status": false,
  "message": "Corporate account not found"
}
```

## Testing Flow

### Complete Signup Flow
1. **Stage 1 Registration:**
   ```bash
   curl -X POST "http://localhost:8006/api/v1/corporate/signup/stage1" \
     -H "Content-Type: application/json" \
     -d '{"basicInformation":{"companyName":"Test Company","companyEmail":"test@example.com","password":"password123","companyType":"Technology","companyContactNumber":{"number":"1234567890","countryCode":"+1"}}}'
   ```

2. **Save token from Stage 1 response and use for Stage 2:**
   ```bash
   curl -X POST "http://localhost:8006/api/v1/corporate/signup/stage2" \
     -H "Authorization: Bearer {token_from_stage1}" \
     -H "Content-Type: application/json" \
     -d '{"spocInformation":{"fullName":"John Doe","email":"john@example.com","contactNumber":{"number":"9876543210","countryCode":"+1"}}}'
   ```

3. **Login to verify account:**
   ```bash
   curl -X POST "http://localhost:8006/api/v1/corporate/login" \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"password123"}'
   ```

## Features

- **Two-Stage Process**: Simplified 2-stage registration like other user profiles
- **Progress Tracking**: Real-time progress indicators and stage completion tracking
- **Token-Based Authentication**: JWT tokens for secure API access
- **Flexible Company Details**: Optional additional company information in Stage 2
- **Account Status Management**: Automatic status updates (pending → active)
- **Email Uniqueness**: Prevents duplicate company registrations
- **Password Security**: Bcrypt hashing for secure password storage

## Implementation Notes

- Stage 1 creates a corporate account with 50% progress
- Stage 2 completes the registration with 100% progress and activates the account
- JWT tokens are generated after each stage completion
- The account status changes from 'pending' to 'active' after Stage 2 completion
- All endpoints use async/await pattern for better error handling
- Validation is temporarily disabled for testing but can be enabled as needed

## Related APIs

- [Corporate Profile Management](./PROFILE_MANAGEMENT_API_TESTING.md) - For updating corporate profiles
- [Corporate Job Management](./CORPORATE_JOB_MANAGEMENT_API.md) - For managing company jobs
- [Corporate Training Management](./CORPORATE_TRAINING_MANAGEMENT_API.md) - For managing company trainings
- [Admin User Profile Management](./ADMIN_USER_PROFILE_MANAGEMENT_API.md) - For admin management of corporate accounts
