# Trainer Profile Edit API

## 📋 Overview

This API allows trainers to update their complete profile information after signup. Trainers can update any field except `isVerified` and `status` (which can only be changed by admin).

---

## 🔐 Authentication

**Required Header:**
```
Authorization: Bearer {trainer_token}
Content-Type: application/json
```

---

## 📡 API Endpoints

### 1. Get Trainer Profile

**Endpoint:** `GET /api/v1/trainer/profile/profile`

**Authentication:** Required

**Description:** Retrieve complete trainer profile information.

**Response:**
```json
{
  "status": true,
  "message": "Profile retrieved successfully",
  "data": {
    "trainer": {
      "_id": "68d82a5ce5e0e5826d0a7d82",
      "firstName": "John",
      "lastName": "Doe",
      "email": "trainer@example.com",
      "phoneNumber": "+919876543210",
      "profileImage": "https://...",
      "aboutMe": "Experienced corporate trainer...",
      "dob": "1985-01-15",
      "gender": "male",
      "maritalStatus": "married",
      
      "currentAddress": "123 Main St, Mumbai",
      "permanentAddress": "456 Home St, Mumbai",
      
      "education": [...],
      "WorkingDetails": {...},
      "certificates": [...],
      
      "totalYearsExperience": 10,
      "totalMonthsExperience": 120,
      "expertiseLevel": ["senior"],
      "expertiseAreas": ["Leadership", "Sales Training"],
      
      "panCardNumber": "ABCDE1234F",
      "panCardImage": "https://...",
      "aadharNumber": "123456789012",
      "aadharImage": "https://...",
      "bankAccountNumber": "12345678901234",
      "bankName": "HDFC Bank",
      "accountHolderName": "John Doe",
      "branchName": "Mumbai Main",
      "bankIFSCCode": "HDFC0001234",
      "cancelledChequeImage": "https://...",
      
      "linkedin": "https://linkedin.com/in/johndoe",
      "resume": "https://...",
      "relievingLetter": "https://...",
      
      "signupProgress": 100,
      "completedStages": [1, 2, 3, 4],
      "currentStage": 4,
      "isVerified": true,
      "status": "active"
    }
  }
}
```

**cURL Example:**
```bash
curl 'https://srv938709.hstgr.cloud/api/v1/trainer/profile/profile' \
  -H 'Authorization: Bearer YOUR_TRAINER_TOKEN'
```

---

### 2. Update Trainer Profile

**Endpoint:** `PUT /api/v1/trainer/profile/profile`

**Authentication:** Required

**Description:** Update trainer profile information. All fields are optional - send only what you want to update.

**Request Body (All fields optional):**
```json
{
  "firstName": "John",
  "lastName": "Doe Smith",
  "email": "trainer@example.com",
  "phoneNumber": "+919876543210",
  "profileImage": "https://updated-profile.jpg",
  
  "aboutMe": "Experienced corporate trainer with 10+ years...",
  "dob": "1985-01-15",
  "gender": "male",
  "maritalStatus": "married",
  "fatherName": "Father Name",
  "motherName": "Mother Name",
  "hasMedicalProblem": false,
  "medicalProblemDetails": "",
  
  "panCardNumber": "ABCDE1234F",
  "panCardImage": "https://pan-card.jpg",
  "aadharNumber": "123456789012",
  "aadharImage": "https://aadhar.jpg",
  "bankAccountNumber": "12345678901234",
  "bankIFSCCode": "HDFC0001234",
  "bankName": "HDFC Bank",
  "accountHolderName": "John Doe Smith",
  "branchName": "Mumbai Main Branch",
  "cancelledChequeImage": "https://cheque.jpg",
  
  "permanentAddress": "456 Home Street, Mumbai",
  "currentAddress": "123 Main Street, Mumbai",
  
  "education": [
    {
      "degree": "Bachelor of Technology",
      "institution": "IIT Mumbai",
      "studyType": "Full-time",
      "startDate": "2010-07",
      "endDate": "2014-05",
      "document": "https://degree.pdf",
      "fieldOfStudy": "Computer Science"
    }
  ],
  
  "WorkingDetails": {
    "companyName": "Tech Corp India",
    "designation": "Senior Corporate Trainer",
    "startDate": "2015-01",
    "endDate": "2025-01"
  },
  
  "expertiseLevel": ["senior", "expert"],
  "totalYearsExperience": 10,
  "totalMonthsExperience": 120,
  "linkedin": "https://linkedin.com/in/johndoe",
  "relievingLetter": "https://relieving.pdf",
  "expertiseAreas": ["Leadership Training", "Sales Training", "Communication Skills"],
  
  "certificates": [
    {
      "title": "Certified Corporate Trainer",
      "organisation": "International Training Institute",
      "issueDate": "2020-06-15",
      "expiryDate": "2025-06-15"
    }
  ],
  
  "industryExperience": "IT, Finance, Manufacturing",
  "resume": "https://updated-resume.pdf",
  "professionalAchievements": "Trained 500+ professionals...",
  "whyProceedWithGigTraining": "Passion for teaching...",
  "averageMonthlySessions": 20,
  "howDidYouKnowAboutOpportunity": "LinkedIn",
  "testimonials": ["Great trainer!", "Very knowledgeable"],
  "trainingImages": ["https://training1.jpg", "https://training2.jpg"]
}
```

