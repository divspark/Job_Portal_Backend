# HOLD Functionality for All Approval Flows

This document provides comprehensive information about the HOLD functionality implemented across **ALL** approval flows in the system.

## 🎯 Overview

The HOLD functionality allows Admin and Super Admin users to put any approval request on hold with a custom message, providing flexibility in the approval process without permanently rejecting applications.

## 📋 Supported Approval Flows

### **1. Job Applications**
- **Model**: `JobApplication`
- **Status**: `JobApplicationStatus.HOLD`
- **API**: Job Application Status Management APIs

### **2. Training Applications**
- **Model**: `TrainingApplication`
- **Status**: `TrainingApplicationStatus.HOLD`
- **API**: Training Application Status Management APIs

### **3. Corporate Approvals**
- **Model**: `Approval` (type: `corporate`)
- **Status**: `ApprovalStatus.HOLD`
- **API**: Approval Management APIs

### **4. Recruiter Approvals**
- **Model**: `Approval` (type: `recruiter`)
- **Status**: `ApprovalStatus.HOLD`
- **API**: Approval Management APIs

### **5. Trainer Approvals**
- **Model**: `Approval` (type: `trainer`)
- **Status**: `ApprovalStatus.HOLD`
- **API**: Approval Management APIs

### **6. JobSeeker Approvals**
- **Model**: `Approval` (type: `jobseeker`)
- **Status**: `ApprovalStatus.HOLD`
- **API**: Approval Management APIs

### **7. Job Post Approvals**
- **Model**: `Approval` (type: `job`)
- **Status**: `ApprovalStatus.HOLD`
- **API**: Approval Management APIs

### **8. Training Post Approvals**
- **Model**: `Approval` (type: `training`)
- **Status**: `ApprovalStatus.HOLD`
- **API**: Approval Management APIs

---

## 🔧 Technical Implementation

### **Updated Models**

#### **Approval Model**
```typescript
export enum ApprovalStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    REJECTED = 'rejected',
    HOLD = 'hold'  // ✅ Added
}
```

#### **Job Application Model**
```typescript
export enum JobApplicationStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    REJECTED = 'rejected',
    HOLD = 'hold',  // ✅ Already existed
    SHORTLISTED = 'shortlisted',
    INTERVIEW_SCHEDULED = 'interview_scheduled',
    // ... other statuses
}
```

#### **Training Application Model**
```typescript
export enum TrainingApplicationStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    REJECTED = 'rejected',
    HOLD = 'hold',  // ✅ Already existed
    SHORTLISTED = 'shortlisted',
    ENROLLED = 'enrolled',
    // ... other statuses
}
```

---

## 📡 API Endpoints

### **1. Job Application HOLD**

#### **Single Application HOLD**
```bash
PUT /api/v1/admin/job-applications/applications/:applicationId/status
```

**Request Body:**
```json
{
  "status": "hold",
  "notes": "Internal notes for admin tracking",
  "feedback": "Message to jobseeker",
  "stage": "admin_review"
}
```

#### **Bulk Application HOLD**
```bash
PUT /api/v1/admin/job-applications/applications/bulk/status
```

**Request Body:**
```json
{
  "applicationIds": ["id1", "id2", "id3"],
  "status": "hold",
  "notes": "All applications put on hold due to hiring freeze",
  "feedback": "We're temporarily pausing recruitment. We'll contact you when positions reopen."
}
```

### **2. Training Application HOLD**

#### **Single Training Application HOLD**
```bash
PUT /api/v1/admin/training-applications/applications/:applicationId/status
```

**Request Body:**
```json
{
  "status": "hold",
  "notes": "Training program on hold",
  "feedback": "The training program is temporarily suspended. We'll contact you when it resumes.",
  "stage": "admin_review"
}
```

### **3. General Approval HOLD**

#### **Single Approval HOLD**
```bash
PUT /api/v1/admin/approvals/:approvalId/review
```

**Request Body:**
```json
{
  "status": "hold",
  "reviewerNotes": "Internal notes for admin tracking",
  "holdMessage": "Message to applicant about why it's on hold"
}
```

#### **Bulk Approval HOLD**
```bash
PUT /api/v1/admin/approvals/bulk/review
```

**Request Body:**
```json
{
  "approvalIds": ["id1", "id2", "id3"],
  "status": "hold",
  "reviewerNotes": "All approvals put on hold",
  "holdMessage": "System maintenance in progress. Approvals will resume shortly."
}
```

---

## 🎯 Use Cases for HOLD Status

### **1. Corporate Approvals**
```json
{
  "status": "hold",
  "holdMessage": "Company registration documents need verification. Please provide additional documentation."
}
```

### **2. Recruiter Approvals**
```json
{
  "status": "hold",
  "holdMessage": "Recruiter license verification pending. We'll contact you once verification is complete."
}
```

### **3. Trainer Approvals**
```json
{
  "status": "hold",
  "holdMessage": "Training program is under review. We'll notify you of the decision within 2 weeks."
}
```

### **4. JobSeeker Approvals**
```json
{
  "status": "hold",
  "holdMessage": "Profile verification in progress. Please ensure all documents are uploaded."
}
```

### **5. Job Post Approvals**
```json
{
  "status": "hold",
  "holdMessage": "Job posting requires additional details. Please complete the job description and requirements."
}
```

### **6. Training Post Approvals**
```json
{
  "status": "hold",
  "holdMessage": "Training program details need clarification. Please provide detailed curriculum and schedule."
}
```

