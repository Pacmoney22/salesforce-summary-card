public class ObjectPicklist extends VisualEditor.DynamicPickList {

    public override VisualEditor.DataRow getDefaultValue() {
        return new VisualEditor.DataRow('Contact', 'Contact');
    }

    public override VisualEditor.DynamicPickListRows getValues() {
        VisualEditor.DynamicPickListRows rows = new VisualEditor.DynamicPickListRows();
        for (Schema.SObjectType sot : Schema.getGlobalDescribe().values()) {
            Schema.DescribeSObjectResult d = sot.getDescribe();
            String name = d.getName();
            if (d.isAccessible() && d.isQueryable() && d.isSearchable()
                && !name.endsWith('__History') && !name.endsWith('__Share')
                && !name.endsWith('__Feed') && !name.endsWith('__ChangeEvent')
                && !name.endsWith('__Tag') && !name.endsWith('__e')) {
                rows.addRow(new VisualEditor.DataRow(d.getLabel() + ' (' + name + ')', name));
            }
        }
        return rows;
    }
}
