public with sharing class CustomerHighlightController {

    public class PicklistOption implements Comparable {
        @AuraEnabled public String value { get; set; }
        @AuraEnabled public String label { get; set; }
        @AuraEnabled public String extra { get; set; }

        public PicklistOption(String value, String label) {
            this.value = value;
            this.label = label;
        }

        public PicklistOption(String value, String label, String extra) {
            this.value = value;
            this.label = label;
            this.extra = extra;
        }

        public Integer compareTo(Object other) {
            return this.label.compareTo(((PicklistOption) other).label);
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<PicklistOption> getAvailableObjects() {
        List<PicklistOption> result = new List<PicklistOption>();
        for (Schema.SObjectType sot : Schema.getGlobalDescribe().values()) {
            Schema.DescribeSObjectResult d = sot.getDescribe();
            String name = d.getName();
            if (d.isAccessible() && d.isQueryable() && d.isSearchable()
                && !name.endsWith('__History') && !name.endsWith('__Share')
                && !name.endsWith('__Feed') && !name.endsWith('__ChangeEvent')
                && !name.endsWith('__Tag') && !name.endsWith('__e')) {
                result.add(new PicklistOption(name, d.getLabel()));
            }
        }
        result.sort();
        return result;
    }

    @AuraEnabled(cacheable=true)
    public static List<PicklistOption> getObjectFields(String objectApiName) {
        List<PicklistOption> result = new List<PicklistOption>();
        if (String.isBlank(objectApiName)) {
            return result;
        }
        Schema.SObjectType sot = Schema.getGlobalDescribe().get(objectApiName);
        if (sot == null) {
            return result;
        }
        for (Schema.SObjectField field : sot.getDescribe().fields.getMap().values()) {
            Schema.DescribeFieldResult dfr = field.getDescribe();
            if (dfr.isAccessible()) {
                result.add(new PicklistOption(
                    dfr.getName(),
                    dfr.getLabel(),
                    String.valueOf(dfr.getType())
                ));
            }
        }
        result.sort();
        return result;
    }

    @AuraEnabled(cacheable=true)
    public static List<PicklistOption> getRelatedLists(String objectApiName) {
        List<PicklistOption> result = new List<PicklistOption>();
        if (String.isBlank(objectApiName)) {
            return result;
        }
        Schema.SObjectType sot = Schema.getGlobalDescribe().get(objectApiName);
        if (sot == null) {
            return result;
        }
        for (Schema.ChildRelationship cr : sot.getDescribe().getChildRelationships()) {
            String relName = cr.getRelationshipName();
            if (relName != null) {
                Schema.DescribeSObjectResult childDesc = cr.getChildSObject().getDescribe();
                if (childDesc.isAccessible() && childDesc.isQueryable()) {
                    result.add(new PicklistOption(
                        relName,
                        childDesc.getLabelPlural(),
                        childDesc.getName()
                    ));
                }
            }
        }
        result.sort();
        return result;
    }

    // ── Config Persistence ──

    @AuraEnabled
    public static String saveConfig(String configName, String configJson) {
        if (String.isBlank(configName) || String.isBlank(configJson)) {
            throw new AuraHandledException('Config name and JSON are required.');
        }

        List<Highlight_Config__c> existing = [
            SELECT Id FROM Highlight_Config__c
            WHERE Name = :configName
            LIMIT 1
        ];

        Highlight_Config__c cfg;
        if (!existing.isEmpty()) {
            cfg = existing[0];
        } else {
            cfg = new Highlight_Config__c(Name = configName);
        }
        cfg.Config_JSON__c = configJson;
        upsert cfg;
        return cfg.Id;
    }

    @AuraEnabled(cacheable=true)
    public static String loadConfig(String configName) {
        if (String.isBlank(configName)) {
            return null;
        }
        List<Highlight_Config__c> configs = [
            SELECT Config_JSON__c FROM Highlight_Config__c
            WHERE Name = :configName
            LIMIT 1
        ];
        if (configs.isEmpty()) {
            return null;
        }
        return configs[0].Config_JSON__c;
    }

    @AuraEnabled(cacheable=true)
    public static List<PicklistOption> getConfigNames() {
        List<PicklistOption> result = new List<PicklistOption>();
        for (Highlight_Config__c cfg : [
            SELECT Name FROM Highlight_Config__c
            ORDER BY Name
            LIMIT 200
        ]) {
            result.add(new PicklistOption(cfg.Name, cfg.Name));
        }
        return result;
    }

    @AuraEnabled
    public static void deleteConfig(String configName) {
        if (String.isBlank(configName)) {
            return;
        }
        List<Highlight_Config__c> configs = [
            SELECT Id FROM Highlight_Config__c
            WHERE Name = :configName
            LIMIT 1
        ];
        if (!configs.isEmpty()) {
            delete configs;
        }
    }
}