### **7. Job Application HOLD**
```json
{
  "status": "hold",
  "feedback": "We're impressed with your profile. The position is currently on hold, but we'll contact you when it opens up."
}
```

### **8. Training Application HOLD**
```json
{
  "status": "hold",
  "feedback": "Good trainer profile. The training program is temporarily on hold due to scheduling conflicts."
}
```

---

## 📊 Statistics and Reporting

### **Updated Statistics Response**
All statistics APIs now include HOLD counts:

```json
{
  "status": true,
  "data": {
    "totalApprovals": 1000,
    "pendingApprovals": 200,
    "approvedApprovals": 600,
    "rejectedApprovals": 150,
    "holdApprovals": 50,  // ✅ New field
    "typeDistribution": [
      {
        "type": "corporate",
        "pending": 10,
        "approved": 80,
        "rejected": 15,
        "hold": 5,  // ✅ New field
        "total": 110
      }
    ],
    "weeklyStats": [
      {
        "week": "Week 1, 2024",
        "pending": 20,
        "approved": 60,
        "rejected": 15,
        "hold": 5  // ✅ New field
      }
    ],
    "monthlyStats": [
      {
        "month": "2024-01",
        "pending": 80,
        "approved": 240,
        "rejected": 60,
        "hold": 20  // ✅ New field
      }
    ]
  }
}
```

---

## 🔄 Workflow Integration

### **Approval Flow with HOLD**
```
📝 Application/Approval Submitted (pending)
         ↓
👨‍💼 Admin/Super Admin Review
         ↓
    ┌────┴────┐
    ↓         ↓         ↓         ↓
✅ Approved  ❌ Rejected  ⏸️ Hold   📋 Shortlisted
    ↓
🏢 Corporate Review (for applicable flows)
    ↓
    ┌────┴────┐
    ↓         ↓
✅ Approved  ❌ Rejected
```

### **HOLD Status Transitions**
- **HOLD → PENDING**: Can be moved back to pending for re-review
- **HOLD → APPROVED**: Can be approved after hold period
- **HOLD → REJECTED**: Can be rejected if hold period expires
- **HOLD → SHORTLISTED**: Can be shortlisted for next round

---

## 📱 PowerShell Testing Examples

### **Test Job Application HOLD**
```powershell
# Put job application on hold
$body = '{"status":"hold","notes":"Good candidate but position on hold","feedback":"We are impressed with your profile. The position is currently on hold, but we will contact you when it opens up."}'
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/admin/job-applications/applications/64f8b1234567890abcdef123/status" -Method PUT -Headers @{"Authorization"="Bearer <admin_token>"; "Content-Type"="application/json"} -Body $body
Write-Host "Status: $($response.status)"
Write-Host "Message: $($response.message)"
```

### **Test Training Application HOLD**
```powershell
# Put training application on hold
$body = '{"status":"hold","notes":"Training program under review","feedback":"Your training application is under review. We will notify you of the decision within 2 weeks."}'
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/admin/training-applications/applications/64f8b1234567890abcdef456/status" -Method PUT -Headers @{"Authorization"="Bearer <admin_token>"; "Content-Type"="application/json"} -Body $body
Write-Host "Status: $($response.status)"
```

### **Test Corporate Approval HOLD**
```powershell
# Put corporate approval on hold
$body = '{"status":"hold","reviewerNotes":"Documents need verification","holdMessage":"Company registration documents need additional verification. Please provide updated documentation."}'
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/admin/approvals/64f8b1234567890abcdef789/review" -Method PUT -Headers @{"Authorization"="Bearer <admin_token>"; "Content-Type"="application/json"} -Body $body
Write-Host "Status: $($response.status)"
```

### **Test Bulk HOLD**
```powershell
# Bulk hold multiple approvals
$body = '{"approvalIds":["64f8b1234567890abcdef123","64f8b1234567890abcdef456"],"status":"hold","reviewerNotes":"System maintenance","holdMessage":"System maintenance in progress. Approvals will resume shortly."}'
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/admin/approvals/bulk/review" -Method PUT -Headers @{"Authorization"="Bearer <admin_token>"; "Content-Type"="application/json"} -Body $body
Write-Host "Successful: $($response.data.successful)"
Write-Host "Failed: $($response.data.failed)"
```

---

## 🎯 Key Features

### ✅ **Universal HOLD Support**
- All approval flows support HOLD status
- Consistent API structure across all flows
- Unified message handling system

### ✅ **Flexible Message System**
- **Internal Notes**: For admin tracking and reference
- **Hold Messages**: For communication with applicants
- **Feedback**: For candidate communication

### ✅ **Comprehensive Statistics**
- HOLD counts in all statistics APIs
- Weekly and monthly HOLD trends
- Type-based HOLD distribution

### ✅ **Bulk Operations**
- Bulk HOLD for multiple items
- Consistent bulk processing across all flows
- Detailed success/failure reporting

### ✅ **Status History Tracking**
- Complete audit trail of HOLD actions
- Timestamp and admin information
- Message history preservation

---

## 🚀 Benefits

1. **Flexibility**: Allows temporary pauses without permanent rejection
2. **Communication**: Clear messaging to applicants about hold reasons
3. **Efficiency**: Bulk operations for handling multiple items
4. **Transparency**: Complete audit trail and status tracking
5. **Consistency**: Unified HOLD functionality across all approval flows

The HOLD functionality is now fully implemented across **ALL** approval flows in the system, providing administrators with flexible approval management capabilities while maintaining clear communication with applicants! 🎉
