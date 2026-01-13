# Dynamic Dropdown Management APIs - Testing Guide

This document provides comprehensive cURL commands to test the Dynamic Dropdown Management APIs.

**Base URL**: `http://localhost:8006/api/v1` (adjust port as needed)

---

## 🔐 **ACCESS CONTROL**

### **Admin APIs (Require Authentication):**
- ✅ **Super Admin**: Has access to all features automatically
- ✅ **Regular Admin**: Can access if assigned the specific feature permission
- ❌ **Other Users**: Cannot access these admin-only APIs

### **Public APIs (No Authentication Required):**
- ✅ **Anyone**: Can access public dropdown values API
- ✅ **Frontend Applications**: Can fetch dropdown data without authentication
- ✅ **Mobile Apps**: Can access dropdown values for form population

### **Required Feature Permissions (Admin APIs only):**
- `dropdown-management` - Required for all Admin Dropdown Management APIs

---

## 🌐 **PUBLIC DROPDOWN VALUES API**

### **Get Dropdown Values (Public - No Authentication Required)**
```bash
# Get any dropdown values by dropdownId
curl -X GET "http://localhost:8006/api/v1/dropdowns/{dropdownId}/values?activeOnly=true&search=full&sortBy=label&sortOrder=asc"
```

**URL Parameters:**
- `{dropdownId}` - **Any valid dropdown ID** (e.g., job-types, programming-skills, cities, industries, etc.)

**Query Parameters:**
- `activeOnly` (optional): Show only active values (default: true)
- `search` (optional): Search in value, label, description
- `sortBy` (optional): Sort field (`value`, `label`, `sortOrder`)
- `sortOrder` (optional): Sort order (`asc`, `desc`)

**Examples with Different Dropdown Types:**
```bash
# Job Types Dropdown
curl -X GET "http://localhost:8006/api/v1/dropdowns/job-types/values"

# Programming Skills Dropdown
curl -X GET "http://localhost:8006/api/v1/dropdowns/programming-skills/values"

# Cities Dropdown
curl -X GET "http://localhost:8006/api/v1/dropdowns/cities/values"

# Industries Dropdown
curl -X GET "http://localhost:8006/api/v1/dropdowns/industries/values"

# Experience Levels Dropdown
curl -X GET "http://localhost:8006/api/v1/dropdowns/experience-levels/values"

# Training Categories Dropdown
curl -X GET "http://localhost:8006/api/v1/dropdowns/training-categories/values"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Dropdown values retrieved successfully",
  "data": {
    "dropdownId": "job-types",
    "dropdownName": "Job Types",
    "values": [
      {
        "value": "full-time",
        "label": "Full Time",
        "description": "Full-time employment",
        "isActive": true,
        "sortOrder": 0,
        "metadata": {}
      }
    ],
    "totalValues": 3,
    "activeValues": 3
  }
}
```

**Use Cases:**
- Frontend form population
- Mobile app dropdowns
- Public website integration
- Third-party integrations
- No authentication required
- **Works with ANY dropdown type** - just replace `{dropdownId}` with the actual dropdown ID

### **How to Discover Available Dropdowns:**
Since the public API works with any dropdownId, you can:

1. **Check with Admin APIs** (if you have access):
   ```bash
   curl -X GET "http://localhost:8006/api/v1/admin/dropdowns" \
     -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
   ```

2. **Try Common Dropdown IDs**:
   ```bash
   # Common dropdown types you might find
   curl -X GET "http://localhost:8006/api/v1/dropdowns/job-types/values"
   curl -X GET "http://localhost:8006/api/v1/dropdowns/skills/values"
   curl -X GET "http://localhost:8006/api/v1/dropdowns/locations/values"
   curl -X GET "http://localhost:8006/api/v1/dropdowns/cities/values"
   curl -X GET "http://localhost:8006/api/v1/dropdowns/industries/values"
   curl -X GET "http://localhost:8006/api/v1/dropdowns/experience-levels/values"
   curl -X GET "http://localhost:8006/api/v1/dropdowns/education-levels/values"
   curl -X GET "http://localhost:8006/api/v1/dropdowns/salary-ranges/values"
   curl -X GET "http://localhost:8006/api/v1/dropdowns/employment-types/values"
   curl -X GET "http://localhost:8006/api/v1/dropdowns/work-modes/values"
   ```

