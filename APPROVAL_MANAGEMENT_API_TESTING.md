# Approval Management APIs - Testing Guide

This document provides comprehensive cURL commands to test the Approval Management APIs that allow Admin/Super Admin to review and approve/reject submissions from Corporate, Recruiter, Trainer, and Job/Training applicants.

**Base URL**: `http://localhost:8006/api/v1` (adjust port as needed)

---

## 🔐 **ACCESS CONTROL**

### **Who Can Access These APIs:**

#### **Public Access (No Authentication Required):**
- ✅ **Everyone**: Can submit for approval using `/approvals/submit`

#### **Admin Access (Authentication + Feature Permission Required):**
- ✅ **Super Admin**: Has access to all features automatically
- ✅ **Regular Admin**: Can access if assigned the `approval-management` feature permission
- ❌ **Other Users**: Cannot access admin approval management APIs

### **Required Feature Permission:**
- `approval-management` - Required for all admin approval management APIs

---

## 📋 **1. APPROVAL WORKFLOW OVERVIEW**

### **Complete Approval Process:**
1. **Submit for Approval**: Users submit only their primary ID for approval
2. **Data Fetching**: System automatically fetches applicant data from database
3. **Pending Review**: Data goes to admin approval tab with `pending` status
4. **Admin Review**: Admin/Super Admin reviews the submission
5. **Edit Data** (Optional): Admin can edit unapproved data before approval
6. **Approve/Reject**: Admin approves or rejects the submission
7. **Database Update**: Approved data is moved to the main database

### **Optimized Submission Process:**
- ✅ **Simplified**: Only send `applicantId` and `applicantType`
- ✅ **Efficient**: No need to send large data objects
- ✅ **Reliable**: Data is fetched directly from source database
- ✅ **Secure**: Reduces payload size and potential data inconsistencies

### **Approval Types:**
- **Corporate**: Company registrations and profiles
- **Recruiter**: Recruiter profiles and information
- **Trainer**: Trainer profiles and qualifications
- **JobSeeker**: Job seeker profiles and qualifications
- **Job**: Job postings
- **Training**: Training program submissions

---

## 🚀 **2. SUBMIT FOR APPROVAL (PUBLIC API)**

### **Submit Corporate for Approval**
```bash
curl -X POST http://localhost:8006/api/v1/approvals/submit \
  -H "Content-Type: application/json" \
  -d '{
    "type": "corporate",
    "applicantId": "CORPORATE_ID_HERE",
    "applicantType": "corporate"
  }'
```

**Note**: This endpoint is **PUBLIC** and accessible to everyone. The system will automatically fetch the corporate data from the database using the `applicantId`. No authentication required.

### **Submit Recruiter for Approval**
```bash
curl -X POST http://localhost:8006/api/v1/approvals/submit \
  -H "Content-Type: application/json" \
  -d '{
    "type": "recruiter",
    "applicantId": "RECRUITER_ID_HERE",
    "applicantType": "recruiter"
  }'
```

**Note**: This endpoint is **PUBLIC** and accessible to everyone. The system will automatically fetch the recruiter data from the database using the `applicantId`. No authentication required.

### **Submit Trainer for Approval**
```bash
curl -X POST http://localhost:8006/api/v1/approvals/submit \
  -H "Content-Type: application/json" \
  -d '{
    "type": "trainer",
    "applicantId": "TRAINER_ID_HERE",
    "applicantType": "trainer"
  }'
```

**Note**: This endpoint is **PUBLIC** and accessible to everyone. The system will automatically fetch the trainer data from the database using the `applicantId`. No authentication required.

### **Submit Job for Approval**
```bash
curl -X POST http://localhost:8006/api/v1/approvals/submit \
  -H "Content-Type: application/json" \
  -d '{
    "type": "job",
    "applicantId": "JOB_ID_HERE",
    "applicantType": "job"
  }'
```

**Note**: This endpoint is **PUBLIC** and accessible to everyone. The system will automatically fetch the job data from the database using the `applicantId`. No authentication required.

### **Submit JobSeeker for Approval**
```bash
curl -X POST http://localhost:8006/api/v1/approvals/submit \
  -H "Content-Type: application/json" \
  -d '{
    "type": "jobseeker",
    "applicantId": "JOBSEEKER_ID_HERE",
    "applicantType": "jobseeker"
  }'
```

