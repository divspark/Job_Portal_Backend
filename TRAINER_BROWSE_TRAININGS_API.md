# Trainer Browse Trainings API

## 📋 Overview

Trainers can browse and view training opportunities posted by corporate users. These are **authenticated APIs** specifically for trainers under the `/trainer` route.

---

## 🔐 Authentication

**Required Header:**
```
Authorization: Bearer {trainer_token}
```

---

## 📡 Trainer Training APIs

### 1. List All Active Trainings

**Endpoint:** `GET /api/v1/trainer/trainings`

**Authentication:** Required (Trainer token)

**Description:** Browse all active training opportunities with advanced filtering, search, and pagination.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | number | ❌ No | Page number (default: 1) |
| `limit` | number | ❌ No | Items per page (default: 10) |
| `search` | string | ❌ No | Search in title, description, qualifications |
| `trainingMode` | string | ❌ No | Filter by mode (Online, Offline, Hybrid) |
| `minimumExperience` | string | ❌ No | Filter by experience level |
| `skills` | string | ❌ No | Comma-separated skill IDs |
| `sortBy` | string | ❌ No | Sort field (default: createdAt) |
| `sortOrder` | string | ❌ No | asc or desc (default: desc) |

**Response:**
```json
{
  "status": true,
  "message": "Active trainings retrieved successfully",
  "data": {
    "trainings": [
      {
        "_id": "68e0c80c65d97a5085d40a02",
        "title": "Advanced Leadership Training",
        "description": "Comprehensive leadership development program for mid to senior level managers.",
        "trainingMode": "Online",
        "sessionFrequency": "Weekly",
        "totalDurationDays": 60,
        "hoursPerDay": 2,
        "minimumExperience": "5 years",
        "subjectMatterExpertise": "Leadership, Management, Team Building",
        "qualificationsRequired": "MBA or equivalent, prior training experience",
        "certificationUpload": "https://...",
        "sessionsExpected": 20,
        "certificationUploadRequired": true,
        "travelRequired": false,
        "languagesFluent": ["English", "Hindi"],
        "participantsPerBatch": 30,
        "studyMaterialsProvided": true,
        "demoSessionBeforeConfirming": true,
        "recommendationsFromPastClients": "Available upon request",
        "budgetPerSession": 5000,
        "status": "active",
        
        "company": {
          "companyName": "Tech Corp India",
          "companyLogo": "https://...",
          "companyWebsite": "https://techcorp.com",
          "companyEmail": "hr@techcorp.com"
        },
        
        "skillDetails": [
          {
            "_id": "skill_id_1",
            "name": "Leadership",
            "category": "Soft Skills"
          },
          {
            "_id": "skill_id_2",
            "name": "Communication",
            "category": "Soft Skills"
          }
        ],
        
        "createdAt": "2025-10-01T10:00:00.000Z",
        "updatedAt": "2025-10-01T10:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "total": 48,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

**cURL Example:**
```bash
# List all trainings (no filter)
curl 'https://srv938709.hstgr.cloud/api/v1/trainer/trainings?page=1&limit=10' \
  -H 'Authorization: Bearer {trainer_token}'

# Search trainings
curl 'https://srv938709.hstgr.cloud/api/v1/trainer/trainings?page=1&limit=10&search=leadership' \
  -H 'Authorization: Bearer {trainer_token}'

# Filter by training mode
curl 'https://srv938709.hstgr.cloud/api/v1/trainer/trainings?page=1&limit=10&trainingMode=Online' \
  -H 'Authorization: Bearer {trainer_token}'

# Filter by experience level
curl 'https://srv938709.hstgr.cloud/api/v1/trainer/trainings?page=1&limit=10&minimumExperience=5%20years' \
  -H 'Authorization: Bearer {trainer_token}'

# Filter by skills
curl 'https://srv938709.hstgr.cloud/api/v1/trainer/trainings?page=1&limit=10&skills=skill_id_1,skill_id_2' \
  -H 'Authorization: Bearer {trainer_token}'

# Sort by budget (highest first)
curl 'https://srv938709.hstgr.cloud/api/v1/trainer/trainings?page=1&limit=10&sortBy=budgetPerSession&sortOrder=desc' \
  -H 'Authorization: Bearer {trainer_token}'

