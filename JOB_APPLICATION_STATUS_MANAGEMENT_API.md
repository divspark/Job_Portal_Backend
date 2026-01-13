# Job Application Status Management APIs

This document provides comprehensive information about the Job Application Status Management APIs for Admin and Super Admin users.

## Overview

The Job Application Status Management APIs allow Admin and Super Admin users to:
- **Accept** job applications
- **Reject** job applications  
- **Hold** job applications (with optional message/notes)
- **Shortlist** candidates
- **Schedule interviews**

These APIs support both single application updates and bulk operations.

---

## 🔐 Authentication & Authorization

**Required Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Access Control:**
- ✅ Admin
- ✅ Super Admin
- ❌ Other roles

---

## 📋 API Endpoints

### 1. Update Single Job Application Status

**Endpoint:** `PUT /api/v1/admin/job-applications/applications/:applicationId/status`

**Description:** Update the status of a single job application (Accept/Reject/Hold/Shortlist/Interview Scheduled)

#### Request Parameters

**Path Parameters:**
- `applicationId` (string, required): The ID of the job application to update

**Request Body:**
```json
{
  "status": "approved|rejected|hold|shortlisted|interview_scheduled",
  "notes": "string (optional)",
  "feedback": "string (optional)",
  "stage": "admin_review|corporate_review (optional, defaults to admin_review)"
}
```

#### Valid Status Values:
- `approved` - Application approved by admin
- `rejected` - Application rejected by admin
- `hold` - Application put on hold with message
- `shortlisted` - Candidate shortlisted for next round
- `interview_scheduled` - Interview scheduled for candidate

#### Example Request:
```bash
curl -X PUT "http://localhost:8006/api/v1/admin/job-applications/applications/64f8b1234567890abcdef123/status" \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "hold",
    "notes": "Candidate profile looks good but needs more experience in React",
    "feedback": "Please gain more experience in React.js and reapply",
    "stage": "admin_review"
  }'
```

#### Success Response:
```json
{
  "status": true,
  "data": {
    "application": {
      "_id": "64f8b1234567890abcdef123",
      "jobId": "64f8b1234567890abcdef456",
      "jobTitle": "Senior React Developer",
      "companyName": "Tech Corp",
      "applicantId": "64f8b1234567890abcdef789",
      "applicantName": "John Doe",
      "applicantEmail": "john.doe@email.com",
      "applicantPhone": "+1234567890",
      "applicantSkills": ["React", "JavaScript", "Node.js"],
      "applicantExperience": 5,
      "coverLetter": "I am passionate about React development...",
      "resume": "resume.pdf",
      "portfolio": "https://johndoe.dev",
      "expectedSalary": 80000,
      "salaryCurrency": "USD",
      "availabilityDate": "2024-02-01T00:00:00.000Z",
      "noticePeriod": 30,
      "source": "direct_application",
      "appliedBy": "64f8b1234567890abcdef789",
      "appliedByName": "John Doe",
      "applicationDate": "2024-01-15T10:30:00.000Z",
      "status": "hold",
      "statusHistory": [
        {
          "status": "pending",
          "changedAt": "2024-01-15T10:30:00.000Z",
          "changedBy": "64f8b1234567890abcdef789",
          "notes": "Application submitted",
          "stage": "application"
        },
        {
          "status": "hold",
          "changedAt": "2024-01-16T14:20:00.000Z",
          "changedBy": "64f8b1234567890abcdef000",
          "notes": "Candidate profile looks good but needs more experience in React",
          "stage": "admin_review"
        }
      ],
      "adminReview": {
        "reviewedBy": "64f8b1234567890abcdef000",
        "reviewedAt": "2024-01-16T14:20:00.000Z",
        "status": "hold",
        "notes": "Candidate profile looks good but needs more experience in React",
        "feedback": "Please gain more experience in React.js and reapply"
      },
      "corporateReview": null,
      "isActive": true,
      "isArchived": false,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-16T14:20:00.000Z"
    }
  },
  "message": "Job application hold successfully"
}
```

---

### 2. Bulk Update Job Application Statuses

**Endpoint:** `PUT /api/v1/admin/job-applications/applications/bulk/status`

**Description:** Update the status of multiple job applications in a single operation

#### Request Body:
```json
{
  "applicationIds": [
    "64f8b1234567890abcdef123",
    "64f8b1234567890abcdef124",
    "64f8b1234567890abcdef125"
  ],
  "status": "approved|rejected|hold|shortlisted|interview_scheduled",
  "notes": "string (optional)",
  "feedback": "string (optional)",
  "stage": "admin_review|corporate_review (optional, defaults to admin_review)"
}
```

