# Jobs & Trainings List APIs - Testing Guide

This document provides comprehensive cURL commands to test the Jobs and Trainings List APIs that can be accessed by both **Admin** and **Super Admin** based on their feature permissions.

**Base URL**: `http://localhost:8006/api/v1` (adjust port as needed)

---

## 🔐 **ACCESS CONTROL**

### **Who Can Access These APIs:**
- ✅ **Super Admin**: Has access to all features automatically
- ✅ **Regular Admin**: Can access if assigned the specific feature permission
- ❌ **Other Users**: Cannot access these admin-only APIs

### **Required Feature Permissions:**
- `job-management` - Required for Job List APIs
- `training-management` - Required for Training List APIs

---

## 💼 **1. JOB LIST MANAGEMENT APIs**

### **Get All Jobs List**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/list?page=1&limit=10&status=active&search=developer&sortBy=createdAt&sortOrder=desc&jobType=full-time&experienceLevel=mid-level&city=mumbai&state=maharashtra&modeOfWork=remote&genderPreference=Male&isWalkInInterview=false" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (`active`, `inactive`, `closed`)
- `search` (optional): Search in job title, description, location, city, state
- `sortBy` (optional): Sort field (`createdAt`, `updatedAt`, `jobTitle`, `experienceLevel`)
- `sortOrder` (optional): Sort order (`asc`, `desc`)
- `jobType` (optional): Filter by job type
- `experienceLevel` (optional): Filter by experience level
- `city` (optional): Filter by city
- `state` (optional): Filter by state
- `modeOfWork` (optional): Filter by work mode (`remote`, `hybrid`, `on-site`)
- `genderPreference` (optional): Filter by gender preference (`Male`, `Female`, `Others`)
- `isWalkInInterview` (optional): Filter by walk-in interview (`true`, `false`)

**Expected Response:**
```json
{
  "status": true,
  "message": "Jobs retrieved successfully",
  "data": {
    "jobs": [
      {
        "_id": "job_id_here",
        "jobTitle": "Senior Software Developer",
        "jobType": "full-time",
        "workingHours": "9 AM - 6 PM",
        "workingDays": "Monday to Friday",
        "isSundayWorking": false,
        "officeLocation": "Tech Park, Mumbai",
        "city": "Mumbai",
        "state": "Maharashtra",
        "pincode": "400001",
        "modeOfWork": "hybrid",
        "experienceLevel": "mid-level",
        "genderPreference": "Male",
        "minimumEducation": "Bachelor's Degree",
        "englishLevel": "Fluent",
        "regionalLanguageRequired": false,
        "preferredAgeRange": "25-35",
        "requiredSkills": [
          {
            "_id": "skill_id_here",
            "name": "JavaScript",
            "category": "Programming"
          }
        ],
        "twoWheelerMandatory": false,
        "jobDescription": "We are looking for a senior software developer...",
        "isWalkInInterview": false,
        "walkInDate": null,
        "walkInTime": null,
        "walkInAddress": null,
        "spocName": null,
        "spocNumber": null,
        "postedBy": {
          "_id": "corporate_id_here",
          "companyName": "Tech Corp",
          "contactPerson": "John Smith",
          "email": "hr@techcorp.com",
          "phoneNumber": "+91-9876543210"
        },
        "status": "active",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalJobs": 50,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    },
    "statistics": {
      "totalJobs": 50,
      "activeJobs": 45,
      "inactiveJobs": 3,
      "closedJobs": 2,
      "walkInJobs": 8
    }
  }
}
```