**Response:**
```json
{
  "status": true,
  "message": "Profile updated successfully",
  "data": {
    "trainer": {
      "_id": "68d82a5ce5e0e5826d0a7d82",
      "firstName": "John",
      "lastName": "Doe Smith",
      "email": "trainer@example.com",
      // ... all updated fields
      "updatedAt": "2025-10-08T20:30:15.123Z"
    }
  }
}
```

**cURL Example:**
```bash
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/trainer/profile/profile' \
  -H 'Authorization: Bearer YOUR_TRAINER_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "aboutMe": "Updated bio with 10+ years of experience",
    "totalYearsExperience": 12,
    "expertiseAreas": ["Leadership Training", "Sales Training", "Team Building"]
  }'
```

---

## 🔑 Allowed Fields

### Basic Information
- `firstName` - Trainer's first name
- `lastName` - Trainer's last name
- `email` - Email address
- `phoneNumber` - Phone number with country code
- `profileImage` - Profile picture URL

### Personal Information
- `aboutMe` - Biography/About section
- `dob` - Date of birth
- `gender` - Gender (male, female, other)
- `maritalStatus` - Marital status (single, married, divorced, widowed)
- `fatherName` - Father's name
- `motherName` - Mother's name
- `hasMedicalProblem` - Boolean flag
- `medicalProblemDetails` - Details if hasMedicalProblem is true

### KYC Documents
- `panCardNumber` - PAN card number
- `panCardImage` - PAN card image URL
- `aadharNumber` - Aadhar card number
- `aadharImage` - Aadhar card image URL
- `bankAccountNumber` - Bank account number
- `bankIFSCCode` - Bank IFSC code
- `bankName` - Bank name
- `accountHolderName` - Account holder name
- `branchName` - Bank branch name
- `cancelledChequeImage` - Cancelled cheque/passbook image URL

### Address
- `permanentAddress` - Permanent address
- `currentAddress` - Current address

### Education & Experience
- `education` - Array of education objects
  - `degree` - Degree name
  - `institution` - Institution name
  - `studyType` - Full-time, Part-time, etc.
  - `startDate` - Start date
  - `endDate` - End date
  - `document` - Degree document URL
  - `fieldOfStudy` - Field of study

- `WorkingDetails` - Current/Last work details
  - `companyName` - Company name
  - `designation` - Job designation
  - `startDate` - Start date
  - `endDate` - End date

- `expertiseLevel` - Array of expertise levels
- `totalYearsExperience` - Total years of experience
- `totalMonthsExperience` - Total months of experience
- `linkedin` - LinkedIn profile URL
- `relievingLetter` - Relieving letter URL
- `expertiseAreas` - Array of expertise areas

### Certificates
- `certificates` - Array of certificate objects
  - `title` - Certificate title
  - `organisation` - Issuing organization
  - `issueDate` - Issue date
  - `expiryDate` - Expiry date (optional)

