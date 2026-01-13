# 🔧 **CONSOLIDATED PROFILE MANAGEMENT API - Complete Testing Guide**

## 📋 **Overview**

This comprehensive guide covers all the **Consolidated Profile Update APIs** for the job portal. All profile update functionality has been consolidated into **single comprehensive endpoints** for each user type:

- **Corporate Profile Management**: Complete profile update in single API call (includes password update)
- **JobSeeker Profile Management**: Complete profile update in single API call (includes password update)
- **Recruiter Profile Management**: Complete profile update in single API call (includes password update)
- **Trainer Profile Management**: Complete profile update in single API call (includes password update)

## 🎯 **Key Changes**
- ✅ **Single API Call**: Update entire profile in one request
- ✅ **Password Integration**: Optional password update within the same API
- ✅ **Selective Updates**: Only send fields you want to update
- ✅ **Flexible Fields**: All fields are optional

---

## 🔐 **Authentication & Access Control**

### **User Types & Permissions:**
- **Corporate**: Can update own company profile (includes password update)
- **JobSeeker**: Can update own profile (includes password update)
- **Recruiter**: Can update own profile (includes password update)
- **Trainer**: Can update own profile (includes password update)

### **Required Headers:**
```bash
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json
```

---

## 🏢 **1. CORPORATE PROFILE MANAGEMENT**

### **Get Corporate Profile**
```bash
curl -X GET "http://localhost:8006/api/v1/corporate/profile/profile" \
  -H "Authorization: Bearer YOUR_CORPORATE_TOKEN"
```

### **Update Corporate Profile (Comprehensive)**
```bash
curl -X PUT "http://localhost:8006/api/v1/corporate/profile/profile" \
  -H "Authorization: Bearer YOUR_CORPORATE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Updated Tech Corp",
    "industry": "Technology",
    "companySize": "large",
    "website": "https://updatedtechcorp.com",
    "description": "Updated leading technology company description",
    "location": "San Francisco, CA",
    "address": "123 Tech Street, San Francisco, CA 94105",
    "phoneNumber": "+1-555-0123",
    "foundedYear": 2015,
    "benefits": ["Health Insurance", "401k Matching", "Flexible Work Hours"],
    "culture": "Innovative and collaborative environment"
  }'
```

### **Update Corporate Profile with Password**
```bash
curl -X PUT "http://localhost:8006/api/v1/corporate/profile/profile" \
  -H "Authorization: Bearer YOUR_CORPORATE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Tech Corp Updated",
    "description": "Updated company description",
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword456",
    "confirmPassword": "newPassword456"
  }'
```

**Response:**
```json
{
  "status": true,
  "message": "Corporate profile updated successfully",
  "data": {
    "corporate": {
      "_id": "corporate_id",
      "email": "company@example.com",
      "companyName": "Updated Tech Corp",
      "industry": "Technology",
      "companySize": "large",
      "website": "https://updatedtechcorp.com",
      "description": "Updated leading technology company description",
      "location": "San Francisco, CA",
      "address": "123 Tech Street, San Francisco, CA 94105",
      "phoneNumber": "+1-555-0123",
      "foundedYear": 2015,
      "benefits": ["Health Insurance", "401k Matching", "Flexible Work Hours"],
      "culture": "Innovative and collaborative environment",
      "isVerified": true,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

## 👤 **2. JOBSEEKER PROFILE MANAGEMENT**

### **Get JobSeeker Profile**
```bash
curl -X GET "http://localhost:8006/api/v1/jobseeker/profile/profile" \
  -H "Authorization: Bearer YOUR_JOBSEEKER_TOKEN"