3. **Handle 404 Errors Gracefully**:
   ```bash
   # If dropdown doesn't exist, you'll get a 404
   curl -X GET "http://localhost:8006/api/v1/dropdowns/non-existent/values"
   # Response: {"status": false, "message": "Dropdown not found"}
   ```

### **Testing with Different Dropdown Types:**
```bash
# Test with programming skills
curl -X GET "http://localhost:8006/api/v1/dropdowns/programming-skills/values?sortBy=label&sortOrder=asc"

# Test with job types and search
curl -X GET "http://localhost:8006/api/v1/dropdowns/job-types/values?search=full&activeOnly=true"

# Test with cities and filtering
curl -X GET "http://localhost:8006/api/v1/dropdowns/cities/values?search=mumbai&sortBy=sortOrder"

# Test with industries
curl -X GET "http://localhost:8006/api/v1/dropdowns/industries/values?sortBy=label&sortOrder=desc"
```

---

## 📋 **2. ADMIN DROPDOWN CRUD OPERATIONS**

### **Create a New Dropdown**
```bash
curl -X POST "http://localhost:8006/api/v1/admin/dropdowns" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dropdownId": "job-types",
    "name": "Job Types",
    "description": "Available job types for job postings",
    "category": "jobs",
    "values": [
      {
        "value": "full-time",
        "label": "Full Time",
        "description": "Full-time employment"
      },
      {
        "value": "part-time",
        "label": "Part Time",
        "description": "Part-time employment"
      },
      {
        "value": "contract",
        "label": "Contract",
        "description": "Contract-based work"
      }
    ]
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Dropdown created successfully",
  "data": {
    "dropdown": {
      "_id": "dropdown_id_here",
      "dropdownId": "job-types",
      "name": "Job Types",
      "description": "Available job types for job postings",
      "category": "jobs",
      "values": [
        {
          "value": "full-time",
          "label": "Full Time",
          "description": "Full-time employment",
          "isActive": true,
          "sortOrder": 0,
          "metadata": {}
        }
      ],
      "isActive": true,
      "isSystem": false,
      "createdBy": "admin_id_here",
      "version": 1,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

### **Get All Dropdowns**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/dropdowns?page=1&limit=10&category=jobs&search=job&isActive=true&sortBy=name&sortOrder=asc" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `category` (optional): Filter by category
- `search` (optional): Search in name, description, dropdownId, category
- `isActive` (optional): Filter by active status (`true`, `false`)
- `isSystem` (optional): Filter by system status (`true`, `false`)
- `sortBy` (optional): Sort field (`name`, `category`, `createdAt`, `updatedAt`)
- `sortOrder` (optional): Sort order (`asc`, `desc`)

**Expected Response:**
```json
{
  "status": true,
  "message": "Dropdowns retrieved successfully",
  "data": {
    "dropdowns": [
      {
        "_id": "dropdown_id_here",
        "dropdownId": "job-types",
        "name": "Job Types",
        "description": "Available job types for job postings",
        "category": "jobs",
        "activeValuesCount": 3,
        "totalValuesCount": 3,
        "isActive": true,
        "isSystem": false,
        "createdBy": "admin_id_here",
        "version": 1,
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalDropdowns": 1,
      "limit": 10,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

### **Get Dropdown Details**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/dropdowns/job-types" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Dropdown details retrieved successfully",
  "data": {
    "dropdown": {
      "_id": "dropdown_id_here",
      "dropdownId": "job-types",
      "name": "Job Types",
      "description": "Available job types for job postings",
      "category": "jobs",
      "values": [
        {
          "value": "full-time",
          "label": "Full Time",
          "description": "Full-time employment",
          "isActive": true,
          "sortOrder": 0,
          "metadata": {}
        }
      ],
      "activeValuesCount": 3,
      "totalValuesCount": 3,
      "isActive": true,
      "isSystem": false,
      "createdBy": "admin_id_here",
      "version": 1,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

### **Update Dropdown**
```bash
curl -X PUT "http://localhost:8006/api/v1/admin/dropdowns/job-types" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Employment Types",
    "description": "Updated description for employment types",
    "category": "employment",
    "isActive": true
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Dropdown updated successfully",
  "data": {
    "dropdown": {
      "_id": "dropdown_id_here",
      "dropdownId": "job-types",
      "name": "Employment Types",
      "description": "Updated description for employment types",
      "category": "employment",
      "isActive": true,
      "isSystem": false,
      "updatedBy": "admin_id_here",
      "version": 2,
      "updatedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

---

## 🎯 **3. VALUES MANAGEMENT OPERATIONS**

### **Get Dropdown Values**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/dropdowns/job-types/values?activeOnly=true&search=full&sortBy=label&sortOrder=asc" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Query Parameters:**
- `activeOnly` (optional): Show only active values (default: true)
- `search` (optional): Search in value, label, description
- `sortBy` (optional): Sort field (`value`, `label`, `sortOrder`)
- `sortOrder` (optional): Sort order (`asc`, `desc`)

**Expected Response:**
```json
{
  "status": true,
  "message": "Dropdown values retrieved successfully",
  "data": {
    "dropdownId": "job-types",
    "dropdownName": "Job Types",
    "values": [
      {
        "value": "full-time",
        "label": "Full Time",
        "description": "Full-time employment",
        "isActive": true,
        "sortOrder": 0,
        "metadata": {}
      }
    ],
    "totalValues": 3,
    "activeValues": 3
  }
}
```

### **Add New Value**
```bash
curl -X POST "http://localhost:8006/api/v1/admin/dropdowns/job-types/values" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "internship",
    "label": "Internship",
    "description": "Internship position",
    "metadata": {
      "duration": "3-6 months",
      "paid": true
    },
    "sortOrder": 4
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Value added successfully",
  "data": {
    "dropdownId": "job-types",
    "value": {
      "value": "internship",
      "label": "Internship",
      "description": "Internship position",
      "isActive": true,
      "sortOrder": 4,
      "metadata": {
        "duration": "3-6 months",
        "paid": true
      }
    },
    "totalValues": 4
  }
}
```

### **Update Value**
```bash
curl -X PUT "http://localhost:8006/api/v1/admin/dropdowns/job-types/values" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "full-time",
    "newValue": "full-time-permanent",
    "label": "Full Time Permanent",
    "description": "Permanent full-time employment",
    "metadata": {
      "benefits": true,
      "vacation": "20 days"
    },
    "sortOrder": 1
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Value updated successfully",
  "data": {
    "dropdownId": "job-types",
    "value": {
      "value": "full-time-permanent",
      "label": "Full Time Permanent",
      "description": "Permanent full-time employment",
      "isActive": true,
      "sortOrder": 1,
      "metadata": {
        "benefits": true,
        "vacation": "20 days"
      }
    },
    "version": 3
  }
}
```

### **Remove Value**
```bash
curl -X DELETE "http://localhost:8006/api/v1/admin/dropdowns/job-types/values" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "contract"
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Value removed successfully",
  "data": {
    "dropdownId": "job-types",
    "removedValue": "contract",
    "remainingValues": 3
  }
}
```

### **Toggle Value Status**
```bash
curl -X PATCH "http://localhost:8006/api/v1/admin/dropdowns/job-types/values/toggle" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "internship"
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Value status toggled successfully",
  "data": {
    "dropdownId": "job-types",
    "value": "internship",
    "isActive": false
  }
}
```

### **Reorder Values**
```bash
curl -X PATCH "http://localhost:8006/api/v1/admin/dropdowns/job-types/values/reorder" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "valueOrders": [
      { "value": "full-time-permanent", "sortOrder": 0 },
      { "value": "part-time", "sortOrder": 1 },
      { "value": "internship", "sortOrder": 2 }
    ]
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Values reordered successfully",
  "data": {
    "dropdownId": "job-types",
    "reorderedValues": [
      { "value": "full-time-permanent", "sortOrder": 0 },
      { "value": "part-time", "sortOrder": 1 },
      { "value": "internship", "sortOrder": 2 }
    ],
    "version": 4
  }
}
```

---

## 📊 **4. BULK OPERATIONS**

### **Bulk Add Values**
```bash
curl -X POST "http://localhost:8006/api/v1/admin/dropdowns/job-types/values/bulk-add" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dropdownId": "job-types",
    "values": [
      {
        "value": "freelance",
        "label": "Freelance",
        "description": "Freelance work",
        "metadata": { "flexible": true }
      },
      {
        "value": "consulting",
        "label": "Consulting",
        "description": "Consulting work",
        "metadata": { "project-based": true }
      }
    ]
  }'
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Values added successfully",
  "data": {
    "dropdownId": "job-types",
    "addedValues": [
      {
        "value": "freelance",
        "label": "Freelance",
        "description": "Freelance work",
        "isActive": true,
        "sortOrder": 5,
        "metadata": { "flexible": true }
      }
    ],
    "totalAdded": 2,
    "totalValues": 6
  }
}
```

---

## 📈 **5. STATISTICS & ANALYTICS**

### **Get Dropdown Statistics**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/dropdowns/stats" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": true,
  "message": "Dropdown statistics retrieved successfully",
  "data": {
    "statistics": {
      "totalDropdowns": 15,
      "activeDropdowns": 12,
      "inactiveDropdowns": 3,
      "systemDropdowns": 5,
      "customDropdowns": 10,
      "totalValues": 150,
      "activeValues": 135,
      "categories": [
        { "category": "jobs", "name": "jobs", "count": 5 },
        { "category": "skills", "name": "skills", "count": 3 },
        { "category": "locations", "name": "locations", "count": 2 }
      ]
    }
  }
}
```

