# 📋 **CORPORATE & RECRUITER LIST MANAGEMENT API TESTING**

## 🔐 **Access Control**
- **Authentication**: Admin/Super Admin JWT Token required
- **Feature Permissions**: 
  - Corporate List: `corporate-management` feature required
  - Recruiter List: `recruiter-management` feature required
- **User Types**: Admin, Super Admin

---

## 🚀 **TRAINING API ENHANCEMENTS**

### **✅ Enhanced Features Added**
Both Corporate and Recruiter Training APIs have been enhanced with comprehensive pagination and filtering capabilities.

#### **Enhanced Features:**
- ✅ **Pagination**: Page-based navigation with metadata
- ✅ **Advanced Filtering**: Multiple filter options
- ✅ **Search Functionality**: Search across multiple fields
- ✅ **Flexible Sorting**: Sort by any field
- ✅ **Detailed Response**: Structured data with pagination info

### **APIs Enhanced:**
1. **Corporate Training API**: `GET /api/v1/corporate/training`
2. **Recruiter Training API**: `GET /api/v1/recruiter/training`

---

## 📊 **CORPORATE LIST MANAGEMENT APIs**

### **1. Get All Corporates/Companies**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json"
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `status`: Filter by status (`active`, `inactive`)
- `verification`: Filter by verification (`verified`, `unverified`)
- `industry`: Filter by industry (regex match)
- `companySize`: Filter by company size (regex match)
- `location`: Filter by location (regex match)
- `search`: Search across company name, email, industry, location, description
- `sortBy`: Sort field (default: `createdAt`)
- `sortOrder`: Sort direction (`asc`, `desc`)