# Combined filters
curl 'https://srv938709.hstgr.cloud/api/v1/trainer/trainings?page=1&limit=10&search=leadership&trainingMode=Online&sortBy=budgetPerSession&sortOrder=desc' \
  -H 'Authorization: Bearer {trainer_token}'
```

---

### 2. Get Training Details

**Endpoint:** `GET /api/v1/trainer/trainings/:id`

**Authentication:** Required (Trainer token)

**Description:** Get detailed information about a specific training.

**Path Parameters:**
- `id` (required) - Training ID

**Response:**
```json
{
  "status": true,
  "message": "Training details retrieved successfully",
  "data": {
    "_id": "68e0c80c65d97a5085d40a02",
    "title": "Advanced Leadership Training",
    "description": "Comprehensive leadership development program for mid to senior level managers. This program covers strategic thinking, team management, conflict resolution, and executive communication.",
    
    "trainingMode": "Online",
    "sessionFrequency": "Weekly",
    "totalDurationDays": 60,
    "hoursPerDay": 2,
    "minimumExperience": "5 years",
    "subjectMatterExpertise": "Leadership, Management, Team Building, Strategic Thinking",
    "qualificationsRequired": "MBA or equivalent, prior training experience in corporate settings",
    
    "certificationUpload": "https://example.com/certification-template.pdf",
    "sessionsExpected": 20,
    "certificationUploadRequired": true,
    "travelRequired": false,
    "languagesFluent": ["English", "Hindi"],
    "participantsPerBatch": 30,
    "studyMaterialsProvided": true,
    "demoSessionBeforeConfirming": true,
    "recommendationsFromPastClients": "5+ corporate clients with 4.8/5 average rating",
    
    "budgetPerSession": 5000,
    "status": "active",
    
    "company": {
      "companyName": "Tech Corp India",
      "companyLogo": "https://techcorp-logo.png",
      "companyWebsite": "https://techcorp.com",
      "companyEmail": "hr@techcorp.com"
    },
    
    "skillDetails": [
      {
        "_id": "skill_id_1",
        "name": "Leadership",
        "category": "Soft Skills",
        "description": "Leadership and management skills"
      },
      {
        "_id": "skill_id_2",
        "name": "Communication",
        "category": "Soft Skills",
        "description": "Business communication"
      }
    ],
    
    "createdAt": "2025-10-01T10:00:00.000Z",
    "updatedAt": "2025-10-01T10:00:00.000Z"
  }
}
```

**cURL Example:**
```bash
curl 'https://srv938709.hstgr.cloud/api/v1/trainer/trainings/68e0c80c65d97a5085d40a02' \
  -H 'Authorization: Bearer {trainer_token}'
```

---

## 🔍 Advanced Search & Filtering

### Search by Keywords
```bash
# Search in title, description, qualifications
GET /trainer/trainings?search=leadership

# Will match:
# - "Advanced Leadership Training"
# - "Leadership and Communication Skills"
# - "Requires leadership experience in qualifications"
```

### Filter by Training Mode
```bash
GET /trainer/trainings?trainingMode=Online    # Online only
GET /trainer/trainings?trainingMode=Offline   # In-person only
GET /trainer/trainings?trainingMode=Hybrid    # Both online and offline
```

### Filter by Experience Level
```bash
GET /trainer/trainings?minimumExperience=Fresher
GET /trainer/trainings?minimumExperience=2-5%20years
GET /trainer/trainings?minimumExperience=5+%20years
```

### Filter by Skills
```bash
# Single skill
GET /trainer/trainings?skills=skill_id_1

# Multiple skills (OR logic)
GET /trainer/trainings?skills=skill_id_1,skill_id_2,skill_id_3
```

### Sort Options
```bash
# Latest first (default)
GET /trainer/trainings?sortBy=createdAt&sortOrder=desc

# Highest budget first
GET /trainer/trainings?sortBy=budgetPerSession&sortOrder=desc

# Longest duration first
GET /trainer/trainings?sortBy=totalDurationDays&sortOrder=desc

