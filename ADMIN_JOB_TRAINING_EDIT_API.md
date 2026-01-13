# Admin Job & Training Edit APIs

## 📋 Overview

Admin users can edit and update any job or training in the system, regardless of who created it. This provides admin with full control over job postings and training programs.

---

## 🔐 Authentication

**Required:**
```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

**Access Control:**
- ✅ Admin with `job-management` feature permission (for jobs)
- ✅ Admin with `training-management` feature permission (for trainings)
- ✅ Super Admin (has all permissions)

---

## 📡 Job Edit APIs

### 1. Update Job (Full Update)

**Endpoint:** `PUT /api/v1/admin/jobs/:id`

**Description:** Update any field(s) of a job posting.

**Path Parameters:**
- `id` (required) - Job ID

**Request Body (All fields optional):**
```json
{
  "jobTitle": "Senior Full Stack Developer",
  "description": "Updated job description...",
  "employmentType": "Full-time",
  "experienceRequired": "5-7 years",
  "location": "Mumbai, India",
  "salaryRange": {
    "min": 1500000,
    "max": 2500000,
    "currency": "INR"
  },
  "requiredSkills": ["skill_id_1", "skill_id_2"],
  "responsibilities": ["Lead development team", "Architecture decisions"],
  "qualifications": ["Bachelor's in CS", "5+ years experience"],
  "benefits": ["Health insurance", "Stock options"],
  "numberOfOpenings": 3,
  "applicationDeadline": "2025-12-31",
  "status": "active"
}
```

**Response:**
```json
{
  "status": true,
  "message": "Job updated successfully",
  "data": {
    "_id": "68e6baf98ed33ef34c8a9073",
    "jobTitle": "Senior Full Stack Developer",
    "description": "Updated job description...",
    "status": "active",
    "postedBy": {...},
    "requiredSkills": [...],
    "createdAt": "...",
    "updatedAt": "2025-10-08T..."
  }
}
```

**cURL Example:**
```bash
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/admin/jobs/68e6baf98ed33ef34c8a9073' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "jobTitle": "Updated Job Title",
    "description": "Updated description",
    "numberOfOpenings": 5
  }'
```

---

### 2. Update Job Status

**Endpoint:** `PATCH /api/v1/admin/jobs/:id/status`

**Description:** Quickly change job status without updating other fields.

**Path Parameters:**
- `id` (required) - Job ID

**Request Body:**
```json
{
  "status": "active" // or "pending", "inactive", "closed"
}
```

**Valid Status Values:**
- `pending` - Awaiting approval
- `active` - Live and accepting applications
- `inactive` - Temporarily disabled
- `closed` - No longer accepting applications

**Response:**
```json
{
  "status": true,
  "message": "Job activated successfully",
  "data": {
    "_id": "68e6baf98ed33ef34c8a9073",
    "jobTitle": "Senior Full Stack Developer",
    "status": "active",
    "updatedAt": "2025-10-08T..."
  }
}
```

**cURL Examples:**

**Activate Job:**
```bash
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/admin/jobs/68e6baf98ed33ef34c8a9073/status' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{"status": "active"}'
```

**Close Job:**
```bash
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/admin/jobs/68e6baf98ed33ef34c8a9073/status' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{"status": "closed"}'
```

**Deactivate Job:**
```bash
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/admin/jobs/68e6baf98ed33ef34c8a9073/status' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{"status": "inactive"}'
```

---

## 📡 Training Edit APIs

### 3. Update Training (Full Update)

**Endpoint:** `PUT /api/v1/admin/trainings/:id`

**Description:** Update any field(s) of a training program.

**Path Parameters:**
- `id` (required) - Training ID

**Request Body (All fields optional):**
```json
{
  "title": "Advanced Leadership & Management",
  "description": "Updated training description...",
  "trainingMode": "Online",
  "sessionFrequency": "Weekly",
  "totalDurationDays": 60,
  "hoursPerDay": 3,
  "minimumExperience": "5 years",
  "subjectMatterExpertise": "Leadership, Management, Communication",
  "qualificationsRequired": "MBA or equivalent",
  "sessionsExpected": 20,
  "travelRequired": false,
  "languagesFluent": ["English", "Hindi"],
  "participantsPerBatch": 30,
  "studyMaterialsProvided": true,
  "demoSessionBeforeConfirming": true,
  "budgetPerSession": 6000,
  "status": "active"
}
```

**Response:**
```json
{
  "status": true,
  "message": "Training updated successfully",
  "data": {
    "_id": "68e0c80c65d97a5085d40a02",
    "title": "Advanced Leadership & Management",
    "description": "Updated training description...",
    "status": "active",
    "budgetPerSession": 6000,
    "postedBy": {...},
    "skills": [...],
    "createdAt": "...",
    "updatedAt": "2025-10-08T..."
  }
}
```

**cURL Example:**
```bash
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/admin/trainings/68e0c80c65d97a5085d40a02' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "title": "Updated Training Title",
    "budgetPerSession": 7000,
    "sessionsExpected": 25
  }'
