# Industry Database Update

This document explains how to update the industry database to remove image fields and add new industries.

## Changes Made

### Backend Changes:

1. **Model Update** (`src/models/Industrymodel.js`):
   - Removed `industryimage` field from schema
   - Simplified schema to only include `name` field

2. **Controller Update** (`src/controllers/IndustryController.js`):
   - Removed image handling from `addIndustry` function
   - Removed image validation requirements

3. **Route Update** (`src/routes/industryTypeRoute.js`):
   - Removed image upload middleware from add industry route

## New Industries to Add:

- Information Technology
- Logistics
- Finance
- Healthcare
- Hospitality & Tourism

## How to Run the Update

### Option 1: Run the Complete Update Script

```bash
cd backend
node update-industries.js
```

This script will:

1. Remove `industryimage` field from all existing industries
2. Add the new industries (if they don't already exist)
3. Display a summary of all industries

### Option 2: Run Individual Scripts

#### Remove Image Fields Only:

```bash
cd backend
node remove-industry-images.js
```

#### Add New Industries Only:

```bash
cd backend
node add-industries.js
```

## Verification

After running the script, you should see:

- All existing industries without the `industryimage` field
- New industries added to the database
- A complete list of all industries

## Environment Requirements

Make sure your `.env` file has the correct `MONGO_URI` configured:

```
MONGO_URI=mongodb://localhost:27017/your-database-name
```

## Notes

- The scripts are safe to run multiple times
- Existing industries won't be duplicated
- The scripts will skip adding industries that already exist
- All changes are logged to the console for verification
