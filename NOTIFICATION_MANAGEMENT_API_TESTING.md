# Notification Management APIs - Testing Guide

This document provides comprehensive cURL commands to test the Notification Management APIs that work for **ALL user types** (JobSeeker, Recruiter, Trainer, Corporate, Admin, Super Admin, Referee).

**Base URL**: `http://localhost:8006/api/v1` (adjust port as needed)

---

## 🔐 **ACCESS CONTROL**

### **Who Can Access These APIs:**
- ✅ **JobSeeker**: Can manage their own notifications
- ✅ **Recruiter**: Can manage their own notifications
- ✅ **Trainer**: Can manage their own notifications
- ✅ **Corporate**: Can manage their own notifications
- ✅ **Admin**: Can manage their own notifications
- ✅ **Super Admin**: Can manage their own notifications
- ✅ **Referee**: Can manage their own notifications

### **Key Features:**
- **Unified API**: Same endpoints work for all user types
- **Message ID + Content**: Notifications store both message IDs and actual message content
- **Automatic Recipients**: Notifications are automatically created for both authenticated user and super admin
- **No Recipient Parameters**: No need to specify recipient information - uses token user + super admin
- **Read/Unread Status**: Toggle read status for individual notifications
- **Bulk Operations**: Create multiple notifications at once
- **Statistics**: Get notification analytics and counts

---

## 📋 **1. NOTIFICATION CRUD OPERATIONS**

### **Create a Single Notification**
```bash
curl -X POST "http://localhost:8006/api/v1/notifications" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messageId": "msg_approval_123",
    "messageContent": "Your profile has been approved! You can now access all features.",
    "senderId": "68d1234567890abcdef12346",
    "senderType": "admin",
    "notificationType": "approval",
    "category": "approval",
    "priority": "high",
    "metadata": {
      "approvalId": "68d1234567890abcdef12347",
      "action": "approved"
    },
    "expiresAt": "2024-12-31T23:59:59.000Z"
  }'
```

**Note**: Notifications are automatically created for both the authenticated user (from token) and the super admin. No need to specify recipient information.

**Expected Response:**
```json
{
  "status": true,
  "message": "Notification created successfully",
  "data": {
        "notification": {
          "_id": "68d1234567890abcdef12348",
          "messageId": "msg_approval_123",
          "messageContent": "Your profile has been approved! You can now access all features.",
          "recipientId": "68d1234567890abcdef12345",
          "recipientType": "jobseeker",
          "senderId": "68d1234567890abcdef12346",
          "senderType": "admin",
          "notificationType": "approval",
          "category": "approval",
          "priority": "high",
          "isRead": false,
          "isActive": true,
          "metadata": {
            "approvalId": "68d1234567890abcdef12347",
            "action": "approved"
          },
          "expiresAt": "2024-12-31T23:59:59.000Z",
          "createdAt": "2024-01-15T10:30:00.000Z",
          "updatedAt": "2024-01-15T10:30:00.000Z"
        }
  }
}
```

### **Create Multiple Notifications (Bulk)**
```bash
curl -X POST "http://localhost:8006/api/v1/notifications/bulk" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notifications": [
      {
        "messageId": "msg_job_apply_001",
        "messageContent": "You have successfully applied for the Software Engineer position at Tech Corp.",
        "senderId": "68d1234567890abcdef12346",
        "senderType": "system",
        "notificationType": "application",
        "category": "application",
        "priority": "medium",
        "metadata": {
          "jobId": "68d1234567890abcdef12349",
          "applicationId": "68d1234567890abcdef12350"
        }
      },
      {
        "messageId": "msg_profile_update_002",
        "messageContent": "Your skills have been updated successfully.",
        "senderId": "68d1234567890abcdef12345",
        "senderType": "jobseeker",
        "notificationType": "profile",
        "category": "profile_update",
        "priority": "low",
        "metadata": {
          "field": "skills",
          "action": "updated"
        }
      }
    ]
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Notifications created successfully",
  "data": {
    "created": 2,
    "failed": 0,
    "notifications": [
      {
        "_id": "68d1234567890abcdef12351",
        "messageId": "msg_job_apply_001",
        "recipientId": "68d1234567890abcdef12345",
        "recipientType": "jobseeker"
      },
      {
        "_id": "68d1234567890abcdef12352",
        "messageId": "msg_profile_update_002",
        "recipientId": "68d1234567890abcdef12345",
        "recipientType": "jobseeker"
      }
    ]
  }
}
```

