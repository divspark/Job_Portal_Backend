# Admin Management API Testing - cURL Commands

This document provides comprehensive cURL commands to test the Admin Management system.

**Base URL**: `http://localhost:8006/api/v1` (adjust port as needed)

---

## 🚀 **Quick Setup**

### 1. Create Super Admin (First Time Only)
```bash
npm run create-super-admin
```

**Default Super Admin Credentials:**
- Email: `superadmin@jobportal.com`
- Password: `superadmin123`

---

## 🔐 **1. ADMIN LOGIN (Unified for Both Super Admin and Admin)**

### Login as Super Admin
```bash
curl -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@jobportal.com",
    "password": "superadmin123"
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Login successful. Welcome Super Admin!",
  "data": {
    "_id": "admin_id_here",
    "firstName": "Super",
    "lastName": "Admin",
    "email": "superadmin@jobportal.com",
    "adminType": "super-admin",
    "allowedFeatures": [],
    "isActive": true,
    "isVerified": true,
    "token": "jwt_token_here",
    "isSuperAdmin": true,
    "availableFeatures": [
      "user-management",
      "recruiter-management",
      "trainer-management",
      "jobseeker-management",
      "referee-management",
      "corporate-management",
      "job-management",
      "training-management",
      "application-management",
      "analytics-dashboard",
      "reports-generation",
      "system-settings",
      "admin-management",
      "content-management",
      "notification-management",
      "billing-management"
    ]
  }
}
```

### Login as Regular Admin (after creation)
```bash
curl -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@jobportal.com",
    "password": "admin123"
  }'
```

**Expected Response for Regular Admin:**
```json
{
  "status": true,
  "message": "Login successful. Welcome Admin!",
  "data": {
    "_id": "admin_id_here",
    "firstName": "John",
    "lastName": "Admin",
    "email": "admin@jobportal.com",
    "adminType": "admin",
    "allowedFeatures": ["user-management", "recruiter-management"],
    "isActive": true,
    "isVerified": true,
    "token": "jwt_token_here",
    "isSuperAdmin": false,
    "availableFeatures": ["user-management", "recruiter-management"]
  }
}
```

---

## 👑 **2. SUPER ADMIN MANAGEMENT APIs**

> **🔒 SECURITY NOTE**: Only Super Admin can create, update, and manage other admins. Regular admins cannot create new admins.

### Create New Admin (Super Admin Only)
```bash
curl -X POST http://localhost:8006/api/v1/admin-management/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -d '{
    "firstName": "John",
    "lastName": "Admin",
    "email": "admin@jobportal.com",
    "password": "admin123",
    "phoneNumber": "+1234567890",
    "profileImage": "https://example.com/admin.jpg",
    "allowedFeatures": [
      "user-management",
      "recruiter-management",
      "job-management"
    ],
    "isVerified": true
  }'
```

### Get All Admins List
```bash
curl -X GET "http://localhost:8006/api/v1/admin-management/list?page=1&limit=10&adminType=admin&status=active" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

### Update Admin
```bash
curl -X PUT http://localhost:8006/api/v1/admin-management/ADMIN_ID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -d '{
    "firstName": "John Updated",
    "allowedFeatures": [
      "user-management",
      "recruiter-management",
      "job-management",
      "training-management"
    ],
    "isActive": true
  }'
```

### Delete Admin
```bash
curl -X DELETE http://localhost:8006/api/v1/admin-management/ADMIN_ID_HERE \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Admin deleted successfully",
  "data": {
    "deletedAdmin": {
      "_id": "admin_id_here",
      "firstName": "John",
      "lastName": "Admin",
      "email": "john.admin@jobportal.com",
      "adminType": "admin",
      "status": "active"
    },
    "message": "Admin John Admin has been permanently deleted"
  }
}
```

### Get Admin Statistics
```bash
curl -X GET http://localhost:8006/api/v1/admin-management/stats \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Admin statistics retrieved successfully",
  "data": {
    "totalAdmins": 5,
    "superAdmins": 1,
    "regularAdmins": 4,
    "activeAdmins": 4,
    "inactiveAdmins": 1,
    "suspendedAdmins": 0,
    "recentLogins": [
      {
        "_id": "admin_id",
        "firstName": "John",
        "lastName": "Admin",
        "email": "admin@jobportal.com",
        "lastLoginAt": "2024-01-15T10:30:00.000Z"
      }
    ]
  }
}
```

---

## 👤 **3. ADMIN PROFILE MANAGEMENT**

### Get Admin Profile
```bash
curl -X GET http://localhost:8006/api/v1/admin-management/profile \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Update Admin Profile (Self)
```bash
curl -X PUT http://localhost:8006/api/v1/admin-management/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "firstName": "John Updated",
    "lastName": "Admin Updated",
    "phoneNumber": "+9876543210",
    "profileImage": "https://example.com/new-profile.jpg"
  }'
```

