
# Customer Highlight Component

The Customer Highlight component displays customer information in a clean, card-based layout with enhanced configuration options.

## Features

- Displays customer details in a single, easy-to-view card
- Shows customer profile picture, name, and location information
- Supports both old and new configuration formats for fields and related lists
- Configurable progress bar to show profile completeness
- Support for related lists with customizable fields
- Responsive design using SLDS styling

## Configuration Options

### Card Settings
- **Card Title**: Title to display at the top of the card
- **Header Icon**: Icon to display next to the title
- **Background Color**: Background color of the card (hex format)
- **Text Color**: Text color for the card (hex format)

    
### Fields Configuration
The component supports two formats for configuring fields:

#### Old Format (Comma-separated)
```
Name:standard:user, Phone:utility:call, Email:standard:email
```

#### New Format (JSON Array)
```json
[
  {"apiName": "Name", "iconName": "standard:user"},
  {"apiName": "Phone", "iconName": "utility:call"},
  {"apiName": "Email", "iconName": "standard:email"}
]
```

### Progress Bar
- **Progress Bar Field**: API name of a numeric or percentage field to display as progress
- **Progress Bar Label**: Label to display next to the progress indicator

### Related Lists
- **Related List ID**: API name of the relationship (e.g. Opportunities, Cases)
- **Related List Title**: Title to display for the related list section
- **Related Fields**: Fields to display for related records (supports both formats)
- **Number of Related Records**: How many related records to show

## Usage Examples

### Basic Configuration
```
cardTitle: "Customer Overview"
iconName: "standard:account"
fieldList: "Name:standard:user, Phone:utility:call, Email:standard:email"
```

```
cardTitle: "Customer Profile"
iconName: "standard:contact"
backgroundColor: "#f0f8ff"
textColor: "#000000"
fieldList: "[{\"apiName\": \"Name\", \"iconName\": \"standard:user\"}, {\"apiName\": \"Phone\", \"iconName\": \"utility:call\"}]"
progressField: "Credit_Score__c"
progressLabel: "Profile Completeness"
relatedListId: "Opportunities"
relatedListTitle: "Recent Opportunities"
relatedFields: "[\"Name\", \"Amount\", \"StageName\"]"
relatedListCount: 5
```

## Backward Compatibility

This component maintains full backward compatibility with existing configurations. All existing implementations will continue to work without modification.

## Field Configuration Best Practices

When configuring fields, you can specify icons for better visual presentation:

1. **With Icons**: `"Name:standard:user, Phone:utility:call"`
2. **Without Icons**: `"Name, Phone, Email"`

For JSON array format:
```json
[
  {"apiName": "Name", "iconName": "standard:user"},
  {"apiName": "Phone", "iconName": "utility:call"},
  {"apiName": "Email"}
]
```

## Related List Configuration

For related lists, you can configure:
- **Related List ID**: The API name of the relationship (e.g. Opportunities, Cases)
- **Related List Title**: Title to display for the related list section
- **Related Fields**: Fields to display for related records
- **Number of Related Records**: How many related records to show

Example with multiple fields:
```json
["Name", "Amount", "StageName", "CloseDate"]
```

## Enhanced Error Handling and Loading States

The component now includes improved error handling and loading states to enhance user experience when data is unavailable or loading takes time. Users will see appropriate feedback during these scenarios instead of a blank screen or silent failures.
