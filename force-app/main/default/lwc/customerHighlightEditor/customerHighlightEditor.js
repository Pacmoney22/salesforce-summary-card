import { LightningElement, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getAvailableObjects from '@salesforce/apex/CustomerHighlightController.getAvailableObjects';
import getObjectFields from '@salesforce/apex/CustomerHighlightController.getObjectFields';
import getRelatedLists from '@salesforce/apex/CustomerHighlightController.getRelatedLists';
import getConfigNames from '@salesforce/apex/CustomerHighlightController.getConfigNames';
import loadConfig from '@salesforce/apex/CustomerHighlightController.loadConfig';
import saveConfig from '@salesforce/apex/CustomerHighlightController.saveConfig';
import deleteConfig from '@salesforce/apex/CustomerHighlightController.deleteConfig';

const ICON_OPTIONS = [
    { label: '-- None --', value: '' },
    { label: 'Account', value: 'standard:account' },
    { label: 'Contact', value: 'standard:contact' },
    { label: 'Lead', value: 'standard:lead' },
    { label: 'Opportunity', value: 'standard:opportunity' },
    { label: 'Case', value: 'standard:case' },
    { label: 'Task', value: 'standard:task' },
    { label: 'Event', value: 'standard:event' },
    { label: 'Campaign', value: 'standard:campaign' },
    { label: 'Dashboard', value: 'standard:dashboard' },
    { label: 'Report', value: 'standard:report' },
    { label: 'User', value: 'standard:user' },
    { label: 'Groups', value: 'standard:groups' },
    { label: 'Product', value: 'standard:product' },
    { label: 'Orders', value: 'standard:orders' },
    { label: 'Contract', value: 'standard:contract' },
    { label: 'Email', value: 'utility:email' },
    { label: 'Phone', value: 'utility:phone' },
    { label: 'Call', value: 'utility:call' },
    { label: 'Location', value: 'utility:location' },
    { label: 'World / Website', value: 'utility:world' },
    { label: 'Link', value: 'utility:link' },
    { label: 'Clock', value: 'utility:clock' },
    { label: 'Chart', value: 'utility:chart' },
    { label: 'Trending', value: 'utility:trending' },
    { label: 'Cart / Shopping', value: 'utility:cart' },
    { label: 'Money', value: 'utility:money' },
    { label: 'Identity', value: 'utility:identity' },
    { label: 'Number', value: 'utility:number_input' },
    { label: 'Record', value: 'utility:record' },
    { label: 'Description', value: 'utility:description' },
    { label: 'Note', value: 'utility:note' },
    { label: 'Attach', value: 'utility:attach' },
    { label: 'Search', value: 'utility:search' },
    { label: 'Settings', value: 'utility:settings' },
    { label: 'Info', value: 'utility:info' },
    { label: 'Warning', value: 'utility:warning' },
    { label: 'Check', value: 'utility:check' },
    { label: 'Star', value: 'utility:favorite' },
    { label: 'Flag', value: 'utility:flag' },
    { label: 'Home', value: 'utility:home' },
    { label: 'Layout', value: 'utility:layout' },
    { label: 'People', value: 'utility:people' },
    { label: 'Like', value: 'utility:like' },
    { label: 'Heart', value: 'utility:heart' },
    { label: 'Date', value: 'utility:date_input' },
    { label: 'Edit', value: 'utility:edit' },
    { label: 'Download', value: 'utility:download' },
    { label: 'Share', value: 'utility:share' }
];

const CHART_TYPE_OPTIONS = [
    { label: 'None', value: '' },
    { label: 'Progress Bar', value: 'bar' },
    { label: 'Ring / Donut', value: 'ring' }
];

const PROGRESS_TYPE_OPTIONS = [
    { label: 'Progress Bar', value: 'bar' },
    { label: 'Ring / Donut', value: 'ring' }
];

const NUMERIC_TYPES = new Set([
    'CURRENCY', 'DOUBLE', 'INTEGER', 'LONG', 'PERCENT'
]);

export default class CustomerHighlightEditor extends LightningElement {
    // ── Config Management ──
    configName = '';
    selectedConfigName = '';
    _isExistingConfig = false;
    _isSaving = false;
    _isDeleting = false;

    // ── Preview ──
    previewRecordId = '';

    // ── Form State ──
    cardTitleValue = '';
    iconNameValue = 'standard:contact';
    objectApiNameValue = 'Contact';
    nameFieldValue = 'Name';
    cityFieldValue = '';
    stateFieldValue = '';
    photoFieldValue = 'PhotoUrl';
    gradientStartValue = '#0d47a1';
    gradientEndValue = '#1565c0';
    fieldRows = [];
    progressFieldValue = '';
    progressLabelValue = '';
    progressTypeValue = 'bar';
    relatedListIdValue = '';
    relatedObjValue = '';
    relatedTitleValue = 'Recent Items';
    relatedCountValue = 3;
    relatedFieldRows = [];

    _nextFieldId = 1;
    _nextRelFieldId = 1;
    _objectFields = [];
    _relatedObjectFields = [];
    _objectOptions = [];
    _relatedLists = [];
    _savedConfigs = [];
    _wiredConfigNamesResult;

    // ── Apex Wires ──
    @wire(getConfigNames)
    wiredConfigNames(result) {
        this._wiredConfigNamesResult = result;
        if (result.data) {
            this._savedConfigs = result.data;
        }
    }

    @wire(getAvailableObjects)
    wiredObjects({ data }) {
        if (data) {
            this._objectOptions = data.map((o) => ({
                label: `${o.label} (${o.value})`,
                value: o.value
            }));
        }
    }

    @wire(getObjectFields, { objectApiName: '$objectApiNameValue' })
    wiredMainFields({ data }) {
        if (data) {
            this._objectFields = data;
        }
    }

    @wire(getRelatedLists, { objectApiName: '$objectApiNameValue' })
    wiredRelLists({ data }) {
        if (data) {
            this._relatedLists = data;
        }
    }

    @wire(getObjectFields, { objectApiName: '$relatedObjValue' })
    wiredRelFields({ data }) {
        if (data) {
            this._relatedObjectFields = data;
        }
    }

    // ── Computed: Config Management ──
    get savedConfigOptions() {
        return [
            { label: '-- New Configuration --', value: '' },
            ...this._savedConfigs.map((c) => ({ label: c.label, value: c.value }))
        ];
    }

    get isSaveDisabled() {
        return !this.configName || this._isSaving;
    }

    get isDeleteDisabled() {
        return !this._isExistingConfig || this._isDeleting;
    }

    get saveButtonLabel() {
        return this._isSaving ? 'Saving...' : 'Save';
    }

    get deleteButtonLabel() {
        return this._isDeleting ? 'Deleting...' : 'Delete';
    }

    // ── Computed: Form Options ──
    get iconOptions() {
        return ICON_OPTIONS;
    }
    get chartTypeOptions() {
        return CHART_TYPE_OPTIONS;
    }
    get progressTypeOptions() {
        return PROGRESS_TYPE_OPTIONS;
    }

    get objectOptions() {
        return this._objectOptions;
    }

    get fieldOptions() {
        return [
            { label: '-- None --', value: '' },
            ...this._objectFields.map((f) => ({
                label: `${f.label} (${f.value})`,
                value: f.value
            }))
        ];
    }

    get numericFieldOptions() {
        return [
            { label: '-- None --', value: '' },
            ...this._objectFields
                .filter((f) => NUMERIC_TYPES.has(f.extra))
                .map((f) => ({
                    label: `${f.label} (${f.value})`,
                    value: f.value
                }))
        ];
    }

    get relatedListOptions() {
        return [
            { label: '-- None --', value: '' },
            ...this._relatedLists.map((rl) => ({
                label: `${rl.label} (${rl.value})`,
                value: rl.value
            }))
        ];
    }

    get relatedFieldOptions() {
        return [
            { label: '-- None --', value: '' },
            ...this._relatedObjectFields.map((f) => ({
                label: `${f.label} (${f.value})`,
                value: f.value
            }))
        ];
    }

    get fieldRowsWithMeta() {
        return this.fieldRows.map((row) => {
            const meta = this._objectFields.find((f) => f.value === row.apiName);
            return {
                ...row,
                isNumeric: meta ? NUMERIC_TYPES.has(meta.extra) : false
            };
        });
    }

    get hasFieldRows() {
        return this.fieldRows.length > 0;
    }

    get hasRelatedFieldRows() {
        return this.relatedFieldRows.length > 0;
    }

    get showRelatedConfig() {
        return !!this.relatedListIdValue;
    }

    get gradientPreviewStyle() {
        return `background: linear-gradient(90deg, ${this.gradientStartValue}, ${this.gradientEndValue});`;
    }

    // ── Computed: Preview ──
    get showPreview() {
        return !!this.previewRecordId;
    }

    get serializedFieldList() {
        const json = this.fieldRows
            .filter((r) => r.apiName)
            .map((r) => {
                const entry = { apiName: r.apiName, group: r.group || 1 };
                if (r.iconName) entry.icon = r.iconName;
                if (r.label) entry.label = r.label;
                if (r.chartType) entry.chartType = r.chartType;
                return entry;
            });
        return json.length > 0 ? JSON.stringify(json) : '';
    }

    get serializedRelatedFields() {
        return this.relatedFieldRows
            .filter((r) => r.apiName)
            .map((r) => r.apiName)
            .join(', ');
    }

    // ── Config Management Handlers ──
    handleConfigSelect(event) {
        const name = event.detail.value;
        this.selectedConfigName = name;
        if (name) {
            this._loadExistingConfig(name);
        } else {
            this._resetToDefaults();
        }
    }

    handleConfigName(event) {
        this.configName = event.detail.value;
    }

    async _loadExistingConfig(name) {
        try {
            const json = await loadConfig({ configName: name });
            if (json) {
                const cfg = JSON.parse(json);
                this._applyConfig(cfg);
                this.configName = name;
                this._isExistingConfig = true;
            }
        } catch (err) {
            this._showToast('Error', 'Failed to load configuration.', 'error');
        }
    }

    _applyConfig(cfg) {
        this.cardTitleValue = cfg.cardTitle || '';
        this.iconNameValue = cfg.iconName || 'standard:contact';
        this.objectApiNameValue = cfg.objectApiName || 'Contact';
        this.nameFieldValue = cfg.nameField || 'Name';
        this.cityFieldValue = cfg.cityField || '';
        this.stateFieldValue = cfg.stateField || '';
        this.photoFieldValue = cfg.photoField || 'PhotoUrl';
        this.gradientStartValue = cfg.gradientStartColor || '#0d47a1';
        this.gradientEndValue = cfg.gradientEndColor || '#1565c0';
        this.progressFieldValue = cfg.progressField || '';
        this.progressLabelValue = cfg.progressLabel || '';
        this.progressTypeValue = cfg.progressDisplayType || 'bar';
        this.relatedListIdValue = cfg.relatedListId || '';
        this.relatedObjValue = cfg.relatedObjectApiName || '';
        this.relatedTitleValue = cfg.relatedListTitle || 'Recent Items';
        this.relatedCountValue = cfg.relatedListCount || 3;
        this._parseFieldRows(cfg.fieldList || '');
        this._parseRelatedFieldRows(cfg.relatedFields || '');
    }

    _resetToDefaults() {
        this.configName = '';
        this._isExistingConfig = false;
        this.cardTitleValue = '';
        this.iconNameValue = 'standard:contact';
        this.objectApiNameValue = 'Contact';
        this.nameFieldValue = 'Name';
        this.cityFieldValue = '';
        this.stateFieldValue = '';
        this.photoFieldValue = 'PhotoUrl';
        this.gradientStartValue = '#0d47a1';
        this.gradientEndValue = '#1565c0';
        this.fieldRows = [];
        this.progressFieldValue = '';
        this.progressLabelValue = '';
        this.progressTypeValue = 'bar';
        this.relatedListIdValue = '';
        this.relatedObjValue = '';
        this.relatedTitleValue = 'Recent Items';
        this.relatedCountValue = 3;
        this.relatedFieldRows = [];
    }

    async handleSave() {
        if (!this.configName) {
            this._showToast('Warning', 'Enter a config name before saving.', 'warning');
            return;
        }
        this._isSaving = true;
        try {
            const json = this._serializeConfig();
            await saveConfig({ configName: this.configName, configJson: json });
            this._isExistingConfig = true;
            this.selectedConfigName = this.configName;
            this._showToast('Success', `Configuration "${this.configName}" saved.`, 'success');
            if (this._wiredConfigNamesResult) {
                await refreshApex(this._wiredConfigNamesResult);
            }
        } catch (err) {
            this._showToast('Error', 'Failed to save configuration.', 'error');
        }
        this._isSaving = false;
    }

    async handleDelete() {
        if (!this.configName || !this._isExistingConfig) return;
        this._isDeleting = true;
        try {
            await deleteConfig({ configName: this.configName });
            this._showToast('Success', `Configuration "${this.configName}" deleted.`, 'success');
            this._resetToDefaults();
            this.selectedConfigName = '';
            if (this._wiredConfigNamesResult) {
                await refreshApex(this._wiredConfigNamesResult);
            }
        } catch (err) {
            this._showToast('Error', 'Failed to delete configuration.', 'error');
        }
        this._isDeleting = false;
    }

    handleNew() {
        this._resetToDefaults();
        this.selectedConfigName = '';
    }

    _serializeConfig() {
        const fieldListJson = this.fieldRows
            .filter((r) => r.apiName)
            .map((r) => {
                const entry = { apiName: r.apiName, group: r.group || 1 };
                if (r.iconName) entry.icon = r.iconName;
                if (r.label) entry.label = r.label;
                if (r.chartType) entry.chartType = r.chartType;
                return entry;
            });

        return JSON.stringify({
            cardTitle: this.cardTitleValue,
            iconName: this.iconNameValue,
            objectApiName: this.objectApiNameValue,
            nameField: this.nameFieldValue,
            cityField: this.cityFieldValue,
            stateField: this.stateFieldValue,
            photoField: this.photoFieldValue,
            gradientStartColor: this.gradientStartValue,
            gradientEndColor: this.gradientEndValue,
            fieldList: fieldListJson.length > 0 ? JSON.stringify(fieldListJson) : '',
            progressField: this.progressFieldValue,
            progressLabel: this.progressLabelValue,
            progressDisplayType: this.progressTypeValue,
            relatedListId: this.relatedListIdValue,
            relatedObjectApiName: this.relatedObjValue,
            relatedListTitle: this.relatedTitleValue,
            relatedListCount: this.relatedCountValue,
            relatedFields: this.serializedRelatedFields
        });
    }

    _parseFieldRows(value) {
        if (!value) {
            this.fieldRows = [];
            return;
        }
        try {
            const parsed = JSON.parse(value);
            this.fieldRows = parsed.map((f, idx) => ({
                id: idx + 1,
                apiName: f.apiName || '',
                iconName: f.icon || '',
                label: f.label || '',
                group: f.group || 1,
                chartType: f.chartType || ''
            }));
            this._nextFieldId = this.fieldRows.length + 1;
        } catch {
            this.fieldRows = [];
        }
    }

    _parseRelatedFieldRows(value) {
        if (!value) {
            this.relatedFieldRows = [];
            return;
        }
        try {
            let fields;
            if (value.trimStart().startsWith('[')) {
                fields = JSON.parse(value);
            } else {
                fields = value.split(',').map((f) => f.trim()).filter(Boolean);
            }
            this.relatedFieldRows = fields.map((f, idx) => ({
                id: idx + 1,
                apiName: typeof f === 'string' ? f : ''
            }));
            this._nextRelFieldId = this.relatedFieldRows.length + 1;
        } catch {
            this.relatedFieldRows = [];
        }
    }

    // ── Preview Handler ──
    handlePreviewRecordId(event) {
        this.previewRecordId = event.detail.value;
    }

    // ── Handlers: General ──
    handleCardTitle(event) {
        this.cardTitleValue = event.detail.value;
    }

    handleIcon(event) {
        this.iconNameValue = event.detail.value;
    }

    handleObject(event) {
        this.objectApiNameValue = event.detail.value;
        this.nameFieldValue = 'Name';
        this.cityFieldValue = '';
        this.stateFieldValue = '';
        this.photoFieldValue = '';
        this.fieldRows = [];
        this.progressFieldValue = '';
        this.relatedListIdValue = '';
        this.relatedObjValue = '';
        this.relatedFieldRows = [];
    }

    // ── Handlers: Header Fields ──
    handleNameField(event) {
        this.nameFieldValue = event.detail.value;
    }
    handleCityField(event) {
        this.cityFieldValue = event.detail.value;
    }
    handleStateField(event) {
        this.stateFieldValue = event.detail.value;
    }
    handlePhotoField(event) {
        this.photoFieldValue = event.detail.value;
    }

    // ── Handlers: Theme ──
    handleStartColor(event) {
        this.gradientStartValue = event.target.value;
    }
    handleEndColor(event) {
        this.gradientEndValue = event.target.value;
    }

    // ── Handlers: Field Table ──
    handleAddField() {
        this.fieldRows = [
            ...this.fieldRows,
            { id: this._nextFieldId++, apiName: '', iconName: '', label: '', group: 1, chartType: '' }
        ];
    }

    handleRemoveField(event) {
        const rowId = Number(event.currentTarget.dataset.id);
        this.fieldRows = this.fieldRows.filter((r) => r.id !== rowId);
    }

    handleFieldRowApiName(event) {
        this._updateFieldRow(event, 'apiName');
    }
    handleFieldRowIcon(event) {
        this._updateFieldRow(event, 'iconName');
    }
    handleFieldRowLabel(event) {
        this._updateFieldRow(event, 'label');
    }
    handleFieldRowGroup(event) {
        this._updateFieldRow(event, 'group', true);
    }
    handleFieldRowChart(event) {
        this._updateFieldRow(event, 'chartType');
    }

    _updateFieldRow(event, field, isNumber) {
        const rowId = Number(event.currentTarget.dataset.id);
        const value = isNumber ? Number(event.detail.value) : event.detail.value;
        this.fieldRows = this.fieldRows.map((r) =>
            r.id === rowId ? { ...r, [field]: value } : r
        );
    }

    // ── Handlers: Progress ──
    handleProgressField(event) {
        this.progressFieldValue = event.detail.value;
    }
    handleProgressLabel(event) {
        this.progressLabelValue = event.detail.value;
    }
    handleProgressType(event) {
        this.progressTypeValue = event.detail.value;
    }

    // ── Handlers: Related List ──
    handleRelatedList(event) {
        this.relatedListIdValue = event.detail.value;
        const selected = this._relatedLists.find((rl) => rl.value === this.relatedListIdValue);
        this.relatedObjValue = selected ? selected.extra : '';
        this.relatedFieldRows = [];
    }
    handleRelatedTitle(event) {
        this.relatedTitleValue = event.detail.value;
    }
    handleRelatedCount(event) {
        this.relatedCountValue = Number(event.detail.value);
    }

    handleAddRelatedField() {
        this.relatedFieldRows = [
            ...this.relatedFieldRows,
            { id: this._nextRelFieldId++, apiName: '' }
        ];
    }
    handleRemoveRelatedField(event) {
        const rowId = Number(event.currentTarget.dataset.id);
        this.relatedFieldRows = this.relatedFieldRows.filter((r) => r.id !== rowId);
    }
    handleRelatedFieldApiName(event) {
        const rowId = Number(event.currentTarget.dataset.id);
        const value = event.detail.value;
        this.relatedFieldRows = this.relatedFieldRows.map((r) =>
            r.id === rowId ? { ...r, apiName: value } : r
        );
    }

    // ── Utility ──
    _showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}
