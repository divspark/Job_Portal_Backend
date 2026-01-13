# Admin User Profile Management API

This document describes the Admin User Profile Management APIs that allow admins and super-admins to view and update any user's profile in the system.

## Overview

These APIs provide administrative access to manage user profiles across all user types (JobSeeker, Trainer, Recruiter, Corporate, Admin, Super Admin). Admins can view and update any user's profile using their user ID.

## Authentication

All endpoints require admin or super-admin authentication via JWT token in the Authorization header.

**Header:**
```
Authorization: Bearer <admin_jwt_token>
```

## Endpoints

### 1. Get User Profile

Retrieve any user's profile by their user ID.

**Endpoint:** `GET /api/v1/admin/user-profile/{userId}/profile`

**Parameters:**
- `userId` (path parameter): The ID of the user whose profile to retrieve

**Response:**
```json
{
  "status": true,
  "message": "User profile retrieved successfully",
  "data": {
    "user": {
      "_id": "68e0376617a9287ce8677c17",
      "firstName": "Admin",
      "lastName": "User",
      "email": "admin@example.com",
      "role": "admin",
      "profileImage": "https://example.com/profile.jpg"
    }
  }
}
```

**cURL Example:**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/user-profile/68e0376617a9287ce8677c17/profile" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 2. Update User Profile

Update any user's profile by their user ID.

**Endpoint:** `PUT /api/v1/admin/user-profile/{userId}/profile`

**Parameters:**
- `userId` (path parameter): The ID of the user whose profile to update

**Request Body:**
The request body varies depending on the user type:

**For Admin/Super Admin users:**
```json
{
  "firstName": "Updated Admin",
  "lastName": "Updated User",
  "email": "admin@example.com",
  "profileImage": "https://example.com/new-profile.jpg"
}
```

**For JobSeeker users:**
```json
{
  "name": "Updated JobSeeker",
  "email": "jobseeker@example.com",
  "phone": "1234567890",
  "profilePicture": "https://example.com/profile.jpg"
}
```

**For Trainer users:**
```json
{
  "name": "Updated Trainer",
  "email": "trainer@example.com",
  "phone": "1234567890",
  "profilePicture": "https://example.com/profile.jpg"
}
```

**For Recruiter users:**
```json
{
  "firstName": "Updated Recruiter",
  "lastName": "Updated Name",
  "email": "recruiter@example.com",
  "phoneNumber": "1234567890"
}
```

**For Corporate users:**
```json
{
  "basicInformation": {
    "companyName": "Updated Company",
    "industry": "Technology",
    "companySize": "50-100"
  },
  "spocInformation": {
    "name": "Updated SPOC",
    "email": "spoc@example.com",
    "phone": "1234567890"
  }
}
```

**Response:**
```json
{
  "status": true,
  "message": "User profile updated successfully",
  "data": {
    "user": {
      "_id": "68e0376617a9287ce8677c17",
      "firstName": "Updated Admin",
      "lastName": "Updated User",
      "email": "admin@example.com",
      "role": "admin",
      "profileImage": "https://example.com/new-profile.jpg",
      "createdAt": "2025-10-03T20:51:50.953Z",
      "updatedAt": "2025-10-04T22:50:54.554Z"
    }
  }
}
```

**cURL Example:**
```bash
curl -X PUT "http://localhost:8006/api/v1/admin/user-profile/68e0376617a9287ce8677c17/profile" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Updated Admin",
    "lastName": "Updated User",
    "email": "admin@example.com"
  }'
```

## Error Responses

### 401 Unauthorized
```json
{
  "status": false,
  "message": "Admin access required"
}
```

### 404 Not Found
```json
{
  "status": false,
  "message": "User not found"
}
```

### 500 Internal Server Error
```json
{
  "status": false,
  "message": "Internal server error"
}
```

## Testing

### Test Flow

1. **Login as Admin:**
   ```bash
   curl -X POST "http://localhost:8006/api/v1/admin/login" \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@example.com","password":"admin123"}'
   ```

2. **Use the token from login response to test the APIs:**
   ```bash
   # Get user profile
   curl -X GET "http://localhost:8006/api/v1/admin/user-profile/{userId}/profile" \
     -H "Authorization: Bearer {token}"
   
   # Update user profile
   curl -X PUT "http://localhost:8006/api/v1/admin/user-profile/{userId}/profile" \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{"firstName":"Updated Name","lastName":"Updated Last"}'
   ```

## Features

- **Universal Access:** Admins can view and update profiles for any user type
- **Role-Based Security:** Only admin and super-admin roles can access these endpoints
- **Flexible Updates:** Different update fields based on user type
- **Comprehensive Error Handling:** Proper error responses for various scenarios
- **Authentication Required:** All endpoints require valid admin JWT token

## Implementation Notes

- The API automatically detects the user type and applies appropriate update logic
- Fields not provided in the update request are ignored (partial updates supported)
- The API supports both `adminType` and `role` fields in JWT tokens for backward compatibility
- All endpoints use async/await pattern for better error handling
- The API is mounted in protected routes section to ensure proper authentication

## Related APIs

- [Admin Management API](./ADMIN_MANAGEMENT_API.md) - For managing admin users
- [Profile Management APIs](./PROFILE_MANAGEMENT_API_TESTING.md) - For users managing their own profiles
- [User Authentication APIs](./AUTHENTICATION_API.md) - For login and registration
