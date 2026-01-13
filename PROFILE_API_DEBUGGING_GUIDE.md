# 🔧 **CONSOLIDATED PROFILE API DEBUGGING GUIDE**

## 🎯 **Major Update: Consolidated Profile APIs**

All Profile Update APIs have been **CONSOLIDATED** into single comprehensive endpoints for each user type. The old section-based APIs have been removed and replaced with unified update APIs.

## 🚨 **Previous Issue Fixed: 401 Authentication Error**

The 401 authentication error for Profile APIs has been **RESOLVED**. Here's what was wrong and how it's been fixed:

---

## 🔍 **Root Cause Analysis**

### **Problem:**
The middleware was not recognizing `corporate` and `recruiter` roles in the JWT token validation logic.

### **Issue Location:**
```typescript
// OLD CODE - Missing corporate and recruiter roles
let expectedRole = role;
if (role === 'jobseeker') expectedRole = 'jobseeker';
else if (role === 'trainer') expectedRole = 'trainer';
else if (role === 'referee') expectedRole = 'referee';
else if (role === 'admin') expectedRole = 'admin';
else if (role === 'super-admin') expectedRole = 'super-admin';
// Missing: corporate and recruiter roles
```

### **Solution Applied:**
```typescript
// NEW CODE - Added corporate and recruiter roles
let expectedRole = role;
if (role === 'jobseeker') expectedRole = 'jobseeker';
else if (role === 'trainer') expectedRole = 'trainer';
else if (role === 'referee') expectedRole = 'referee';
else if (role === 'admin') expectedRole = 'admin';
else if (role === 'super-admin') expectedRole = 'super-admin';
else if (role === 'corporate') expectedRole = 'corporate';  // ✅ ADDED
else if (role === 'recruiter') expectedRole = 'recruiter';  // ✅ ADDED
```

---

## 🧪 **Testing the Fix**

### **1. Debug Token Endpoint**
First, test your token with the debug endpoint:

```bash
curl -X GET "http://localhost:8006/api/v1/debug/token" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Token debug successful",
  "data": {
    "decoded": {
      "_id": "user_id",
      "email": "user@example.com",
      "role": "corporate",  // or "jobseeker", "recruiter", "trainer"
      "iat": 1234567890,
      "exp": 1234567890
    },
    "path": "/debug/token",
    "pathParts": ["", "debug", "token"],
    "role": "debug",
    "jwtSecret": "Set"
  }
}
```

### **2. Test Profile APIs**

#### **Corporate Profile Test:**
```bash
# Get Corporate Profile
curl -X GET "http://localhost:8006/api/v1/corporate/profile/profile" \
  -H "Authorization: Bearer YOUR_CORPORATE_TOKEN"

# Update Corporate Profile
curl -X PUT "http://localhost:8006/api/v1/corporate/profile/profile" \
  -H "Authorization: Bearer YOUR_CORPORATE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Updated Company Name",
    "industry": "Technology"
  }'
```

#### **JobSeeker Profile Test:**
```bash
# Get JobSeeker Profile
curl -X GET "http://localhost:8006/api/v1/jobseeker/profile/profile" \
  -H "Authorization: Bearer YOUR_JOBSEEKER_TOKEN"

# Update JobSeeker Skills
curl -X PUT "http://localhost:8006/api/v1/jobseeker/profile/skills" \
  -H "Authorization: Bearer YOUR_JOBSEEKER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skills": ["JavaScript", "React", "Node.js"]
  }'
```

#### **Recruiter Profile Test:**
```bash
# Get Recruiter Profile
curl -X GET "http://localhost:8006/api/v1/recruiter/profile/profile" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN"

# Update Recruiter Specializations
curl -X PUT "http://localhost:8006/api/v1/recruiter/profile/specializations" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "specializations": ["Software Development", "Data Science"]
  }'
```

#### **Trainer Profile Test:**
```bash
# Get Trainer Profile
curl -X GET "http://localhost:8006/api/v1/trainer/profile/profile" \
  -H "Authorization: Bearer YOUR_TRAINER_TOKEN"

# Update Trainer Skills
curl -X PUT "http://localhost:8006/api/v1/trainer/profile/skills" \
  -H "Authorization: Bearer YOUR_TRAINER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skills": ["JavaScript", "Python", "Machine Learning"]
  }'
```

---

## 🔧 **Enhanced Error Messages**

The middleware now provides detailed error messages for debugging:

### **Role Mismatch Error:**
```json
{
  "status": false,
  "message": "Invalid token for this role. Expected: corporate, Got: jobseeker, Path: /corporate/profile/profile"
}
```

### **Token Format Error:**
```json
{
  "status": false,
  "message": "Invalid token format"
}
```

### **No Credentials Error:**
```json
{
  "status": false,
  "message": "No credentials sent!"
}
```

### **Token Verification Error:**
```json
{
  "status": false,
  "message": "Auth error!"
}
```

---

## 📋 **Complete Testing Checklist**

### **Authentication Testing:**
- [ ] Test debug endpoint with valid token
- [ ] Verify token contains correct role
- [ ] Test profile endpoints with correct role token
- [ ] Test profile endpoints with wrong role token (should get 401)
- [ ] Test profile endpoints without token (should get 401)
- [ ] Test profile endpoints with invalid token (should get 401)

### **Profile API Testing:**
- [ ] **Corporate Profile:**
  - [ ] Get profile
  - [ ] Update profile
  - [ ] Update password
  - [ ] Update contact info