### Professional Information
- `industryExperience` - Industries worked in
- `resume` - Resume URL
- `professionalAchievements` - List of achievements
- `whyProceedWithGigTraining` - Motivation for joining
- `averageMonthlySessions` - Average monthly training sessions
- `howDidYouKnowAboutOpportunity` - Source of information
- `testimonials` - Array of testimonials
- `trainingImages` - Array of training session image URLs

---

## 🚫 Restricted Fields

The following fields **CANNOT** be updated by trainers (only admin can change):
- ❌ `isVerified` - Verification status
- ❌ `status` - Account status (pending, active, inactive)
- ❌ `signupProgress` - Managed by system
- ❌ `completedStages` - Managed by system
- ❌ `currentStage` - Managed by system

---

## 📊 Update Patterns

### Pattern 1: Update Single Field
```json
{
  "aboutMe": "Updated biography"
}
```

### Pattern 2: Update Multiple Fields
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+919876543210",
  "aboutMe": "Updated bio"
}
```

### Pattern 3: Update Complex Objects
```json
{
  "WorkingDetails": {
    "companyName": "New Company",
    "designation": "Senior Trainer",
    "startDate": "2020-01",
    "endDate": "2025-01"
  }
}
```

### Pattern 4: Update Arrays
```json
{
  "education": [
    {
      "degree": "MBA",
      "institution": "IIM",
      "studyType": "Full-time",
      "startDate": "2015",
      "endDate": "2017",
      "fieldOfStudy": "Marketing"
    }
  ],
  "certificates": [
    {
      "title": "Certified Trainer",
      "organisation": "ITI",
      "issueDate": "2020-06-15"
    }
  ]
}
```

---

## 🔄 Complete Profile Management Flow

```
1. Trainer Completes Signup (4 stages)
   ↓
2. Admin Approves Trainer
   ↓
3. Trainer Logs In
   ↓
4. GET /trainer/profile/profile
   → View current profile
   ↓
5. PUT /trainer/profile/profile
   → Update any fields
   ↓
6. GET /trainer/profile/profile
   → Verify updates
```

---

## ✅ Validation Rules

- **Email**: Must be valid email format
- **Phone Number**: Valid phone number format
- **Numeric Fields**: Must be numbers (totalYearsExperience, totalMonthsExperience, etc.)
- **Arrays**: Must be arrays (education, certificates, expertiseAreas, etc.)
- **Objects**: Must be objects (WorkingDetails, etc.)

---

## 🚨 Error Responses

### 400 - Validation Error
```json
{
  "status": false,
  "message": "Validation failed",
  "error": {
    "email": "email must be a valid email address"
  }
}
```

### 401 - Authentication Required
```json
{
  "status": false,
  "message": "Authentication required"
}
```

### 404 - Trainer Not Found
```json
{
  "status": false,
  "message": "Trainer profile not found"
}
```

---

## 🎯 Common Update Scenarios

### Update Basic Info
```bash
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/trainer/profile/profile' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "+919876543210",
    "profileImage": "https://new-profile.jpg"
  }'
```

### Update Education
```bash
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/trainer/profile/profile' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "education": [
      {
        "degree": "MBA",
        "institution": "IIM Bangalore",
        "studyType": "Full-time",
        "startDate": "2015-07",
        "endDate": "2017-05",
        "document": "https://mba-degree.pdf",
        "fieldOfStudy": "Marketing"
      }
    ]
  }'
```

### Update Working Details
```bash
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/trainer/profile/profile' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "WorkingDetails": {
      "companyName": "Tech Corp India",
      "designation": "Senior Corporate Trainer",
      "startDate": "2015-01",
      "endDate": "2025-01"
    },
    "totalYearsExperience": 10,
    "totalMonthsExperience": 120,
    "expertiseAreas": ["Leadership", "Sales", "Communication"]
  }'
```

### Update Certificates
```bash
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/trainer/profile/profile' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "certificates": [
      {
        "title": "Certified Corporate Trainer",
        "organisation": "International Training Institute",
        "issueDate": "2020-06-15",
        "expiryDate": "2025-06-15"
      },
      {
        "title": "Leadership Coach",
        "organisation": "ICF India",
        "issueDate": "2018-03-20",
        "expiryDate": ""
      }
    ]
  }'