# Alphabetical by title
GET /trainer/trainings?sortBy=title&sortOrder=asc
```

---

## 📊 Training Details Breakdown

### Key Information for Trainers

| Field | What It Tells You |
|-------|-------------------|
| `title` | Training program name |
| `description` | What the training is about |
| `trainingMode` | Online, Offline, or Hybrid |
| `sessionFrequency` | How often sessions occur (Daily, Weekly, etc.) |
| `totalDurationDays` | Total program duration |
| `hoursPerDay` | Hours per training session |
| `sessionsExpected` | Total number of sessions |
| `budgetPerSession` | Payment per session (₹) |

### Requirements to Check

| Field | Why It Matters |
|-------|----------------|
| `minimumExperience` | Do you meet experience requirements? |
| `subjectMatterExpertise` | Does your expertise match? |
| `qualificationsRequired` | Do you have required qualifications? |
| `languagesFluent` | Can you train in required languages? |
| `certificationUploadRequired` | Need to provide certificates? |
| `travelRequired` | Are you willing to travel? |

### Logistics & Support

| Field | Details |
|-------|---------|
| `participantsPerBatch` | Class size |
| `studyMaterialsProvided` | Materials provided or create your own? |
| `demoSessionBeforeConfirming` | Demo required before hire? |
| `recommendationsFromPastClients` | Company's past training feedback |

---

## 🎯 Complete Flow for Trainers

```
┌─────────────────────────────────────────────────────────┐
│ 1. Browse Trainings (Authenticated)                    │
│    GET /trainer/trainings?page=1&limit=10               │
│    ✅ View all active training opportunities            │
└────────────────────────┬────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 2. Search & Filter                                      │
│    GET /trainer/trainings?search=leadership&...         │
│    ✅ Find trainings matching your expertise            │
└────────────────────────┬────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 3. View Training Details                               │
│    GET /trainer/trainings/:id                           │
│    ✅ Get complete information about the training       │
└────────────────────────┬────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 4. Apply for Training (Auth Required)                  │
│    POST /applications/trainings/apply                   │
│    Authorization: Bearer {trainer_token}                │
│    ✅ Submit application with motivation letter         │
└────────────────────────┬────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 5. Track Application Status                            │
│    GET /applications/trainings/my-applications          │
│    ✅ Monitor application progress                      │
└─────────────────────────────────────────────────────────┘
```

---

## 📝 Complete cURL Examples

### Example 1: Browse All Trainings
```bash
curl 'https://srv938709.hstgr.cloud/api/v1/trainings?page=1&limit=10'
```

### Example 2: Search for Leadership Trainings
```bash
curl 'https://srv938709.hstgr.cloud/api/v1/trainings?page=1&limit=10&search=leadership'
```

### Example 3: Filter Online Trainings Only
```bash
curl 'https://srv938709.hstgr.cloud/api/v1/trainings?page=1&limit=10&trainingMode=Online'
```

### Example 4: High Budget Trainings (Sorted)
```bash
curl 'https://srv938709.hstgr.cloud/api/v1/trainings?page=1&limit=10&sortBy=budgetPerSession&sortOrder=desc'
```

### Example 5: View Specific Training Details
```bash
curl 'https://srv938709.hstgr.cloud/api/v1/trainings/68e0c80c65d97a5085d40a02'
```

### Example 6: Apply for Training (Authenticated)
```bash
curl -X POST 'https://srv938709.hstgr.cloud/api/v1/applications/trainings/apply' \
  -H 'Authorization: Bearer YOUR_TRAINER_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "trainingId": "68e0c80c65d97a5085d40a02",
    "motivationLetter": "I have 10+ years of experience in leadership training...",
    "teachingExperience": 10,
    "relevantExperience": 8
  }'
```

---

## 🔍 Search Tips

### 1. Broad Search
```bash
# Find all trainings related to "sales"
GET /trainings?search=sales

# Matches:
# - "Sales Training Program"
# - "Advanced Sales Techniques"
# - "Qualifications: Prior sales experience required"
```

### 2. Specific Search
```bash
# Find specific topics
GET /trainings?search=leadership+communication