**Example with Filters:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates?page=1&limit=10&status=active&verification=verified&industry=technology&search=tech" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Corporates retrieved successfully",
  "data": {
    "corporates": [
      {
        "_id": "68d1234567890abcdef12345",
        "companyName": "Tech Corp",
        "email": "contact@techcorp.com",
        "industry": "Technology",
        "companySize": "50-200",
        "location": "San Francisco, CA",
        "website": "https://techcorp.com",
        "description": "Leading technology company",
        "isActive": true,
        "isVerified": true,
        "status": "active",
        "verificationStatus": "verified",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z",
        "createdBy": {
          "_id": "68d1234567890abcdef12346",
          "firstName": "John",
          "lastName": "Doe",
          "email": "john@techcorp.com"
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "total": 50,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### **2. Get Corporate Details**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates/68d1234567890abcdef12345" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Corporate details retrieved successfully",
  "data": {
    "corporate": {
      "_id": "68d1234567890abcdef12345",
      "companyName": "Tech Corp",
      "email": "contact@techcorp.com",
      "industry": "Technology",
      "companySize": "50-200",
      "location": "San Francisco, CA",
      "website": "https://techcorp.com",
      "description": "Leading technology company",
      "isActive": true,
      "isVerified": true,
      "status": "active",
      "verificationStatus": "verified",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z",
      "createdBy": {
        "_id": "68d1234567890abcdef12346",
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@techcorp.com"
      }
    }
  }
}
```

### **3. Get Corporate Statistics**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates/stats" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Corporate statistics retrieved successfully",
  "data": {
    "statistics": {
      "total": 150,
      "active": 120,
      "inactive": 30,
      "verified": 100,
      "unverified": 50,
      "byIndustry": [
        {
          "industry": "Technology",
          "count": 45
        },
        {
          "industry": "Healthcare",
          "count": 30
        }
      ],
      "byCompanySize": [
        {
          "companySize": "50-200",
          "count": 60
        },
        {
          "companySize": "200-1000",
          "count": 40
        }
      ],
      "byLocation": [
        {
          "location": "San Francisco, CA",
          "count": 25
        },
        {
          "location": "New York, NY",
          "count": 20
        }
      ]
    }
  }
}
```

---

## 👥 **RECRUITER LIST MANAGEMENT APIs**

### **1. Get All Recruiters**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json"
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `status`: Filter by status (`active`, `inactive`)
- `verification`: Filter by verification (`verified`, `unverified`)
- `experience`: Filter by experience (regex match)
- `location`: Filter by location (regex match)
- `search`: Search across name, email, company, experience, location, specializations
- `sortBy`: Sort field (default: `createdAt`)
- `sortOrder`: Sort direction (`asc`, `desc`)

**Example with Filters:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters?page=1&limit=10&status=active&verification=verified&experience=senior&search=tech" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Recruiters retrieved successfully",
  "data": {
    "recruiters": [
      {
        "_id": "68d1234567890abcdef12345",
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane@recruiting.com",
        "company": "Tech Recruiters Inc",
        "experience": "5+ years",
        "location": "New York, NY",
        "specializations": ["Technology", "Software Development"],
        "isActive": true,
        "isVerified": true,
        "status": "active",
        "verificationStatus": "verified",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z",
        "createdBy": {
          "_id": "68d1234567890abcdef12346",
          "firstName": "Admin",
          "lastName": "User",
          "email": "admin@jobportal.com"
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 8,
      "total": 75,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### **2. Get Recruiter Details**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters/68d1234567890abcdef12345" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Recruiter details retrieved successfully",
  "data": {
    "recruiter": {
      "_id": "68d1234567890abcdef12345",
      "firstName": "Jane",
      "lastName": "Smith",
      "email": "jane@recruiting.com",
      "company": "Tech Recruiters Inc",
      "experience": "5+ years",
      "location": "New York, NY",
      "specializations": ["Technology", "Software Development"],
      "isActive": true,
      "isVerified": true,
      "status": "active",
      "verificationStatus": "verified",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z",
      "createdBy": {
        "_id": "68d1234567890abcdef12346",
        "firstName": "Admin",
        "lastName": "User",
        "email": "admin@jobportal.com"
      }
    }
  }
}
```

### **3. Get Recruiter Statistics**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters/stats" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Recruiter statistics retrieved successfully",
  "data": {
    "statistics": {
      "total": 75,
      "active": 60,
      "inactive": 15,
      "verified": 50,
      "unverified": 25,
      "byExperience": [
        {
          "experience": "5+ years",
          "count": 30
        },
        {
          "experience": "3-5 years",
          "count": 25
        }
      ],
      "byCompany": [
        {
          "company": "Tech Recruiters Inc",
          "count": 10
        },
        {
          "company": "Global Staffing",
          "count": 8
        }
      ],
      "byLocation": [
        {
          "location": "New York, NY",
          "count": 15
        },
        {
          "location": "San Francisco, CA",
          "count": 12
        }
      ],
      "bySpecialization": [
        {
          "specialization": "Technology",
          "count": 35
        },
        {
          "specialization": "Software Development",
          "count": 20
        }
      ]
    }
  }
}
```

---

## 🎓 **CORPORATE TRAINING API**

### **Enhanced Training List with Pagination & Filtering**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training" \
  -H "Authorization: Bearer CORPORATE_TOKEN" \
  -H "Content-Type: application/json"
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search in title, description, and qualifications
- `trainingMode`: Filter by training mode (Online, Offline, Hybrid)
- `minimumExperience`: Filter by experience level (Fresher, 1-2 years, 2-5 years, 5+ years)
- `status`: Filter by status (active, inactive, draft)
- `sortBy`: Sort field (default: createdAt)
- `sortOrder`: Sort direction (asc/desc, default: desc)

**Example with Filters:**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training?page=1&limit=10&trainingMode=Online&status=active&search=javascript" \
  -H "Authorization: Bearer CORPORATE_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Trainings retrieved successfully",
  "data": {
    "trainings": [
      {
        "_id": "68d1234567890abcdef12345",
        "title": "Full Stack Web Development Bootcamp",
        "description": "Comprehensive training program covering modern web development technologies",
        "trainingMode": "Online",
        "sessionFrequency": "Daily",
        "totalDurationDays": 90,
        "hoursPerDay": 4,
        "minimumExperience": "Fresher",
        "subjectMatterExpertise": "Intermediate",
        "participantsPerBatch": 25,
        "status": "active",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z",
        "skillDetails": [
          {
            "_id": "68d1234567890abcdef12346",
            "name": "JavaScript"
          },
          {
            "_id": "68d1234567890abcdef12347",
            "name": "React"
          }
        ]
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "total": 50,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

---

## 🎯 **RECRUITER TRAINING API**

### **Enhanced Training List with Pagination & Filtering**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training" \
  -H "Authorization: Bearer RECRUITER_TOKEN" \
  -H "Content-Type: application/json"
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search in title, description, and qualifications
- `trainingMode`: Filter by training mode (Online, Offline, Hybrid)
- `minimumExperience`: Filter by experience level (Fresher, 1-2 years, 2-5 years, 5+ years)
- `skills`: Comma-separated skill IDs for filtering
- `sortBy`: Sort field (default: createdAt)
- `sortOrder`: Sort direction (asc/desc, default: desc)

**Example with Filters:**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training?page=1&limit=10&trainingMode=Online&minimumExperience=Fresher&search=javascript" \
  -H "Authorization: Bearer RECRUITER_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Active trainings retrieved successfully",
  "data": {
    "trainings": [
      {
        "_id": "68d1234567890abcdef12345",
        "title": "Full Stack Web Development Bootcamp",
        "description": "Comprehensive training program covering modern web development technologies",
        "trainingMode": "Online",
        "sessionFrequency": "Daily",
        "totalDurationDays": 90,
        "hoursPerDay": 4,
        "minimumExperience": "Fresher",
        "subjectMatterExpertise": "Intermediate",
        "qualificationsRequired": "Bachelor's degree in Computer Science",
        "sessionsExpected": 60,
        "travelRequired": false,
        "languagesFluent": ["English", "Hindi"],
        "participantsPerBatch": 25,
        "studyMaterialsProvided": true,
        "demoSessionBeforeConfirming": true,
        "createdAt": "2024-01-15T10:30:00.000Z",
        "skillDetails": [
          {
            "_id": "68d1234567890abcdef12346",
            "name": "JavaScript"
          },
          {
            "_id": "68d1234567890abcdef12347",
            "name": "React"
          }
        ],
        "companyDetails": {
          "companyName": "Tech Corp",
          "companyLogo": "logo-url",
          "companyWebsite": "https://techcorp.com"
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "total": 50,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

---

## 🔍 **TESTING SCENARIOS**

### **Corporate List Testing:**

#### **1. Basic List Retrieval:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **2. Filter by Status:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates?status=active" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **3. Filter by Verification:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates?verification=verified" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **4. Search Functionality:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates?search=tech" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **5. Industry Filter:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates?industry=technology" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **6. Location Filter:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates?location=california" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **7. Pagination:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates?page=2&limit=5" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **8. Sorting:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates?sortBy=companyName&sortOrder=asc" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Corporate Training API Testing:**

#### **1. Basic Training List:**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training?page=1&limit=5" \
  -H "Authorization: Bearer CORPORATE_TOKEN"
```

#### **2. Filter by Training Mode:**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training?trainingMode=Online" \
  -H "Authorization: Bearer CORPORATE_TOKEN"
```

#### **3. Filter by Status:**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training?status=active" \
  -H "Authorization: Bearer CORPORATE_TOKEN"
```

#### **4. Search Functionality:**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training?search=web development" \
  -H "Authorization: Bearer CORPORATE_TOKEN"
```

#### **5. Experience Level Filter:**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training?minimumExperience=Fresher" \
  -H "Authorization: Bearer CORPORATE_TOKEN"
```

#### **6. Pagination:**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training?page=2&limit=5" \
  -H "Authorization: Bearer CORPORATE_TOKEN"
```

#### **7. Sorting:**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training?sortBy=title&sortOrder=asc" \
  -H "Authorization: Bearer CORPORATE_TOKEN"
```

#### **8. Combined Filters:**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/training?page=1&limit=10&trainingMode=Online&status=active&search=javascript&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer CORPORATE_TOKEN"
```

### **Recruiter Training API Testing:**

#### **1. Basic Training List:**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training?page=1&limit=5" \
  -H "Authorization: Bearer RECRUITER_TOKEN"
```

#### **2. Filter by Training Mode:**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training?trainingMode=Online" \
  -H "Authorization: Bearer RECRUITER_TOKEN"
```

#### **3. Filter by Experience Level:**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training?minimumExperience=Fresher" \
  -H "Authorization: Bearer RECRUITER_TOKEN"
```

#### **4. Search Functionality:**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training?search=web development" \
  -H "Authorization: Bearer RECRUITER_TOKEN"
```

#### **5. Skills Filter:**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training?skills=skillId1,skillId2" \
  -H "Authorization: Bearer RECRUITER_TOKEN"
```

#### **6. Pagination:**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training?page=2&limit=5" \
  -H "Authorization: Bearer RECRUITER_TOKEN"
```

#### **7. Sorting:**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training?sortBy=title&sortOrder=asc" \
  -H "Authorization: Bearer RECRUITER_TOKEN"
```

#### **8. Combined Filters:**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/training?page=1&limit=10&trainingMode=Online&minimumExperience=Fresher&search=javascript&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer RECRUITER_TOKEN"
```

### **Recruiter List Testing:**

#### **1. Basic List Retrieval:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **2. Filter by Status:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters?status=active" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **3. Filter by Verification:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters?verification=verified" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **4. Search Functionality:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters?search=senior" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **5. Experience Filter:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters?experience=5+ years" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **6. Location Filter:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters?location=new york" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **7. Pagination:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters?page=2&limit=5" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### **8. Sorting:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/recruiters?sortBy=firstName&sortOrder=asc" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## ⚠️ **ERROR SCENARIOS**

### **1. Unauthorized Access (401):**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates"
# Expected: 401 Unauthorized
```

### **2. Invalid Token (401):**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates" \
  -H "Authorization: Bearer invalid_token"
# Expected: 401 Unauthorized
```

### **3. Missing Feature Permission (403):**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates" \
  -H "Authorization: Bearer ADMIN_TOKEN_WITHOUT_CORPORATE_MANAGEMENT_FEATURE"
# Expected: 403 Forbidden
```

### **4. Invalid Corporate ID (400):**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates/invalid_id" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
# Expected: 400 Bad Request
```

### **5. Corporate Not Found (404):**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/corporates/68d1234567890abcdef12345" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
# Expected: 404 Not Found
```

---

## ✅ **TESTING CHECKLIST**

### **Corporate List APIs:**
- [ ] Get all corporates (basic)
- [ ] Get corporates with pagination
- [ ] Filter by status (active/inactive)
- [ ] Filter by verification (verified/unverified)
- [ ] Filter by industry
- [ ] Filter by company size
- [ ] Filter by location
- [ ] Search functionality
- [ ] Sorting (by various fields)
- [ ] Get corporate details by ID
- [ ] Get corporate statistics
- [ ] Error handling (401, 403, 404)

### **Corporate Training API (Enhanced):**
- [ ] Get training list with pagination
- [ ] Filter by training mode (Online/Offline/Hybrid)
- [ ] Filter by status (active/inactive/draft)
- [ ] Filter by experience level (Fresher, 1-2 years, 2-5 years, 5+ years)
- [ ] Search functionality (title, description, qualifications)
- [ ] Sorting by various fields
- [ ] Pagination navigation
- [ ] Combined filters testing
- [ ] Response structure validation
- [ ] Authentication with corporate token

### **Recruiter Training API (Enhanced):**
- [ ] Get active training list with pagination
- [ ] Filter by training mode (Online/Offline/Hybrid)
- [ ] Filter by experience level (Fresher, 1-2 years, 2-5 years, 5+ years)
- [ ] Filter by skills (comma-separated skill IDs)
- [ ] Search functionality (title, description, qualifications)
- [ ] Sorting by various fields
- [ ] Pagination navigation
- [ ] Combined filters testing
- [ ] Response structure validation
- [ ] Authentication with recruiter token
- [ ] Company details included in response

### **Recruiter List APIs:**
- [ ] Get all recruiters (basic)
- [ ] Get recruiters with pagination
- [ ] Filter by status (active/inactive)
- [ ] Filter by verification (verified/unverified)
- [ ] Filter by experience
- [ ] Filter by location
- [ ] Search functionality
- [ ] Sorting (by various fields)
- [ ] Get recruiter details by ID
- [ ] Get recruiter statistics
- [ ] Error handling (401, 403, 404)

---

## 🚀 **READY FOR TESTING!**

The Corporate and Recruiter List Management APIs, along with the enhanced Corporate Training API, are now ready for testing. Use the provided cURL commands and scenarios to thoroughly test all functionality.

**Key Features:**

### **Admin List APIs:**
- ✅ **Comprehensive Filtering**: Status, verification, industry, location, search
- ✅ **Advanced Pagination**: Page-based navigation with metadata
- ✅ **Flexible Sorting**: Sort by any field in ascending/descending order
- ✅ **Detailed Statistics**: Analytics for data insights
- ✅ **Secure Access**: Admin authentication and feature permissions
- ✅ **Error Handling**: Proper HTTP status codes and error messages

### **Training APIs (Enhanced):**
- ✅ **Professional Pagination**: Page-based navigation with complete metadata
- ✅ **Advanced Filtering**: Training mode, experience level, skills filters
- ✅ **Smart Search**: Multi-field search across title, description, qualifications
- ✅ **Flexible Sorting**: Sort by any field in ascending/descending order
- ✅ **Optimized Performance**: Efficient MongoDB aggregation pipeline
- ✅ **Role-Based Authentication**: Secure access with corporate/recruiter JWT tokens
- ✅ **Rich Response Structure**: Structured data with pagination information
- ✅ **Company Details**: Recruiter API includes company information
- ✅ **Active Training Filter**: Recruiter API shows only active trainings