---

## 🔒 **4. FEATURE PERMISSION MANAGEMENT**

### Check Feature Permission
```bash
curl -X GET http://localhost:8006/api/v1/admin-management/permission/user-management \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Access granted",
  "data": {
    "hasAccess": true,
    "feature": "user-management",
    "adminType": "admin",
    "message": "You have access to user-management"
  }
}
```

### Get All Available Features
```bash
curl -X GET http://localhost:8006/api/v1/admin-management/features \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Available features retrieved successfully",
  "data": {
    "availableFeatures": [
      {
        "feature": "user-management",
        "description": "Manage regular users",
        "category": "User Management"
      },
      {
        "feature": "recruiter-management",
        "description": "Manage recruiters and their profiles",
        "category": "User Management"
      },
      {
        "feature": "admin-management",
        "description": "Manage other admins",
        "category": "System"
      }
    ]
  }
}
```

---

## 🧪 **5. ERROR TESTING SCENARIOS**

### Test Invalid Login Credentials
```bash
curl -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "wrong@example.com",
    "password": "wrongpassword"
  }'
```

### Test Access Without Token
```bash
curl -X GET http://localhost:8006/api/v1/admin-management/profile
```

### Test Regular Admin Trying to Create Admin (Should Fail)
```bash
curl -X POST http://localhost:8006/api/v1/admin-management/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer REGULAR_ADMIN_TOKEN" \
  -d '{
    "firstName": "Test",
    "lastName": "Admin",
    "email": "test@example.com",
    "password": "test123",
    "phoneNumber": "+1234567890",
    "allowedFeatures": ["user-management"]
  }'
```

**Expected Response (Access Denied):**
```json
{
  "status": false,
  "message": "Super Admin access required"
}
```

### Test Feature Permission Check
```bash
curl -X GET http://localhost:8006/api/v1/admin-management/permission/admin-management \
  -H "Authorization: Bearer REGULAR_ADMIN_TOKEN"
```

---

## 🔄 **6. COMPLETE WORKFLOW TESTING**

### Step 1: Login as Super Admin
```bash
SUPER_ADMIN_TOKEN=$(curl -s -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@jobportal.com",
    "password": "superadmin123"
  }' | jq -r '.data.token')

echo "Super Admin Token: $SUPER_ADMIN_TOKEN"
```

### Step 2: Create Regular Admin
```bash
curl -X POST http://localhost:8006/api/v1/admin-management/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN" \
  -d '{
    "firstName": "Test",
    "lastName": "Admin",
    "email": "test.admin@jobportal.com",
    "password": "testadmin123",
    "phoneNumber": "+1234567890",
    "allowedFeatures": ["user-management", "recruiter-management"]
  }'
```

### Step 3: Login as Regular Admin
```bash
REGULAR_ADMIN_TOKEN=$(curl -s -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test.admin@jobportal.com",
    "password": "testadmin123"
  }' | jq -r '.data.token')

echo "Regular Admin Token: $REGULAR_ADMIN_TOKEN"
```

### Step 4: Test Feature Permissions
```bash
# Test allowed feature
curl -X GET http://localhost:8006/api/v1/admin-management/permission/user-management \
  -H "Authorization: Bearer $REGULAR_ADMIN_TOKEN"

# Test denied feature
curl -X GET http://localhost:8006/api/v1/admin-management/permission/admin-management \
  -H "Authorization: Bearer $REGULAR_ADMIN_TOKEN"
```

### Step 5: Delete Regular Admin (Super Admin Only)
```bash
# First, get the admin ID from the list
ADMIN_ID=$(curl -s -X GET http://localhost:8006/api/v1/admin-management/list \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN" | jq -r '.data.admins[0]._id')

echo "Admin ID to delete: $ADMIN_ID"

# Delete the admin
curl -X DELETE http://localhost:8006/api/v1/admin-management/$ADMIN_ID \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

---

## 📊 **7. ADMIN TYPES & FEATURES**

### Super Admin Features (All Access)
- ✅ user-management
- ✅ recruiter-management
- ✅ trainer-management
- ✅ jobseeker-management
- ✅ referee-management
- ✅ corporate-management
- ✅ job-management
- ✅ training-management
- ✅ application-management
- ✅ analytics-dashboard
- ✅ reports-generation
- ✅ system-settings
- ✅ admin-management
- ✅ content-management
- ✅ notification-management
- ✅ billing-management

### Regular Admin Features (Assigned by Super Admin)
Can be assigned any combination of the above features.

---

## 🔧 **8. MIDDLEWARE USAGE EXAMPLES**

### For Feature-Specific Routes
```typescript
// In your route files, use the middleware like this:

