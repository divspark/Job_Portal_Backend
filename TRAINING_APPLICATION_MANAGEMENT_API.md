# Training Application Management API Documentation

## Overview
Admin APIs for managing training applications with authentication and permission checks.

---

## Authentication Required
All endpoints require:
- **Admin JWT Token** in Authorization header
- **Active admin account**
- **Feature Permission:** `application-management`

---

## Endpoints

### 1. Get All Training Applications
**GET** `/api/v1/admin/training-applications/applications`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20)
- `status` (optional): Filter by status (pending, approved, rejected, hold, shortlisted, enrolled, completed, dropped)
- `trainingId` (optional): Filter by training ID
- `applicantId` (optional): Filter by applicant (trainer) ID
- `dateFrom` (optional): Filter from date (ISO format)
- `dateTo` (optional): Filter to date (ISO format)
- `sortBy` (optional): Sort field (applicationDate, status, trainingTitle, applicantName)
- `sortOrder` (optional): Sort order (asc, desc)

**Response:**
```json
{
  "status": true,
  "message": "Training applications retrieved successfully",
  "data": {
    "applications": [
      {
        "_id": "68ea35aefe3c5ef8b1174304",
        "trainingId": "68e8cf7ebd79566ab35d1475",
        "trainingTitle": "Advanced Python Training",
        "applicantId": "683795a9d477d3eb3c1b4285",
        "applicantName": "John Doe",
        "applicantEmail": "john@example.com",
        "applicantPhone": "+919876543210",
        "motivationLetter": "I am passionate about teaching...",
        "resume": "https://...",
        "portfolio": "https://...",
        "teachingExperience": 5,
        "relevantExperience": 8,
        "availabilityDate": "2025-11-01T00:00:00.000Z",
        "applicationDate": "2025-10-12T10:30:00.000Z",
        "status": "pending",
        "statusHistory": [...],
        "adminReview": {...},
        "corporateReview": {...},
        "isActive": true,
        "isArchived": false,
        "createdAt": "2025-10-12T10:30:00.000Z",
        "updatedAt": "2025-10-12T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalApplications": 100,
      "hasNextPage": true,
      "hasPrevPage": false,
      "limit": 20
    },
    "filters": {...}
  }
}
```

---

### 2. Get Training Applications by Training ID
**GET** `/api/v1/admin/training-applications/applications/training/:trainingId`

**URL Parameters:**
- `trainingId`: Training ID

**Query Parameters:**
- `page`, `limit`, `status` (same as above)

**Response:** Same structure as "Get All Training Applications"

---

### 3. Get Training Application Statistics
**GET** `/api/v1/admin/training-applications/applications/stats`

**Response:**
```json
{
  "status": true,
  "message": "Training application statistics retrieved successfully",
  "data": {
    "overview": {
      "totalApplications": 150,
      "pendingApplications": 45,
      "approvedApplications": 60,
      "rejectedApplications": 20,
      "holdApplications": 10,
      "shortlistedApplications": 5,
      "enrolledApplications": 8,
      "completedApplications": 2,
      "droppedApplications": 0
    },
    "byStatus": [
      { "status": "approved", "count": 60 },
      { "status": "pending", "count": 45 }
    ],
    "byTraining": [
      {
        "trainingId": "68e8cf7ebd79566ab35d1475",
        "trainingTitle": "Advanced Python Training",
        "count": 35
      }
    ],
    "byDate": [
      { "date": "2025-10-12", "count": 12 },
      { "date": "2025-10-11", "count": 8 }
    ],
    "recentApplications": [...]
  }
}
```

---

### 4. Update Training Application Status
**PUT** `/api/v1/admin/training-applications/applications/:applicationId/status`

**URL Parameters:**
- `applicationId`: Training application ID

**Request Body:**
```json
{
  "status": "approved",
  "notes": "Excellent trainer profile and experience",
  "feedback": "Strong background in the subject matter",
  "stage": "admin_review"
}
```

**Field Descriptions:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `status` | string | ✅ Yes | New status: `approved`, `rejected`, `hold`, `shortlisted`, `enrolled` |
| `notes` | string | ❌ No | Internal notes about the status change |
| `feedback` | string | ❌ No | Feedback that may be shared with the applicant |
| `stage` | string | ❌ No | Review stage: `admin_review`, `corporate_review`, `final_decision` (default: `admin_review`) |

**Response:**
```json
{
  "status": true,
  "message": "Training application status updated successfully",
  "data": {
    "application": {
      "_id": "68ea35aefe3c5ef8b1174304",
      "trainingId": "68e8cf7ebd79566ab35d1475",
      "trainingTitle": "Advanced Python Training",
      "status": "approved",
      "adminReview": {
        "reviewedBy": "68d16193b0ee798774ddc844",
        "reviewedAt": "2025-10-12T11:00:00.000Z",
        "status": "approved",
        "notes": "Excellent trainer profile and experience",
        "feedback": "Strong background in the subject matter"
      },
      ...
    }
  }
}
```

---

### 5. Bulk Update Training Application Status
**PUT** `/api/v1/admin/training-applications/applications/bulk/status`

**Request Body:**
```json
{
  "applicationIds": [
    "68ea35aefe3c5ef8b1174304",
    "68ea35aefe3c5ef8b1174305",
    "68ea35aefe3c5ef8b1174306"
  ],
  "status": "approved",
  "notes": "Batch approval - all candidates qualified",
  "feedback": "Selected for training program",
  "stage": "admin_review"
}
```

**Field Descriptions:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `applicationIds` | array | ✅ Yes | Array of application IDs (MongoDB ObjectIds) |
| `status` | string | ✅ Yes | New status for all applications |
| `notes` | string | ❌ No | Internal notes |
| `feedback` | string | ❌ No | Feedback for applicants |
| `stage` | string | ❌ No | Review stage (default: `admin_review`) |

