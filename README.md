# Recruiter Registration API Documentation

This document outlines the multi-step registration process for recruiters in the job portal. The registration process consists of three steps:

1. Basic Information
2. Professional Information
3. KYC Information

## Authentication & Authorization

All endpoints use JWT token-based authentication. After successful registration in step 1, the server provides a token that must be included in subsequent requests.

## API Base URL

```
http://127.0.0.1:8000/api/v1
```

## Registration Endpoints

### Step 1: Basic Information

This endpoint collects basic information about the recruiter.

**Endpoint:** `/recruiter/register`
**Method:** POST
**Body Parameters:**

```json
{
    "step": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.recruiter@example.com",
    "profileImage": "https://example.com/profile.jpg",
    "phone": {
        "number": "9876543210",
        "countryCode": "+91"
    },
    "currentAddress": {
        "address": "123 Main Street",
        "city": "Mumbai",
        "pincode": "400001"
    },
    "permanentAddress": {
        "address": "123 Main Street",
        "city": "Mumbai",
        "pincode": "400001"
    },
    "resume": "https://example.com/resume.pdf"
}
```

**Response:**

```json
{
    "status": true,
    "data": {
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "currentStep": 1,
        "registrationStatus": "basic_info_completed"
    },
    "message": "Basic information saved successfully"
}
```

**Notes:**

-   A unique recruiter ID (in format `RECJD******`) is automatically generated
-   A secure password is automatically generated (stored securely in the database)
-   Save the token from the response as it's required for subsequent steps

### Step 2: Professional Information

This endpoint collects professional information about the recruiter.

**Endpoint:** `/recruiter/register`
**Method:** POST
**Body Parameters:**

```json
{
    "step": 2,
    "token": "TOKEN_FROM_STEP_1_RESPONSE",
    "sectorSpecialization": ["67f5176eec1b8ad7997aafd8", "67f51db7ba6de630df5a443e"],
    "totalExperience": 5,
    "experienceLevel": "mid level",
    "lastOrganization": {
        "position": "HR Manager",
        "employmentType": "Full-time",
        "startYear": 2020
    },
    "about": "Experienced recruiter with expertise in tech hiring."
}
```

**Response:**

```json
{
    "status": true,
    "data": {
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "currentStep": 2,
        "registrationStatus": "professional_info_completed"
    },
    "message": "Professional information saved successfully"
}
```

**Notes:**

-   The `token` from Step 1 must be included
-   Sector specialization IDs can be fetched from `/super-admin/sector-specialization` endpoint
-   Experience level must be one of: "frontline", "mid level", "senior"

### Step 3: KYC Information

This endpoint collects KYC information about the recruiter.

**Endpoint:** `/recruiter/register`
**Method:** POST
**Body Parameters:**

```json
{
    "step": 3,
    "token": "TOKEN_FROM_STEP_1_RESPONSE",
    "kycDetails": {
        "panDetails": {
            "number": "ABCDE1234F",
            "image": "https://example.com/pan.jpg"
        },
        "aadharDetails": {
            "number": "123456789012",
            "image": "https://example.com/aadhar.jpg"
        },
        "bankDetails": {
            "accountNumber": "12345678901234",
            "accountHolderName": "John Doe",
            "bankName": "HDFC Bank",
            "ifscCode": "HDFC0001234",
            "accountType": "Savings"
        },
        "cancelChequeOrPassbookImage": "https://example.com/cheque.jpg"
    }
}
```

**Response:**

```json
{
    "status": true,
    "data": {
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "currentStep": 3,
        "registrationStatus": "kyc_completed"
    },
    "message": "KYC information saved successfully"
}
```

**Notes:**

-   The `token` from Step 1 must be included
-   All image fields should contain URLs to uploaded images
-   The system enforces step sequence; step 3 cannot be completed before step 2

### Check Registration Status

This endpoint allows checking the current registration status of a recruiter.

**Endpoint:** `/recruiter/registration-status`
**Method:** GET
**Query Parameters:**

-   `token`: Token received from Step 1

**Response:**

```json
{
    "status": true,
    "data": {
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "currentStep": 3,
        "registrationStatus": "kyc_completed"
    },
    "message": "Registration status retrieved successfully"
}
```

## Error Responses

### Validation Error

```json
{
    "status": false,
    "message": "[Field name] is required"
}
```

### Duplicate Email Error

```json
{
    "status": false,
    "message": "User with this email already exists"
}
```

### Invalid Token Error

```json
{
    "status": false,
    "message": "Invalid token"
}
```

### Step Sequence Error

```json
{
    "status": false,
    "message": "Complete professional information first"
}
```

## Important Implementation Notes

1. **Auto-Generated Password**: The system automatically generates a secure random password for recruiters. For security reasons, this password is not returned in the API response. It should be communicated to recruiters through another channel (e.g., email).