**Note**: This endpoint is **PUBLIC** and accessible to everyone. The system will automatically fetch the job seeker data from the database using the `applicantId`. No authentication required.

### **Submit Training for Approval**
```bash
curl -X POST http://localhost:8006/api/v1/approvals/submit \
  -H "Content-Type: application/json" \
  -d '{
    "type": "training",
    "applicantId": "TRAINING_ID_HERE",
    "applicantType": "training"
  }'
```

**Note**: This endpoint is **PUBLIC** and accessible to everyone. The system will automatically fetch the training data from the database using the `applicantId`. No authentication required.

---

## 👥 **3. ADMIN APPROVAL MANAGEMENT**

### **Get Approval Dashboard**
```bash
curl -X GET http://localhost:8006/api/v1/admin/approvals/dashboard \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Approval dashboard retrieved successfully",
  "data": {
    "stats": {
      "totalApprovals": 150,
      "pendingApprovals": 25,
      "approvedApprovals": 100,
      "rejectedApprovals": 25
    },
    "recentApprovals": [
      {
        "_id": "approval_id",
        "type": "corporate",
        "status": "pending",
        "applicantId": "corporate_id",
        "applicantType": "corporate",
        "data": {
          "companyName": "Tech Solutions Inc",
          "email": "contact@techsolutions.com"
        },
        "submittedAt": "2024-01-20T10:30:00.000Z",
        "version": 1
      }
    ],
    "pendingByType": [
      {
        "type": "corporate",
        "count": 5,
        "oldestSubmission": "2024-01-15T09:00:00.000Z"
      },
      {
        "type": "recruiter",
        "count": 8,
        "oldestSubmission": "2024-01-18T14:30:00.000Z"
      }
    ]
  }
}
```

### **Get All Approvals with Filtering**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?page=1&limit=10&type=corporate&status=pending&sortBy=submittedAt&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `type` (optional): Filter by type (`corporate`, `recruiter`, `trainer`, `job`, `training`)
- `status` (optional): Filter by status (`pending`, `approved`, `rejected`)
- `applicantType` (optional): Filter by applicant type
- `search` (optional): Search in company names, personal names, job titles
- `sortBy` (optional): Sort field (`submittedAt`, `reviewedAt`, `type`, `status`)
- `sortOrder` (optional): Sort order (`asc`, `desc`)
- `dateFrom` (optional): Filter from date (ISO string)
- `dateTo` (optional): Filter to date (ISO string)

**Expected Response:**
```json
{
  "status": true,
  "message": "Approvals retrieved successfully",
  "data": {
    "approvals": [
      {
        "_id": "approval_id",
        "type": "corporate",
        "status": "pending",
        "applicantId": "corporate_id",
        "applicantType": "corporate",
        "data": {
          "companyName": "Tech Solutions Inc",
          "email": "contact@techsolutions.com",
          "phoneNumber": "+1234567890",
          "industry": "Technology"
        },
        "submittedAt": "2024-01-20T10:30:00.000Z",
        "version": 1,
        "isActive": true,
        "createdAt": "2024-01-20T10:30:00.000Z",
        "updatedAt": "2024-01-20T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalApprovals": 47,
      "hasNextPage": true,
      "hasPrevPage": false
    },
    "filters": {
      "type": "corporate",
      "status": "pending"
    }
  }
}
```

### **Get Single Approval Details**
```bash
curl -X GET http://localhost:8006/api/v1/admin/approvals/APPROVAL_ID_HERE \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Approval details retrieved successfully",
  "data": {
    "_id": "approval_id",
    "type": "corporate",
    "status": "pending",
    "applicantId": "corporate_id",
    "applicantType": "corporate",
    "data": {
      "companyName": "Tech Solutions Inc",
      "email": "contact@techsolutions.com",
      "phoneNumber": "+1234567890",
      "website": "https://techsolutions.com",
      "industry": "Technology",
      "companySize": "50-200",
      "address": {
        "street": "123 Tech Street",
        "city": "San Francisco",
        "state": "CA",
        "country": "USA",
        "zipCode": "94105"
      },
      "description": "Leading technology solutions provider",
      "contactPerson": {
        "firstName": "John",
        "lastName": "Doe",
        "position": "CEO",
        "email": "john.doe@techsolutions.com",
        "phone": "+1234567890"
      }
    },
    "submittedAt": "2024-01-20T10:30:00.000Z",
    "version": 1,
    "applicant": {
      "_id": "corporate_id",
      "name": "Tech Solutions Inc",
      "email": "contact@techsolutions.com",
      "type": "corporate",
      "status": "pending",
      "createdAt": "2024-01-20T10:30:00.000Z"
    },
    "createdAt": "2024-01-20T10:30:00.000Z",
    "updatedAt": "2024-01-20T10:30:00.000Z"
  }
}
```

