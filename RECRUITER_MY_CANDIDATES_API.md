# Recruiter My Candidates API Documentation

## Overview
This API allows recruiters to view jobseekers they have created, with advanced filtering options including the ability to exclude or show only candidates who have applied for specific jobs.

## Endpoint
```
GET /api/v1/recruiter/jobseeker/my-candidates
```

## Authentication
- **Required**: Yes
- **Token Type**: Bearer Token
- **Role**: Recruiter

## Query Parameters

### Pagination
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | 1 | Page number for pagination |
| `limit` | number | 20 | Number of items per page |

### Basic Filters
| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by jobseeker status (`active`, `inactive`, `blocked`, `pending`) |
| `isVerified` | boolean | Filter by verification status |
| `gender` | string | Filter by gender (`male`, `female`, `other`) |
| `currentWorkingStatus` | string | Filter by work status (`working`, `not-working`, `serving-notice-period`) |
| `signupStage` | number | Filter by signup stage (1-5) |

### Experience & Salary Filters
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `experienceRange` | string | Filter by experience range | `"0-1"`, `"1-3"`, `"3-5"`, `"5+"` |
| `salaryRange` | string | Filter by expected salary range | `"0-50000"`, `"50000-100000"`, `"100000+"` |

### Location & Skills
| Parameter | Type | Description |
|-----------|------|-------------|
| `location` | string | Filter by location (searches current address, permanent address, and preferred location) |
| `skills` | string | Comma-separated skills to filter by |

### Search & Sort
| Parameter | Type | Description |
|-----------|------|-------------|
| `search` | string | Search across name, email, about, skills, role, industry, expertise, and functional area |
| `sortBy` | string | Sort field (`createdAt`, `updatedAt`, `name`, `signupProgress`, `totalExperience`, `expectedSalary`) |
| `sortOrder` | string | Sort order (`asc`, `desc`) |

### Application Filters (NEW)
| Parameter | Type | Description |
|-----------|------|-------------|
| `excludeAppliedForJob` | string | Job ID - exclude candidates who have already applied for this job |
| `showOnlyApplied` | boolean | When used with `excludeAppliedForJob`, show only candidates who have applied for the specific job |

## Response Format

### Success Response (200)
```json
{
  "status": true,
  "message": "Recruiter job seekers retrieved successfully",
  "data": {
    "jobSeekers": [
      {
        "_id": "68da4e8e1fbf89497ff216d4",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "profilePicture": "https://example.com/profile.jpg",
        "phone": {
          "number": "1234567890",
          "countryCode": "+1"
        },
        "about": "Experienced software developer...",
        "skills": ["JavaScript", "React", "Node.js"],
        "experienceDetails": [...],
        "education": [...],
        "certifications": [...],
        "signupProgress": 100,
        "completedStages": [1, 2, 3, 4, 5],
        "currentStage": 6,
        "status": "active",
        "isVerified": true,
        "totalExperience": 5,
        "expectedSalary": 80000,
        "currentSalary": 75000,
        "gender": "male",
        "currentWorkingStatus": "working",
        "preferredLocation": "New York, NY",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-20T14:45:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalJobSeekers": 100,
      "hasNextPage": true,
      "hasPrevPage": false,
      "limit": 20
    },
    "filters": {
      "status": "active",
      "search": "javascript",
      "sortBy": "createdAt",
      "sortOrder": "desc",
      "signupStage": 5,
      "isVerified": true,
      "gender": "male",
      "currentWorkingStatus": "working",
      "experienceRange": "3-5",
      "salaryRange": "70000-90000",
      "location": "New York",
      "skills": "JavaScript,React",
      "excludeAppliedForJob": "68ded8a6399dbc75435d008d",
      "showOnlyApplied": false
    }
  }
}
```

### Error Responses

#### 401 Unauthorized
```json
{
  "status": false,
  "message": "Recruiter not authenticated"
}
```

#### 500 Internal Server Error
```json
{
  "status": false,
  "message": "Internal server error"
}
```

## Use Cases

### 1. View All My Candidates
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker/my-candidates" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN"
```

### 2. Find Candidates Who Haven't Applied for a Specific Job
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker/my-candidates?excludeAppliedForJob=68ded8a6399dbc75435d008d" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN"
```

### 3. Find Candidates Who Have Applied for a Specific Job
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker/my-candidates?excludeAppliedForJob=68ded8a6399dbc75435d008d&showOnlyApplied=true" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN"
```

### 4. Search for JavaScript Developers in New York
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker/my-candidates?search=javascript&location=New York&skills=JavaScript,React" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN"
```

### 5. Find Mid-Level Candidates with 3-5 Years Experience
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker/my-candidates?experienceRange=3-5&currentWorkingStatus=working&sortBy=totalExperience&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN"
```

### 6. Paginated Results
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker/my-candidates?page=2&limit=10" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN"
```

## Key Features

### 1. **Recruiter-Specific Filtering**
- Only shows jobseekers created by the authenticated recruiter
- Uses `addedBy` field to filter candidates

### 2. **Application Status Filtering**
- `excludeAppliedForJob`: Exclude candidates who have already applied for a specific job
- `showOnlyApplied`: Show only candidates who have applied for a specific job
- Useful for finding fresh candidates or tracking application status

### 3. **Advanced Search**
- Searches across multiple fields: name, email, about, skills, role, industry, expertise
- Case-insensitive search with regex matching

### 4. **Comprehensive Filtering**
- Status, verification, gender, work status
- Experience and salary range filtering
- Location-based filtering (current, permanent, preferred)
- Skills-based filtering

### 5. **Flexible Sorting**
- Sort by any field in ascending or descending order
- Default sorting by creation date (newest first)

### 6. **Pagination**
- Configurable page size
- Complete pagination metadata
- Efficient database queries with skip/limit

## Performance Considerations

- **Indexing**: Uses database indexes on `addedBy`, `status`, `isVerified`, and other filter fields
- **Efficient Queries**: Uses MongoDB aggregation for application filtering
- **Pagination**: Implements skip/limit for large datasets
- **Selective Fields**: Excludes password and version fields for security

## Security

- **Authentication Required**: Only authenticated recruiters can access
- **Data Isolation**: Recruiters can only see their own candidates
- **Sensitive Data**: Password and internal fields are excluded from response

## Error Handling

- Comprehensive error handling with try-catch blocks
- Detailed error logging for debugging
- User-friendly error messages
- Proper HTTP status codes

## Testing

### PowerShell Test Script
```powershell
# Test basic functionality
$headers = @{
    "Authorization" = "Bearer YOUR_RECRUITER_TOKEN"
    "Content-Type" = "application/json"
}

# Get all candidates
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/recruiter/jobseeker/my-candidates" -Method GET -Headers $headers
Write-Host "Total candidates: $($response.data.pagination.totalJobSeekers)"

# Test application filtering
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/recruiter/jobseeker/my-candidates?excludeAppliedForJob=JOB_ID" -Method GET -Headers $headers
Write-Host "Candidates who haven't applied: $($response.data.jobSeekers.Count)"
```

This API provides recruiters with powerful tools to manage their candidate pool and make informed decisions about job applications.
