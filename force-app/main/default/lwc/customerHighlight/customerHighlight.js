import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldDisplayValue, getFieldValue } from 'lightning/uiRecordApi';
import { getObjectInfo } from 'lightning/uiObjectInfoApi';
import { getRelatedListRecords } from 'lightning/uiRelatedListApi';
import { NavigationMixin } from 'lightning/navigation';
import loadConfig from '@salesforce/apex/CustomerHighlightController.loadConfig';

export default class CustomerHighlight extends NavigationMixin(LightningElement) {
    // ── SAVED CONFIGURATION ──
    @api configName;

    // ── HEADER CONFIGURATION ──
    @api cardTitle;
    @api iconName = 'standard:contact';
    @api nameField = 'Name';
    @api cityField;
    @api stateField;
    @api photoField = 'PhotoUrl';

    // ── THEME ──
    @api gradientStartColor = '#0d47a1';
    @api gradientEndColor = '#1565c0';

    // ── FIELD DISPLAY ──
    @api fieldList;

    // ── PROGRESS ──
    @api progressField;
    @api progressLabel;
    @api progressDisplayType = 'bar';

    // ── RELATED LIST ──
    @api relatedListId;
    @api relatedListTitle;
    @api relatedFields;
    @api relatedObjectApiName;
    @api relatedListCount = 3;

    // ── CONTEXT ──
    @api recordId;
    @api objectApiName;

    // ── STATE ──
    _recordData = null;
    _error = null;
    _isLoading = true;
    _configReady = false;

    // ── LOAD SAVED CONFIG ──
    @wire(loadConfig, { configName: '$configName' })
    wiredConfig({ data, error }) {
        if (data) {
            try {
                const cfg = JSON.parse(data);
                this._applyConfig(cfg);
            } catch (e) {
                console.error('Invalid config JSON:', e);
            }
            this._configReady = true;
        } else if (error) {
            console.error('Error loading config:', error);
            this._configReady = true;
        } else {
            this._configReady = true;
        }
    }

    _applyConfig(cfg) {
        if (cfg.cardTitle !== undefined) this.cardTitle = cfg.cardTitle;
        if (cfg.iconName) this.iconName = cfg.iconName;
        if (cfg.objectApiName) this.objectApiName = cfg.objectApiName;
        if (cfg.nameField !== undefined) this.nameField = cfg.nameField || 'Name';
        if (cfg.cityField !== undefined) this.cityField = cfg.cityField;
        if (cfg.stateField !== undefined) this.stateField = cfg.stateField;
        if (cfg.photoField !== undefined) this.photoField = cfg.photoField;
        if (cfg.gradientStartColor) this.gradientStartColor = cfg.gradientStartColor;
        if (cfg.gradientEndColor) this.gradientEndColor = cfg.gradientEndColor;
        if (cfg.fieldList !== undefined) this.fieldList = cfg.fieldList;
        if (cfg.progressField !== undefined) this.progressField = cfg.progressField;
        if (cfg.progressLabel !== undefined) this.progressLabel = cfg.progressLabel;
        if (cfg.progressDisplayType) this.progressDisplayType = cfg.progressDisplayType;
        if (cfg.relatedListId !== undefined) this.relatedListId = cfg.relatedListId;
        if (cfg.relatedObjectApiName !== undefined) this.relatedObjectApiName = cfg.relatedObjectApiName;
        if (cfg.relatedListTitle !== undefined) this.relatedListTitle = cfg.relatedListTitle;
        if (cfg.relatedListCount !== undefined) this.relatedListCount = cfg.relatedListCount;
        if (cfg.relatedFields !== undefined) this.relatedFields = cfg.relatedFields;
    }

    // ── OBJECT METADATA (for auto field labels) ──
    @wire(getObjectInfo, { objectApiName: '$objectApiName' })
    objectInfo;

    // ── FIELD TOKEN BUILDING ──
    get requiredFields() {
        if (!this.objectApiName) return [];
        const fields = [];
        if (this.nameField) fields.push(`${this.objectApiName}.${this.nameField}`);
        return fields;
    }

    get optionalFieldsList() {
        if (!this.objectApiName) return [];
        const fields = new Set();
        const obj = this.objectApiName;
        const meta = this.objectInfo?.data?.fields;

        for (const f of [this.cityField, this.stateField, this.photoField]) {
            if (f) fields.add(`${obj}.${f}`);
        }

        for (const group of this.fieldGroups) {
            for (const field of group.fields) {
                fields.add(`${obj}.${field.apiName}`);
                // For lookup/reference fields, also request the related Name
                if (meta) {
                    const fm = meta[field.apiName];
                    if (fm?.dataType === 'Reference' && fm.relationshipName) {
                        fields.add(`${obj}.${fm.relationshipName}.Name`);
                    }
                }
            }
        }

        if (this.progressField) {
            fields.add(`${obj}.${this.progressField}`);
        }

        return [...fields];
    }