### **Edit Approval Data (Before Approval)**
```bash
curl -X PUT http://localhost:8006/api/v1/admin/approvals/APPROVAL_ID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "data": {
      "companyName": "Tech Solutions Inc - Updated",
      "email": "contact@techsolutions.com",
      "phoneNumber": "+1234567890",
      "website": "https://techsolutions.com",
      "industry": "Technology",
      "companySize": "100-500",
      "address": {
        "street": "123 Tech Street",
        "city": "San Francisco",
        "state": "CA",
        "country": "USA",
        "zipCode": "94105"
      },
      "description": "Leading technology solutions provider with updated info",
      "contactPerson": {
        "firstName": "John",
        "lastName": "Doe",
        "position": "CEO",
        "email": "john.doe@techsolutions.com",
        "phone": "+1234567890"
      }
    },
    "notes": "Updated company size and description based on verification"
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Approval data updated successfully",
  "data": {
    "approval": {
      "_id": "approval_id",
      "type": "corporate",
      "status": "pending",
      "data": {
        "companyName": "Tech Solutions Inc - Updated",
        "companySize": "100-500",
        "description": "Leading technology solutions provider with updated info"
      },
      "originalData": {
        "companyName": "Tech Solutions Inc",
        "companySize": "50-200"
      },
      "version": 2,
      "submittedAt": "2024-01-20T10:30:00.000Z"
    },
    "message": "Approval data has been updated and is pending review again"
  }
}
```

### **Approve Submission**
```bash
curl -X PATCH http://localhost:8006/api/v1/admin/approvals/APPROVAL_ID_HERE/review \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "status": "approved",
    "reviewerNotes": "All information verified. Company looks legitimate and meets our criteria."
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Approval approved successfully",
  "data": {
    "approval": {
      "_id": "approval_id",
      "type": "corporate",
      "status": "approved",
      "reviewedAt": "2024-01-20T15:45:00.000Z",
      "reviewedBy": "admin_id",
      "reviewerNotes": "All information verified. Company looks legitimate and meets our criteria.",
      "version": 2
    },
    "message": "Approval has been approved with notes",
    "action": "approved"
  }
}
```

### **Reject Submission**
```bash
curl -X PATCH http://localhost:8006/api/v1/admin/approvals/APPROVAL_ID_HERE/review \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "status": "rejected",
    "reviewerNotes": "Incomplete documentation provided",
    "rejectionReason": "Missing business registration documents and tax ID verification"
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Approval rejected successfully",
  "data": {
    "approval": {
      "_id": "approval_id",
      "type": "corporate",
      "status": "rejected",
      "reviewedAt": "2024-01-20T15:45:00.000Z",
      "reviewedBy": "admin_id",
      "reviewerNotes": "Incomplete documentation provided",
      "rejectionReason": "Missing business registration documents and tax ID verification",
      "version": 2
    },
    "message": "Approval has been rejected with notes",
    "action": "rejected"
  }
}
```

### **Bulk Review Approvals**
```bash
curl -X PATCH http://localhost:8006/api/v1/admin/approvals/bulk-review \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "approvalIds": ["approval_id_1", "approval_id_2", "approval_id_3"],
    "status": "approved",
    "reviewerNotes": "Bulk approval - all submissions meet our criteria"
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Bulk review completed: 3 successful, 0 failed",
  "data": {
    "successful": 3,
    "failed": 0,
    "results": [
      {
        "approvalId": "approval_id_1",
        "success": true,
        "message": "Approval approved successfully"
      },
      {
        "approvalId": "approval_id_2",
        "success": true,
        "message": "Approval approved successfully"
      },
      {
        "approvalId": "approval_id_3",
        "success": true,
        "message": "Approval approved successfully"
      }
    ],
    "message": "Processed 3 approvals"
  }
}
```