```

---

### 4. Update Training Status

**Endpoint:** `PATCH /api/v1/admin/trainings/:id/status`

**Description:** Quickly change training status without updating other fields.

**Path Parameters:**
- `id` (required) - Training ID

**Request Body:**
```json
{
  "status": "active" // or "pending", "inactive", "closed"
}
```

**Valid Status Values:**
- `pending` - Awaiting approval
- `active` - Live and accepting applications
- `inactive` - Temporarily disabled
- `closed` - Program completed or cancelled

**Response:**
```json
{
  "status": true,
  "message": "Training activated successfully",
  "data": {
    "_id": "68e0c80c65d97a5085d40a02",
    "title": "Advanced Leadership Training",
    "status": "active",
    "updatedAt": "2025-10-08T..."
  }
}
```

**cURL Examples:**

**Activate Training:**
```bash
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/admin/trainings/68e0c80c65d97a5085d40a02/status' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{"status": "active"}'
```

**Close Training:**
```bash
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/admin/trainings/68e0c80c65d97a5085d40a02/status' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{"status": "closed"}'
```

---

## 🔄 Complete Admin Workflow

### Job Management Flow

```
1. View All Jobs
   GET /admin/jobs/list
   
2. View Job Details
   GET /admin/jobs/:id
   
3. Edit Job
   PUT /admin/jobs/:id
   { "jobTitle": "Updated Title", ... }
   
4. Change Status
   PATCH /admin/jobs/:id/status
   { "status": "active" }
```

### Training Management Flow

```
1. View All Trainings
   GET /admin/trainings/list
   
2. View Training Details
   GET /admin/trainings/:id
   
3. Edit Training
   PUT /admin/trainings/:id
   { "title": "Updated Title", ... }
   
4. Change Status
   PATCH /admin/trainings/:id/status
   { "status": "active" }
```

---

## 📊 Who Can Edit What

| Role | Can Edit Jobs? | Can Edit Trainings? | Endpoint Prefix |
|------|---------------|---------------------|-----------------|
| **Admin** | ✅ Any job | ✅ Any training | `/admin/jobs`, `/admin/trainings` |
| **Corporate** | ✅ Own jobs only | ✅ Own trainings only | `/corporate/job`, `/corporate/training` |
| **Recruiter** | ❌ No | ❌ No | - |
| **Trainer** | ❌ No | ❌ No | - |
| **Job Seeker** | ❌ No | ❌ No | - |

---

## 🎯 Common Use Cases

### Use Case 1: Approve Pending Job
```bash
# Change status from pending to active
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/admin/jobs/:id/status' \
  -H 'Authorization: Bearer {admin_token}' \
  --data-raw '{"status": "active"}'
```

### Use Case 2: Fix Job Details
```bash
# Correct job information
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/admin/jobs/:id' \
  -H 'Authorization: Bearer {admin_token}' \
  --data-raw '{
    "jobTitle": "Corrected Title",
    "salaryRange": {"min": 1000000, "max": 1500000},
    "numberOfOpenings": 2
  }'
```

### Use Case 3: Close Expired Job
```bash
# Mark job as closed
curl -X PATCH 'https://srv938709.hstgr.cloud/api/v1/admin/jobs/:id/status' \
  -H 'Authorization: Bearer {admin_token}' \
  --data-raw '{"status": "closed"}'
```

### Use Case 4: Update Training Budget
```bash
# Increase training budget
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/admin/trainings/:id' \
  -H 'Authorization: Bearer {admin_token}' \
  --data-raw '{
    "budgetPerSession": 10000,
    "sessionsExpected": 30
  }'
