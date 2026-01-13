# Corporate Application Status Management API

## 📋 Overview

This API allows **corporate users** to **review and update the status** of job and training applications. After admin approves an application, corporate can:
- ✅ **Accept** (shortlist/hire) the candidate
- ❌ **Reject** the candidate
- ⏸️ **Hold** the application for later review
- 📅 **Schedule Interview**

---

## 🔐 Authentication

All requests require corporate authentication:

```
Authorization: Bearer {corporate_token}
Content-Type: application/json
```

**Access Control:**
- ✅ Corporate users only
- ❌ Other roles cannot access

---

## 📡 API Endpoint

### Update Application Status

```
PATCH /api/v1/corporate/applications/:applicationId/status
```

**Path Parameters:**
- `applicationId` (string, required): The ID of the application to update

---

## 📥 Request Body

```json
{
  "status": "approved|rejected|hold",
  "notes": "Optional notes/comments",
  "feedback": "Optional feedback for candidate",
  "stage": "corporate_review"
}
```

### Parameters

| Field | Type | Required | Max Length | Description |
|-------|------|----------|------------|-------------|
| `status` | string | ✅ Yes | - | `approved`, `rejected`, or `hold` |
| `notes` | string | ❌ No | 1000 chars | Internal notes/comments (not visible to candidate) |
| `feedback` | string | ❌ No | 2000 chars | Feedback message for candidate |
| `stage` | string | ✅ Yes | - | Must be `corporate_review` |

### Valid Status Values

| Status | Description | When to Use |
|--------|-------------|-------------|
| `approved` | Application approved | Shortlist for interview, hire candidate |
| `rejected` | Application rejected | Not a good fit, skills don't match |
| `hold` | Application on hold | Need more time, waiting for approval |

---

## 📝 cURL Examples

### 1. Accept/Approve Application

**Use Case:** Shortlist candidate for next round or make hiring decision

```bash
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/corporate/applications/68e570be6df27552f0587385/status' \
  -H 'Accept: application/json' \
  -H 'Authorization: Bearer YOUR_CORPORATE_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "status": "approved",
    "notes": "Great candidate! Skills match perfectly with our requirements.",
    "feedback": "Congratulations! You have been shortlisted for the next round. Our HR team will contact you soon.",
    "stage": "corporate_review"
  }'
```

**Response:**
```json
{
  "status": true,
  "message": "Job application status updated successfully",
  "data": {
    "application": {
      "_id": "68e570be6df27552f0587385",
      "jobId": "68e56bdbcff2440353fd9825",
      "applicantId": "68d96af282671d37946be3e8",
      "applicantName": "John Doe",
      "applicantEmail": "john@example.com",
      "applicantPhone": "+919876543210",
      "applicantSkills": ["React", "Node.js", "MongoDB"],
      "applicantExperience": 5,
      "expectedCTC": 1200000,
      "status": "approved",
      "statusHistory": [
        {
          "status": "pending",
          "changedAt": "2025-10-07T19:57:50.058Z",
          "changedBy": "68d96af282671d37946be3e8",
          "stage": "admin_review"
        },
        {
          "status": "approved",
          "changedAt": "2025-10-08T20:15:30.123Z",
          "changedBy": "68379333d477d3eb3c1b41d5",
          "stage": "corporate_review",
          "notes": "Great candidate! Skills match perfectly with our requirements."
        }
      ],
      "corporateReview": {
        "reviewedBy": "68379333d477d3eb3c1b41d5",
        "reviewedAt": "2025-10-08T20:15:30.123Z",
        "status": "approved",
        "notes": "Great candidate! Skills match perfectly with our requirements.",
        "feedback": "Congratulations! You have been shortlisted for the next round. Our HR team will contact you soon."
      },
      "applicationDate": "2025-10-07T19:57:50.058Z"
    },
    "message": "Job application status updated to approved",
    "action": "status_updated"
  }
}
```

---

### 2. Reject Application

**Use Case:** Candidate doesn't meet requirements or not a good fit