#### Example Request:
```bash
curl -X PUT "http://localhost:8006/api/v1/admin/job-applications/applications/bulk/status" \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "applicationIds": [
      "64f8b1234567890abcdef123",
      "64f8b1234567890abcdef124"
    ],
    "status": "approved",
    "notes": "All candidates meet requirements",
    "feedback": "Congratulations! Your application has been approved.",
    "stage": "admin_review"
  }'
```

#### Success Response:
```json
{
  "status": true,
  "data": {
    "updatedCount": 2,
    "status": "approved"
  },
  "message": "2 job applications updated to approved successfully"
}
```

---

## 🔍 Use Cases

### 1. **Accepting Applications**
```json
{
  "status": "approved",
  "notes": "Candidate meets all requirements",
  "feedback": "Welcome to the team! We'll be in touch soon."
}
```

### 2. **Rejecting Applications**
```json
{
  "status": "rejected",
  "notes": "Experience level below requirements",
  "feedback": "Thank you for your interest. We encourage you to apply again when you have more experience."
}
```

### 3. **Holding Applications**
```json
{
  "status": "hold",
  "notes": "Good candidate, but position is on hold",
  "feedback": "We're impressed with your profile. The position is currently on hold, but we'll contact you when it opens up."
}
```

### 4. **Shortlisting Candidates**
```json
{
  "status": "shortlisted",
  "notes": "Candidate shortlisted for technical interview",
  "feedback": "Congratulations! You've been shortlisted. We'll schedule a technical interview soon."
}
```

### 5. **Scheduling Interviews**
```json
{
  "status": "interview_scheduled",
  "notes": "Technical interview scheduled for next week",
  "feedback": "Your technical interview has been scheduled. Details will be sent via email."
}
```

---

## ⚠️ Error Responses

### 400 Bad Request
```json
{
  "status": false,
  "message": "Invalid status. Must be one of: approved, rejected, hold, shortlisted, interview_scheduled"
}
```

### 401 Unauthorized
```json
{
  "status": false,
  "message": "Admin not authenticated"
}
```

### 404 Not Found
```json
{
  "status": false,
  "message": "Job application not found"
}
```

### 500 Internal Server Error
```json
{
  "status": false,
  "message": "Database error occurred"
}
```

---

## 📊 PowerShell Testing Examples

### Test Single Application Status Update
```powershell
# Update application to HOLD status
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/admin/job-applications/applications/64f8b1234567890abcdef123/status" -Method PUT -Headers @{"Authorization"="Bearer <admin_token>"; "Content-Type"="application/json"} -Body '{"status":"hold","notes":"Good candidate but position on hold","feedback":"We'll contact you when position opens up"}'
Write-Host "Status: $($response.status)"
Write-Host "Message: $($response.message)"
Write-Host "Application Status: $($response.data.application.status)"
```

### Test Bulk Status Update
```powershell
# Bulk approve multiple applications
$body = @{
    applicationIds = @("64f8b1234567890abcdef123", "64f8b1234567890abcdef124")
    status = "approved"
    notes = "All candidates approved"
    feedback = "Congratulations!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/admin/job-applications/applications/bulk/status" -Method PUT -Headers @{"Authorization"="Bearer <admin_token>"; "Content-Type"="application/json"} -Body $body
Write-Host "Updated Count: $($response.data.updatedCount)"
Write-Host "Status: $($response.data.status)"
```

---

## 🎯 Key Features

### ✅ **Status Management**
- Accept, reject, hold, shortlist, or schedule interviews
- Support for both single and bulk operations
- Comprehensive status history tracking

### ✅ **Message Support**
- Optional notes for internal tracking
- Optional feedback for candidates
- HOLD status with detailed messages

### ✅ **Audit Trail**
- Complete status history with timestamps
- Admin who made the change is recorded
- Stage tracking (admin_review vs corporate_review)

### ✅ **Flexible Operations**
- Single application updates
- Bulk operations for efficiency
- Validation of application IDs and status values

---

## 🔄 Workflow Integration

These APIs integrate with the existing job application workflow:

1. **Job Seeker applies** → Status: `pending`
2. **Admin reviews** → Status: `hold`, `approved`, `rejected`, `shortlisted`
3. **Interview scheduled** → Status: `interview_scheduled`
4. **Corporate review** → Status: `approved`, `rejected` (final decision)

The APIs support the complete approval flow with proper message handling for HOLD status and comprehensive status tracking throughout the process.
