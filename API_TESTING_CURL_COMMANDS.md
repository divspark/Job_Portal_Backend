# Multi-Stage Signup & Login API Testing - cURL Commands

This document provides comprehensive cURL commands to test all the multi-stage signup and login APIs.

**Base URL**: `http://localhost:3000` (adjust port as needed)

---

## 1. TRAINER MULTI-STAGE SIGNUP (4 Stages)

### Stage 1: Basic Information (Public - Before Dashboard)
```bash
curl -X POST http://127.0.0.1:8006/api/v1/trainer/signup/stage1 \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Smith",
    "email": "john.trainer@example.com",
    "password": "trainer123",
    "phoneNumber": "+1234567890",
    "profileImage": "https://example.com/profile.jpg"
  }'
```

**Expected Response**: Returns token and 25% progress
```json
{
  "status": true,
  "message": "Stage 1 completed successfully. You can now access the dashboard.",
  "data": {
    "firstName": "John",
    "lastName": "Smith",
    "email": "john.trainer@example.com",
    "signupProgress": 25,
    "completedStages": [1],
    "currentStage": 2,
    "token": "jwt_token_here",
    "nextStage": 2
  }
}
```

### Stage 2: KYC Information (Protected - After Dashboard)
```bash
curl -X POST http://localhost:3000/trainer/signup/stage2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_FROM_STAGE1" \
  -d '{
    "panCardNumber": "ABCDE1234F",
    "panCardImage": "https://example.com/pan.jpg",
    "aadharNumber": "123456789012",
    "aadharImage": "https://example.com/aadhar.jpg",
    "bankAccountNumber": "1234567890123456",
    "bankIFSCCode": "HDFC0001234",
    "cancelledChequeImage": "https://example.com/cheque.jpg"
  }'
```

### Stage 3: Address Information (Protected)
```bash
curl -X POST http://localhost:3000/trainer/signup/stage3 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "permanentAddress": "123 Main Street, City, State - 123456",
    "currentAddress": "456 Current Street, City, State - 654321"
  }'
```

### Stage 4: Professional Information (Protected - Final)
```bash
curl -X POST http://localhost:3000/trainer/signup/stage4 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "resume": "https://example.com/resume.pdf",
    "latestQualification": "Masters in Computer Science",
    "qualificationDocuments": [
      "https://example.com/degree.pdf",
      "https://example.com/certificate.pdf"
    ],
    "expertiseAreas": ["Web Development", "Machine Learning", "Data Science"],
    "totalYearsExperience": 5,
    "expertiseLevel": ["Senior", "Expert"],
    "industryExperience": ["IT", "Education", "Healthcare"],
    "languagesFluent": ["English", "Hindi", "Spanish"],
    "customExpertiseAreas": ["AI/ML Training"],
    "certifications": ["AWS Certified", "Google Cloud Certified"]
  }'
```

### Trainer Login
```bash
curl -X POST http://localhost:3000/trainer/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.trainer@example.com",
    "password": "trainer123"
  }'
```

### Get Trainer Progress
```bash
curl -X GET http://localhost:3000/trainer/progress \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 2. RECRUITER MULTI-STAGE SIGNUP (6 Stages)

### Stage 1: Basic Information (Public - Before Dashboard)
```bash
curl -X POST http://localhost:3000/recruiter/signup/stage1 \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Sarah",
    "lastName": "Johnson",
    "email": "sarah.recruiter@example.com",
    "password": "recruiter123",
    "profileImage": "https://example.com/sarah.jpg"
  }'
```

### Stage 2: Contact & Address (Public - Before Dashboard)
```bash
curl -X POST http://localhost:3000/recruiter/signup/stage2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_FROM_STAGE1" \
  -d '{
    "phone": {
      "number": "9876543210",
      "countryCode": "+91"
    },
    "currentAddress": {
      "address": "789 Business District",
      "city": "Mumbai",
      "pincode": "400001"
    },
    "permanentAddress": {
      "address": "321 Home Street",
      "city": "Pune",
      "pincode": "411001"
    }
  }'
