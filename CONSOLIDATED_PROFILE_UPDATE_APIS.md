# Consolidated Profile Update APIs

This document provides comprehensive information about the **unified profile update APIs** for all user types in the system. All profile update functionality has been consolidated into single comprehensive endpoints.

## 🎯 Overview

All profile update APIs have been consolidated into **single comprehensive endpoints** for each user type. Users can now update their entire profile (including password) in one API call instead of making separate calls for different sections.

---

## 📋 Unified Profile Update APIs

### **1. ✅ JobSeeker Profile Update**

#### **API Endpoint:**
```bash
PUT /api/v1/jobseeker/profile/profile
```

#### **Request Body (All fields optional):**
```json
{
  // Personal Information
  "name": "John Doe",
  "phone": {
    "primary": "+1234567890",
    "secondary": "+0987654321"
  },
  "about": "Experienced software developer with 5+ years in full-stack development",
  "profilePicture": "https://example.com/profile.jpg",
  "dob": "1990-01-15",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },

  // Professional Information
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
  "certifications": [
    {
      "name": "AWS Certified Developer",
      "issuer": "Amazon Web Services",
      "date": "2023-06-01"
    }
  ],

  // Professional Documents
  "resume": "https://example.com/resume.pdf",
  "linkedinProfile": "https://linkedin.com/in/johndoe",
  "portfolio": "https://johndoe.dev",

  // Job Preferences
  "preferredJobTypes": ["full-time", "contract"],
  "preferredLocations": ["New York", "San Francisco", "Remote"],
  "expectedSalary": 120000,
  "salaryCurrency": "USD",
  "availabilityDate": "2024-02-01",
  "noticePeriod": 30,
  "isAvailableForWork": true,

  // Password Update (Optional - if provided, all three fields required)
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456",
  "confirmPassword": "newPassword456"
}
```

#### **Response:**
```json
{
  "status": true,
  "message": "Profile updated successfully",
  "data": {
    "jobSeeker": {
      // Updated job seeker profile data
    }
  }
}
```

---

### **2. ✅ Corporate Profile Update**

#### **API Endpoint:**
```bash
PUT /api/v1/corporate/profile/profile
```

#### **Request Body (All fields optional):**
```json
{
  // Company Information
  "companyName": "Tech Solutions Inc",
  "industry": "Technology",
  "companySize": "medium",
  "website": "https://techsolutions.com",
  "description": "Leading technology company specializing in enterprise solutions",
  "location": "San Francisco, CA",
  "address": "456 Tech Street, San Francisco, CA 94105",
  "phoneNumber": "+1-555-0123",
  "foundedYear": 2015,
  "logo": "https://example.com/logo.png",
  "coverImage": "https://example.com/cover.jpg",

  // Company Culture
  "socialMedia": {
    "linkedin": "https://linkedin.com/company/techsolutions",
    "twitter": "https://twitter.com/techsolutions",
    "facebook": "https://facebook.com/techsolutions"
  },
  "benefits": [
    "Health Insurance",
    "401k Matching",
    "Flexible Work Hours",
    "Remote Work Options",
    "Professional Development"
  ],
  "culture": "Innovative, collaborative, and growth-oriented environment",

  // Password Update (Optional - if provided, all three fields required)
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456",
  "confirmPassword": "newPassword456"
}
```

#### **Response:**
```json
{
  "status": true,
  "message": "Corporate profile updated successfully",
  "data": {
    "corporate": {
      // Updated corporate profile data
    }
  }
}
```

---

### **3. ✅ Recruiter Profile Update**

#### **API Endpoint:**
```bash
PUT /api/v1/recruiter/profile/profile
```

#### **Request Body (All fields optional):**
```json
{
  // Personal Information
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane.smith@recruiting.com",
  "phoneNumber": "+1-555-0456",
  "profilePicture": "https://example.com/jane.jpg",
  "location": "Chicago, IL",

  // Professional Information
  "companyName": "Elite Recruiting",
  "position": "Senior Recruiter",
  "department": "Technology Division",
  "about": "Experienced recruiter specializing in tech talent acquisition",
  "experience": 8,
  "skills": ["Talent Acquisition", "Interviewing", "Relationship Building"],
  "specializations": ["Software Engineering", "Data Science", "Product Management"],
  "linkedinProfile": "https://linkedin.com/in/janesmith",
  "portfolio": "https://janesmithrecruiting.com",

  // Additional Information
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

  // Availability and Rates
  "isAvailableForProjects": true,
  "hourlyRate": 150,
  "currency": "USD",

  // Password Update (Optional - if provided, all three fields required)
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456",
  "confirmPassword": "newPassword456"
}
```