### **Get Job Details by ID**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/JOB_ID_HERE" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Job details retrieved successfully",
  "data": {
    "job": {
      "_id": "job_id_here",
      "jobTitle": "Senior Software Developer",
      "jobType": "full-time",
      "workingHours": "9 AM - 6 PM",
      "workingDays": "Monday to Friday",
      "isSundayWorking": false,
      "officeLocation": "Tech Park, Mumbai",
      "city": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400001",
      "modeOfWork": "hybrid",
      "experienceLevel": "mid-level",
      "genderPreference": "Male",
      "minimumEducation": "Bachelor's Degree",
      "englishLevel": "Fluent",
      "regionalLanguageRequired": false,
      "preferredAgeRange": "25-35",
      "requiredSkills": [
        {
          "_id": "skill_id_here",
          "name": "JavaScript",
          "category": "Programming",
          "description": "Programming language for web development"
        }
      ],
      "twoWheelerMandatory": false,
      "jobDescription": "We are looking for a senior software developer with 3+ years of experience...",
      "isWalkInInterview": false,
      "walkInDate": null,
      "walkInTime": null,
      "walkInAddress": null,
      "spocName": null,
      "spocNumber": null,
      "postedBy": {
        "_id": "corporate_id_here",
        "companyName": "Tech Corp",
        "contactPerson": "John Smith",
        "email": "hr@techcorp.com",
        "phoneNumber": "+91-9876543210",
        "address": "123 Tech Street, Mumbai",
        "website": "https://techcorp.com"
      },
      "status": "active",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

### **Get Jobs by Corporate**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/corporate/CORPORATE_ID_HERE?page=1&limit=10&status=active&search=developer" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status
- `search` (optional): Search in job title, description, location
- `sortBy` (optional): Sort field
- `sortOrder` (optional): Sort order

**Expected Response:**
```json
{
  "status": true,
  "message": "Corporate jobs retrieved successfully",
  "data": {
    "jobs": [
      {
        "_id": "job_id_here",
        "jobTitle": "Senior Software Developer",
        "jobType": "full-time",
        "status": "active",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "requiredSkills": [
          {
            "_id": "skill_id_here",
            "name": "JavaScript",
            "category": "Programming"
          }
        ]
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "totalJobs": 15,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### **Get Job Statistics**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/stats/overview" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Job statistics retrieved successfully",
  "data": {
    "overview": {
      "totalJobs": 150,
      "activeJobs": 120,
      "inactiveJobs": 20,
      "closedJobs": 10,
      "walkInJobs": 25,
      "remoteJobs": 45,
      "hybridJobs": 60,
      "onSiteJobs": 45
    },
    "topCities": [
      { "_id": "Mumbai", "count": 45 },
      { "_id": "Bangalore", "count": 35 },
      { "_id": "Delhi", "count": 25 }
    ],
    "experienceLevels": [
      { "_id": "entry-level", "count": 30 },
      { "_id": "mid-level", "count": 60 },
      { "_id": "senior-level", "count": 40 }
    ]
  }
}
```

---

## 🎓 **2. TRAINING LIST MANAGEMENT APIs**

### **Get All Trainings List**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/trainings/list?page=1&limit=10&status=active&search=javascript&sortBy=createdAt&sortOrder=desc&trainingMode=online&minimumExperience=beginner&subjectMatterExpertise=web%20development&travelRequired=false&studyMaterialsProvided=true&demoSessionBeforeConfirming=true" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (`active`, `inactive`, `closed`)
- `search` (optional): Search in title, description, subject matter expertise, qualifications
- `sortBy` (optional): Sort field (`createdAt`, `updatedAt`, `title`, `totalDurationDays`)
- `sortOrder` (optional): Sort order (`asc`, `desc`)
- `trainingMode` (optional): Filter by training mode
- `minimumExperience` (optional): Filter by minimum experience required
- `subjectMatterExpertise` (optional): Filter by subject matter expertise
- `travelRequired` (optional): Filter by travel requirement (`true`, `false`)
- `studyMaterialsProvided` (optional): Filter by study materials provided (`true`, `false`)
- `demoSessionBeforeConfirming` (optional): Filter by demo session requirement (`true`, `false`)

**Expected Response:**
```json
{
  "status": true,
  "message": "Trainings retrieved successfully",
  "data": {
    "trainings": [
      {
        "_id": "training_id_here",
        "title": "Complete JavaScript Development Course",
        "description": "Learn JavaScript from scratch to advanced level",
        "skills": [
          {
            "_id": "skill_id_here",
            "name": "JavaScript",
            "category": "Programming"
          }
        ],
        "trainingMode": "online",
        "sessionFrequency": "daily",
        "totalDurationDays": 30,
        "hoursPerDay": 2,
        "minimumExperience": "beginner",
        "subjectMatterExpertise": "web development",
        "qualificationsRequired": "Basic computer knowledge",
        "certificationUpload": "certificate_template.pdf",
        "sessionsExpected": 30,
        "travelRequired": false,
        "languagesFluent": ["English", "Hindi"],
        "participantsPerBatch": 25,
        "studyMaterialsProvided": true,
        "demoSessionBeforeConfirming": true,
        "recommendationsFromPastClients": true,
        "postedBy": {
          "_id": "corporate_id_here",
          "companyName": "EduTech Corp",
          "contactPerson": "Jane Doe",
          "email": "training@edutech.com",
          "phoneNumber": "+91-9876543210"
        },
        "status": "active",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalTrainings": 25,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    },
    "statistics": {
      "totalTrainings": 25,
      "activeTrainings": 20,
      "inactiveTrainings": 3,
      "closedTrainings": 2,
      "travelRequiredTrainings": 5,
      "materialsProvidedTrainings": 18,
      "demoSessionTrainings": 15
    }
  }
}
```

### **Get Training Details by ID**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/trainings/TRAINING_ID_HERE" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Training details retrieved successfully",
  "data": {
    "training": {
      "_id": "training_id_here",
      "title": "Complete JavaScript Development Course",
      "description": "Learn JavaScript from scratch to advanced level with hands-on projects",
      "skills": [
        {
          "_id": "skill_id_here",
          "name": "JavaScript",
          "category": "Programming",
          "description": "Programming language for web development"
        }
      ],
      "trainingMode": "online",
      "sessionFrequency": "daily",
      "totalDurationDays": 30,
      "hoursPerDay": 2,
      "minimumExperience": "beginner",
      "subjectMatterExpertise": "web development",
      "qualificationsRequired": "Basic computer knowledge and internet access",
      "certificationUpload": "certificate_template.pdf",
      "sessionsExpected": 30,
      "travelRequired": false,
      "languagesFluent": ["English", "Hindi"],
      "participantsPerBatch": 25,
      "studyMaterialsProvided": true,
      "demoSessionBeforeConfirming": true,
      "recommendationsFromPastClients": true,
      "postedBy": {
        "_id": "corporate_id_here",
        "companyName": "EduTech Corp",
        "contactPerson": "Jane Doe",
        "email": "training@edutech.com",
        "phoneNumber": "+91-9876543210",
        "address": "456 Education Street, Mumbai",
        "website": "https://edutech.com"
      },
      "status": "active",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

### **Get Trainings by Corporate**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/trainings/corporate/CORPORATE_ID_HERE?page=1&limit=10&status=active&search=javascript" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status
- `search` (optional): Search in title, description, subject matter expertise
- `sortBy` (optional): Sort field
- `sortOrder` (optional): Sort order

**Expected Response:**
```json
{
  "status": true,
  "message": "Corporate trainings retrieved successfully",
  "data": {
    "trainings": [
      {
        "_id": "training_id_here",
        "title": "Complete JavaScript Development Course",
        "description": "Learn JavaScript from scratch to advanced level",
        "status": "active",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "skills": [
          {
            "_id": "skill_id_here",
            "name": "JavaScript",
            "category": "Programming"
          }
        ]
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "totalTrainings": 12,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### **Get Training Statistics**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/trainings/stats/overview" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Training statistics retrieved successfully",
  "data": {
    "overview": {
      "totalTrainings": 75,
      "activeTrainings": 60,
      "inactiveTrainings": 10,
      "closedTrainings": 5,
      "travelRequiredTrainings": 15,
      "materialsProvidedTrainings": 55,
      "demoSessionTrainings": 40,
      "recommendationsTrainings": 35
    },
    "trainingModes": [
      { "_id": "online", "count": 45 },
      { "_id": "offline", "count": 20 },
      { "_id": "hybrid", "count": 10 }
    ],
    "experienceLevels": [
      { "_id": "beginner", "count": 30 },
      { "_id": "intermediate", "count": 25 },
      { "_id": "advanced", "count": 20 }
    ],
    "durationRanges": [
      { "_id": "1 week or less", "count": 15 },
      { "_id": "1 month or less", "count": 35 },
      { "_id": "3 months or less", "count": 20 },
      { "_id": "6 months or less", "count": 5 }
    ]
  }
}
```

---

## 🔧 **3. TESTING SCENARIOS**

### **Scenario 1: Basic List Retrieval**
```bash
# Get first page of active jobs
curl -X GET "http://localhost:8006/api/v1/admin/jobs/list?status=active&page=1&limit=5" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get first page of active trainings
curl -X GET "http://localhost:8006/api/v1/admin/trainings/list?status=active&page=1&limit=5" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Scenario 2: Search Functionality**
```bash
# Search for jobs containing "developer"
curl -X GET "http://localhost:8006/api/v1/admin/jobs/list?search=developer" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Search for trainings containing "javascript"
curl -X GET "http://localhost:8006/api/v1/admin/trainings/list?search=javascript" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Scenario 3: Filtering by Multiple Criteria**
```bash
# Get remote jobs in Mumbai
curl -X GET "http://localhost:8006/api/v1/admin/jobs/list?modeOfWork=remote&city=mumbai&status=active" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get online trainings for beginners
curl -X GET "http://localhost:8006/api/v1/admin/trainings/list?trainingMode=online&minimumExperience=beginner&status=active" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Scenario 4: Sorting and Pagination**
```bash
# Get jobs sorted by creation date (newest first)
curl -X GET "http://localhost:8006/api/v1/admin/jobs/list?sortBy=createdAt&sortOrder=desc&page=2&limit=10" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get trainings sorted by title (alphabetical)
curl -X GET "http://localhost:8006/api/v1/admin/trainings/list?sortBy=title&sortOrder=asc&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Scenario 5: Corporate-Specific Lists**
```bash
# Get all jobs posted by a specific corporate
curl -X GET "http://localhost:8006/api/v1/admin/jobs/corporate/CORPORATE_ID_HERE" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get all trainings posted by a specific corporate
curl -X GET "http://localhost:8006/api/v1/admin/trainings/corporate/CORPORATE_ID_HERE" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Scenario 6: Statistics and Analytics**
```bash
# Get comprehensive job statistics
curl -X GET "http://localhost:8006/api/v1/admin/jobs/stats/overview" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get comprehensive training statistics
curl -X GET "http://localhost:8006/api/v1/admin/trainings/stats/overview" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## 🚨 **4. ERROR HANDLING**

### **Invalid Job/Training ID**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/invalid_id" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Invalid job ID"
}
```

### **Job/Training Not Found**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Job not found"
}
```

### **Invalid Corporate ID**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/corporate/invalid_id" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Invalid corporate ID"
}
```

### **Unauthorized Access (No Token)**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/list"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "No credentials sent!"
}
```

### **Insufficient Permissions**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/list" \
  -H "Authorization: Bearer REGULAR_USER_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Access denied. Admin authentication required."
}
```

### **Feature Permission Required**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobs/list" \
  -H "Authorization: Bearer ADMIN_WITHOUT_JOB_MANAGEMENT_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Access denied. Required feature permission: job-management"
}
```

---

## 📊 **5. TESTING CHECKLIST**

### **Job List APIs Testing:**
- [ ] Get all jobs with default parameters
- [ ] Get jobs with pagination (page, limit)
- [ ] Filter jobs by status (active, inactive, closed)
- [ ] Search jobs by text (title, description, location)
- [ ] Filter jobs by job type
- [ ] Filter jobs by experience level
- [ ] Filter jobs by city and state
- [ ] Filter jobs by mode of work (remote, hybrid, on-site)
- [ ] Filter jobs by gender preference
- [ ] Filter jobs by walk-in interview requirement
- [ ] Sort jobs by different fields (createdAt, jobTitle, experienceLevel)
- [ ] Sort jobs in ascending and descending order
- [ ] Get job details by valid ID
- [ ] Get job details by invalid ID
- [ ] Get jobs by valid corporate ID
- [ ] Get jobs by invalid corporate ID
- [ ] Get job statistics overview

### **Training List APIs Testing:**
- [ ] Get all trainings with default parameters
- [ ] Get trainings with pagination (page, limit)
- [ ] Filter trainings by status (active, inactive, closed)
- [ ] Search trainings by text (title, description, expertise)
- [ ] Filter trainings by training mode
- [ ] Filter trainings by minimum experience
- [ ] Filter trainings by subject matter expertise
- [ ] Filter trainings by travel requirement
- [ ] Filter trainings by study materials provided
- [ ] Filter trainings by demo session requirement
- [ ] Sort trainings by different fields (createdAt, title, duration)
- [ ] Sort trainings in ascending and descending order
- [ ] Get training details by valid ID
- [ ] Get training details by invalid ID
- [ ] Get trainings by valid corporate ID
- [ ] Get trainings by invalid corporate ID
- [ ] Get training statistics overview

### **Authentication & Authorization Testing:**
- [ ] Access without token (should return 401)
- [ ] Access with invalid token (should return 401)
- [ ] Access with regular user token (should return 403)
- [ ] Access with admin token without required feature (should return 403)
- [ ] Access with super admin token (should work)
- [ ] Access with admin token with required feature (should work)

### **Edge Cases Testing:**
- [ ] Very large page numbers
- [ ] Very large limit values
- [ ] Empty search strings
- [ ] Special characters in search
- [ ] Invalid sort fields
- [ ] Invalid filter values
- [ ] Non-existent corporate IDs
- [ ] Deleted job/training IDs

---

## 🎯 **6. PERFORMANCE CONSIDERATIONS**

### **Pagination Best Practices:**
- Use reasonable page sizes (10-50 items per page)
- Implement proper indexing on frequently filtered fields
- Consider caching for frequently accessed data

### **Search Optimization:**
- Use text indexes for search functionality
- Implement search result ranking
- Consider implementing search suggestions

### **Statistics Caching:**
- Cache statistics data for better performance
- Update cache when data changes
- Consider real-time vs. periodic updates

---

## 🔍 **7. MONITORING & LOGGING**

### **Key Metrics to Monitor:**
- API response times
- Search query performance
- Filter usage patterns
- Error rates by endpoint
- Popular search terms
- Most accessed jobs/trainings

### **Logging Requirements:**
- Log all API access attempts
- Log search queries and filters
- Log error conditions
- Log performance metrics
- Log admin actions

---

## 📝 **8. NOTES**

- All timestamps are in ISO 8601 format
- All IDs are MongoDB ObjectIds
- Pagination is 1-indexed (page 1 is the first page)
- Search is case-insensitive
- All filter values should be URL-encoded when using cURL
- The APIs support both GET and POST methods for complex queries
- All responses include proper HTTP status codes
- Error messages are user-friendly and actionable

---

**Last Updated**: January 2024  
**Version**: 1.0  
**Maintainer**: Development Team