---

## 🔧 **6. TESTING SCENARIOS**

### **Scenario 1: Create Complete Dropdown System**
```bash
# 1. Create job types dropdown
curl -X POST "http://localhost:8006/api/v1/admin/dropdowns" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dropdownId": "job-types",
    "name": "Job Types",
    "category": "jobs",
    "values": [
      { "value": "full-time", "label": "Full Time" },
      { "value": "part-time", "label": "Part Time" }
    ]
  }'

# 2. Create skills dropdown
curl -X POST "http://localhost:8006/api/v1/admin/dropdowns" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dropdownId": "programming-skills",
    "name": "Programming Skills",
    "category": "skills",
    "values": [
      { "value": "javascript", "label": "JavaScript" },
      { "value": "python", "label": "Python" },
      { "value": "java", "label": "Java" }
    ]
  }'

# 3. Create locations dropdown
curl -X POST "http://localhost:8006/api/v1/admin/dropdowns" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dropdownId": "cities",
    "name": "Cities",
    "category": "locations",
    "values": [
      { "value": "mumbai", "label": "Mumbai" },
      { "value": "bangalore", "label": "Bangalore" },
      { "value": "delhi", "label": "Delhi" }
    ]
  }'
```

### **Scenario 2: Manage Values Dynamically**
```bash
# 1. Add new skill
curl -X POST "http://localhost:8006/api/v1/admin/dropdowns/programming-skills/values" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "react",
    "label": "React",
    "description": "React.js framework"
  }'

# 2. Update existing skill
curl -X PUT "http://localhost:8006/api/v1/admin/dropdowns/programming-skills/values" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "javascript",
    "label": "JavaScript (ES6+)",
    "description": "Modern JavaScript with ES6+ features"
  }'

# 3. Reorder skills
curl -X PATCH "http://localhost:8006/api/v1/admin/dropdowns/programming-skills/values/reorder" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "valueOrders": [
      { "value": "javascript", "sortOrder": 0 },
      { "value": "react", "sortOrder": 1 },
      { "value": "python", "sortOrder": 2 },
      { "value": "java", "sortOrder": 3 }
    ]
  }'
```

