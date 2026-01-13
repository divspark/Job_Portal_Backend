# Approvals API Recruiter Details Fix

## 🎯 **Issue**
The admin approvals list API for recruiters was not properly including recruiter details (name, profile image, email, company name) in the response.

## ✅ **Changes Made**

### **1. Updated Condition Check (Line 226)**
**Before:**
```typescript
if (req.query.type === 'recruiter') {
```

**After:**
```typescript
if (req.query.type === 'recruiter' || req.query.applicantType === 'recruiter') {
```

### **2. Updated Response Formatting (Lines 79-81)**
**Before:**
```typescript
if (approval.applicantType === 'recruiter' && approval.applicantDetails) {
    baseResponse.applicantDetails = approval.applicantDetails;
} else if (approval.applicantType === 'recruiter' && approval.applicantId) {
```

**After:**
```typescript
if ((approval.applicantType === 'recruiter' || approval.type === 'recruiter') && approval.applicantDetails) {
    baseResponse.applicantDetails = approval.applicantDetails;
} else if ((approval.applicantType === 'recruiter' || approval.type === 'recruiter') && approval.applicantId) {
```

## 🎯 **What This Fixes**

### **✅ Aggregation Pipeline**
The code now properly triggers the aggregation pipeline that:
1. **Looks up recruiter data** from the `recruiters` collection
2. **Looks up user data** from the `users` collection  
3. **Creates applicantDetails** with:
   - `name`: firstName + lastName concatenated
   - `firstName`: user's first name
   - `lastName`: user's last name
   - `email`: user's email
   - `profileImage`: user's profile image
   - `company`: recruiter's company name

### **✅ Response Format**
The API now returns:
```json
{
  "data": {
    "approvals": [
      {
        "_id": "approval_id",
        "type": "recruiter",
        "status": "pending",
        "applicantDetails": {
          "name": "John Doe",
          "firstName": "John",
          "lastName": "Doe", 
          "email": "john.doe@example.com",
          "profileImage": "https://...",
          "company": "ABC Corp"
        },
        "submittedAt": "2025-01-21T...",
        "reviewedAt": null,
        "reviewerNotes": null
      }
    ]
  }
}
```

## 🚀 **Testing**
The fix is now compiled and ready. Test with:
```
GET /api/v1/admin/approvals/list?type=recruiter&page=1&limit=10&search=&status=pending&sortBy=submittedAt&sortOrder=desc
```

The API should now properly include recruiter name, profile image, email, and company name in the `applicantDetails` field for each approval record.
