# Multi-Stage Signup & Login API Documentation

## Overview

This document outlines the comprehensive multi-stage signup and login system implemented for the Job Portal. The system provides uniform signup flows across different user types with varying numbers of forms and completion metrics.

## User Types & Signup Flow Summary

| User Type | Forms Before Dashboard | Forms After Dashboard | Total Stages | Dashboard Access After |
|-----------|----------------------|----------------------|---------------|----------------------|
| **Trainer** | 1 | 3 | 4 | Stage 1 (25%) |
| **Recruiter** | 2 | 4 | 6 | Stage 2 (33%) |
| **Job Seeker** | 1 | 4 | 5 | Stage 1 (20%) |
| **Referee** | 1 | 2 | 3 | Stage 1 (33%) |

## Progress Tracking Features

- **Persistent Data**: All intermediate form inputs are saved to prevent data loss
- **Progress Percentage**: Real-time completion tracking
- **Stage Management**: Clear indication of current and completed stages
- **Resume Capability**: Users can continue from where they left off

## API Endpoints

### 1. Trainer Multi-Stage Signup

#### Stage 1: Basic Information (Public - Before Dashboard)
```
POST /trainer/signup/stage1
```

**Request Body:**
```json
{
  "firstName": "string (required)",
  "lastName": "string (required)",
  "email": "string (required, email)",
  "password": "string (required, min 6 chars)",
  "phoneNumber": "string (required)",
  "profileImage": "string (optional)"
}
```

**Response:**
```json
{
  "status": true,
  "message": "Stage 1 completed successfully. You can now access the dashboard.",
  "data": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phoneNumber": "+1234567890",
    "signupProgress": 25,
    "completedStages": [1],
    "currentStage": 2,
    "token": "jwt_token_here",
    "nextStage": 2
  }
}
```

#### Stage 2: KYC Information (Protected - After Dashboard)
```
POST /trainer/signup/stage2
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "panCardNumber": "string (required)",
  "panCardImage": "string (required)",
  "aadharNumber": "string (required)",
  "aadharImage": "string (required)",
  "bankAccountNumber": "string (required)",
  "bankIFSCCode": "string (required)",
  "cancelledChequeImage": "string (required)"
}
```

#### Stage 3: Address Information (Protected)
```
POST /trainer/signup/stage3
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "permanentAddress": "string (required)",
  "currentAddress": "string (required)"
}
```

#### Stage 4: Professional Information (Protected - Final)
```
POST /trainer/signup/stage4
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "resume": "string (required)",
  "latestQualification": "string (required)",
  "qualificationDocuments": ["string"] (required),
  "expertiseAreas": ["string"] (required),
  "totalYearsExperience": "number (required)",
  "expertiseLevel": ["string"] (required),
  "industryExperience": ["string"] (required),
  "languagesFluent": ["string"] (required),
  "customExpertiseAreas": ["string"] (optional),
  "certifications": ["string"] (optional)
}
```

#### Trainer Login
```
POST /trainer/login
```

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

#### Get Progress
```
GET /trainer/progress
Authorization: Bearer {token}
```

### 2. Recruiter Multi-Stage Signup

#### Stage 1: Basic Information (Public - Before Dashboard)
```
POST /recruiter/signup/stage1
```

**Request Body:**
```json
{
  "firstName": "string (required)",
  "lastName": "string (required)",
  "email": "string (required, email)",
  "password": "string (required, min 6 chars)",
  "profileImage": "string (optional)"
}
```

#### Stage 2: Contact & Address (Public - Before Dashboard)
```
POST /recruiter/signup/stage2
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "phone": {
    "number": "string (required)",
    "countryCode": "string (required)"
  },
  "currentAddress": {
    "address": "string (required)",
    "city": "string (required)",
    "pincode": "string (required)"
  },
  "permanentAddress": {
    "address": "string (required)",
    "city": "string (required)",
    "pincode": "string (required)"
  }
}
```

#### Stages 3-6 (Protected - After Dashboard)
- **Stage 3**: Professional Background
- **Stage 4**: Specialization & Preferences
- **Stage 5**: KYC Information
- **Stage 6**: Personal & References

```
POST /recruiter/signup/stage3
POST /recruiter/signup/stage4
POST /recruiter/signup/stage5
POST /recruiter/signup/stage6
Authorization: Bearer {token}
```