```

### **Update JobSeeker Profile (Comprehensive)**
```bash
curl -X PUT "http://localhost:8006/api/v1/jobseeker/profile/profile" \
  -H "Authorization: Bearer YOUR_JOBSEEKER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe Updated",
    "phone": {
      "primary": "+1234567890",
      "secondary": "+0987654321"
    },
    "about": "Experienced software developer with 5+ years in full-stack development",
    "profilePicture": "https://example.com/profile.jpg",
    "dob": "1990-01-15",
    "skills": ["JavaScript", "React", "Node.js", "Python", "MongoDB"],
    "experience": [
      {
        "company": "Tech Corp",
        "position": "Senior Developer",
        "startDate": "2020-01-01",
        "endDate": "2023-12-31",
        "description": "Led development of web applications"
      }
    ],
    "education": [
      {
        "institution": "University of Technology",
        "degree": "Bachelor of Computer Science",
        "graduationYear": 2015
      }
    ],
    "resume": "https://example.com/resume.pdf",
    "linkedinProfile": "https://linkedin.com/in/johndoe",
    "portfolio": "https://johndoe.dev",
    "preferredJobTypes": ["full-time", "contract"],
    "preferredLocations": ["New York", "San Francisco", "Remote"],
    "expectedSalary": 120000,
    "salaryCurrency": "USD",
    "availabilityDate": "2024-02-01",
    "noticePeriod": 30,
    "isAvailableForWork": true
  }'
```

### **Update JobSeeker Profile with Password**
```bash
curl -X PUT "http://localhost:8006/api/v1/jobseeker/profile/profile" \
  -H "Authorization: Bearer YOUR_JOBSEEKER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "skills": ["JavaScript", "React", "Node.js", "Python"],
    "expectedSalary": 130000,
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword456",
    "confirmPassword": "newPassword456"
  }'
