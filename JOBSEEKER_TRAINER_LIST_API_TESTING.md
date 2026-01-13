# JobSeeker & Trainer List APIs - Testing Guide

This document provides comprehensive cURL commands to test the JobSeeker and Trainer List APIs that can be accessed by both **Admin** and **Super Admin** based on their feature permissions.

**Base URL**: `http://localhost:8006/api/v1` (adjust port as needed)

---

## 🔐 **ACCESS CONTROL**

### **Who Can Access These APIs:**
- ✅ **Super Admin**: Has access to all features automatically
- ✅ **Regular Admin**: Can access if assigned the specific feature permission
- ❌ **Other Users**: Cannot access these admin-only APIs

### **Required Feature Permissions:**
- `jobseeker-management` - Required for JobSeeker APIs
- `trainer-management` - Required for Trainer APIs

---

## 👥 **1. JOBSEEKER MANAGEMENT APIs**

### **Get All JobSeekers List**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?page=1&limit=10&status=active&search=john&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (`active`, `inactive`, `pending`, `blocked`)
- `search` (optional): Search in name and email
- `sortBy` (optional): Sort field (`createdAt`, `lastLoginAt`, `firstName`, `signupProgress`)
- `sortOrder` (optional): Sort order (`asc`, `desc`)
- `signupStage` (optional): Filter by signup stage (1-5)
- `isVerified` (optional): Filter by verification status (`true`, `false`)

