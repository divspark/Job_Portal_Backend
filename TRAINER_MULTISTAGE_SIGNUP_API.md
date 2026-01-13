# Trainer Multi-Stage Signup API

## 📋 Overview

The Trainer signup process is divided into **4 stages** to collect comprehensive information:

1. **Stage 1**: Basic Information + KYC + Address + Resume (All in one - before dashboard)
2. **Stage 2**: Education Details (after dashboard)
3. **Stage 3**: Working Details & Experience (after dashboard)
4. **Stage 4**: Certificates (final stage - after dashboard)

After completing all 4 stages, the trainer account is set to `pending` status and requires **admin approval** before becoming `active`.

---

## 🔐 Authentication

- **Stage 1**: No authentication required (public endpoint)
- **Stages 2-4**: Require JWT token from Stage 1 completion

**Header for authenticated endpoints:**
```
Authorization: Bearer <jwt_token>
```

---

## 📡 API Endpoints

### Stage 1: Basic Information + KYC + Address + Resume

**Endpoint:** `POST /api/v1/trainer/signup/stage1`

**Authentication:** None required (public)

**Description:** Complete trainer registration with comprehensive information including basic details, KYC documents, address, and resume all in one stage.

**Request Body:**
```json
{
  "fullName": "John Doe Smith",
  "profilePicture": "https://example.com/profile.jpg",
  "phone": {
    "countryCode": "+91",
    "number": "9876543210"
  },
  "email": "trainer@example.com",
  "password": "securePassword123",
  "confirmPassword": "securePassword123",
  
  "currentAddress": {
    "city": "Mumbai",
    "pincode": "400001",
    "state": "Maharashtra",
    "address": "123 Main Street, Andheri"
  },
  "permanentAddress": {
    "city": "Mumbai",
    "pincode": "400001",
    "state": "Maharashtra",
    "address": "123 Main Street, Andheri"
  },
  
  "resume": "https://example.com/resume.pdf",
  
  "panDetails": {
    "number": "ABCDE1234F",
    "image": "https://example.com/pan.jpg"
  },
  "aadharDetails": {
    "number": "123456789012",
    "image": "https://example.com/aadhar.jpg"
  },
  "bankDetails": {
    "accountNumber": "12345678901234",
    "accountHolderName": "John Doe Smith",
    "branchName": "Mumbai Main Branch",
    "ifscCode": "HDFC0001234"
  },
  "cancelChequeOrPassbookImage": "https://example.com/cheque.jpg"
}
```

**Response:**
```json
{
  "status": true,
  "message": "Stage 1 completed successfully. You can now access the dashboard.",
  "data": {
    "_id": "68d82a5ce5e0e5826d0a7d82",
    "firstName": "John",
    "lastName": "Doe Smith",
    "email": "trainer@example.com",
    "phoneNumber": "+919876543210",
    "profileImage": "https://example.com/profile.jpg",
    "signupProgress": 25,
    "completedStages": [1],
    "currentStage": 2,
    "isVerified": false,
    "status": "pending",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "message": "Please complete the remaining stages to activate your account",
    "nextStage": 2
  }
}
```

**cURL Example:**
```bash
curl -X POST 'https://srv938709.hstgr.cloud/api/v1/trainer/signup/stage1' \
  -H 'Content-Type: application/json' \
  --data-raw '{
    "fullName": "John Doe Smith",
    "profilePicture": "https://example.com/profile.jpg",
    "phone": {
      "countryCode": "+91",
      "number": "9876543210"
    },
    "email": "trainer@example.com",
    "password": "securePassword123",
    "confirmPassword": "securePassword123",
    "currentAddress": {
      "city": "Mumbai",
      "pincode": "400001",
      "state": "Maharashtra",
      "address": "123 Main Street"
    },
    "permanentAddress": {
      "city": "Mumbai",
      "pincode": "400001",
      "state": "Maharashtra",
      "address": "123 Main Street"
    },
    "resume": "https://example.com/resume.pdf",
    "panDetails": {
      "number": "ABCDE1234F",
      "image": "https://example.com/pan.jpg"
    },
    "aadharDetails": {
      "number": "123456789012",
      "image": "https://example.com/aadhar.jpg"
    },
    "bankDetails": {
      "accountNumber": "12345678901234",
      "accountHolderName": "John Doe Smith",
      "branchName": "Mumbai Main Branch",
      "ifscCode": "HDFC0001234"
    },
    "cancelChequeOrPassbookImage": "https://example.com/cheque.jpg"
  }'
```

---

### Stage 2: Education Details

**Endpoint:** `POST /api/v1/trainer/signup/stage2`

**Authentication:** Required (Bearer token from Stage 1)

**Description:** Add education qualifications and academic background.