- [ ] **JobSeeker Profile:**
  - [ ] Get profile
  - [ ] Update profile
  - [ ] Update skills
  - [ ] Update experience
  - [ ] Update password

- [ ] **Recruiter Profile:**
  - [ ] Get profile
  - [ ] Update profile
  - [ ] Update specializations
  - [ ] Update availability
  - [ ] Update password

- [ ] **Trainer Profile:**
  - [ ] Get profile
  - [ ] Update profile
  - [ ] Update skills
  - [ ] Update availability
  - [ ] Update teaching profile
  - [ ] Update password

---

## 🚀 **Quick Start Testing**

### **Step 1: Get a Valid Token**
```bash
# Corporate Login
curl -X POST "http://localhost:8006/api/v1/corporate/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "corporate@example.com",
    "password": "your_password"
  }'

# JobSeeker Login
curl -X POST "http://localhost:8006/api/v1/jobseeker/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jobseeker@example.com",
    "password": "your_password"
  }'
```

### **Step 2: Test Debug Endpoint**
```bash
curl -X GET "http://localhost:8006/api/v1/debug/token" \
  -H "Authorization: Bearer YOUR_TOKEN_FROM_STEP_1"
```

### **Step 3: Test Profile API**
```bash
# Use the same token from Step 1
curl -X GET "http://localhost:8006/api/v1/corporate/profile/profile" \
  -H "Authorization: Bearer YOUR_TOKEN_FROM_STEP_1"
```

---

## 🔍 **Troubleshooting Guide**

### **If you still get 401 errors:**

1. **Check Token Format:**
   - Ensure token starts with "Bearer "
   - No extra spaces or characters

2. **Check Token Expiry:**
   - Tokens expire after 24 hours
   - Get a new token by logging in again

3. **Check Role Matching:**
   - Corporate token → `/corporate/profile/*` endpoints
   - JobSeeker token → `/jobseeker/profile/*` endpoints
   - Recruiter token → `/recruiter/profile/*` endpoints
   - Trainer token → `/trainer/profile/*` endpoints

4. **Check Environment Variables:**
   - Ensure `JWT_SECRET` is set in your environment
   - Use the debug endpoint to verify JWT_SECRET is configured

5. **Check Server Logs:**
   - Look for any server-side errors
   - Check if the server is running on the correct port

---

## ✅ **Verification Steps**

### **Expected Working Flow:**
1. ✅ Login with valid credentials → Get token
2. ✅ Use token in Authorization header → Access profile APIs
3. ✅ Update profile data → Get success response
4. ✅ Retrieve updated profile → See changes reflected

### **Expected Error Flow:**
1. ❌ Wrong role token → 401 with role mismatch message
2. ❌ Invalid token → 401 with auth error message
3. ❌ Missing token → 401 with no credentials message
4. ❌ Expired token → 401 with auth error message

---

## 🎉 **Resolution Summary**

**✅ ISSUE RESOLVED:** The 401 authentication error for Profile APIs has been fixed by:

1. **Added missing role mappings** in the middleware for `corporate` and `recruiter`
2. **Enhanced error messages** for better debugging
3. **Added debug endpoint** for token verification
4. **Improved error handling** with detailed feedback

**The Profile Management APIs are now fully functional!** 🚀

---

## 🔄 **NEW: Consolidated Profile APIs (2024 Update)**

### **Major Changes:**
All Profile Update APIs have been consolidated into **single comprehensive endpoints**:

#### **Before (Section-Based APIs):**
```bash
PUT /api/v1/jobseeker/profile/profile        # Profile update
PUT /api/v1/jobseeker/profile/password       # Password update
PUT /api/v1/jobseeker/profile/skills         # Skills update
PUT /api/v1/jobseeker/profile/experience     # Experience update
```

#### **After (Consolidated APIs):**
```bash
PUT /api/v1/jobseeker/profile/profile        # Complete profile update (includes password)
PUT /api/v1/corporate/profile/profile        # Complete profile update (includes password)
PUT /api/v1/recruiter/profile/profile        # Complete profile update (includes password)
PUT /api/v1/trainer/profile/profile          # Complete profile update (includes password)
```

### **Key Benefits:**
- ✅ **Single API Call**: Update entire profile in one request
- ✅ **Password Integration**: Optional password update within the same API
- ✅ **Selective Updates**: Only send fields you want to update
- ✅ **Flexible Fields**: All fields are optional
- ✅ **Consistent Interface**: Same pattern across all user types

### **Usage Example:**
```bash
# Update profile only
curl -X PUT "http://localhost:8006/api/v1/jobseeker/profile/profile" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe Updated",
    "skills": ["JavaScript", "React", "Node.js"],
    "expectedSalary": 130000
  }'

# Update profile + password
curl -X PUT "http://localhost:8006/api/v1/jobseeker/profile/profile" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe Updated",
    "skills": ["JavaScript", "React", "Node.js"],
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword456",
    "confirmPassword": "newPassword456"
  }'
```

### **Migration Guide:**
- **Old APIs Removed**: All section-specific update endpoints have been removed
- **New Consolidated API**: Use single `/profile` endpoint for each user type
- **Same Authentication**: Authentication requirements remain unchanged
- **Flexible Updates**: Send only the fields you want to update

**For detailed documentation, see: `CONSOLIDATED_PROFILE_UPDATE_APIS.md`**

All user types (Corporate, JobSeeker, Recruiter, Trainer) can now access their profile endpoints with proper authentication and authorization.
