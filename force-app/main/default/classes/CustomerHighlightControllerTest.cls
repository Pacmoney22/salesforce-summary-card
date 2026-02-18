@IsTest
private with sharing class CustomerHighlightControllerTest {

    @TestSetup
    static void setupTestData() {
        Highlight_Config__c cfg = new Highlight_Config__c(
            Name = 'Test Contact Card',
            Config_JSON__c = '{"objectApiName":"Contact","nameField":"Name"}'
        );
        insert cfg;
    }

    // ── Schema Metadata Tests ──

    @IsTest
    static void testGetAvailableObjects() {
        List<CustomerHighlightController.PicklistOption> objects =
            CustomerHighlightController.getAvailableObjects();
        System.assertNotEquals(0, objects.size(), 'Should return at least one object');

        Boolean foundAccount = false;
        for (CustomerHighlightController.PicklistOption opt : objects) {
            if (opt.value == 'Account') {
                foundAccount = true;
                break;
            }
        }
        System.assert(foundAccount, 'Should include Account in results');
    }

    @IsTest
    static void testGetObjectFields() {
        List<CustomerHighlightController.PicklistOption> fields =
            CustomerHighlightController.getObjectFields('Account');
        System.assertNotEquals(0, fields.size(), 'Account should have fields');

        Boolean foundName = false;
        for (CustomerHighlightController.PicklistOption opt : fields) {
            if (opt.value == 'Name') {
                foundName = true;
                System.assertNotEquals(null, opt.extra, 'Field type should be populated');
                break;
            }
        }
        System.assert(foundName, 'Account should have a Name field');
    }

    @IsTest
    static void testGetObjectFieldsBlank() {
        List<CustomerHighlightController.PicklistOption> fields =
            CustomerHighlightController.getObjectFields('');
        System.assertEquals(0, fields.size(), 'Blank object should return empty list');
    }

    @IsTest
    static void testGetObjectFieldsInvalid() {
        List<CustomerHighlightController.PicklistOption> fields =
            CustomerHighlightController.getObjectFields('NonExistentObject__xyz');
        System.assertEquals(0, fields.size(), 'Invalid object should return empty list');
    }

    @IsTest
    static void testGetRelatedLists() {
        List<CustomerHighlightController.PicklistOption> related =
            CustomerHighlightController.getRelatedLists('Account');
        System.assertNotEquals(0, related.size(), 'Account should have related lists');

        Boolean foundContacts = false;
        for (CustomerHighlightController.PicklistOption opt : related) {
            if (opt.value == 'Contacts') {
                foundContacts = true;
                System.assertEquals('Contact', opt.extra, 'Child object should be Contact');
                break;
            }
        }
        System.assert(foundContacts, 'Account should have Contacts relationship');
    }

    @IsTest
    static void testGetRelatedListsBlank() {
        List<CustomerHighlightController.PicklistOption> related =
            CustomerHighlightController.getRelatedLists('');
        System.assertEquals(0, related.size(), 'Blank object should return empty list');
    }

    @IsTest
    static void testGetRelatedListsInvalid() {
        List<CustomerHighlightController.PicklistOption> related =
            CustomerHighlightController.getRelatedLists('NonExistentObject__xyz');
        System.assertEquals(0, related.size(), 'Invalid object should return empty list');
    }

    @IsTest
    static void testPicklistOptionSorting() {
        CustomerHighlightController.PicklistOption a =
            new CustomerHighlightController.PicklistOption('a', 'Alpha');
        CustomerHighlightController.PicklistOption b =
            new CustomerHighlightController.PicklistOption('b', 'Beta');
        System.assert(a.compareTo(b) < 0, 'Alpha should sort before Beta');
        System.assert(b.compareTo(a) > 0, 'Beta should sort after Alpha');
    }

    // ── Config CRUD Tests ──

    @IsTest
    static void testSaveConfigNew() {
        String configId = CustomerHighlightController.saveConfig(
            'New Config',
            '{"objectApiName":"Account","nameField":"Name"}'
        );
        System.assertNotEquals(null, configId, 'Should return an Id');

        Highlight_Config__c saved = [
            SELECT Name, Config_JSON__c FROM Highlight_Config__c WHERE Id = :configId
        ];
        System.assertEquals('New Config', saved.Name);
        System.assert(saved.Config_JSON__c.contains('Account'), 'Should contain Account');
    }

    @IsTest
    static void testSaveConfigUpdate() {
        String configId = CustomerHighlightController.saveConfig(
            'Test Contact Card',
            '{"objectApiName":"Contact","nameField":"FirstName"}'
        );
        System.assertNotEquals(null, configId);

        List<Highlight_Config__c> configs = [
            SELECT Id FROM Highlight_Config__c WHERE Name = 'Test Contact Card'
        ];
        System.assertEquals(1, configs.size(), 'Should have exactly one record (upserted)');
    }

    @IsTest
    static void testSaveConfigBlankName() {
        try {
            CustomerHighlightController.saveConfig('', '{"objectApiName":"Account"}');
            System.assert(false, 'Should have thrown');
        } catch (AuraHandledException e) {
            System.assertNotEquals(null, e.getMessage(), 'Error message should not be null');
        }
    }

    @IsTest
    static void testSaveConfigBlankJson() {
        try {
            CustomerHighlightController.saveConfig('Some Name', '');
            System.assert(false, 'Should have thrown');
        } catch (AuraHandledException e) {
            System.assertNotEquals(null, e.getMessage(), 'Error message should not be null');
        }
    }

    @IsTest
    static void testLoadConfig() {
        String json = CustomerHighlightController.loadConfig('Test Contact Card');
        System.assertNotEquals(null, json, 'Should return JSON');
        System.assert(json.contains('Contact'), 'Should contain Contact');
    }

    @IsTest
    static void testLoadConfigNotFound() {
        String json = CustomerHighlightController.loadConfig('NonExistentConfig');
        System.assertEquals(null, json, 'Should return null for missing config');
    }

    @IsTest
    static void testLoadConfigBlank() {
        String json = CustomerHighlightController.loadConfig('');
        System.assertEquals(null, json, 'Should return null for blank name');
    }

    @IsTest
    static void testGetConfigNames() {
        List<CustomerHighlightController.PicklistOption> names =
            CustomerHighlightController.getConfigNames();
        System.assertNotEquals(0, names.size(), 'Should have at least one config');

        Boolean foundTestConfig = false;
        for (CustomerHighlightController.PicklistOption opt : names) {
            if (opt.value == 'Test Contact Card') {
                foundTestConfig = true;
                break;
            }
        }
        System.assert(foundTestConfig, 'Should find the test config');
    }

    @IsTest
    static void testDeleteConfig() {
        CustomerHighlightController.deleteConfig('Test Contact Card');
        List<Highlight_Config__c> remaining = [
            SELECT Id FROM Highlight_Config__c WHERE Name = 'Test Contact Card'
        ];
        System.assertEquals(0, remaining.size(), 'Config should be deleted');
    }

    @IsTest
    static void testDeleteConfigNotFound() {
        // Should not throw for missing config
        CustomerHighlightController.deleteConfig('NonExistentConfig');
    }

    @IsTest
    static void testDeleteConfigBlank() {
        // Should not throw for blank name
        CustomerHighlightController.deleteConfig('');
    }

    // ── ObjectPicklist (VisualEditor.DynamicPickList) ──

    @IsTest
    static void testObjectPicklistDefault() {
        ObjectPicklist picker = new ObjectPicklist();
        VisualEditor.DataRow defaultRow = picker.getDefaultValue();
        System.assertEquals('Contact', defaultRow.getValue(), 'Default should be Contact');
    }

    @IsTest
    static void testObjectPicklistValues() {
        ObjectPicklist picker = new ObjectPicklist();
        VisualEditor.DynamicPickListRows rows = picker.getValues();
        System.assertNotEquals(0, rows.size(), 'Should return objects');
    }

    // ── IconPicklist (VisualEditor.DynamicPickList) ──

    @IsTest
    static void testIconPicklistDefault() {
        IconPicklist picker = new IconPicklist();
        VisualEditor.DataRow defaultRow = picker.getDefaultValue();
        System.assertEquals('standard:contact', defaultRow.getValue(), 'Default should be standard:contact');
    }

    @IsTest
    static void testIconPicklistValues() {
        IconPicklist picker = new IconPicklist();
        VisualEditor.DynamicPickListRows rows = picker.getValues();
        System.assert(rows.size() > 30, 'Should return curated icon list');
    }

    // ── HighlightConfigPicklist (VisualEditor.DynamicPickList) ──

    @IsTest
    static void testHighlightConfigPicklistDefault() {
        HighlightConfigPicklist picker = new HighlightConfigPicklist();
        VisualEditor.DataRow defaultRow = picker.getDefaultValue();
        System.assertEquals('', defaultRow.getValue(), 'Default should be empty string');
    }

    @IsTest
    static void testHighlightConfigPicklistValues() {
        HighlightConfigPicklist picker = new HighlightConfigPicklist();
        VisualEditor.DynamicPickListRows rows = picker.getValues();
        // At least the "None" option + test setup config
        System.assert(rows.size() >= 2, 'Should have at least None option plus test config');
    }
}