**Request Body:**
```json
{
  "education": [
    {
      "degree": "Bachelor of Technology",
      "institution": "IIT Mumbai",
      "studyType": "Full-time",
      "startDate": "2010-07",
      "endDate": "2014-05",
      "document": "https://example.com/degree.pdf",
      "fieldOfStudy": "Computer Science"
    },
    {
      "degree": "Master of Business Administration",
      "institution": "IIM Bangalore",
      "studyType": "Full-time",
      "startDate": "2015-07",
      "endDate": "2017-05",
      "document": "https://example.com/mba.pdf",
      "fieldOfStudy": "Marketing"
    }
  ]
}
```

**Response:**
```json
{
  "status": true,
  "message": "Stage 2 (Education) completed successfully",
  "data": {
    "_id": "68d82a5ce5e0e5826d0a7d82",
    "firstName": "John",
    "lastName": "Doe Smith",
    "email": "trainer@example.com",
    "phoneNumber": "+919876543210",
    "profileImage": "https://example.com/profile.jpg",
    "signupProgress": 50,
    "completedStages": [1, 2],
    "currentStage": 3,
    "isVerified": false,
    "status": "pending",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "message": "Education information saved successfully",
    "nextStage": 3
  }
}
```

**cURL Example:**
```bash
curl -X POST 'https://srv938709.hstgr.cloud/api/v1/trainer/signup/stage2' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN_FROM_STAGE1' \
  --data-raw '{
    "education": [
      {
        "degree": "Bachelor of Technology",
        "institution": "IIT Mumbai",
        "studyType": "Full-time",
        "startDate": "2010-07",
        "endDate": "2014-05",
        "document": "https://example.com/degree.pdf",
        "fieldOfStudy": "Computer Science"
      }
    ]
  }'
```

---

### Stage 3: Working Details & Experience

**Endpoint:** `POST /api/v1/trainer/signup/stage3`

**Authentication:** Required (Bearer token)

**Description:** Add work experience, expertise level, and professional background.

**Request Body:**
```json
{
  "expertiseLevel": ["senior", "expert"],
  "totalYearsExperience": 10,
  "totalMonthsExperience": 120,
  "linkedin": "https://linkedin.com/in/johndoe",
  "WorkingDetails": {
    "companyName": "Tech Corp India",
    "designation": "Senior Corporate Trainer",
    "startDate": "2015-01",
    "endDate": "2025-01"
  },
  "relievingLetter": "https://example.com/relieving.pdf",
  "expertiseAreas": ["Leadership Training", "Sales Training", "Communication Skills"]
}
```

**Response:**
```json
{
  "status": true,
  "message": "Stage 3 (Working Details) completed successfully",
  "data": {
    "_id": "68d82a5ce5e0e5826d0a7d82",
    "firstName": "John",
    "lastName": "Doe Smith",
    "email": "trainer@example.com",
    "phoneNumber": "+919876543210",
    "profileImage": "https://example.com/profile.jpg",
    "signupProgress": 75,
    "completedStages": [1, 2, 3],
    "currentStage": 4,
    "isVerified": false,
    "status": "pending",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "message": "Working details saved successfully",
    "nextStage": 4
  }
}
```

**cURL Example:**
```bash
curl -X POST 'https://srv938709.hstgr.cloud/api/v1/trainer/signup/stage3' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN_FROM_STAGE1' \
  --data-raw '{
    "expertiseLevel": ["senior"],
    "totalYearsExperience": 10,
    "totalMonthsExperience": 120,
    "linkedin": "https://linkedin.com/in/johndoe",
    "WorkingDetails": {
      "companyName": "Tech Corp India",
      "designation": "Senior Corporate Trainer",
      "startDate": "2015-01",
      "endDate": "2025-01"
    },
    "relievingLetter": "https://example.com/relieving.pdf",
    "expertiseAreas": ["Leadership Training", "Sales Training"]
  }'
```

---

### Stage 4: Certificates (Final Stage)

**Endpoint:** `POST /api/v1/trainer/signup/stage4`

**Authentication:** Required (Bearer token)

**Description:** Add professional certificates and certifications. This is the final stage of signup.

**Request Body:**
```json
{
  "certificates": [
    {
      "title": "Certified Corporate Trainer",
      "organisation": "International Training Institute",
      "issueDate": "2020-06-15",
      "expiryDate": "2025-06-15"
    },
    {
      "title": "Leadership Coach Certification",
      "organisation": "ICF India",
      "issueDate": "2018-03-20",
      "expiryDate": ""
    }
  ]
}
```

**Response:**
```json
{
  "status": true,
  "message": "Congratulations! All signup stages completed successfully. Your profile is pending admin approval.",
  "data": {
    "_id": "68d82a5ce5e0e5826d0a7d82",
    "firstName": "John",
    "lastName": "Doe Smith",
    "email": "trainer@example.com",
    "phoneNumber": "+919876543210",
    "profileImage": "https://example.com/profile.jpg",
    "signupProgress": 100,
    "completedStages": [1, 2, 3, 4],
    "currentStage": 4,
    "isVerified": false,
    "status": "pending",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "message": "Account setup completed successfully. Awaiting admin approval.",
    "isCompleted": true
  }
}
```