```

### Stage 3: Professional Background (Protected - After Dashboard)
```bash
curl -X POST http://localhost:3000/recruiter/signup/stage3 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "resume": "https://example.com/sarah-resume.pdf",
    "totalExperience": 7,
    "experienceLevel": ["Senior", "Lead"],
    "lastOrganization": {
      "position": "Senior Recruiter",
      "employmentType": "Full-time",
      "startYear": 2020
    },
    "linkedinProfile": "https://linkedin.com/in/sarah-johnson",
    "latestQualification": "MBA in Human Resources"
  }'
```

### Stage 4: Specialization & Preferences (Protected)
```bash
curl -X POST http://localhost:3000/recruiter/signup/stage4 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "sectorSpecialization": ["IT", "Healthcare", "Finance"],
    "otherSectorSpecification": "EdTech",
    "about": "Experienced recruiter with 7+ years in tech recruitment",
    "joinReason": "Career growth and better opportunities",
    "monthlyClosures": 15,
    "jobSource": "Job portal",
    "otherJobSourceSpecification": ""
  }'
```

### Stage 5: KYC Information (Protected)
```bash
curl -X POST http://localhost:3000/recruiter/signup/stage5 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "kycDetails": {
      "panDetails": {
        "number": "FGHIJ5678K",
        "image": "https://example.com/sarah-pan.jpg"
      },
      "aadharDetails": {
        "number": "987654321098",
        "image": "https://example.com/sarah-aadhar.jpg"
      },
      "bankDetails": {
        "accountNumber": "9876543210987654",
        "accountHolderName": "Sarah Johnson",
        "bankName": "ICICI Bank",
        "ifscCode": "ICIC0001234",
        "accountType": "Savings"
      },
      "cancelChequeOrPassbookImage": "https://example.com/sarah-cheque.jpg"
    },
    "relievingLetter": "https://example.com/relieving.pdf"
  }'
```

### Stage 6: Personal & References (Protected - Final)
```bash
curl -X POST http://localhost:3000/recruiter/signup/stage6 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "fatherName": "Robert Johnson",
    "motherName": "Mary Johnson",
    "references": [
      {
        "name": "Mike Wilson",
        "contactNo": "+91-9876543210",
        "organization": "TechCorp",
        "designation": "HR Director"
      },
      {
        "name": "Lisa Brown",
        "contactNo": "+91-8765432109",
        "organization": "InnovateLab",
        "designation": "Talent Acquisition Head"
      }
    ],
    "hasMedicalProblem": false,
    "medicalProblemDetails": ""
  }'
```

### Recruiter Multi-Stage Login
```bash
curl -X POST http://localhost:3000/recruiter/multistage/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah.recruiter@example.com",
    "password": "recruiter123"
  }'
```

### Get Recruiter Progress
```bash
curl -X GET http://localhost:3000/recruiter/multistage/progress \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 3. JOB SEEKER MULTI-STAGE SIGNUP (5 Stages)

### Stage 1: Basic Information (Public - Before Dashboard)
```bash
curl -X POST http://localhost:3000/jobseeker/signup/stage1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alex Kumar",
    "email": "alex.jobseeker@example.com",
    "password": "jobseeker123",
    "phone": {
      "number": "8765432109",
      "countryCode": "+91"
    },
    "profilePicture": "https://example.com/alex.jpg"
  }'
```

### Stage 2: Personal Details & Address (Protected - After Dashboard)
```bash
curl -X POST http://localhost:3000/jobseeker/signup/stage2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_FROM_STAGE1" \
  -d '{
    "dob": "1995-06-15",
    "gender": "male",
    "currentAddress": {
      "address": "456 Tech Park",
      "city": "Bangalore",
      "pincode": "560001"
    },
    "permanentAddress": {
      "address": "789 Home Town",
      "city": "Chennai",
      "pincode": "600001"
    },
    "about": "Passionate software developer with 3 years of experience"
  }'
```