---

## 📖 **2. GET NOTIFICATIONS**

### **Get All Notifications for Authenticated User**
```bash
curl -X GET "http://localhost:8006/api/v1/notifications?page=1&limit=10&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20)
- `isRead` (optional): Filter by read status (`true`, `false`)
- `notificationType` (optional): Filter by type (`info`, `success`, `warning`, `error`, `system`, `approval`, `application`, `profile`, `job`, `training`)
- `category` (optional): Filter by category (`general`, `approval`, `application`, `profile_update`, `job_related`, `training_related`, `system_alert`, `admin_action`)
- `priority` (optional): Filter by priority (`low`, `medium`, `high`, `urgent`)
- `isActive` (optional): Filter by active status (default: true)
- `sortBy` (optional): Sort field (`createdAt`, `priority`, `notificationType`, `category`)
- `sortOrder` (optional): Sort order (`asc`, `desc`)

**Expected Response:**
```json
{
  "status": true,
  "message": "Notifications retrieved successfully",
  "data": {
    "notifications": [
      {
        "_id": "68d1234567890abcdef12348",
        "messageId": "msg_approval_123",
        "messageContent": "Your profile has been approved! You can now access all features.",
        "notificationType": "approval",
        "category": "approval",
        "priority": "high",
        "isRead": false,
        "readAt": null,
        "timeAgo": "2h ago",
        "sender": {
          "_id": "68d1234567890abcdef12346",
          "firstName": "Admin",
          "lastName": "User",
          "email": "admin@example.com"
        },
        "metadata": {
          "approvalId": "68d1234567890abcdef12347",
          "action": "approved"
        },
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "total": 25,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    },
    "unreadCount": 5
  }
}
```

### **Get Unread Notifications Only**
```bash
curl -X GET "http://localhost:8006/api/v1/notifications?isRead=false&limit=5" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### **Get Notifications by Type**
```bash
curl -X GET "http://localhost:8006/api/v1/notifications?notificationType=approval&category=approval" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### **Get High Priority Notifications**
```bash
curl -X GET "http://localhost:8006/api/v1/notifications?priority=high&sortBy=priority&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔄 **3. NOTIFICATION STATUS MANAGEMENT**

### **Toggle Read/Unread Status**
```bash
curl -X PATCH "http://localhost:8006/api/v1/notifications/toggle-read" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notificationId": "68d1234567890abcdef12348"
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Notification status updated successfully",
  "data": {
    "notificationId": "68d1234567890abcdef12348",
    "isRead": true,
    "readAt": "2024-01-15T12:30:00.000Z"
  }
}
```

### **Mark All Notifications as Read**
```bash
curl -X PATCH "http://localhost:8006/api/v1/notifications/mark-all-read" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "All notifications marked as read",
  "data": {
    "updatedCount": 5,
    "unreadCount": 0
  }
}
```

---

## 📊 **4. NOTIFICATION STATISTICS**

### **Get Notification Statistics**
```bash
curl -X GET "http://localhost:8006/api/v1/notifications/stats" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Notification statistics retrieved successfully",
  "data": {
    "statistics": {
      "total": 25,
      "unread": 5,
      "read": 20,
      "byType": [
        {
          "type": "approval",
          "count": 8,
          "unread": 2
        },
        {
          "type": "application",
          "count": 12,
          "unread": 3
        },
        {
          "type": "profile",
          "count": 5,
          "unread": 0
        }
      ],
      "byCategory": [
        {
          "category": "approval",
          "count": 8,
          "unread": 2
        },
        {
          "category": "application",
          "count": 12,
          "unread": 3
        },
        {
          "category": "profile_update",
          "count": 5,
          "unread": 0
        }
      ],
      "byPriority": [
        {
          "priority": "high",
          "count": 3,
          "unread": 1
        },
        {
          "priority": "medium",
          "count": 15,
          "unread": 3
        },
        {
          "priority": "low",
          "count": 7,
          "unread": 1
        }
      ]
    }
  }
}
```

### **Get Unread Count Only**
```bash
curl -X GET "http://localhost:8006/api/v1/notifications/unread-count" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Unread count retrieved successfully",
  "data": {
    "unreadCount": 5
  }
}
```

---

## 🗑️ **5. NOTIFICATION MANAGEMENT**

### **Update Notification**
```bash
curl -X PUT "http://localhost:8006/api/v1/notifications/update" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notificationId": "68d1234567890abcdef12348",
    "priority": "urgent",
    "metadata": {
      "approvalId": "68d1234567890abcdef12347",
      "action": "approved",
      "updated": true
    },
    "isActive": true
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Notification updated successfully",
  "data": {
    "notification": {
      "_id": "68d1234567890abcdef12348",
      "messageId": "msg_approval_123",
      "priority": "urgent",
      "metadata": {
        "approvalId": "68d1234567890abcdef12347",
        "action": "approved",
        "updated": true
      },
      "isActive": true,
      "updatedAt": "2024-01-15T12:30:00.000Z"
    }
  }
}
```

### **Delete Notification**
```bash
curl -X DELETE "http://localhost:8006/api/v1/notifications/delete" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notificationId": "68d1234567890abcdef12348"
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Notification deleted successfully",
  "data": {
    "deletedNotificationId": "68d1234567890abcdef12348",
    "remainingCount": 24
  }
}
```

---

## 🔧 **6. TESTING SCENARIOS**

### **Scenario 1: Job Application Notification Flow**
```bash
# 1. Job seeker applies for a job
curl -X POST "http://localhost:8006/api/v1/notifications" \
  -H "Authorization: Bearer JOBSEEKER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messageId": "msg_job_application_001",
    "recipientId": "JOBSEEKER_ID",
    "recipientType": "jobseeker",
    "senderId": "SYSTEM_ID",
    "senderType": "system",
    "notificationType": "application",
    "category": "application",
    "priority": "medium",
    "metadata": {
      "jobId": "JOB_ID",
      "applicationId": "APPLICATION_ID",
      "status": "submitted"
    }
  }'

# 2. Admin gets notification about new application
curl -X POST "http://localhost:8006/api/v1/notifications" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messageId": "msg_new_application_001",
    "recipientId": "ADMIN_ID",
    "recipientType": "admin",
    "senderId": "SYSTEM_ID",
    "senderType": "system",
    "notificationType": "approval",
    "category": "approval",
    "priority": "high",
    "metadata": {
      "jobId": "JOB_ID",
      "applicationId": "APPLICATION_ID",
      "applicantId": "JOBSEEKER_ID",
      "action": "review_required"
    }
  }'

# 3. Job seeker gets notification about application status
curl -X POST "http://localhost:8006/api/v1/notifications" \
  -H "Authorization: Bearer JOBSEEKER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messageId": "msg_application_approved_001",
    "recipientId": "JOBSEEKER_ID",
    "recipientType": "jobseeker",
    "senderId": "ADMIN_ID",
    "senderType": "admin",
    "notificationType": "success",
    "category": "application",
    "priority": "high",
    "metadata": {
      "jobId": "JOB_ID",
      "applicationId": "APPLICATION_ID",
      "status": "approved"
    }
  }'
```

### **Scenario 2: Profile Update Notifications**
```bash
# 1. User updates their profile
curl -X POST "http://localhost:8006/api/v1/notifications" \
  -H "Authorization: Bearer USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messageId": "msg_profile_updated_001",
    "recipientId": "USER_ID",
    "recipientType": "jobseeker",
    "senderId": "USER_ID",
    "senderType": "jobseeker",
    "notificationType": "info",
    "category": "profile_update",
    "priority": "low",
    "metadata": {
      "field": "skills",
      "action": "updated",
      "timestamp": "2024-01-15T10:30:00.000Z"
    }
  }'

# 2. Admin gets notification about profile changes
curl -X POST "http://localhost:8006/api/v1/notifications" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messageId": "msg_profile_change_alert_001",
    "recipientId": "ADMIN_ID",
    "recipientType": "admin",
    "senderId": "SYSTEM_ID",
    "senderType": "system",
    "notificationType": "info",
    "category": "admin_action",
    "priority": "medium",
    "metadata": {
      "userId": "USER_ID",
      "userType": "jobseeker",
      "field": "skills",
      "action": "updated"
    }
  }'
```

### **Scenario 3: Bulk Notification Creation**
```bash
# Send notifications to multiple users about system maintenance
curl -X POST "http://localhost:8006/api/v1/notifications/bulk" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notifications": [
      {
        "messageId": "msg_maintenance_001",
        "recipientId": "USER1_ID",
        "recipientType": "jobseeker",
        "senderId": "ADMIN_ID",
        "senderType": "admin",
        "notificationType": "warning",
        "category": "system_alert",
        "priority": "high",
        "metadata": {
          "maintenanceDate": "2024-01-20T02:00:00.000Z",
          "duration": "2 hours"
        }
      },
      {
        "messageId": "msg_maintenance_002",
        "recipientId": "USER2_ID",
        "recipientType": "recruiter",
        "senderId": "ADMIN_ID",
        "senderType": "admin",
        "notificationType": "warning",
        "category": "system_alert",
        "priority": "high",
        "metadata": {
          "maintenanceDate": "2024-01-20T02:00:00.000Z",
          "duration": "2 hours"
        }
      }
    ]
  }'
```

---

## 🚨 **7. ERROR HANDLING**

### **Invalid Notification ID**
```bash
curl -X PATCH "http://localhost:8006/api/v1/notifications/toggle-read" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notificationId": "invalid_id"
  }'
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Notification not found"
}
```

### **Unauthorized Access**
```bash
curl -X GET "http://localhost:8006/api/v1/notifications"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "No credentials sent!"
}
```

### **Invalid Request Data**
```bash
curl -X POST "http://localhost:8006/api/v1/notifications" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messageId": "msg_001",
    "recipientId": "invalid_id",
    "recipientType": "invalid_type"
  }'
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Validation error",
  "error": "Invalid recipient type"
}
```

---

## 📊 **8. TESTING CHECKLIST**

### **Notification Creation:**
- [ ] Create single notification
- [ ] Create bulk notifications
- [ ] Test with different recipient types
- [ ] Test with different notification types
- [ ] Test with different priorities
- [ ] Test with metadata
- [ ] Test with expiration dates

### **Notification Retrieval:**
- [ ] Get all notifications
- [ ] Get unread notifications only
- [ ] Filter by notification type
- [ ] Filter by category
- [ ] Filter by priority
- [ ] Test pagination
- [ ] Test sorting

### **Status Management:**
- [ ] Toggle read/unread status
- [ ] Mark all as read
- [ ] Verify read timestamps
- [ ] Test with different users

### **Statistics:**
- [ ] Get notification statistics
- [ ] Get unread count
- [ ] Verify counts by type
- [ ] Verify counts by category
- [ ] Verify counts by priority

### **Management:**
- [ ] Update notification
- [ ] Delete notification
- [ ] Test with invalid IDs
- [ ] Test authorization

---

## 🎯 **9. COMMON USE CASES**

### **Job Portal Notifications:**
```bash
# Job Application Status
messageId: "msg_job_application_status"
notificationType: "application"
category: "application"
priority: "medium"

# Profile Approval
messageId: "msg_profile_approval"
notificationType: "approval"
category: "approval"
priority: "high"

# New Job Match
messageId: "msg_job_match"
notificationType: "info"
category: "job_related"
priority: "medium"

# Training Enrollment
messageId: "msg_training_enrollment"
notificationType: "success"
category: "training_related"
priority: "low"
```

### **Admin Notifications:**
```bash
# New User Registration
messageId: "msg_new_user_registration"
notificationType: "info"
category: "admin_action"
priority: "medium"

# System Alert
messageId: "msg_system_alert"
notificationType: "warning"
category: "system_alert"
priority: "urgent"

# Approval Required
messageId: "msg_approval_required"
notificationType: "approval"
category: "approval"
priority: "high"
```

---

## 📝 **10. NOTES**

- **Message ID System**: Notifications reference message IDs, not actual message content
- **Queue System**: Notifications are queued for both user and super admin
- **Universal API**: Same endpoints work for all user types
- **Read Status**: Individual notifications can be toggled between read/unread
- **Bulk Operations**: Multiple notifications can be created at once
- **Statistics**: Comprehensive analytics available for all users
- **Expiration**: Notifications can have expiration dates
- **Metadata**: Custom data can be stored with each notification
- **Priority System**: Low, Medium, High, Urgent priority levels
- **Category System**: Organized by notification purpose and type

---

**Last Updated**: January 2024  
**Version**: 1.0  
**Maintainer**: Development Team