```

**Response:**
```json
{
  "status": true,
  "message": "Profile updated successfully",
  "data": {
    "jobSeeker": {
      "_id": "jobseeker_id",
      "name": "John Doe Updated",
      "email": "john@example.com",
      "phone": {
        "primary": "+1234567890",
        "secondary": "+0987654321"
      },
      "about": "Experienced software developer with 5+ years in full-stack development",
      "skills": ["JavaScript", "React", "Node.js", "Python", "MongoDB"],
      "expectedSalary": 120000,
      "salaryCurrency": "USD",
      "preferredJobTypes": ["full-time", "contract"],
      "preferredLocations": ["New York", "San Francisco", "Remote"],
      "isAvailableForWork": true,
      "isVerified": true,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

## 🎯 **3. RECRUITER PROFILE MANAGEMENT**

### **Get Recruiter Profile**
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/profile/profile" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN"
```

### **Update Recruiter Profile (Comprehensive)**
```bash
curl -X PUT "http://localhost:8006/api/v1/recruiter/profile/profile" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane.smith@recruiting.com",
    "phoneNumber": "+1-555-0456",
    "profilePicture": "https://example.com/jane.jpg",
    "location": "Chicago, IL",
    "companyName": "Elite Recruiting",
    "position": "Senior Recruiter",
    "department": "Technology Division",
    "about": "Experienced recruiter specializing in tech talent acquisition",
    "experience": 8,
    "skills": ["Talent Acquisition", "Interviewing", "Relationship Building"],
    "specializations": ["Software Engineering", "Data Science", "Product Management"],
    "linkedinProfile": "https://linkedin.com/in/janesmith",
    "portfolio": "https://janesmithrecruiting.com",
    "languages": ["English", "Spanish"],
    "certifications": [
      {
        "name": "Certified Talent Acquisition Professional",
        "issuer": "Recruiting Institute",
        "date": "2023-03-15"
      }
    ],
    "education": [
      {
        "institution": "Business University",
        "degree": "Bachelor of Business Administration",
        "graduationYear": 2015
      }
    ],
    "socialMedia": {
      "linkedin": "https://linkedin.com/in/janesmith",
      "twitter": "https://twitter.com/janesmith"
    },
    "isAvailableForProjects": true,
    "hourlyRate": 150,
    "currency": "USD"
  }'
```

### **Update Recruiter Profile with Password**
```bash
curl -X PUT "http://localhost:8006/api/v1/recruiter/profile/profile" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skills": ["Talent Acquisition", "Interviewing", "Relationship Building", "Technical Recruiting"],
    "specializations": ["Software Engineering", "Data Science", "Product Management", "DevOps"],
    "isAvailableForProjects": true,
    "hourlyRate": 175,
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword456",
    "confirmPassword": "newPassword456"
  }'
```

**Response:**
```json
{
  "status": true,
  "message": "Recruiter profile updated successfully",
  "data": {
    "recruiter": {
      "_id": "recruiter_id",
      "firstName": "Jane",
      "lastName": "Smith",
      "email": "jane.smith@recruiting.com",
      "phoneNumber": "+1-555-0456",
      "location": "Chicago, IL",
      "companyName": "Elite Recruiting",
      "position": "Senior Recruiter",
      "department": "Technology Division",
      "experience": 8,
      "skills": ["Talent Acquisition", "Interviewing", "Relationship Building"],
      "specializations": ["Software Engineering", "Data Science", "Product Management"],
      "isAvailableForProjects": true,
      "hourlyRate": 150,
      "currency": "USD",
      "isVerified": true,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

## 🎓 **4. TRAINER PROFILE MANAGEMENT**

### **Get Trainer Profile**
```bash
curl -X GET "http://localhost:8006/api/v1/trainer/profile/profile" \
  -H "Authorization: Bearer YOUR_TRAINER_TOKEN"
```

### **Update Trainer Profile (Comprehensive)**
```bash
curl -X PUT "http://localhost:8006/api/v1/trainer/profile/profile" \
  -H "Authorization: Bearer YOUR_TRAINER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Mike",
    "lastName": "Johnson",
    "email": "mike.johnson@training.com",
    "phoneNumber": "+1-555-0789",
    "profileImage": "https://example.com/mike.jpg",
    "location": "Austin, TX",
    "bio": "Certified trainer with 10+ years of experience in software development training",
    "specialization": "Full-Stack Development",
    "experience": 10,
    "skills": ["JavaScript", "React", "Node.js", "Python", "AWS"],
    "languages": ["English", "French"],
    "linkedinProfile": "https://linkedin.com/in/mikejohnson",
    "portfolio": "https://mikejohnsontraining.com",
    "website": "https://techacademy.com",
    "teachingExperience": 7,
    "teachingStyle": "Hands-on, interactive learning with real-world projects",
    "certifications": [
      {
        "name": "Certified AWS Instructor",
        "issuer": "Amazon Web Services",
        "date": "2023-01-15"
      }
    ],
    "education": [
      {
        "institution": "Technical University",
        "degree": "Master of Computer Science",
        "graduationYear": 2012
      }
    ],
    "socialMedia": {
      "linkedin": "https://linkedin.com/in/mikejohnson",
      "twitter": "https://twitter.com/mikejohnson",
      "youtube": "https://youtube.com/mikejohnson"
    },
    "isAvailableForTraining": true,
    "hourlyRate": 200,
    "currency": "USD",
    "preferredTrainingTypes": ["online", "workshop", "bootcamp"]
  }'
```

### **Update Trainer Profile with Password**
```bash
curl -X PUT "http://localhost:8006/api/v1/trainer/profile/profile" \
  -H "Authorization: Bearer YOUR_TRAINER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "Updated bio with more experience",
    "teachingStyle": "Interactive, project-based learning approach",
    "preferredTrainingTypes": ["online", "workshop"],
    "isAvailableForTraining": true,
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword456",
    "confirmPassword": "newPassword456"
  }'
```

**Response:**
```json
{
  "status": true,
  "message": "Trainer profile updated successfully",
  "data": {
    "trainer": {
      "_id": "trainer_id",
      "firstName": "Mike",
      "lastName": "Johnson",
      "email": "mike.johnson@training.com",
      "phoneNumber": "+1-555-0789",
      "location": "Austin, TX",
      "bio": "Certified trainer with 10+ years of experience in software development training",
      "specialization": "Full-Stack Development",
      "experience": 10,
      "skills": ["JavaScript", "React", "Node.js", "Python", "AWS"],
      "teachingExperience": 7,
      "teachingStyle": "Hands-on, interactive learning with real-world projects",
      "isAvailableForTraining": true,
      "hourlyRate": 200,
      "currency": "USD",
      "preferredTrainingTypes": ["online", "workshop", "bootcamp"],
      "isVerified": true,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

## 🧪 **5. TESTING SCENARIOS**

### **Test Case 1: Profile Update Only**
```bash
# Test updating only specific fields
curl -X PUT "http://localhost:8006/api/v1/jobseeker/profile/profile" \
  -H "Authorization: Bearer YOUR_JOBSEEKER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe Updated",
    "expectedSalary": 130000
  }'
```

### **Test Case 2: Password Update Only**
```bash
# Test updating password with minimal profile data
curl -X PUT "http://localhost:8006/api/v1/corporate/profile/profile" \
  -H "Authorization: Bearer YOUR_CORPORATE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword456",
    "confirmPassword": "newPassword456"
  }'
```

### **Test Case 3: Combined Update**
```bash
# Test updating profile data and password together
curl -X PUT "http://localhost:8006/api/v1/recruiter/profile/profile" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skills": ["Talent Acquisition", "Technical Recruiting"],
    "hourlyRate": 175,
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword456",
    "confirmPassword": "newPassword456"
  }'
```

### **Test Case 4: Invalid Password**
```bash
# Test with incorrect current password
curl -X PUT "http://localhost:8006/api/v1/trainer/profile/profile" \
  -H "Authorization: Bearer YOUR_TRAINER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "Updated bio",
    "currentPassword": "wrongPassword",
    "newPassword": "newPassword456",
    "confirmPassword": "newPassword456"
  }'
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Current password is incorrect"
}
```

### **Test Case 5: Password Mismatch**
```bash
# Test with mismatched new passwords
curl -X PUT "http://localhost:8006/api/v1/jobseeker/profile/profile" \
  -H "Authorization: Bearer YOUR_JOBSEEKER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword456",
    "confirmPassword": "differentPassword"
  }'
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Validation failed",
  "error": "The confirmPassword field must match newPassword"
}
```

---

## 🚨 **Error Handling**

### **Common Error Responses:**

#### **401 Unauthorized**
```json
{
  "status": false,
  "message": "Authentication required!"
}
```

#### **403 Forbidden**
```json
{
  "status": false,
  "message": "Invalid token for this role. Expected: jobseeker, Got: admin"
}
```

#### **404 Not Found**
```json
{
  "status": false,
  "message": "Job seeker profile not found"
}
```

#### **422 Validation Error**
```json
{
  "status": false,
  "message": "Validation failed",
  "error": "The email field must be a valid email address"
}
```

#### **500 Server Error**
```json
{
  "status": false,
  "message": "Internal Server Error"
}
```

---

## 🎯 **Key Benefits of Consolidated APIs**

### **✅ Simplified Integration**
- **Single Endpoint**: One API call for complete profile updates
- **Reduced Complexity**: No need to manage multiple API calls
- **Consistent Interface**: Same pattern across all user types
- **Easier Maintenance**: Fewer endpoints to maintain and document

### **✅ Enhanced User Experience**
- **Atomic Updates**: All changes applied together or none at all
- **Flexible Updates**: Update any combination of fields
- **Password Integration**: Change password along with profile updates
- **Comprehensive Validation**: All validations in one place

### **✅ Improved Performance**
- **Fewer API Calls**: Reduced network overhead
- **Batch Updates**: Multiple fields updated in single database operation
- **Optimized Validation**: Single validation pass for all fields
- **Better Error Handling**: Consolidated error responses

---

## 🔧 **Migration Guide**

### **From Section-Based Updates:**
- **Before**: Multiple API calls for different sections (skills, password, contact, etc.)
- **After**: Single comprehensive API call for all updates

### **API Endpoint Changes:**
- **Removed Endpoints**: All section-specific update endpoints have been removed
- **Consolidated Endpoint**: Single `/profile` endpoint for each user type
- **Same Authentication**: Authentication requirements remain the same

### **Request Body Changes:**
- **Optional Fields**: All fields are now optional
- **Password Integration**: Password fields included in main request body
- **Flexible Updates**: Send only fields you want to update

---

## 🎉 **Summary**

All profile update APIs have been successfully consolidated into **single comprehensive endpoints** for each user type:

- **JobSeeker**: `PUT /api/v1/jobseeker/profile/profile`
- **Corporate**: `PUT /api/v1/corporate/profile/profile`
- **Recruiter**: `PUT /api/v1/recruiter/profile/profile`
- **Trainer**: `PUT /api/v1/trainer/profile/profile`

Each API now supports:
- ✅ **Complete profile updates** in single API call
- ✅ **Optional password updates** with security validation
- ✅ **Flexible field updates** (update only what you need)
- ✅ **Comprehensive validation** for all field types
- ✅ **Consistent response format** across all user types

The system now provides a **simplified, efficient, and user-friendly** approach to profile management! 🚀