### Stage 3: Education & Experience (Protected)
```bash
curl -X POST http://localhost:3000/jobseeker/signup/stage3 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "education": [
      {
        "degree": "Bachelor of Technology",
        "institution": "IIT Delhi",
        "studyType": "Full-time",
        "startDate": "2013-07-01",
        "endDate": "2017-05-31"
      }
    ],
    "experienceDetails": [
      {
        "companyName": "TechStartup Inc",
        "employmentType": "Full-time",
        "startDate": "2017-06-01",
        "endDate": "2020-12-31",
        "currentlyWorking": false
      }
    ],
    "totalExperience": 3,
    "totalExperienceInMonth": 36,
    "currentWorkingStatus": "working",
    "noticePeriod": 30,
    "resume": "https://example.com/alex-resume.pdf"
  }'
```

### Stage 4: Skills & Preferences (Protected)
```bash
curl -X POST http://localhost:3000/jobseeker/signup/stage4 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "skills": ["JavaScript", "React", "Node.js", "Python", "AWS"],
    "sectorPreference": ["IT", "Startups"],
    "currentSalary": 800000,
    "expectedSalary": 1200000,
    "roleLookingFor": "Senior Software Engineer",
    "currentIndustry": "Information Technology",
    "areaOfExpertise": "Full Stack Development",
    "functionalArea": "Software Development",
    "preferredLocation": "Bangalore, Mumbai, Pune",
    "ctc": 800000,
    "expectedCtc": 1200000
  }'
```

### Stage 5: Additional Information (Protected - Final)
```bash
curl -X POST http://localhost:3000/jobseeker/signup/stage5 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "certifications": [
      {
        "name": "AWS Solutions Architect",
        "organization": "Amazon Web Services",
        "issueDate": "2021-03-15",
        "expiryDate": "2024-03-15"
      }
    ],
    "maritalStatus": "single",
    "handelTeams": true,
    "handelTeamExperience": 2,
    "willingToWork6Days": false,
    "willingToRelocate": true,
    "relocationPreference": "Bangalore, Mumbai, Pune",
    "joinInStartup": true,
    "isDifferentlyAbled": false,
    "hasMedicalProblem": false,
    "medicalProblemDetails": "",
    "willingToTravel": true,
    "languages": [
      {
        "language": "English"
      },
      {
        "language": "Hindi"
      },
      {
        "language": "Tamil"
      }
    ]
  }'
```

### Job Seeker Login
```bash
curl -X POST http://localhost:3000/jobseeker/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alex.jobseeker@example.com",
    "password": "jobseeker123"
  }'
```

### Get Job Seeker Progress
```bash
curl -X GET http://localhost:3000/jobseeker/progress \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 4. REFEREE MULTI-STAGE SIGNUP (3 Stages)

### Stage 1: Basic Information (Public - Before Dashboard)
```bash
curl -X POST http://localhost:3000/referee/signup/stage1 \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Dr. Emma",
    "lastName": "Davis",
    "email": "emma.referee@example.com",
    "password": "referee123",
    "phoneNumber": "+1-555-0123",
    "profileImage": "https://example.com/emma.jpg"
  }'
```

### Stage 2: Professional Background (Protected - After Dashboard)
```bash
curl -X POST http://localhost:3000/referee/signup/stage2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_FROM_STAGE1" \
  -d '{
    "currentCompany": "Global Consulting Group",
    "currentDesignation": "Senior Partner",
    "totalExperience": 15,
    "industryExperience": ["Consulting", "Technology", "Healthcare"],
    "functionalAreas": ["Strategy", "Operations", "HR"],
    "expertiseAreas": ["Leadership Assessment", "Executive Coaching", "Talent Development"]
  }'
```

### Stage 3: Referee Details (Protected - Final)
```bash
curl -X POST http://localhost:3000/referee/signup/stage3 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "refereeType": "external",
    "organizationAffiliation": "Global Consulting Group",
    "referenceCapacity": "Professional Reference for Senior Leadership Roles",
    "specializations": ["Executive Assessment", "Leadership Development", "Strategic Planning"],
    "availabilityHours": "9 AM - 6 PM EST, Weekdays",
    "preferredCommunicationMode": ["Email", "Phone", "Video Call"]
  }'
```

### Referee Login
```bash
curl -X POST http://localhost:3000/referee/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "emma.referee@example.com",
    "password": "referee123"
  }'