### **Get Approval Statistics**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/approvals/stats?type=corporate&dateFrom=2024-01-01&dateTo=2024-01-31" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Approval statistics retrieved successfully",
  "data": {
    "totalApprovals": 150,
    "pendingApprovals": 25,
    "approvedApprovals": 100,
    "rejectedApprovals": 25,
    "typeDistribution": [
      {
        "type": "corporate",
        "pending": 5,
        "approved": 30,
        "rejected": 3,
        "total": 38
      },
      {
        "type": "recruiter",
        "pending": 8,
        "approved": 25,
        "rejected": 7,
        "total": 40
      }
    ],
    "recentActivity": [
      {
        "_id": "approval_id",
        "type": "corporate",
        "status": "approved",
        "submittedAt": "2024-01-20T10:30:00.000Z",
        "reviewedAt": "2024-01-20T15:45:00.000Z"
      }
    ],
    "weeklyStats": [
      {
        "week": "Week 3, 2024",
        "pending": 5,
        "approved": 12,
        "rejected": 2
      }
    ],
    "monthlyStats": [
      {
        "month": "2024-01",
        "pending": 25,
        "approved": 100,
        "rejected": 25
      }
    ]
  }
}
```

---

## 🧪 **4. TESTING SCENARIOS**

### **Test 1: Super Admin Access (Should Work)**
```bash
# Login as Super Admin first
SUPER_ADMIN_TOKEN=$(curl -s -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@jobportal.com",
    "password": "superadmin123"
  }' | jq -r '.data.token')

# Test approval dashboard (Super Admin has all features)
curl -X GET http://localhost:8006/api/v1/admin/approvals/dashboard \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

### **Test 2: Regular Admin with Approval Permission (Should Work)**
```bash
# Login as Regular Admin with approval-management feature
REGULAR_ADMIN_TOKEN=$(curl -s -X POST http://localhost:8006/api/v1/admin-management/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@jobportal.com",
    "password": "admin123"
  }' | jq -r '.data.token')

# Test approval list (Admin has approval-management feature)
curl -X GET http://localhost:8006/api/v1/admin/approvals/list \
  -H "Authorization: Bearer $REGULAR_ADMIN_TOKEN"
```

### **Test 3: Regular Admin without Approval Permission (Should Fail)**
```bash
# Login as Regular Admin without approval-management feature
curl -X GET http://localhost:8006/api/v1/admin/approvals/list \
  -H "Authorization: Bearer ADMIN_TOKEN_WITHOUT_APPROVAL_FEATURE"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "You do not have permission to access approval management"
}
```

### **Test 4: No Token Provided (Should Fail)**
```bash
curl -X GET http://localhost:8006/api/v1/admin/approvals/list
```

**Expected Response:**
```json
{
  "status": false,
  "message": "No credentials sent!"
}
```

### **Test 5: Invalid Token (Should Fail)**
```bash
curl -X GET http://localhost:8006/api/v1/admin/approvals/list \
  -H "Authorization: Bearer INVALID_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Auth error!"
}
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

### **Step 2: Submit for Approval (Public Access)**

#### **Option A: Submit Corporate for Approval**
```bash
curl -X POST http://localhost:8006/api/v1/approvals/submit \
  -H "Content-Type: application/json" \
  -d '{
    "type": "corporate",
    "applicantId": "CORPORATE_ID_HERE",
    "applicantType": "corporate"
  }'
```

#### **Option B: Submit JobSeeker for Approval**
```bash
curl -X POST http://localhost:8006/api/v1/approvals/submit \
  -H "Content-Type: application/json" \
  -d '{
    "type": "jobseeker",
    "applicantId": "JOBSEEKER_ID_HERE",
    "applicantType": "jobseeker"
  }'
```

**Note**: These are **PUBLIC** endpoints - anyone can submit for approval without authentication! The system automatically fetches the data from the database.

### **Step 3: Get Approval Dashboard**
```bash
curl -X GET http://localhost:8006/api/v1/admin/approvals/dashboard \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

### **Step 4: Get Pending Approvals**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?status=pending" \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

### **Step 5: Get Approval Details**
```bash
curl -X GET http://localhost:8006/api/v1/admin/approvals/APPROVAL_ID_HERE \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

### **Step 6: Edit Approval Data (Optional)**
```bash
curl -X PUT http://localhost:8006/api/v1/admin/approvals/APPROVAL_ID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN" \
  -d '{
    "data": {
      "companyName": "Test Company - Updated",
      "email": "test@company.com",
      "phoneNumber": "+1234567890",
      "industry": "Technology"
    },
    "notes": "Updated company name for clarity"
  }'