```bash
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/corporate/applications/68e570be6df27552f0587385/status' \
  -H 'Accept: application/json' \
  -H 'Authorization: Bearer YOUR_CORPORATE_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "status": "rejected",
    "notes": "Skills do not match job requirements. Looking for 5+ years experience.",
    "feedback": "Thank you for your interest in this position. After careful consideration, we have decided to move forward with other candidates whose experience more closely matches our requirements.",
    "stage": "corporate_review"
  }'
```

**Response:**
```json
{
  "status": true,
  "message": "Job application status updated successfully",
  "data": {
    "application": {
      "_id": "68e570be6df27552f0587385",
      "jobId": "68e56bdbcff2440353fd9825",
      "applicantName": "John Doe",
      "status": "rejected",
      "corporateReview": {
        "reviewedBy": "68379333d477d3eb3c1b41d5",
        "reviewedAt": "2025-10-08T20:18:45.789Z",
        "status": "rejected",
        "notes": "Skills do not match job requirements. Looking for 5+ years experience.",
        "feedback": "Thank you for your interest in this position. After careful consideration, we have decided to move forward with other candidates whose experience more closely matches our requirements."
      }
    },
    "message": "Job application status updated to rejected",
    "action": "status_updated"
  }
}
```

---

### 3. Hold Application

**Use Case:** Need more time for decision or waiting for approvals

```bash
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/corporate/applications/68e570be6df27552f0587385/status' \
  -H 'Accept: application/json' \
  -H 'Authorization: Bearer YOUR_CORPORATE_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "status": "hold",
    "notes": "Need to discuss with hiring manager before making final decision. Budget approval pending.",
    "feedback": "Your application is currently under review. We will get back to you within 2-3 business days.",
    "stage": "corporate_review"
  }'
```

**Response:**
```json
{
  "status": true,
  "message": "Job application status updated successfully",
  "data": {
    "application": {
      "_id": "68e570be6df27552f0587385",
      "jobId": "68e56bdbcff2440353fd9825",
      "applicantName": "John Doe",
      "status": "hold",
      "corporateReview": {
        "reviewedBy": "68379333d477d3eb3c1b41d5",
        "reviewedAt": "2025-10-08T20:20:12.456Z",
        "status": "hold",
        "notes": "Need to discuss with hiring manager before making final decision. Budget approval pending.",
        "feedback": "Your application is currently under review. We will get back to you within 2-3 business days."
      }
    },
    "message": "Job application status updated to hold",
    "action": "status_updated"
  }
}
```

---

## 🔄 Application Status Flow

```
┌─────────────┐      ┌──────────────┐      ┌────────────────┐
│   Pending   │ ───> │   Approved   │ ───> │   Approved     │
│ (Admin      │      │  (Admin      │      │  (Corporate    │
│  Review)    │      │   Review)    │      │   Review)      │
└─────────────┘      └──────────────┘      └────────────────┘
                            │                       │
                            │                       ├──> Hired
                            │                       ├──> Interview
                            ↓                       └──> Rejected
                     ┌──────────┐
                     │   Hold   │
                     └──────────┘
```

### Stage Details

1. **Admin Review (admin_review)**
   - Admin reviews job seeker/trainer profile
   - Admin approves or rejects the applicant
   - Only approved applicants are visible to corporate

2. **Corporate Review (corporate_review)**
   - Corporate reviews approved applications
   - Corporate can accept, reject, or hold
   - This is where hiring decisions are made

3. **Final Decision**
   - Candidate is hired or rejected
   - Feedback is sent to candidate

---

## 📊 Status History Tracking

Every status change is automatically tracked in the `statusHistory` array with:
- Status changed to
- Timestamp
- Who made the change
- Stage (admin_review, corporate_review)
- Optional notes