2. **Unique Recruiter ID**: Each recruiter is assigned a unique ID in the format `RECJD******` (where JD are the initials of the recruiter's name followed by random characters).

3. **Step Validation**: The system enforces a strict sequence for the registration steps. They must be completed in order.

4. **Token Usage**: The token received in Step 1 must be used for all subsequent steps and API calls.

5. **Image Uploads(will Implement)**: The API expects URLs for all image fields. Implement a separate image upload mechanism and pass the resulting URLs to these endpoints.

## Testing Tips

1. Save the token from Step 1 response for use in subsequent requests
2. Test validation errors by submitting incomplete data
3. Test the sequential nature by attempting to skip steps
4. Use realistic data that matches field validation requirements
5. Create test users with different combinations of data

## Common Issues

1. **Token Issues**: Ensure the token is properly saved after Step 1 and included in all subsequent requests
2. **Step Sequence**: Steps must be completed in sequence (1 → 2 → 3)
3. **Data Validation**: All required fields must be provided with proper formats
4. **Image URLs**: All image fields must contain valid URLs

For any questions or issues, please contact the backend team.

# Training Management API

## Overview

The Training Management feature allows corporates to post training opportunities and job seekers/recruiters to browse available trainings. This system includes comprehensive filtering, search, and management capabilities.

## Training Model Structure

The training model includes the following key fields based on the mobile app interface:

### Basic Details
- **title**: Training program title
- **description**: Detailed description of the training program

### Skills & Training Configuration
- **skills**: Array of skill IDs (references to Skill model)
- **trainingMode**: Online | Offline | Hybrid
- **sessionFrequency**: Daily | Weekly | Bi-weekly | Monthly
- **totalDurationDays**: Total duration in days
- **hoursPerDay**: Daily training hours
- **minimumExperience**: Fresher | 1-2 years | 2-5 years | 5+ years
- **subjectMatterExpertise**: Beginner | Intermediate | Advanced | Expert

### Additional Details
- **qualificationsRequired**: Required qualifications description
- **certificationUpload**: Optional certification file path
- **sessionsExpected**: Number of expected sessions
- **travelRequired**: Boolean flag for travel requirement
- **languagesFluent**: Array of languages the trainer is fluent in
- **participantsPerBatch**: Maximum participants per batch
- **studyMaterialsProvided**: Boolean flag for study materials
- **demoSessionBeforeConfirming**: Boolean flag for demo sessions
- **recommendationsFromPastClients**: Boolean flag for client recommendations

## API Endpoints

### Corporate Training Management (Protected Routes)

#### 1. Create Training
```
POST /api/corporate/training
Authorization: Bearer <corporate_token>
```

**Request Body:**
```json
{
  "title": "Full Stack Web Development Bootcamp",
  "description": "Comprehensive training program covering modern web development technologies",
  "skills": ["607f1f77bcf86cd799439011", "607f1f77bcf86cd799439012"],
  "trainingMode": "Online",
  "sessionFrequency": "Daily",
  "totalDurationDays": 90,
  "hoursPerDay": 4,
  "minimumExperience": "Fresher",
  "subjectMatterExpertise": "Intermediate",
  "qualificationsRequired": "Bachelor's degree in Computer Science or related field",
  "sessionsExpected": 60,
  "travelRequired": false,
  "languagesFluent": ["English", "Hindi"],
  "participantsPerBatch": 25,
  "studyMaterialsProvided": true,
  "demoSessionBeforeConfirming": true,
  "recommendationsFromPastClients": true
}
```

#### 2. Get My Trainings
```
GET /api/corporate/training?page=1&limit=10&search=web&trainingMode=Online&status=active
Authorization: Bearer <corporate_token>
```

#### 3. Get Training by ID
```
GET /api/corporate/training/:id
Authorization: Bearer <corporate_token>
```

#### 4. Update Training
```
PUT /api/corporate/training/:id
Authorization: Bearer <corporate_token>
```

#### 5. Toggle Training Status
```
PATCH /api/corporate/training/:id/status
Authorization: Bearer <corporate_token>

Body:
{
  "status": "active" | "inactive" | "draft"
}
```

#### 6. Delete Training
```
DELETE /api/corporate/training/:id
Authorization: Bearer <corporate_token>
```

### Public Training Endpoints (No Authentication Required)

#### 1. Get Active Trainings
```
GET /api/trainings?page=1&limit=10&search=development&trainingMode=Online&minimumExperience=Fresher&skills=skillId1,skillId2&sortBy=createdAt&sortOrder=desc
```

**Query Parameters:**
- `page`: Page number for pagination (default: 1)
- `limit`: Number of items per page (default: 10)
- `search`: Search in title, description, and qualifications
- `trainingMode`: Filter by training mode (Online, Offline, Hybrid)
- `minimumExperience`: Filter by experience level
- `skills`: Comma-separated skill IDs
- `sortBy`: Sort field (default: createdAt)
- `sortOrder`: Sort order (asc/desc, default: desc)

#### 2. Get Public Training by ID
```
GET /api/trainings/:id
```

#### 3. Get Training Statistics
```
GET /api/trainings/stats
```

Returns statistics about active trainings including total count and distribution by mode and experience level.

## Response Format

All API responses follow this standard format:

```json
{
  "status": true,
  "message": "Success message",
  "data": "Response data"
}
```

## Error Handling

Error responses include appropriate HTTP status codes and descriptive messages:

```json
{
  "status": false,
  "message": "Error description"
}
```

## File Upload Integration

The training system supports certification uploads through the existing file upload service:

```
POST /api/:role/upload/:folder
```

## Database Indexes

The Training model includes optimized indexes for:
- Posted by corporate (query performance)
- Status filtering
- Training mode filtering
- Skills lookup
- Creation date sorting
- Full-text search on title, description, and qualifications

## Postman Collection

Import the `Postman_Training_Routes.json` file to test all training endpoints with sample data