// Require specific feature
app.get('/users', 
  adminMiddleware, 
  featurePermissionMiddleware('user-management'), 
  getUserController
);

// Require any of multiple features
app.get('/reports', 
  adminMiddleware, 
  anyFeaturePermissionMiddleware(['reports-generation', 'analytics-dashboard']), 
  getReportsController
);

// Require all features
app.get('/system-settings', 
  adminMiddleware, 
  allFeaturePermissionMiddleware(['system-settings', 'admin-management']), 
  getSystemSettingsController
);

// Super Admin only
app.get('/admin-stats', 
  adminMiddleware, 
  superAdminMiddleware, 
  getAdminStatsController
);
```

---

## 🚫 **8. DELETE API ERROR TESTING**

### Test 1: Regular Admin Trying to Delete Admin (Should Fail)
```bash
# Login as regular admin
REGULAR_ADMIN_TOKEN=$(curl -s -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@jobportal.com",
    "password": "admin123"
  }' | jq -r '.data.token')

# Try to delete an admin (should fail)
curl -X DELETE http://localhost:8006/api/v1/admin-management/SOME_ADMIN_ID \
  -H "Authorization: Bearer $REGULAR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Only Super Admin can delete admins"
}
```

### Test 2: Super Admin Trying to Delete Themselves (Should Fail)
```bash
# Login as super admin
SUPER_ADMIN_TOKEN=$(curl -s -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@jobportal.com",
    "password": "superadmin123"
  }' | jq -r '.data.token')

# Get super admin's own ID
SUPER_ADMIN_ID=$(curl -s -X GET http://localhost:8006/api/v1/admin-management/profile \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN" | jq -r '.data._id')

# Try to delete themselves (should fail)
curl -X DELETE http://localhost:8006/api/v1/admin-management/$SUPER_ADMIN_ID \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Cannot delete your own account"
}
```

### Test 3: Super Admin Trying to Delete Another Super Admin (Should Fail)
```bash
# Try to delete another super admin (should fail)
curl -X DELETE http://localhost:8006/api/v1/admin-management/SUPER_ADMIN_ID \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Cannot delete Super Admin"
}
```

### Test 4: Delete Non-Existent Admin (Should Fail)
```bash
curl -X DELETE http://localhost:8006/api/v1/admin-management/NON_EXISTENT_ID \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Admin not found"
}
```

---

## 🎯 **9. TESTING CHECKLIST**

### Super Admin Testing
- [ ] Login as Super Admin
- [ ] Create new Admin with specific features
- [ ] View all Admins list
- [ ] Update Admin permissions
- [ ] Delete Admin (permanently)
- [ ] View Admin statistics
- [ ] Access all features (should work)

### Regular Admin Testing
- [ ] Login as Regular Admin
- [ ] View own profile
- [ ] Update own profile
- [ ] Check allowed features
- [ ] Try to access denied features (should fail)
- [ ] Try to create admin (should fail)

### Security Testing
- [ ] Test invalid credentials
- [ ] Test expired tokens
- [ ] Test access without tokens
- [ ] Test cross-admin access
- [ ] Test feature permission bypassing
- [ ] Test regular admin trying to delete admin (should fail)
- [ ] Test super admin trying to delete themselves (should fail)
- [ ] Test super admin trying to delete another super admin (should fail)

---

## 🚨 **10. IMPORTANT NOTES & SECURITY**

### 🔒 **CRITICAL SECURITY RULES**
1. **ONLY SUPER ADMIN** can create new admins
2. **ONLY SUPER ADMIN** can update admin permissions
3. **ONLY SUPER ADMIN** can delete admins
4. **ONLY SUPER ADMIN** can view all admins list
5. **ONLY SUPER ADMIN** can access admin statistics
6. **Regular Admins** CANNOT create other admins
7. **Regular Admins** can only update their own profile

### 📋 **General Guidelines**
1. **Token Management**: Always use the token from login response
2. **Feature Permissions**: Regular admins can only access assigned features
3. **Super Admin Privileges**: Super Admin has all features automatically
4. **Account Status**: Check `isActive` and `status` fields for account validity
5. **Password Security**: Change default passwords after first login
6. **Feature Assignment**: Super Admin can assign/revoke features anytime

### 🛡️ **Security Layers**
- **Authentication**: JWT token required for all protected routes
- **Authorization**: Role-based access control (Super Admin vs Admin)
- **Feature Permissions**: Granular feature-level permissions
- **Middleware Protection**: Multiple middleware layers for security

**Happy Admin Management! 👑**