```

---

## 🚨 Error Responses

### 400 - Validation Error
```json
{
  "status": false,
  "message": "Invalid status. Must be pending, active, inactive, or closed"
}
```

### 401 - Unauthorized
```json
{
  "status": false,
  "message": "Admin authentication required"
}
```

### 403 - Permission Denied
```json
{
  "status": false,
  "message": "You do not have permission to access this feature"
}
```

### 404 - Not Found
```json
{
  "status": false,
  "message": "Job not found" // or "Training not found"
}
```

---

## ⚖️ Corporate vs Admin Edit

### Corporate Edit (Own Jobs/Trainings Only)

**Jobs:**
```
PUT /api/v1/corporate/job/:id
Authorization: Bearer {corporate_token}
```
- ✅ Can only edit jobs they created
- ❌ Cannot edit other corporates' jobs

**Trainings:**
```
PUT /api/v1/corporate/training/:id
Authorization: Bearer {corporate_token}
```
- ✅ Can only edit trainings they created
- ❌ Cannot edit other corporates' trainings

---

### Admin Edit (Any Job/Training)

**Jobs:**
```
PUT /api/v1/admin/jobs/:id
Authorization: Bearer {admin_token}
```
- ✅ Can edit ANY job in the system
- ✅ No ownership check

**Trainings:**
```
PUT /api/v1/admin/trainings/:id
Authorization: Bearer {admin_token}
```
- ✅ Can edit ANY training in the system
- ✅ No ownership check

---

## 📋 Editable Fields

### Job Fields

| Field | Type | Description |
|-------|------|-------------|
| `jobTitle` | string | Job position title |
| `description` | string | Detailed job description |
| `employmentType` | string | Full-time, Part-time, Contract, Internship |
| `experienceRequired` | string | Required experience level |
| `location` | string | Job location |
| `salaryRange` | object | Min, max, currency |
| `requiredSkills` | array | Skill IDs required |
| `responsibilities` | array | Job responsibilities |
| `qualifications` | array | Required qualifications |
| `benefits` | array | Job benefits |
| `numberOfOpenings` | number | Number of positions |
| `applicationDeadline` | date | Last date to apply |
| `status` | string | pending, active, inactive, closed |

### Training Fields

| Field | Type | Description |
|-------|------|-------------|
| `title` | string | Training program title |
| `description` | string | Detailed program description |
| `trainingMode` | string | Online, Offline, Hybrid |
| `sessionFrequency` | string | Daily, Weekly, Monthly |
| `totalDurationDays` | number | Total program duration |
| `hoursPerDay` | number | Hours per session |
| `minimumExperience` | string | Required experience level |
| `subjectMatterExpertise` | string | Topics covered |
| `qualificationsRequired` | string | Required qualifications |
| `sessionsExpected` | number | Total number of sessions |
| `travelRequired` | boolean | Travel needed? |
| `languagesFluent` | array | Required languages |
| `participantsPerBatch` | number | Batch size |
| `studyMaterialsProvided` | boolean | Materials provided? |
| `demoSessionBeforeConfirming` | boolean | Demo required? |
| `budgetPerSession` | number | Payment per session |
| `status` | string | pending, active, inactive, closed |

---

## 🎯 Best Practices

### 1. Partial Updates
```json
// Only update specific fields
{
  "jobTitle": "New Title",
  "numberOfOpenings": 3
}
// Other fields remain unchanged
```

### 2. Status Management
```bash
# Use PATCH for status-only updates (faster)
PATCH /admin/jobs/:id/status

# Use PUT for full updates including status
PUT /admin/jobs/:id
```

### 3. Validation
- All updates go through model validation
- Invalid data returns 400 error
- Use appropriate data types

---

## 📌 Important Notes

1. **Admin Override**
   - Admin can edit any job/training
   - No ownership verification
   - Use with caution

2. **Status Changes**
   - Changing to `active` makes it visible publicly
   - Changing to `closed` stops new applications
   - Changing to `inactive` hides from public view

3. **Corporate Ownership**
   - `postedBy` field doesn't change
   - Original creator remains the same
   - Corporate still owns the job/training

4. **Applications Not Affected**
   - Existing applications remain
   - Status changes don't delete applications
   - Closed jobs/trainings keep application history

5. **Timestamps**
   - `updatedAt` automatically updated
   - `createdAt` never changes

---

## ✅ Complete API Summary

### Admin Job APIs
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/admin/jobs/list` | List all jobs |
| GET | `/admin/jobs/:id` | View job details |
| **PUT** | `/admin/jobs/:id` | **Edit job** (NEW) |
| **PATCH** | `/admin/jobs/:id/status` | **Update status** (NEW) |

### Admin Training APIs
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/admin/trainings/list` | List all trainings |
| GET | `/admin/trainings/:id` | View training details |
| **PUT** | `/admin/trainings/:id` | **Edit training** (NEW) |
| **PATCH** | `/admin/trainings/:id/status` | **Update status** (NEW) |

### Corporate Job APIs
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/corporate/job` | Create job |
| GET | `/corporate/job` | List own jobs |
| GET | `/corporate/job/:id` | View job details |
| PUT | `/corporate/job/:id` | Edit own job |

### Corporate Training APIs
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/corporate/training` | Create training |
| GET | `/corporate/training` | List own trainings |
| GET | `/corporate/training/:id` | View training details |
| PUT | `/corporate/training/:id` | Edit own training |

---

## 🔗 Related Documentation

- [Admin Jobs List API](JOBS_TRAININGS_LIST_API_TESTING.md)
- [Corporate Job Management](README.md#corporate-job-endpoints)
- [Approval Management](APPROVAL_MANAGEMENT_API_TESTING.md)

---

**Last Updated:** October 8, 2025  
**API Version:** v1  
**Base URL:** `https://srv938709.hstgr.cloud/api/v1`  
**New Endpoints:**
- `PUT /admin/jobs/:id`
- `PATCH /admin/jobs/:id/status`
- `PUT /admin/trainings/:id`
- `PATCH /admin/trainings/:id/status`