#### Recruiter Multi-Stage Login
```
POST /recruiter/multistage/login
```

#### Get Progress
```
GET /recruiter/multistage/progress
Authorization: Bearer {token}
```

### 3. Job Seeker Multi-Stage Signup

#### Stage 1: Basic Information (Public - Before Dashboard)
```
POST /jobseeker/signup/stage1
```

**Request Body:**
```json
{
  "name": "string (required)",
  "email": "string (required, email)",
  "password": "string (required, min 6 chars)",
  "phone": {
    "number": "string (required)",
    "countryCode": "string (required)"
  },
  "profilePicture": "string (optional)"
}
```

#### Stages 2-5 (Protected - After Dashboard)
- **Stage 2**: Personal Details & Address
- **Stage 3**: Education & Experience
- **Stage 4**: Skills & Preferences
- **Stage 5**: Additional Information

```
POST /jobseeker/signup/stage2
POST /jobseeker/signup/stage3
POST /jobseeker/signup/stage4
POST /jobseeker/signup/stage5
Authorization: Bearer {token}
```

#### Job Seeker Login
```
POST /jobseeker/login
```

#### Get Progress
```
GET /jobseeker/progress
Authorization: Bearer {token}
```

### 4. Referee Multi-Stage Signup

#### Stage 1: Basic Information (Public - Before Dashboard)
```
POST /referee/signup/stage1
```

**Request Body:**
```json
{
  "firstName": "string (required)",
  "lastName": "string (required)",
  "email": "string (required, email)",
  "password": "string (required, min 6 chars)",
  "phoneNumber": "string (required)",
  "profileImage": "string (optional)"
}
```

#### Stages 2-3 (Protected - After Dashboard)
- **Stage 2**: Professional Background
- **Stage 3**: Referee Details

```
POST /referee/signup/stage2
POST /referee/signup/stage3
Authorization: Bearer {token}
```

#### Referee Login
```
POST /referee/login
```

#### Get Progress
```
GET /referee/progress
Authorization: Bearer {token}
```

### 5. Admin & Super Admin Login

#### Admin Login
```
POST /admin/login
```

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

#### Super Admin Login
```
POST /super-admin/login
```

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

#### Get Admin Profile
```
GET /admin/profile
Authorization: Bearer {token}
```

## Progress Tracking Response Format

All progress endpoints return:

```json
{
  "status": true,
  "message": "Progress retrieved successfully",
  "data": {
    "signupProgress": 75,
    "completedStages": [1, 2, 3],
    "currentStage": 4,
    "totalStages": 4,
    "stageNames": [
      "Basic Information",
      "KYC Information",
      "Address Information",
      "Professional Information"
    ]
  }
}
```

## Error Handling

All endpoints return standardized error responses:

```json
{
  "status": false,
  "message": "Error description"
}
```

Common HTTP status codes:
- `200`: Success
- `400`: Validation Error
- `401`: Authentication Error
- `404`: Not Found Error
- `409`: Duplicate Key Error (email already exists)

## Authentication

- **JWT Tokens**: Used for authentication after stage 1 completion
- **Token Format**: `Bearer {jwt_token}`
- **Token Payload**: Contains user ID, email, and role
- **Middleware**: Validates tokens and user roles for protected routes

## Data Persistence

- All form data is automatically saved at each stage
- Users can safely navigate away and return later
- Progress is maintained across browser sessions
- No data loss occurs during multi-stage completion

## Legacy Compatibility

The system maintains backward compatibility with existing single-stage signup:

- `/recruiter/register` and `/recruiter/login` still work
- Existing users are not affected
- New multi-stage endpoints are separate

## Database Schema Updates

### New Fields Added:
- `signupProgress`: Number (0-100)
- `completedStages`: Array of Numbers
- `currentStage`: Number
- `status`: 'pending' | 'active' | 'inactive'
- `token`: String (for direct model storage)

### New Models:
- **Trainer**: Complete multi-stage model
- **Referee**: Complete multi-stage model
- **Updated JobSeeker**: Added progress tracking
- **Updated Recruiter**: Added progress tracking

## Implementation Notes

1. **Stage Validation**: Each stage validates only its required fields
2. **Progress Calculation**: Automatically calculated based on completed stages
3. **Dashboard Access**: Granted after completing prerequisite stages
4. **Account Activation**: Occurs only after 100% completion
5. **Token Management**: Tokens are updated and stored for session management