    // ── RECORD WIRE ──
    @wire(getRecord, {
        recordId: '$recordId',
        fields: '$requiredFields',
        optionalFields: '$optionalFieldsList'
    })
    wiredRecord({ error, data }) {
        this._isLoading = false;
        if (data) {
            this._recordData = data;
            this._error = null;
        } else if (error) {
            this._error = 'Error loading record data';
            console.error('Error loading record:', error);
        }
    }

    // ── HEADER GETTERS ──
    get isLoading() {
        if (this.configName && !this._configReady) return true;
        return this._isLoading;
    }

    get error() {
        return this._error;
    }

    get customerName() {
        if (!this._recordData || !this.nameField) return '';
        return getFieldValue(this._recordData, `${this.objectApiName}.${this.nameField}`) || '';
    }

    get locationInfo() {
        if (!this._recordData) return '';
        const city = this.cityField
            ? getFieldValue(this._recordData, `${this.objectApiName}.${this.cityField}`) || ''
            : '';
        const state = this.stateField
            ? getFieldValue(this._recordData, `${this.objectApiName}.${this.stateField}`) || ''
            : '';
        return [city, state].filter(Boolean).join(', ');
    }

    get customerPhoto() {
        if (!this._recordData || !this.photoField) return '';
        return getFieldValue(this._recordData, `${this.objectApiName}.${this.photoField}`) || '';
    }

    get hasPhoto() {
        return !!this.customerPhoto;
    }

    get initials() {
        const name = this.customerName;
        if (!name) return '';
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .substring(0, 2)
            .toUpperCase();
    }

    // ── FIELD GROUP PARSING ──
    _lastFieldList;
    _cachedFieldGroups;

    get fieldGroups() {
        const src = this.fieldList || '';
        if (src === this._lastFieldList && this._cachedFieldGroups) {
            return this._cachedFieldGroups;
        }

        if (!src) {
            this._lastFieldList = src;
            this._cachedFieldGroups = [];
            return [];
        }

        try {
            let groups;

            if (src.trimStart().startsWith('[')) {
                groups = this._parseJsonFieldList(src);
            } else {
                groups = this._parseCsvFieldList(src);
            }

            this._lastFieldList = src;
            this._cachedFieldGroups = groups;
            return groups;
        } catch (err) {
            console.warn('Invalid fieldList format:', err);
            this._lastFieldList = src;
            this._cachedFieldGroups = [];
            return [];
        }
    }

    _parseJsonFieldList(src) {
        const parsed = JSON.parse(src);
        const groupMap = {};
        for (const f of parsed) {
            const g = f.group || 1;
            if (!groupMap[g]) groupMap[g] = [];
            groupMap[g].push({
                apiName: f.apiName,
                iconName: f.icon || null,
                label: f.label || null,
                chartType: f.chartType || null
            });
        }
        return Object.keys(groupMap)
            .sort((a, b) => Number(a) - Number(b))
            .map((key, idx) => ({
                key: `group-${idx}`,
                fields: groupMap[key],
                showDivider: idx > 0
            }));
    }

    _parseCsvFieldList(src) {
        const rawGroups = src.split('---');
        return rawGroups
            .map((groupStr, idx) => {
                const fields = groupStr
                    .split(',')
                    .map((entry) => {
                        const trimmed = entry.trim();
                        if (!trimmed) return null;
                        const parts = trimmed.split('|');
                        return {
                            apiName: parts[0].trim(),
                            iconName: parts.length > 1 && parts[1].trim() ? parts[1].trim() : null,
                            label: parts.length > 2 && parts[2].trim() ? parts[2].trim() : null
                        };
                    })
                    .filter(Boolean);

                return {
                    key: `group-${idx}`,
                    fields,
                    showDivider: idx > 0
                };
            })
            .filter((g) => g.fields.length > 0);
    }

