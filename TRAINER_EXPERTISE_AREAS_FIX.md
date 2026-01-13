# Trainer Expertise Areas Fix

## 🎯 **Issues Fixed**

### **1. Approvals List API for Trainers**
- **Issue**: `expertiseAreas` field was returning only ObjectIds instead of skill names
- **URL**: `/api/v1/admin/approvals/list?type=trainer`

### **2. Trainers List API**
- **Issue**: `expertiseAreas` field was returning only ObjectIds instead of skill names
- **URL**: `/api/v1/admin/trainers`

### **3. Trainer Model Schema**
- **Issue**: `expertiseAreas` was defined as `[String]` but should be `[Schema.Types.ObjectId]` to reference Skills

## ✅ **Changes Made**

### **1. Fixed Trainer Model Schema**
**File**: `src/Model/Trainer.ts`
```typescript
// Before
expertiseAreas: [String],

// After  
expertiseAreas: [Schema.Types.ObjectId],
```

### **2. Added Trainer Aggregation Pipeline in Approvals API**
**File**: `src/Controller/Approval/ApprovalManagement.ts`

Added new aggregation pipeline for trainer type:
```typescript
} else if (req.query.type === 'trainer' || req.query.applicantType === 'trainer') {
    const trainerAggregationPipeline: any[] = [
        { $match: filter },
        {
            $lookup: {
                from: 'admins',
                localField: 'reviewedBy',
                foreignField: '_id',
                as: 'reviewedBy'
            }
        },
        { $unwind: { path: '$reviewedBy', preserveNullAndEmptyArrays: true } },
        {
            $lookup: {
                from: 'trainers',
                localField: 'applicantId',
                foreignField: '_id',
                as: 'trainer'
            }
        },
        { $unwind: { path: '$trainer', preserveNullAndEmptyArrays: true } },
        {
            $lookup: {
                from: 'skills',
                localField: 'trainer.expertiseAreas',
                foreignField: '_id',
                as: 'expertiseAreasDetails'
            }
        },
        {
            $addFields: {
                applicantDetails: {
                    name: '$trainer.name',
                    firstName: '$trainer.name',
                    lastName: '',
                    email: '$trainer.email',
                    profileImage: '$trainer.profileImage',
                    expertiseAreas: '$expertiseAreasDetails'
                }
            }
        }
        // ... rest of pipeline
    ];
}
```

### **3. Updated Response Formatting**
**File**: `src/Controller/Approval/ApprovalManagement.ts`

Added trainer handling in `formatApprovalResponse`:
```typescript
} else if ((approval.applicantType === 'trainer' || approval.type === 'trainer') && approval.applicantDetails) {
    baseResponse.applicantDetails = approval.applicantDetails;
} else if ((approval.applicantType === 'trainer' || approval.type === 'trainer') && approval.applicantId) {
    // Fallback for trainer non-aggregation results
    const applicant = approval.applicantId;
    baseResponse.applicantDetails = {
        name: applicant.name || 'N/A',
        firstName: applicant.name || 'N/A',
        lastName: '',
        email: applicant.email || 'N/A',
        profileImage: applicant.profileImage || 'N/A',
        expertiseAreas: applicant.expertiseAreas || []
    };
}
```

### **4. Fixed Trainers List API**
**File**: `src/Controller/Admin/TrainerManagement.ts`

Added population for expertise areas:
```typescript
// Before
TrainerModel.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(limit),

// After
TrainerModel.find(filter)
    .populate('expertiseAreas', 'skillName isActive')
    .sort(sort)
    .skip(skip)
    .limit(limit),
```

Updated response formatting:
```typescript
// Before
expertiseAreas: trainer.expertiseAreas || [],

// After
expertiseAreas: trainer.expertiseAreas ? trainer.expertiseAreas.map((skill: any) => ({
    _id: skill._id,
    skillName: skill.skillName,
    isActive: skill.isActive
})) : [],
```

## 🎯 **Expected Results**

### **Approvals List API Response**
```json
{
  "data": {
    "approvals": [
      {
        "applicantDetails": {
          "name": "John Trainer",
          "firstName": "John Trainer",
          "lastName": "",
          "email": "john@trainer.com",
          "profileImage": "https://...",
          "expertiseAreas": [
            {
              "_id": "68ee2e68e606dc796a53c7c2",
              "skillName": "JavaScript",
              "isActive": true
            },
            {
              "_id": "68ee2e68e606dc796a53c7c3", 
              "skillName": "React",
              "isActive": true
            }
          ]
        }
      }
    ]
  }
}
```

### **Trainers List API Response**
```json
{
  "data": {
    "trainers": [
      {
        "expertiseAreas": [
          {
            "_id": "68ee2e68e606dc796a53c7c2",
            "skillName": "JavaScript",
            "isActive": true
          }
        ]
      }
    ]
  }
}
```

## 🚀 **Testing**
The changes are compiled and ready for testing:

1. **Test Approvals API**: `GET /api/v1/admin/approvals/list?type=trainer`
2. **Test Trainers List API**: `GET /api/v1/admin/trainers`

Both APIs should now return skill names and details instead of just ObjectIds for `expertiseAreas`.