```

### Get Referee Progress
```bash
curl -X GET http://localhost:3000/referee/progress \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 5. ADMIN & SUPER ADMIN LOGIN

### Admin Login
```bash
curl -X POST http://localhost:3000/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@jobportal.com",
    "password": "admin123"
  }'
```

### Super Admin Login
```bash
curl -X POST http://localhost:3000/super-admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@jobportal.com",
    "password": "superadmin123"
  }'
```

### Get Admin Profile
```bash
curl -X GET http://localhost:3000/admin/profile \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## 6. LEGACY COMPATIBILITY TESTING

### Legacy Recruiter Registration (Single Stage)
```bash
curl -X POST http://localhost:3000/recruiter/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Legacy",
    "lastName": "Recruiter",
    "email": "legacy.recruiter@example.com",
    "password": "legacy123",
    "resume": "https://example.com/legacy-resume.pdf",
    "phone": {
      "number": "7654321098",
      "countryCode": "+91"
    },
    "currentAddress": {
      "address": "Legacy Street",
      "city": "Legacy City",
      "pincode": "123456"
    },
    "permanentAddress": {
      "address": "Permanent Street",
      "city": "Permanent City",
      "pincode": "654321"
    }
  }'
```

### Legacy Recruiter Login
```bash
curl -X POST http://localhost:3000/recruiter/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "legacy.recruiter@example.com",
    "password": "legacy123"
  }'
```

---

## 7. ERROR TESTING SCENARIOS

### Test Duplicate Email Registration
```bash
# Try registering with same email twice
curl -X POST http://localhost:3000/trainer/signup/stage1 \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Duplicate",
    "lastName": "User",
    "email": "john.trainer@example.com",
    "password": "duplicate123",
    "phoneNumber": "+1234567890"
  }'
```

### Test Invalid Token
```bash
curl -X POST http://localhost:3000/trainer/signup/stage2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer invalid_token" \
  -d '{
    "panCardNumber": "INVALID1234",
    "panCardImage": "https://example.com/invalid.jpg"
  }'
```

### Test Missing Required Fields
```bash
curl -X POST http://localhost:3000/trainer/signup/stage1 \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Missing",
    "email": "missing@example.com"
  }'
```

### Test Invalid Login Credentials
```bash
curl -X POST http://localhost:3000/trainer/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nonexistent@example.com",
    "password": "wrongpassword"
  }'
```

---

## 8. TESTING WORKFLOW

### Complete Trainer Signup Flow
```bash
# Step 1: Stage 1 Signup
TRAINER_TOKEN=$(curl -s -X POST http://localhost:3000/trainer/signup/stage1 \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "Trainer",
    "email": "test.trainer@example.com",
    "password": "test123",
    "phoneNumber": "+1234567890"
  }' | jq -r '.data.token')

echo "Trainer Token: $TRAINER_TOKEN"

# Step 2: Check Progress
curl -X GET http://localhost:3000/trainer/progress \
  -H "Authorization: Bearer $TRAINER_TOKEN"

# Step 3: Complete remaining stages...
# (Use the token in subsequent stage calls)
```

---

## 9. RESPONSE FORMAT EXAMPLES

### Successful Response
```json
{
  "status": true,
  "message": "Stage completed successfully",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "status": false,
  "message": "Validation error: Email is required"
}
```

### Progress Response
```json
{
  "status": true,
  "message": "Progress retrieved successfully",
  "data": {
    "signupProgress": 75,
    "completedStages": [1, 2, 3],
    "currentStage": 4,
    "totalStages": 4,
    "stageNames": [
      "Basic Information",
      "KYC Information",
      "Address Information",
      "Professional Information"
    ]
  }
}
```

---

## 10. TESTING NOTES

1. **Replace Tokens**: Always replace `YOUR_TOKEN` with actual tokens from previous responses
2. **Sequential Testing**: Test stages in sequence for each user type
3. **Token Expiry**: Tokens may expire, re-login if you get 401 errors
4. **Validation**: Each endpoint validates required fields and data types
5. **Progress Tracking**: Check progress after each stage completion
6. **Dashboard Access**: Stages after dashboard access require authentication

**Happy Testing! 🚀**