# Better match for combined keywords
```

### 3. Location-Based
```bash
# Search for city/location if mentioned in description
GET /trainings?search=mumbai
```

### 4. Budget Range
```bash
# Sort by budget to find in your range
GET /trainings?sortBy=budgetPerSession&sortOrder=asc  # Lowest first
GET /trainings?sortBy=budgetPerSession&sortOrder=desc # Highest first
```

---

## 📊 Training Information Fields

### Basic Details
- `title` - Training program name
- `description` - Detailed program description
- `status` - Training status (only 'active' shown in public list)

### Format & Duration
- `trainingMode` - Online, Offline, or Hybrid
- `sessionFrequency` - Daily, Weekly, Monthly
- `totalDurationDays` - Total program duration
- `hoursPerDay` - Training hours per day
- `sessionsExpected` - Total number of sessions

### Requirements
- `minimumExperience` - Required experience level
- `subjectMatterExpertise` - Topics to be covered
- `qualificationsRequired` - Educational/certification requirements
- `languagesFluent` - Languages trainer must speak

### Logistics
- `participantsPerBatch` - Number of participants per batch
- `travelRequired` - Is travel needed?
- `studyMaterialsProvided` - Materials provided or trainer creates?
- `demoSessionBeforeConfirming` - Demo session required?

### Certification
- `certificationUpload` - Sample certification template
- `certificationUploadRequired` - Must provide certifications?

### Company Information
- `company.companyName` - Corporate name
- `company.companyLogo` - Company logo
- `company.companyWebsite` - Company website
- `company.companyEmail` - Contact email

### Compensation
- `budgetPerSession` - Payment per training session

### Skills Required
- `skillDetails` - Array of required skills with details

---

## 🎯 Decision Criteria for Trainers

Use this information to decide if a training is right for you:

### ✅ Check Before Applying:

1. **Experience Match**
   - Do you meet `minimumExperience` requirement?
   - Example: Training requires "5+ years", you have 10 years ✅

2. **Expertise Alignment**
   - Does `subjectMatterExpertise` match your skills?
   - Example: Training needs "Leadership", you have "Leadership Training" ✅

3. **Qualifications**
   - Do you have `qualificationsRequired`?
   - Example: "MBA required", you have MBA ✅

4. **Language Skills**
   - Can you train in `languagesFluent`?
   - Example: "English, Hindi", you speak both ✅

5. **Mode Preference**
   - Comfortable with `trainingMode`?
   - Example: "Online" - you have online training setup ✅

6. **Travel Availability**
   - If `travelRequired: true`, are you willing?

7. **Budget Acceptable**
   - Is `budgetPerSession` acceptable to you?

8. **Demo Session**
   - If `demoSessionBeforeConfirming: true`, are you prepared?

---

## 🚨 Common Issues

### Issue 1: No Trainings Showing
**Cause:** No active trainings available  
**Solution:** Corporate needs to post trainings and admin needs to approve them

### Issue 2: Training Details Not Loading
**Cause:** Invalid training ID or training not active  
**Solution:** Verify training ID from the list API

### Issue 3: Cannot Apply
**Possible Causes:**
- ❌ Trainer not logged in
- ❌ Trainer profile not approved
- ❌ Training is not active
- ❌ Already applied for this training

---

## 📌 Important Notes

1. **Public Browsing**
   - No authentication needed to browse trainings
   - Anyone can view active trainings

2. **Authentication for Application**
   - Must be logged in as trainer to apply
   - Trainer must be approved (status: active)

3. **Only Active Trainings**
   - Public API only shows trainings with `status: 'active'`
   - Pending/Inactive/Closed trainings are hidden

4. **Real-Time Data**
   - List updates when:
     - New trainings are posted and approved
     - Existing trainings are activated/deactivated
     - Trainings are closed

5. **Company Information**
   - Company details help you evaluate the opportunity
   - Check company reputation before applying

---

## 🔗 Related Documentation

- [Trainer Apply for Training API](TRAINER_APPLY_FOR_TRAINING_API.md)
- [Trainer Multi-Stage Signup](TRAINER_MULTISTAGE_SIGNUP_API.md)
- [Trainer Profile Edit API](TRAINER_PROFILE_EDIT_API.md)

---

## 📞 Support

For issues with training listing or details:
- Verify API endpoint is correct
- Check server is running
- Ensure training exists and is active
- Review server logs for errors

---

**Last Updated:** October 8, 2025  
**API Version:** v1  
**Base URL:** `https://srv938709.hstgr.cloud/api/v1`  
**Endpoints:**  
- `GET /trainings` (list)
- `GET /trainings/:id` (details)
- `GET /trainings/stats` (statistics)