#### **Response:**
```json
{
  "status": true,
  "message": "Recruiter profile updated successfully",
  "data": {
    "recruiter": {
      // Updated recruiter profile data
    }
  }
}
```

---

### **4. ✅ Trainer Profile Update**

#### **API Endpoint:**
```bash
PUT /api/v1/trainer/profile/profile
```

#### **Request Body (All fields optional):**
```json
{
  // Personal Information
  "firstName": "Mike",
  "lastName": "Johnson",
  "email": "mike.johnson@training.com",
  "phoneNumber": "+1-555-0789",
  "profileImage": "https://example.com/mike.jpg",
  "location": "Austin, TX",

  // Professional Information
  "bio": "Certified trainer with 10+ years of experience in software development training",
  "specialization": "Full-Stack Development",
  "experience": 10,
  "skills": ["JavaScript", "React", "Node.js", "Python", "AWS"],
  "languages": ["English", "French"],
  "linkedinProfile": "https://linkedin.com/in/mikejohnson",
  "portfolio": "https://mikejohnsontraining.com",
  "website": "https://techacademy.com",

  // Training Information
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

  // Availability and Rates
  "isAvailableForTraining": true,
  "hourlyRate": 200,
  "currency": "USD",
  "preferredTrainingTypes": ["online", "workshop", "bootcamp"],

  // Password Update (Optional - if provided, all three fields required)
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456",
  "confirmPassword": "newPassword456"
}
```

#### **Response:**
```json
{
  "status": true,
  "message": "Trainer profile updated successfully",
  "data": {
    "trainer": {
      // Updated trainer profile data
    }
  }
}
```

---

## 🎯 Key Features

### **✅ Comprehensive Updates**
- **Single API Call**: Update entire profile in one request
- **Selective Updates**: Only send fields you want to update
- **Password Integration**: Optional password update within the same API
- **Flexible Fields**: All fields are optional, update only what you need

### **✅ Password Update Integration**
- **Optional Password Change**: Include password fields only if you want to change password
- **Security Validation**: Current password verification required
- **Password Confirmation**: New password must be confirmed
- **Combined Updates**: Update profile data and password simultaneously

### **✅ Data Validation**
- **Field Length Limits**: Appropriate max lengths for all text fields
- **Format Validation**: Email, URL, and date format validation
- **Enum Validation**: Predefined values for specific fields (company size, job types, etc.)
- **Array Validation**: Proper validation for skills, languages, and other arrays

### **✅ Authentication & Security**
- **JWT Authentication**: All APIs require valid authentication tokens
- **Role-Based Access**: Each user type can only update their own profile
- **Password Security**: Secure password hashing and verification
- **Input Sanitization**: All inputs are validated and sanitized

---

## 📡 API Usage Examples

### **Update JobSeeker Profile (Profile Only)**
```bash
curl -X PUT "https://your-domain.com/api/v1/jobseeker/profile/profile" \
  -H "Authorization: Bearer <jobseeker_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe Updated",
    "skills": ["JavaScript", "React", "Node.js", "Python"],
    "expectedSalary": 130000,
    "isAvailableForWork": true
  }'
```

### **Update Corporate Profile (With Password)**
```bash
curl -X PUT "https://your-domain.com/api/v1/corporate/profile/profile" \
  -H "Authorization: Bearer <corporate_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Updated Tech Solutions",
    "description": "Updated company description",
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword456",
    "confirmPassword": "newPassword456"
  }'
```

### **Update Recruiter Profile (Skills and Availability)**
```bash
curl -X PUT "https://your-domain.com/api/v1/recruiter/profile/profile" \
  -H "Authorization: Bearer <recruiter_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "skills": ["Talent Acquisition", "Interviewing", "Relationship Building", "Technical Recruiting"],
    "specializations": ["Software Engineering", "Data Science", "Product Management", "DevOps"],
    "isAvailableForProjects": true,
    "hourlyRate": 175
  }'
```

### **Update Trainer Profile (Teaching Information)**
```bash
curl -X PUT "https://your-domain.com/api/v1/trainer/profile/profile" \
  -H "Authorization: Bearer <trainer_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "Updated bio with more experience",
    "teachingStyle": "Interactive, project-based learning approach",
    "preferredTrainingTypes": ["online", "workshop"],
    "isAvailableForTraining": true
  }'
```

---

## 🚀 Benefits of Consolidated APIs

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

### **✅ Developer Friendly**
- **Clear Documentation**: Single API to learn and integrate
- **Consistent Responses**: Uniform response format across all profile types
- **Flexible Implementation**: Update only needed fields
- **Easy Testing**: Single endpoint to test for each user type

---

## 🔧 Migration Guide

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

## 🎉 Summary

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