```

### Update Professional Info
```bash
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/trainer/profile/profile' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "aboutMe": "Corporate trainer with expertise in leadership and sales training",
    "professionalAchievements": "Trained 500+ professionals across 50+ companies",
    "linkedin": "https://linkedin.com/in/johndoe",
    "resume": "https://updated-resume.pdf"
  }'
```

### Update KYC Information
```bash
curl -X PUT 'https://srv938709.hstgr.cloud/api/v1/trainer/profile/profile' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "panCardNumber": "ABCDE1234F",
    "panCardImage": "https://pan-updated.jpg",
    "bankAccountNumber": "98765432101234",
    "bankName": "ICICI Bank",
    "accountHolderName": "John Doe Smith",
    "branchName": "Andheri Branch",
    "bankIFSCCode": "ICIC0001234"
  }'
```

---

## 📋 Field Categories

### ✅ Can Be Updated by Trainer

| Category | Fields Count | Examples |
|----------|--------------|----------|
| Basic Info | 5 | firstName, lastName, email, phone, image |
| Personal Info | 8 | aboutMe, dob, gender, marital status, family |
| KYC | 10 | PAN, Aadhar, Bank details |
| Address | 2 | current, permanent |
| Education | Array | degrees, institutions, documents |
| Working | 7 | WorkingDetails, experience, expertise |
| Certificates | Array | titles, organizations, dates |
| Professional | 8 | resume, achievements, testimonials |

**Total:** 40+ fields can be updated

### ❌ Cannot Be Updated by Trainer

| Field | Reason | Who Can Update |
|-------|--------|----------------|
| `isVerified` | Verification flag | Admin only |
| `status` | Account status | Admin only (via approval) |
| `signupProgress` | System calculated | System only |
| `completedStages` | System tracked | System only |
| `currentStage` | System tracked | System only |

---

## 🎯 Best Practices

1. **Partial Updates**
   - Only send fields you want to update
   - No need to send entire profile
   - Reduces payload size

2. **Array Updates**
   - When updating arrays (education, certificates), send complete array
   - Backend replaces the entire array with new data

3. **File Uploads**
   - Upload files to S3/storage first
   - Send only URLs in update request

4. **Data Validation**
   - Ensure email format is correct
   - Phone numbers should include country code
   - Dates should be in consistent format

5. **Security**
   - Never send password in profile update
   - Use separate password update endpoint if needed

---

## 🔗 Related APIs

### Signup APIs
- `POST /trainer/signup/stage1` - Initial registration
- `POST /trainer/signup/stage2` - Education
- `POST /trainer/signup/stage3` - Working details
- `POST /trainer/signup/stage4` - Certificates

### Authentication
- `POST /trainer/login` - Login
- `GET /trainer/progress` - Get signup progress

### Admin APIs
- `GET /admin/trainers/:id` - Admin view trainer details
- `GET /admin/trainers/list` - Admin list all trainers

---

## 📌 Important Notes

1. **Profile Completion**
   - All 4 stages must be completed for 100% profile
   - Admin approval required for `status: 'active'`

2. **Data Persistence**
   - All updates are immediately saved
   - No draft/pending state for edits

3. **Validation**
   - Server validates all fields
   - Invalid data returns 400 error

4. **Timestamps**
   - `updatedAt` is automatically set on every update
   - `createdAt` cannot be changed

5. **Multi-Stage vs Edit**
   - **Multi-stage signup**: For new trainers (stages 1-4)
   - **Profile edit**: For existing trainers (update any field)

---

## ✅ Testing Checklist

- [ ] Update basic info (name, email, phone)
- [ ] Update personal info (aboutMe, dob, gender)
- [ ] Update KYC documents
- [ ] Update address
- [ ] Update education array
- [ ] Update working details
- [ ] Update certificates array
- [ ] Update professional achievements
- [ ] Verify restricted fields cannot be updated
- [ ] Check response includes updated data
- [ ] Verify timestamps are updated

---

**Last Updated:** October 8, 2025  
**API Version:** v1  
**Base URL:** `https://srv938709.hstgr.cloud/api/v1`