### **Scenario 3: Search and Filter**
```bash
# 1. Search dropdowns by category
curl -X GET "http://localhost:8006/api/v1/admin/dropdowns?category=skills" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# 2. Search values within a dropdown
curl -X GET "http://localhost:8006/api/v1/admin/dropdowns/programming-skills/values?search=java" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# 3. Get only active values
curl -X GET "http://localhost:8006/api/v1/admin/dropdowns/programming-skills/values?activeOnly=true" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## 🚨 **7. ERROR HANDLING**

### **Invalid Dropdown ID**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/dropdowns/invalid-id" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Dropdown not found"
}
```

### **Duplicate Dropdown ID**
```bash
curl -X POST "http://localhost:8006/api/v1/admin/dropdowns" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dropdownId": "job-types",
    "name": "Duplicate Job Types",
    "category": "jobs"
  }'
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Dropdown with this ID already exists"
}
```

### **Duplicate Value**
```bash
curl -X POST "http://localhost:8006/api/v1/admin/dropdowns/job-types/values" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "full-time",
    "label": "Full Time"
  }'
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Value already exists in this dropdown"
}
```

### **Value Not Found**
```bash
curl -X PUT "http://localhost:8006/api/v1/admin/dropdowns/job-types/values" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "non-existent",
    "label": "New Label"
  }'
```