```

### **Step 7: Approve the Submission**
```bash
curl -X PATCH http://localhost:8006/api/v1/admin/approvals/APPROVAL_ID_HERE/review \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN" \
  -d '{
    "status": "approved",
    "reviewerNotes": "All information verified and approved"
  }'
```

### **Step 8: Get Updated Statistics**
```bash
curl -X GET http://localhost:8006/api/v1/admin/approvals/stats \
  -H "Authorization: Bearer $SUPER_ADMIN_TOKEN"
```

---

## 📊 **6. ADVANCED FILTERING EXAMPLES**

### **Filter by Type**
```bash
# Get only corporate approvals
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?type=corporate" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get only recruiter approvals
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?type=recruiter" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get only jobseeker approvals
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?type=jobseeker" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get only trainer approvals
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?type=trainer" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get only job approvals
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?type=job" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get only training approvals
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?type=training" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Filter by Status**
```bash
# Get only pending approvals
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?status=pending" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get only approved approvals
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?status=approved" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Search Functionality**
```bash
# Search by company name
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?search=Tech Solutions" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Search by job seeker name
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?search=John Doe" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Search by trainer name
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?search=Jane Smith" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Search by email
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?search=@example.com" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Search by job title
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?search=Software Engineer" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### **Date Range Filtering**
```bash
# Get approvals from specific date range
curl -X GET "http://localhost:8006/api/v1/admin/approvals/list?dateFrom=2024-01-01&dateTo=2024-01-31" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## 🎯 **7. TESTING CHECKLIST**

### **Submission Testing**
- [ ] Submit corporate for approval
- [ ] Submit recruiter for approval
- [ ] Submit trainer for approval
- [ ] Submit jobseeker for approval
- [ ] Submit job for approval
- [ ] Submit training for approval
- [ ] Test duplicate submission prevention

### **Admin Review Testing**
- [ ] Get approval dashboard
- [ ] Get all approvals list with filtering
- [ ] Get single approval details
- [ ] Edit approval data before approval
- [ ] Approve submission with notes
- [ ] Reject submission with reason
- [ ] Bulk review multiple approvals

### **Statistics & Analytics**
- [ ] Get approval statistics
- [ ] Filter statistics by type and date range
- [ ] View type distribution
- [ ] View recent activity
- [ ] View weekly/monthly trends

### **Security Testing**
- [ ] Test without authentication token
- [ ] Test with invalid token
- [ ] Test admin without approval-management feature
- [ ] Test cross-admin access
- [ ] Test editing already reviewed approvals

---

## 🚨 **8. IMPORTANT NOTES**

### **Approval Workflow Rules**
1. **Submission**: Anyone can submit data for approval (public endpoint)
2. **Review**: Only admins with `approval-management` feature can review
3. **Editing**: Only pending approvals can be edited
4. **Approval**: Once approved/rejected, status cannot be changed
5. **Versioning**: Each edit creates a new version and resets to pending

### **Data Persistence**
- **Pending**: Data stays in approval system
- **Approved**: Data moves to main database (implementation needed)
- **Rejected**: Data remains in approval system with rejection reason

### **Required Permissions**
- `approval-management` - Required for all admin approval operations

### **API Endpoints Summary**

#### **Public Endpoints (No Authentication Required):**
- `POST /approvals/submit` - Submit for approval (Accessible to everyone)

#### **Admin Endpoints (Authentication + Feature Permission Required):**
- `GET /admin/approvals/dashboard` - Get approval dashboard
- `GET /admin/approvals/list` - Get all approvals with filtering
- `GET /admin/approvals/stats` - Get approval statistics
- `GET /admin/approvals/:id` - Get single approval details
- `PUT /admin/approvals/:id` - Update approval data
- `PATCH /admin/approvals/:id/review` - Review approval (approve/reject)
- `PATCH /admin/approvals/bulk-review` - Bulk review approvals

### **Response Format**
All APIs return standardized responses with:
- `status`: boolean indicating success/failure
- `message`: descriptive message
- `data`: actual response data or error details

**Happy Testing! 🚀**