    // ── FIELD VALUE DISPLAY (with labels resolved from metadata) ──
    get displayFieldGroups() {
        if (!this._recordData) return [];
        const meta = this.objectInfo?.data?.fields;

        return this.fieldGroups.map((group) => ({
            ...group,
            fields: group.fields.map((field) => {
                const token = `${this.objectApiName}.${field.apiName}`;
                const displayVal = getFieldDisplayValue(this._recordData, token);
                const rawVal = getFieldValue(this._recordData, token);

                // Resolve lookup/reference fields to the related record Name
                let value;
                const fm = meta?.[field.apiName];
                if (fm?.dataType === 'Reference' && fm.relationshipName) {
                    const spanToken = `${this.objectApiName}.${fm.relationshipName}.Name`;
                    const nameVal = getFieldValue(this._recordData, spanToken);
                    value = nameVal || displayVal || (rawVal != null ? String(rawVal) : '');
                } else {
                    value = displayVal ?? (rawVal != null ? String(rawVal) : '');
                }

                const numVal = typeof rawVal === 'number' ? rawVal : 0;
                const chartPct = field.chartType
                    ? Math.round(Math.min(100, Math.max(0, numVal > 0 && numVal <= 1 ? numVal * 100 : numVal)))
                    : 0;

                return {
                    key: field.apiName,
                    apiName: field.apiName,
                    iconName: field.iconName,
                    hasIcon: !!field.iconName,
                    label: this._resolveFieldLabel(field),
                    value,
                    showBarChart: field.chartType === 'bar',
                    showRingChart: field.chartType === 'ring',
                    chartBarStyle: `width: ${chartPct}%`,
                    chartRingDasharray: `${chartPct} ${100 - chartPct}`
                };
            })
        }));
    }

    _resolveFieldLabel(field) {
        if (field.label) return field.label;

        const meta = this.objectInfo?.data?.fields;
        if (meta) {
            const directField = meta[field.apiName];
            if (directField) return directField.label;
        }

        return field.apiName
            .replace(/^.*\./, '')
            .replace(/__c$/i, '')
            .replace(/__r$/i, '')
            .replace(/([A-Z])/g, ' $1')
            .replace(/_/g, ' ')
            .trim();
    }

    // ── PROGRESS ──
    get progressValue() {
        if (!this._recordData || !this.progressField) return 0;
        try {
            const token = `${this.objectApiName}.${this.progressField}`;
            let val = getFieldValue(this._recordData, token);
            if (val == null) return 0;
            if (val > 0 && val <= 1) val = val * 100;
            return Math.round(Math.min(100, Math.max(0, val)));
        } catch {
            return 0;
        }
    }

    get showProgressBar() {
        return !!this.progressField && this.progressDisplayType === 'bar';
    }

    get showProgressRing() {
        return !!this.progressField && this.progressDisplayType === 'ring';
    }

    get progressBarStyle() {
        return `width: ${this.progressValue}%`;
    }

    get ringDasharray() {
        return `${this.progressValue} ${100 - this.progressValue}`;
    }

    // ── THEME ──
    get containerStyle() {
        const start = this.gradientStartColor || '#0d47a1';
        const end = this.gradientEndColor || '#1565c0';
        return `background: linear-gradient(135deg, ${start}, ${end});`;
    }

    // ── RELATED LIST ──
    get qualifiedRelatedFields() {
        if (!this.relatedObjectApiName || !this.relatedFields) return [];
        const src = this.relatedFields;
        let fieldNames;
        try {
            if (src.trimStart().startsWith('[')) {
                fieldNames = JSON.parse(src);
            } else {
                fieldNames = src.split(',').map((f) => f.trim());
            }
        } catch {
            fieldNames = ['Name'];
        }
        return fieldNames.map((f) => `${this.relatedObjectApiName}.${f}`);
    }

    @wire(getRelatedListRecords, {
        parentRecordId: '$recordId',
        relatedListId: '$relatedListId',
        fields: '$qualifiedRelatedFields',
        pageSize: '$relatedListCount'
    })
    relatedRecords;

    get hasRelatedRecords() {
        return this.relatedRecords?.data?.records?.length > 0;
    }

    get processedRelatedRecords() {
        if (!this.relatedRecords?.data) return [];
        try {
            return this.relatedRecords.data.records.map((record) => {
                const fieldNames = this.qualifiedRelatedFields;
                const firstField = fieldNames[0];
                const fieldKey = firstField ? firstField.split('.').pop() : 'Name';
                const valueObj = record.fields[fieldKey];
                const finalValue = valueObj ? valueObj.displayValue || valueObj.value : '';
                return {
                    id: record.id,
                    displayLabel: this.relatedListTitle || '',
                    displayValue: finalValue
                };
            });
        } catch (err) {
            console.error('Error processing related records:', err);
            return [];
        }
    }

    handleNavigate(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        if (id) {
            this[NavigationMixin.Navigate]({
                type: 'standard__recordPage',
                attributes: { recordId: id, actionName: 'view' }
            });
        }
    }
}