**Example:**
```json
{
  "statusHistory": [
    {
      "status": "pending",
      "changedAt": "2025-10-07T19:57:50.058Z",
      "changedBy": "68d96af282671d37946be3e8",
      "stage": "admin_review"
    },
    {
      "status": "approved",
      "changedAt": "2025-10-07T20:30:15.234Z",
      "changedBy": "admin_id",
      "stage": "admin_review",
      "notes": "Profile verified, all documents approved"
    },
    {
      "status": "approved",
      "changedAt": "2025-10-08T20:15:30.123Z",
      "changedBy": "68379333d477d3eb3c1b41d5",
      "stage": "corporate_review",
      "notes": "Great candidate! Skills match perfectly."
    }
  ]
}
```

---

## ✅ Common Use Cases

| Scenario | Status | Notes Example | Feedback Example |
|----------|--------|---------------|------------------|
| **Shortlist for Technical Round** | `approved` | "Selected for technical interview" | "Congratulations! Please check your email for interview details." |
| **Shortlist for HR Round** | `approved` | "Technical round cleared, proceeding to HR" | "Great job! Our HR team will contact you soon." |
| **Experience Mismatch** | `rejected` | "Looking for 5+ years, candidate has 2 years" | "We are looking for candidates with more experience." |
| **Skills Don't Match** | `rejected` | "Required Java, candidate knows only Python" | "Your skillset doesn't match current requirements." |
| **Budget Approval Pending** | `hold` | "Waiting for budget approval from finance" | "Your application is under review. We'll update you soon." |
| **Need Manager Approval** | `hold` | "Need hiring manager's review" | "We're reviewing your application and will get back shortly." |
| **Multiple Good Candidates** | `hold` | "Comparing with other shortlisted candidates" | "You're in our shortlist. Final decision coming soon." |

---

## 🚨 Error Responses

### 400 - Bad Request
```json
{
  "status": false,
  "message": "Validation failed",
  "error": {
    "status": "status is required"
  }
}
```

### 401 - Unauthorized
```json
{
  "status": false,
  "message": "Authentication required"
}
```

### 404 - Not Found
```json
{
  "status": false,
  "message": "Application not found"
}
```

### 422 - Validation Error
```json
{
  "status": false,
  "message": "Validation failed",
  "error": "Invalid status value. Must be approved, rejected, or hold"
}
```

---

## 📌 Important Notes

1. **Admin Approval Required**
   - Corporate can only see applications that admin has already approved
   - If admin hasn't approved, application won't appear in corporate's list

2. **Status History**
   - All status changes are permanently logged
   - Cannot delete or modify history
   - Useful for audit trails and analytics

3. **Notes vs Feedback**
   - **Notes**: Internal comments, not visible to candidate
   - **Feedback**: Message sent to candidate, should be professional

4. **Stage Parameter**
   - Always use `corporate_review` for corporate actions
   - Using wrong stage may cause permission errors

5. **Character Limits**
   - Notes: Maximum 1000 characters
   - Feedback: Maximum 2000 characters

6. **Application Types**
   - Works for both **Job Applications** and **Training Applications**
   - Same endpoint, same parameters

---

## 🔗 Related APIs

### Get Applications List
```
GET /api/v1/corporate/applications/jobs/:jobId
GET /api/v1/corporate/applications/trainings/:trainingId
```

### View Candidate Details
```
GET /api/v1/corporate/jobseeker/:id
GET /api/v1/corporate/trainer/:id
```

### Bulk Status Update
```
PATCH /api/v1/corporate/applications/bulk-status
```

---

## 🎯 Best Practices

1. **Always Provide Feedback**
   - Candidates appreciate knowing why they were rejected
   - Helps maintain good employer brand

2. **Use Hold Status Wisely**
   - Don't keep candidates waiting too long
   - Update them regularly if on hold

3. **Be Professional**
   - Feedback is visible to candidates
   - Keep notes detailed but feedback professional

4. **Track Your Pipeline**
   - Use status history to analyze hiring trends
   - Monitor time-to-hire metrics

5. **Quick Turnaround**
   - Review applications promptly
   - Faster decisions = better candidate experience

---

## 📞 Support

For any issues or questions regarding this API, please contact the development team or raise an issue in the project repository.

---

**Last Updated:** October 8, 2025  
**API Version:** v1  
**Base URL:** `https://srv938709.hstgr.cloud/api/v1`