**cURL Example:**
```bash
curl -X POST 'https://srv938709.hstgr.cloud/api/v1/trainer/signup/stage4' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN_FROM_STAGE1' \
  --data-raw '{
    "certificates": [
      {
        "title": "Certified Corporate Trainer",
        "organisation": "International Training Institute",
        "issueDate": "2020-06-15",
        "expiryDate": "2025-06-15"
      }
    ]
  }'
```

---

## 🔄 Complete Signup Flow

```
┌───────────────────────────────────────────────────────────────┐
│  Stage 1: Basic Info + KYC + Address + Resume                │
│  POST /trainer/signup/stage1                                  │
│  ✅ Returns: token, _id, signupProgress: 25%, status: pending │
└────────────────────────┬──────────────────────────────────────┘
                         │
                         ↓
┌───────────────────────────────────────────────────────────────┐
│  Stage 2: Education Details                                   │
│  POST /trainer/signup/stage2 (with token)                     │
│  ✅ Returns: _id, signupProgress: 50%, status: pending        │
└────────────────────────┬──────────────────────────────────────┘
                         │
                         ↓
┌───────────────────────────────────────────────────────────────┐
│  Stage 3: Working Details & Experience                        │
│  POST /trainer/signup/stage3 (with token)                     │
│  ✅ Returns: _id, signupProgress: 75%, status: pending        │
└────────────────────────┬──────────────────────────────────────┘
                         │
                         ↓
┌───────────────────────────────────────────────────────────────┐
│  Stage 4: Certificates (Final)                                │
│  POST /trainer/signup/stage4 (with token)                     │
│  ✅ Returns: _id, signupProgress: 100%, status: pending       │
└────────────────────────┬──────────────────────────────────────┘
                         │
                         ↓
┌───────────────────────────────────────────────────────────────┐
│  Admin Approval Required                                      │
│  PATCH /admin/approvals/:id/review                            │
│  ✅ After approval: status: active, isVerified: true          │
└───────────────────────────────────────────────────────────────┘
```

---

## 📊 Progress Tracking

| Stage | Fields | Progress | Completed Stages | Current Stage | Status |
|-------|--------|----------|------------------|---------------|--------|
| **1** | Basic + KYC + Address + Resume | 25% | [1] | 2 | `pending` |
| **2** | Education | 50% | [1, 2] | 3 | `pending` |
| **3** | Working Details | 75% | [1, 2, 3] | 4 | `pending` |
| **4** | Certificates | 100% | [1, 2, 3, 4] | 4 | `pending` |
| **Approved** | - | 100% | [1, 2, 3, 4] | 4 | `active` ✅ |

---

## 📝 Field Mapping

### Stage 1 Fields

| Frontend Field | Backend Field | Type | Required |
|----------------|---------------|------|----------|
| `fullName` | `firstName` + `lastName` | string | ✅ Yes |
| `profilePicture` | `profileImage` | string | ❌ No |
| `phone.countryCode` + `phone.number` | `phoneNumber` | string | ✅ Yes |
| `email` | `email` | string | ✅ Yes |
| `password` | `password` (hashed) | string | ✅ Yes |
| `currentAddress.address` | `currentAddress` | string | ❌ No |
| `permanentAddress.address` | `permanentAddress` | string | ❌ No |
| `resume` | `resume` | string | ❌ No |
| `panDetails.number` | `panCardNumber` | string | ❌ No |
| `panDetails.image` | `panCardImage` | string | ❌ No |
| `aadharDetails.number` | `aadharNumber` | string | ❌ No |
| `aadharDetails.image` | `aadharImage` | string | ❌ No |
| `bankDetails.accountNumber` | `bankAccountNumber` | string | ❌ No |
| `bankDetails.accountHolderName` | `accountHolderName` | string | ❌ No |
| `bankDetails.branchName` | `branchName` | string | ❌ No |
| `bankDetails.ifscCode` | `bankIFSCCode` | string | ❌ No |
| `cancelChequeOrPassbookImage` | `cancelledChequeImage` | string | ❌ No |

### Stage 2 Fields (Education)

| Frontend Field | Backend Field | Type | Required |
|----------------|---------------|------|----------|
| `education` | `education` | array | ✅ Yes |
| `education[].degree` | `education[].degree` | string | ❌ No |
| `education[].institution` | `education[].institution` | string | ❌ No |
| `education[].studyType` | `education[].studyType` | string | ❌ No |
| `education[].startDate` | `education[].startDate` | string | ❌ No |
| `education[].endDate` | `education[].endDate` | string | ❌ No |
| `education[].document` | `education[].document` | string | ❌ No |
| `education[].fieldOfStudy` | `education[].fieldOfStudy` | string | ❌ No |