**Expected Response:**
```json
{
  "status": false,
  "message": "Value not found"
}
```

### **Unauthorized Access**
```bash
curl -X GET "http://localhost:8006/api/v1/admin/dropdowns"
```

**Expected Response:**
```json
{
  "status": false,
  "message": "No credentials sent!"
}
```

---

## 📊 **8. TESTING CHECKLIST**

### **Public API (No Authentication):**
- [ ] Get dropdown values without token
- [ ] Test query parameters (activeOnly, search, sort)
- [ ] Test error handling for invalid dropdown ID
- [ ] Test with different dropdown types (job-types, programming-skills, cities, etc.)
- [ ] Test with various dropdown IDs to ensure universal compatibility
- [ ] Verify 404 responses for non-existent dropdowns

### **Dropdown CRUD Operations:**
- [ ] Create dropdown with initial values
- [ ] Create dropdown without values
- [ ] Get all dropdowns with pagination
- [ ] Get dropdowns with filters (category, search, status)
- [ ] Get dropdown details by ID
- [ ] Update dropdown information
- [ ] Update dropdown status

### **Values Management:**
- [ ] Get dropdown values (all/active only)
- [ ] Search values within dropdown
- [ ] Sort values by different fields
- [ ] Add single value to dropdown
- [ ] Update existing value
- [ ] Remove value from dropdown
- [ ] Toggle value active status
- [ ] Reorder values

### **Bulk Operations:**
- [ ] Bulk add multiple values
- [ ] Handle duplicate values in bulk operations
- [ ] Validate bulk operation results

### **Error Handling:**
- [ ] Invalid dropdown ID
- [ ] Duplicate dropdown ID
- [ ] Duplicate value in dropdown
- [ ] Value not found
- [ ] Unauthorized access
- [ ] Invalid request data

### **Statistics & Analytics:**
- [ ] Get dropdown statistics
- [ ] Verify category counts
- [ ] Check active/inactive counts

---

## 🎯 **9. COMMON USE CASES**

### **Job Portal Dropdowns:**
```bash
# Job Types
dropdownId: "job-types"
values: ["full-time", "part-time", "contract", "internship"]

# Experience Levels
dropdownId: "experience-levels"
values: ["entry-level", "mid-level", "senior-level", "executive"]

# Skills
dropdownId: "technical-skills"
values: ["javascript", "python", "java", "react", "node.js"]

# Locations
dropdownId: "cities"
values: ["mumbai", "bangalore", "delhi", "hyderabad", "pune"]

# Industries
dropdownId: "industries"
values: ["technology", "finance", "healthcare", "education", "retail"]
```

### **Training Portal Dropdowns:**
```bash
# Training Modes
dropdownId: "training-modes"
values: ["online", "offline", "hybrid", "self-paced"]

# Training Categories
dropdownId: "training-categories"
values: ["programming", "design", "marketing", "business", "data-science"]

# Difficulty Levels
dropdownId: "difficulty-levels"
values: ["beginner", "intermediate", "advanced", "expert"]
```

---

## 📝 **10. NOTES**

- All dropdown IDs must be unique across the system
- Values within a dropdown must be unique
- System dropdowns cannot be deleted (isSystem: true)
- Version number increments with each update
- Metadata field supports any JSON object for custom data
- Sort order determines display order of values
- Active/inactive status controls visibility
- All timestamps are in ISO 8601 format
- All IDs are MongoDB ObjectIds
- Pagination is 1-indexed (page 1 is the first page)

---

**Last Updated**: January 2024  
**Version**: 1.0  
**Maintainer**: Development Team
