# TC ID Generation - NEW FORMAT IMPLEMENTED ✅

## FORMAT: GASYYYYDDNNNN (13 DIGITS)

### Structure Breakdown:
- **GAS** = Fixed prefix (Govt. Arts & Science College)
- **YYYY** = Joining Year (from student admission date)
- **DD** = Department Code (2 digits, padded)
- **NNNN** = Random 4-digit number (1000-9999)

## EXAMPLES:

```
GAS2023054821
GAS2023011934
GAS2023076625
GAS2024021567
GAS2022031289
```

All exactly 13 characters.

## GENERATION LOGIC:

1. **Extract Joining Year** from student's `dateOfAdmission`
2. **Get Department Code** from student's department
3. **Generate Random** 4-digit number (1000-9999)
4. **Combine**: GAS + Year + Dept + Random
5. **Check Uniqueness** - if duplicate, regenerate
6. **Validate Length** = 13 characters
7. **Save** with joiningYear and departmentCode

## VALIDATION RULES ✅

- ✅ Department Code must exist
- ✅ Admission Date must be available
- ✅ TC ID length must be exactly 13
- ✅ No manual override allowed
- ✅ Automatic regeneration on duplicate
- ✅ Random number between 1000-9999

## DATABASE STORAGE ✅

**TC Model Fields:**
```javascript
{
  tcId: String (Unique, Indexed),
  joiningYear: Number,
  departmentCode: String,
  randomSequence: String,
  student: ObjectId,
  // ... other fields
}
```

## DISPLAY LOCATIONS:

1. ✅ TC Form (Read-only after generation)
2. ✅ TC Issued List Page
3. ✅ Printed Certificate (Top Right Corner)

## ERROR HANDLING:

- Missing admission date → Error: "Student admission date not found"
- Missing department code → Error: "Department code not found"
- Invalid length → Error: "TC ID generation failed"
- Duplicate found → Auto-regenerate silently

## USAGE:

### Generate TC:
```
1. Admin selects student
2. Fills TC form
3. Clicks "Generate TC"
4. System automatically:
   - Extracts joining year from admission date
   - Gets department code
   - Generates 4-digit random number
   - Creates: GAS + Year + Dept + Random
   - Validates uniqueness
   - Saves TC with 13-digit ID
```

### Example Flow:

**Student Details:**
- Admission Date: 2023-06-15
- Department: Computer Science (Code: 05)

**TC ID Generated:**
- Prefix: GAS
- Year: 2023
- Dept: 05
- Random: 4821
- **Result: GAS2023054821** ✅

## TESTING CHECKLIST:

- [ ] Create student with admission date
- [ ] Assign department with code
- [ ] Generate TC
- [ ] Verify TC ID format: GASYYYYDDNNNN
- [ ] Verify length = 13 characters
- [ ] Verify joining year matches admission year
- [ ] Verify department code is correct
- [ ] Generate multiple TCs - verify uniqueness
- [ ] Print TC - verify ID appears top-right

## FILES MODIFIED:

1. ✅ `/backend/controllers/tcController.js` - New generation logic
2. ✅ `/backend/models/TC.js` - Added fields and index

## SYSTEM READY ✅

Restart backend to apply the new TC ID format!

All TCs will now be generated in the format: **GASYYYYDDNNNN**
