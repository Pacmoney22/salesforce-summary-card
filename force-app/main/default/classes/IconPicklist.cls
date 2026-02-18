public class IconPicklist extends VisualEditor.DynamicPickList {

    public override VisualEditor.DataRow getDefaultValue() {
        return new VisualEditor.DataRow('Contact (standard:contact)', 'standard:contact');
    }

    public override VisualEditor.DynamicPickListRows getValues() {
        VisualEditor.DynamicPickListRows rows = new VisualEditor.DynamicPickListRows();

        // Standard icons
        addRow(rows, 'Account', 'standard:account');
        addRow(rows, 'Contact', 'standard:contact');
        addRow(rows, 'Lead', 'standard:lead');
        addRow(rows, 'Opportunity', 'standard:opportunity');
        addRow(rows, 'Case', 'standard:case');
        addRow(rows, 'Task', 'standard:task');
        addRow(rows, 'Event', 'standard:event');
        addRow(rows, 'Campaign', 'standard:campaign');
        addRow(rows, 'Dashboard', 'standard:dashboard');
        addRow(rows, 'Report', 'standard:report');
        addRow(rows, 'User', 'standard:user');
        addRow(rows, 'Groups', 'standard:groups');
        addRow(rows, 'Product', 'standard:product');
        addRow(rows, 'Orders', 'standard:orders');
        addRow(rows, 'Contract', 'standard:contract');

        // Utility icons
        addRow(rows, 'Email', 'utility:email');
        addRow(rows, 'Phone', 'utility:phone');
        addRow(rows, 'Call', 'utility:call');
        addRow(rows, 'Location', 'utility:location');
        addRow(rows, 'World / Website', 'utility:world');
        addRow(rows, 'Link', 'utility:link');
        addRow(rows, 'Clock', 'utility:clock');
        addRow(rows, 'Chart', 'utility:chart');
        addRow(rows, 'Trending', 'utility:trending');
        addRow(rows, 'Cart / Shopping', 'utility:cart');
        addRow(rows, 'Money', 'utility:money');
        addRow(rows, 'Identity', 'utility:identity');
        addRow(rows, 'Number', 'utility:number_input');
        addRow(rows, 'Record', 'utility:record');
        addRow(rows, 'Description', 'utility:description');
        addRow(rows, 'Note', 'utility:note');
        addRow(rows, 'Search', 'utility:search');
        addRow(rows, 'Settings', 'utility:settings');
        addRow(rows, 'Info', 'utility:info');
        addRow(rows, 'Warning', 'utility:warning');
        addRow(rows, 'Check', 'utility:check');
        addRow(rows, 'Star', 'utility:favorite');
        addRow(rows, 'Flag', 'utility:flag');
        addRow(rows, 'Home', 'utility:home');
        addRow(rows, 'Layout', 'utility:layout');
        addRow(rows, 'People', 'utility:people');
        addRow(rows, 'Like', 'utility:like');
        addRow(rows, 'Heart', 'utility:heart');
        addRow(rows, 'Date', 'utility:date_input');
        addRow(rows, 'Edit', 'utility:edit');
        addRow(rows, 'Download', 'utility:download');
        addRow(rows, 'Share', 'utility:share');

        return rows;
    }

    private static void addRow(VisualEditor.DynamicPickListRows rows, String label, String value) {
        rows.addRow(new VisualEditor.DataRow(label + ' (' + value + ')', value));
    }
}