**Response:**
```json
{
  "status": true,
  "message": "3 training application(s) updated successfully",
  "data": {
    "updatedCount": 3,
    "updatedApplicationIds": [
      "68ea35aefe3c5ef8b1174304",
      "68ea35aefe3c5ef8b1174305",
      "68ea35aefe3c5ef8b1174306"
    ]
  }
}
```

---

## Payload Examples

### Example 1: Approve Application
```json
{
  "status": "approved",
  "notes": "Excellent trainer profile and experience",
  "feedback": "Strong background in the subject matter. Welcome to the training program!",
  "stage": "admin_review"
}
```

### Example 2: Reject Application
```json
{
  "status": "rejected",
  "notes": "Does not meet minimum requirements",
  "feedback": "Insufficient teaching experience for this training program.",
  "stage": "admin_review"
}
```

### Example 3: Shortlist Application
```json
{
  "status": "shortlisted",
  "notes": "Moving to next round of evaluation",
  "feedback": "Good credentials, proceeding to corporate review",
  "stage": "admin_review"
}
```

### Example 4: Put Application On Hold
```json
{
  "status": "hold",
  "notes": "Pending verification of teaching credentials",
  "feedback": "Awaiting certificate verification",
  "stage": "admin_review"
}
```

### Example 5: Enroll Trainer
```json
{
  "status": "enrolled",
  "notes": "Trainer enrolled in the training program",
  "feedback": "Successfully onboarded. Training starts next week.",
  "stage": "final_decision"
}
```

### Example 6: Bulk Approve
```json
{
  "applicationIds": [
    "68ea35aefe3c5ef8b1174304",
    "68ea35aefe3c5ef8b1174305",
    "68ea35aefe3c5ef8b1174306"
  ],
  "status": "approved",
  "notes": "Batch approval - all candidates meet qualification standards",
  "feedback": "Congratulations! You have been selected for the training program.",
  "stage": "admin_review"
}
```

### Example 7: Bulk Reject
```json
{
  "applicationIds": [
    "68ea35aefe3c5ef8b1174307",
    "68ea35aefe3c5ef8b1174308"
  ],
  "status": "rejected",
  "notes": "Applications did not meet minimum criteria",
  "feedback": "Thank you for your interest. Unfortunately, we cannot proceed at this time."
}
```

---

## cURL Examples

### Get All Applications
```bash
curl 'http://localhost:8006/api/v1/admin/training-applications/applications?limit=20&page=1' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN'
```

### Get Applications by Status
```bash
curl 'http://localhost:8006/api/v1/admin/training-applications/applications?status=pending&limit=10' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN'
```

### Get Statistics
```bash
curl 'http://localhost:8006/api/v1/admin/training-applications/applications/stats' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN'
```

### Update Single Application (Approve)
```bash
curl 'http://localhost:8006/api/v1/admin/training-applications/applications/68ea35aefe3c5ef8b1174304/status' \
  -X 'PUT' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "status": "approved",
    "notes": "Excellent qualifications",
    "feedback": "Welcome to the training program",
    "stage": "admin_review"
  }'
```

### Update Single Application (Reject)
```bash
curl 'http://localhost:8006/api/v1/admin/training-applications/applications/68ea35aefe3c5ef8b1174305/status' \
  -X 'PUT' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "status": "rejected",
    "notes": "Insufficient experience",
    "feedback": "Thank you for your interest"
  }'
```

### Bulk Update (Approve Multiple)
```bash
curl 'http://localhost:8006/api/v1/admin/training-applications/applications/bulk/status' \
  -X 'PUT' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "applicationIds": [
      "68ea35aefe3c5ef8b1174304",
      "68ea35aefe3c5ef8b1174305",
      "68ea35aefe3c5ef8b1174306"
    ],
    "status": "approved",
    "notes": "Batch approval for qualified candidates",
    "feedback": "Congratulations on your selection!"
  }'
```

---

## Status Values

| Status | Description |
|--------|-------------|
| `pending` | Initial state when application is submitted |
| `approved` | Application approved by admin |
| `rejected` | Application rejected |
| `hold` | Application on hold (pending more information) |
| `shortlisted` | Candidate shortlisted for further review |
| `enrolled` | Trainer enrolled in the training program |
| `completed` | Training completed successfully |
| `dropped` | Trainer dropped out of the training |

---

## Stage Values

| Stage | Description |
|-------|-------------|
| `admin_review` | Application is being reviewed by admin |
| `corporate_review` | Application forwarded to corporate for review |
| `final_decision` | Final decision stage |

---

## Error Responses

### 401 Unauthorized - Admin Not Authenticated
```json
{
  "status": false,
  "message": "Admin not authenticated"
}
```

### 400 Bad Request - Invalid Status
```json
{
  "status": false,
  "message": "Invalid status. Must be one of: approved, rejected, hold, shortlisted, enrolled"
}
```

### 404 Not Found - Application Not Found
```json
{
  "status": false,
  "message": "Training application not found"
}
```

### 400 Bad Request - Invalid Application ID
```json
{
  "status": false,
  "message": "Invalid application ID"
}
```

---

## Notes

- All dates are in ISO 8601 format
- Authentication token must be valid and not expired
- Admin must have `application-management` feature permission
- Status history is automatically maintained for audit purposes
- AdminReview object is automatically populated when stage is `admin_review`
- Bulk operations skip invalid application IDs and continue with valid ones

---

**Last Updated:** October 12, 2025  
**API Version:** v1  
**Base URL:** `/api/v1/admin/training-applications`

