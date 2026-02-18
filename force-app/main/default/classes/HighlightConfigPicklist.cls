public with sharing class HighlightConfigPicklist extends VisualEditor.DynamicPickList {

    public override VisualEditor.DataRow getDefaultValue() {
        return new VisualEditor.DataRow('-- None (use properties) --', '');
    }

    public override VisualEditor.DynamicPickListRows getValues() {
        VisualEditor.DynamicPickListRows rows = new VisualEditor.DynamicPickListRows();
        rows.addRow(new VisualEditor.DataRow('-- None (use properties) --', ''));
        for (Highlight_Config__c cfg : [SELECT Name FROM Highlight_Config__c ORDER BY Name LIMIT 200]) {
            rows.addRow(new VisualEditor.DataRow(cfg.Name, cfg.Name));
        }
        return rows;
    }
}