### Stage 3 Fields (Working Details)

| Frontend Field | Backend Field | Type | Required |
|----------------|---------------|------|----------|
| `expertiseLevel` | `expertiseLevel` | array | ❌ No |
| `totalYearsExperience` | `totalYearsExperience` | number | ❌ No |
| `totalMonthsExperience` | `totalMonthsExperience` | number | ❌ No |
| `linkedin` | `linkedin` | string | ❌ No |
| `WorkingDetails` | `WorkingDetails` | object | ❌ No |
| `WorkingDetails.companyName` | `WorkingDetails.companyName` | string | ❌ No |
| `WorkingDetails.designation` | `WorkingDetails.designation` | string | ❌ No |
| `WorkingDetails.startDate` | `WorkingDetails.startDate` | string | ❌ No |
| `WorkingDetails.endDate` | `WorkingDetails.endDate` | string | ❌ No |
| `relievingLetter` | `relievingLetter` | string | ❌ No |
| `expertiseAreas` | `expertiseAreas` | array | ❌ No |

### Stage 4 Fields (Certificates)

| Frontend Field | Backend Field | Type | Required |
|----------------|---------------|------|----------|
| `certificates` | `certificates` | array | ✅ Yes |
| `certificates[].title` | `certificates[].title` | string | ❌ No |
| `certificates[].organisation` | `certificates[].organisation` | string | ❌ No |
| `certificates[].issueDate` | `certificates[].issueDate` | string | ❌ No |
| `certificates[].expiryDate` | `certificates[].expiryDate` | string | ❌ No |

---

## 🔑 Key Features

### ✅ All Stages Return `_id`
Every stage response now includes the trainer `_id`, which is useful for:
- Submitting for approval
- Tracking progress
- Linking data across requests

### ✅ Progress Tracking
Each stage updates:
- `signupProgress` (25%, 50%, 75%, 100%)
- `completedStages` array
- `currentStage` number

### ✅ Consistent Status Management
- After signup: `status: 'pending'`
- After admin approval: `status: 'active'`
- If rejected: `status: 'inactive'`

### ✅ Token Persistence
The JWT token from Stage 1 is valid for all subsequent stages and login.

---

## 🔐 Status Flow

```
Signup Complete (100%) → status: 'pending'
         ↓
Admin Reviews Approval
         ↓
    ┌────┴────┐
    ↓         ↓
Approved   Rejected
    ↓         ↓
'active'  'inactive'
```

---

## 📋 Common Response Fields

All stage responses include:

```json
{
  "status": true,
  "message": "...",
  "data": {
    "_id": "trainer_id",              // ✅ Trainer ID
    "firstName": "John",
    "lastName": "Doe",
    "email": "trainer@example.com",
    "phoneNumber": "+919876543210",
    "profileImage": "https://...",
    "signupProgress": 25-100,          // Progress percentage
    "completedStages": [1, 2, ...],    // Completed stage numbers
    "currentStage": 2-4,               // Next stage to complete
    "isVerified": false,
    "status": "pending",               // Always pending until admin approval
    "token": "eyJhbGci...",           // JWT token
    "message": "...",
    "nextStage": 2-4                   // Next stage number (optional)
  }
}
```

---

## 🚨 Error Responses

### 400 - Validation Error
```json
{
  "status": false,
  "message": "Validation failed",
  "error": {
    "education": "education is required"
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
  "message": "Trainer not found"
}
```

### 409 - Duplicate Email
```json
{
  "status": false,
  "message": "Trainer with this email already exists"
}
```

---

## 🎯 Best Practices

1. **Save Token After Stage 1**
   - Store the JWT token securely
   - Use it for all subsequent stages (2-4)

2. **Use Trainer ID for Approval**
   - After stage 4, use the `_id` to submit for approval
   ```javascript
   POST /approvals/submit
   {
     "type": "trainer",
     "applicantId": response.data._id,
     "applicantType": "trainer"
   }
   ```

3. **Handle Progress on Frontend**
   - Use `signupProgress` to show progress bar
   - Use `currentStage` to determine next step
   - Use `completedStages` to show completed checkmarks

4. **Password Requirements**
   - Minimum 6 characters
   - Should match `confirmPassword`

5. **File Uploads**
   - Upload files first to S3/storage
   - Send URLs in the signup payload

---

## 📞 Support

For any issues with trainer signup:
- Check validation error messages
- Ensure all required fields are provided
- Verify token is valid and not expired
- Contact development team if issues persist

---

**Last Updated:** October 8, 2025  
**API Version:** v1  
**Base URL:** `https://srv938709.hstgr.cloud/api/v1`