**Expected Response:**
```json
{
  "status": true,
  "message": "Job seekers retrieved successfully",
  "data": {
    "jobSeekers": [
      {
        "_id": "jobseeker_id_here",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "profilePicture": "https://example.com/profile.jpg",
        "phone": {
          "number": "1234567890",
          "countryCode": "+1"
        },
        "about": "Experienced software developer...",
        "skills": ["JavaScript", "React", "Node.js"],
        "experienceDetails": [
          {
            "companyName": "Tech Corp",
            "employmentType": "full-time",
            "startDate": "2020-01",
            "endDate": "2023-12",
            "currentlyWorking": false,
            "_id": "..."
          }
        ],
        "education": [
          {
            "degree": "Bachelor of Computer Science",
            "institution": "University of Technology",
            "studyType": "Full-time",
            "startDate": "2016-09",
            "endDate": "2020-06",
            "_id": "..."
          }
        ],
        "certifications": [
          {
            "name": "AWS Certified Developer",
            "organization": "Amazon Web Services",
            "issueDate": "2023-01-15T00:00:00.000Z",
            "expiryDate": "2026-01-15T00:00:00.000Z",
            "_id": "..."
          }
        ],
        "signupProgress": 100,
        "completedStages": [1, 2, 3, 4, 5],
        "currentStage": 5,
        "status": "active",
        "isVerified": true,
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-20T15:45:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalJobSeekers": 47,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### **Get JobSeeker Statistics**
```bash
curl -X GET http://localhost:8006/api/v1/admin/jobseekers/stats \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Job seeker statistics retrieved successfully",
  "data": {
    "totalJobSeekers": 150,
    "activeJobSeekers": 120,
    "inactiveJobSeekers": 15,
    "pendingJobSeekers": 10,
    "blockedJobSeekers": 5,
    "verifiedJobSeekers": 135,
    "unverifiedJobSeekers": 15,
    "stageDistribution": {
      "stage1": 10,
      "stage2": 8,
      "stage3": 12,
      "stage4": 15,
      "stage5": 20,
      "completed": 85
    },
    "recentRegistrations": [
      {
        "_id": "new_jobseeker_id",
        "name": "Jane Smith",
        "email": "jane.smith@example.com",
        "signupProgress": 60,
        "currentStage": 3,
        "status": "pending",
        "isVerified": false,
        "createdAt": "2024-01-20T14:30:00.000Z"
      }
    ]
  }
}
```

### **Get Single JobSeeker Details**
```bash
curl -X GET http://localhost:8006/api/v1/admin/jobseekers/JOBSEEKER_ID_HERE \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Job seeker retrieved successfully",
  "data": {
    "_id": "jobseeker_id_here",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "profilePicture": "https://example.com/profile.jpg",
    "phone": {
      "number": "1234567890",
      "countryCode": "+1"
    },
    "about": "Experienced software developer with 5+ years...",
    "skills": ["JavaScript", "React", "Node.js", "Python"],
    "experienceDetails": [
      {
        "companyName": "Tech Corp",
        "employmentType": "full-time",
        "startDate": "2020-01",
        "endDate": "2023-12",
        "currentlyWorking": false,
        "_id": "..."
      }
    ],
    "education": [
      {
        "degree": "Bachelor of Science",
        "institution": "MIT",
        "studyType": "Full-time",
        "startDate": "2015-09",
        "endDate": "2019-06",
        "_id": "..."
      }
    ],
    "certifications": [
      {
        "name": "AWS Certified Developer",
        "organization": "Amazon Web Services",
        "issueDate": "2023-01-15T00:00:00.000Z",
        "expiryDate": "2026-01-15T00:00:00.000Z",
        "_id": "..."
      }
    ],
    "signupProgress": 100,
    "completedStages": [1, 2, 3, 4, 5],
    "currentStage": 5,
    "status": "active",
    "isVerified": true,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-20T15:45:00.000Z"
  }
}
```

---

## 🎓 **2. TRAINER MANAGEMENT APIs**

### **Get All Trainers List**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/trainers/list?page=1&limit=10&status=active&search=john&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (`active`, `inactive`, `pending`, `blocked`)
- `search` (optional): Search in name and email
- `sortBy` (optional): Sort field (`createdAt`, `lastLoginAt`, `name`, `signupProgress`)
- `sortOrder` (optional): Sort order (`asc`, `desc`)
- `signupStage` (optional): Filter by signup stage (1-4)
- `isVerified` (optional): Filter by verification status (`true`, `false`)
- `specialization` (optional): Filter by specialization

**Expected Response:**
```json
{
  "status": true,
  "message": "Trainers retrieved successfully",
  "data": {
    "trainers": [
      {
        "_id": "trainer_id_here",
        "name": "John Trainer",
        "email": "john.trainer@example.com",
        "profileImage": "https://example.com/trainer.jpg",
        "phoneNumber": "+1234567890",
        "currentAddress": "123 Main St, City, State",
        "permanentAddress": "456 Oak Ave, City, State",
        "resume": "https://example.com/resume.pdf",
        "latestQualification": "Master's in Computer Science",
        "qualificationDocuments": ["degree.pdf", "certificate.pdf"],
        "yearsOfExperience": 8,
        "signupProgress": 100,
        "completedStages": [1, 2, 3, 4],
        "currentStage": 4,
        "status": "active",
        "isVerified": true,
        "createdAt": "2024-01-10T09:15:00.000Z",
        "updatedAt": "2024-01-18T16:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalTrainers": 25,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### **Get Trainer Statistics**
```bash
curl -X GET http://localhost:8006/api/v1/admin/trainers/stats \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Trainer statistics retrieved successfully",
  "data": {
    "totalTrainers": 45,
    "activeTrainers": 35,
    "inactiveTrainers": 5,
    "pendingTrainers": 3,
    "blockedTrainers": 2,
    "verifiedTrainers": 40,
    "unverifiedTrainers": 5,
    "stageDistribution": {
      "stage1": 3,
      "stage2": 2,
      "stage3": 5,
      "stage4": 8,
      "completed": 27
    },
    "recentRegistrations": [
      {
        "_id": "new_trainer_id",
        "name": "Jane Trainer",
        "email": "jane.trainer@example.com",
        "signupProgress": 75,
        "currentStage": 3,
        "status": "pending",
        "isVerified": false,
        "createdAt": "2024-01-19T11:20:00.000Z"
      }
    ]
  }
}
```

### **Get Single Trainer Details**
```bash
curl -X GET http://localhost:8006/api/v1/admin/trainers/TRAINER_ID_HERE \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Trainer retrieved successfully",
  "data": {
    "_id": "trainer_id_here",
    "name": "John Trainer",
    "email": "john.trainer@example.com",
    "profileImage": "https://example.com/trainer.jpg",
    "phoneNumber": "+1234567890",
    "currentAddress": "123 Main St, City, State",
    "permanentAddress": "456 Oak Ave, City, State",
    "resume": "https://example.com/resume.pdf",
    "latestQualification": "Master's in Computer Science",
    "qualificationDocuments": ["degree.pdf", "certificate.pdf"],
    "yearsOfExperience": 8,
    "signupProgress": 100,
    "completedStages": [1, 2, 3, 4],
    "currentStage": 4,
    "status": "active",
    "isVerified": true,
    "createdAt": "2024-01-10T09:15:00.000Z",
    "updatedAt": "2024-01-18T16:30:00.000Z"
  }
}
```

---

## 🧪 **3. TESTING SCENARIOS**

### **Test 1: Super Admin Access (Should Work)**
```bash
# Login as Super Admin first
SUPER_ADMIN_TOKEN=$(curl -s -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@jobportal.com",
    "password": "superadmin123"
  }' | jq -r '.data.token')

# Test JobSeeker List (Super Admin has all features)
curl -X GET http://localhost:8006/api/v1/admin/jobseekers/list \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"

# Test Trainer List (Super Admin has all features)
curl -X GET http://localhost:8006/api/v1/admin/trainers/list \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

### **Test 2: Regular Admin with JobSeeker Permission (Should Work)**
```bash
# Login as Regular Admin with jobseeker-management feature
REGULAR_ADMIN_TOKEN=$(curl -s -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@jobportal.com",
    "password": "admin123"
  }' | jq -r '.data.token')

# Test JobSeeker List (Admin has jobseeker-management feature)
curl -X GET http://localhost:8006/api/v1/admin/jobseekers/list \
  -H "Authorization: Bearer $REGULAR_ADMIN_TOKEN"

# Test Trainer List (Admin does NOT have trainer-management feature)
curl -X GET http://localhost:8006/api/v1/admin/trainers/list \
  -H "Authorization: Bearer $REGULAR_ADMIN_TOKEN"
```

**Expected Response for Trainer List (Access Denied):**
```json
{
  "status": false,
  "message": "You do not have permission to access trainer management"
}
```

### **Test 3: No Token Provided (Should Fail)**
```bash
curl -X GET http://localhost:8006/api/v1/admin/jobseekers/list
```

**Expected Response:**
```json
{
  "status": false,
  "message": "No credentials sent!"
}
```

### **Test 4: Invalid Token (Should Fail)**
```bash
curl -X GET http://localhost:8006/api/v1/admin/jobseekers/list \
  -H "Authorization: Bearer INVALID_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Auth error!"
}
```

### **Test 5: Regular Admin without Required Feature (Should Fail)**
```bash
# Login as Regular Admin without jobseeker-management feature
curl -X GET http://localhost:8006/api/v1/admin/jobseekers/list \
  -H "Authorization: Bearer ADMIN_TOKEN_WITHOUT_FEATURE"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "You do not have permission to access job seeker management"
}
```

---

## 📊 **4. ADVANCED FILTERING EXAMPLES**

### **Filter JobSeekers by Status**
```bash
# Get only active job seekers
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?status=active" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get only pending job seekers
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?status=pending" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Filter by Signup Stage**
```bash
# Get job seekers at stage 1 (just started)
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?signupStage=1" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get job seekers at stage 5 (almost complete)
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?signupStage=5" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Search Functionality**
```bash
# Search by name
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?search=john" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Search by email
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?search=example.com" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Sorting Options**
```bash
# Sort by creation date (newest first)
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Sort by signup progress (highest first)
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?sortBy=signupProgress&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## 🔄 **5. COMPLETE WORKFLOW TESTING**

### **Step 1: Login as Super Admin**
```bash
SUPER_ADMIN_TOKEN=$(curl -s -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@jobportal.com",
    "password": "superadmin123"
  }' | jq -r '.data.token')

echo "Super Admin Token: $SUPER_ADMIN_TOKEN"
```

### **Step 2: Get JobSeeker Statistics**
```bash
curl -X GET http://localhost:8006/api/v1/admin/jobseekers/stats \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

### **Step 3: Get JobSeeker List with Filters**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/jobseekers/list?page=1&limit=5&status=active&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

### **Step 4: Get Trainer Statistics**
```bash
curl -X GET http://localhost:8006/api/v1/admin/trainers/stats \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

### **Step 5: Get Trainer List with Filters**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/trainers/list?page=1&limit=5&status=active&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

### **Step 6: Get Individual Details**
```bash
# Get specific job seeker details
curl -X GET http://localhost:8006/api/v1/admin/jobseekers/JOBSEEKER_ID_HERE \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"

# Get specific trainer details
curl -X GET http://localhost:8006/api/v1/admin/trainers/TRAINER_ID_HERE \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

---

## 🎯 **6. TESTING CHECKLIST**

### **JobSeeker APIs Testing**
- [ ] Get all job seekers list
- [ ] Filter by status (active, inactive, pending, blocked)
- [ ] Filter by signup stage (1-5)
- [ ] Filter by verification status
- [ ] Search by name and email
- [ ] Sort by different fields
- [ ] Pagination (page, limit)
- [ ] Get job seeker statistics
- [ ] Get single job seeker details
- [ ] Test access control (admin vs super admin)

### **Trainer APIs Testing**
- [ ] Get all trainers list
- [ ] Filter by status (active, inactive, pending, blocked)
- [ ] Filter by signup stage (1-4)
- [ ] Filter by verification status
- [ ] Search by name and email
- [ ] Sort by different fields
- [ ] Pagination (page, limit)
- [ ] Get trainer statistics
- [ ] Get single trainer details
- [ ] Test access control (admin vs super admin)

### **Security Testing**
- [ ] Test without authentication token
- [ ] Test with invalid token
- [ ] Test with expired token
- [ ] Test admin without required feature permissions
- [ ] Test cross-feature access (admin with jobseeker permission trying trainer APIs)

---

## 🚨 **7. IMPORTANT NOTES**

### **Access Control**
- ✅ **Super Admin**: Can access all APIs (has all features automatically)
- ✅ **Regular Admin**: Can access only if assigned the specific feature permission
- ❌ **Other Users**: Cannot access these admin-only APIs

### **Feature Permissions Required**
- `jobseeker-management` - Required for JobSeeker APIs
- `trainer-management` - Required for Trainer APIs

### **API Endpoints Summary**
- `GET /admin/jobseekers/list` - Get all job seekers with filtering and pagination
- `GET /admin/jobseekers/stats` - Get job seeker statistics
- `GET /admin/jobseekers/:id` - Get single job seeker details
- `GET /admin/trainers/list` - Get all trainers with filtering and pagination
- `GET /admin/trainers/stats` - Get trainer statistics
- `GET /admin/trainers/:id` - Get single trainer details

### **Response Format**
All APIs return standardized responses with:
- `status`: boolean indicating success/failure
- `message`: descriptive message
- `data`: actual response data or error details

**Happy Testing! 🚀**
