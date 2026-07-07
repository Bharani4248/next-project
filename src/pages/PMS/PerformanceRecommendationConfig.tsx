import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Toast } from 'primereact/toast';
import editIcon from '../../assets/icons/edit-icon.svg';

// ─── Types ────────────────────────────────────────────────────────────────────

type TabKey = 'Rewards & Recognition' | 'Career Growth' | 'Training & Probation';

interface ListItem {
    id: number;
    name: string;
}

interface TabConfig {
    mandatoryOptionSelection: number;
    mandatoryComments: boolean;
    items: ListItem[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TABS: TabKey[] = ['Rewards & Recognition', 'Career Growth', 'Training & Probation'];

const MANDATORY_OPTION_OPTIONS = [
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 },
    { label: '5', value: 5 },
];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const PERFORMANCE_PERIOD_OPTIONS = [
    { label: 'Q1 2025', value: 'Q1 2025' },
    { label: 'Q2 2025', value: 'Q2 2025' },
    { label: 'Q3 2025', value: 'Q3 2025' },
    { label: 'Q4 2025', value: 'Q4 2025' },
    { label: 'Annual 2025', value: 'Annual 2025' },
];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const RECOMMENDATION_CATEGORY_OPTIONS = [
    { label: 'Rewards & Recognition', value: 'Rewards & Recognition' },
    { label: 'Career Growth', value: 'Career Growth' },
    { label: 'Training & Probation', value: 'Training & Probation' },
];

const STORAGE_KEY = 'prc_tableData';

const TAB_MASTER_ITEMS: Record<TabKey, { id: number; name: string }[]> = {
    'Rewards & Recognition': [
        { id: 101, name: 'Promotion' },
        { id: 102, name: 'Salary Revision' },
        { id: 103, name: 'Bonus' },
        { id: 104, name: 'Employee of the Month' },
        { id: 105, name: 'Special Incentive' },
        { id: 106, name: 'Performance Award' },
        { id: 107, name: 'Long Service Award' },
        { id: 108, name: 'Team Excellence Award' },
    ],
    'Career Growth': [
        { id: 201, name: 'Role Elevation' },
        { id: 202, name: 'Job Rotation' },
        { id: 203, name: 'Not Suggesting anything' },
        { id: 204, name: 'Leadership Development' },
        { id: 205, name: 'Cross Functional Transfer' },
        { id: 206, name: 'Skill Enhancement Program' },
        { id: 207, name: 'Mentorship Assignment' },
        { id: 208, name: 'Project Lead Opportunity' },
    ],
    'Training & Probation': [
        { id: 301, name: 'Confirm with salary revision' },
        { id: 302, name: 'Confirm without salary revision' },
        { id: 303, name: 'Extension' },
        { id: 304, name: 'Termination' },
        { id: 305, name: 'Performance Improvement Plan' },
        { id: 306, name: 'Extend with Training' },
        { id: 307, name: 'Reassign to Different Role' },
        { id: 308, name: 'Convert to Permanent' },
    ],
};

// ─── Seed data ────────────────────────────────────────────────────────────────

const seedData: Record<TabKey, TabConfig> = {
    'Rewards & Recognition': {
        mandatoryOptionSelection: 2,
        mandatoryComments: false,
        items: [],
    },
    'Career Growth': {
        mandatoryOptionSelection: 2,
        mandatoryComments: false,
        items: [],
    },
    'Training & Probation': {
        mandatoryOptionSelection: 2,
        mandatoryComments: false,
        items: [],
    },
};

// ─── Styles — defined OUTSIDE component so no reference error ─────────────────

const styles: Record<string, React.CSSProperties> = {
    filterBar: {
        display: 'flex',
        alignItems: 'flex-end',
        gap: '16px',
        flexWrap: 'wrap',
        background: '#fff',
        borderRadius: '10px',
        padding: '16px 20px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    },
    filterField: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
    },
    tabBar: {
        display: 'flex',
        borderBottom: '2px solid #e0e0e0',
    },
    tab: {
        padding: '10px 22px',
        fontSize: '14px',
        fontWeight: 500,
        color: '#666',
        background: 'transparent',
        border: 'none',
        borderBottom: '2px solid transparent',
        marginBottom: '-2px',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
    },
    tabActive: {
        color: '#00897b',
        borderBottom: '2px solid #00897b',
        fontWeight: 600,
    },
    body: {
        display: 'flex',
        gap: '20px',
        alignItems: 'flex-start',
    },
    leftCard: {
        width: '320px',
        minWidth: '280px',
        background: '#fff',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
    },
    listHeader: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 16px',
        borderBottom: '1px solid #f0f0f0',
    },
    listBody: {
        padding: '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        minHeight: '160px',
    },
    listItem: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 14px',
        border: '1.5px solid #00897b',
        borderRadius: '8px',
        background: '#fff',
    },
    listItemName: {
        fontSize: '13px',
        fontWeight: 600,
        color: '#00897b',
    },
    rightCard: {
        flex: 1,
        background: '#fff',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '320px',
    },
    rightRow: {
        display: 'flex',
        alignItems: 'flex-end',
        gap: '40px',
        flexWrap: 'wrap',
    },
    toggleRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        paddingBottom: '4px',
    },
    toggle: {
        width: '42px',
        height: '24px',
        borderRadius: '20px',
        cursor: 'pointer',
        position: 'relative',
        transition: 'background 0.3s',
        flexShrink: 0,
    },
    toggleThumb: {
        position: 'absolute',
        top: '4px',
        width: '16px',
        height: '16px',
        background: '#fff',
        borderRadius: '50%',
        transition: 'left 0.25s',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
    },
    rightFooter: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '10px',
        paddingTop: '16px',
        borderTop: '1px solid #f0f0f0',
        marginTop: '16px',
    },
    checkRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '10px 4px',
        cursor: 'pointer',
        borderBottom: '1px solid #f5f5f5',
        userSelect: 'none',
    },
    checkbox: {
        width: '18px',
        height: '18px',
        borderRadius: '4px',
        border: '2px solid #ccc',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        transition: 'all 0.15s',
    },
};

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
    onFormModeChange?: (mode: string) => void;
}

const PerformanceRecommendationConfig: React.FC<Props> = ({ onFormModeChange }) => {

    // ── main state ─────────────────────────────────────────────────────────────
    const toastRef = React.useRef<Toast>(null);
    const [activeTab, setActiveTab] = useState<TabKey>('Rewards & Recognition');

    // pending state — holds unsaved changes for current tab only
    const [pendingItems, setPendingItems] = useState<ListItem[]>([]);
    const [pendingMandatoryOption, setPendingMandatoryOption] = useState<number>(2);
    const [pendingMandatoryComments, setPendingMandatoryComments] = useState<boolean>(false);

    const [tabData, setTabData] = useState<Record<TabKey, TabConfig>>(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : seedData;
        } catch {
            return seedData;
        }
    });

    // ── filter bar state ───────────────────────────────────────────────────────
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [performancePeriod, setPerformancePeriod] = useState('');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [recommendationCategory, setRecommendationCategory] = useState('');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [isSubmitted, setIsSubmitted] = useState(false);

    // ── Add popup state ────────────────────────────────────────────────────────
    const [addDialogVisible, setAddDialogVisible] = useState(false);
    const [checkedIds, setCheckedIds] = useState<number[]>([]);

    // ── Edit popup state ───────────────────────────────────────────────────────
    const [editDialogVisible, setEditDialogVisible] = useState(false);
    const [editingItem, setEditingItem] = useState<ListItem | null>(null);
    const [editCheckedIds, setEditCheckedIds] = useState<number[]>([]);

    // ── no auto-save — only saves on Submit button click ──────────────────────

    // ── when tab changes, load saved data into pending state ──────────────────
    useEffect(() => {
        const saved = tabData[activeTab];
        setPendingItems(saved.items);
        setPendingMandatoryOption(saved.mandatoryOptionSelection);
        setPendingMandatoryComments(saved.mandatoryComments);
    }, [activeTab, tabData]);

    // ── current saved data (for display after save) ────────────────────────────
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const current = tabData[activeTab];

    // ── Add popup ──────────────────────────────────────────────────────────────
    const openAdd = () => {
        const masterItems = TAB_MASTER_ITEMS[activeTab];
        const alreadyInList = pendingItems
            .map(i => masterItems.find(m => m.name === i.name)?.id ?? -1)
            .filter(id => id !== -1);
        setCheckedIds(alreadyInList);
        setAddDialogVisible(true);
        onFormModeChange?.('add');
    };

    const toggleCheck = (id: number) =>
        setCheckedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

    const handleAddSubmit = () => {
        const masterItems = TAB_MASTER_ITEMS[activeTab];
        const newItems: ListItem[] = masterItems
            .filter(m => checkedIds.includes(m.id))
            .map((m, idx) => ({ id: idx + 1, name: m.name }));
        setPendingItems(newItems);
        setAddDialogVisible(false);
        setCheckedIds([]);
        onFormModeChange?.('list');
    };

    const handleAddClear = () => setCheckedIds([]);
    const closeAddDialog = () => {
        setAddDialogVisible(false);
        setCheckedIds([]);
        onFormModeChange?.('list');
    };

    // ── Edit popup ─────────────────────────────────────────────────────────────
    const openEdit = (item: ListItem) => {
        setEditingItem(item);
        const masterItems = TAB_MASTER_ITEMS[activeTab];
        const master = masterItems.find(m => m.name === item.name);
        setEditCheckedIds(master ? [master.id] : []);
        setEditDialogVisible(true);
        onFormModeChange?.('edit');
    };

    const toggleEditCheck = (id: number) =>
        setEditCheckedIds(prev => prev.includes(id) ? [] : [id]);

    const handleEditSubmit = () => {
        if (!editingItem || editCheckedIds.length === 0) return;
        const selectedName = TAB_MASTER_ITEMS[activeTab].find(m => editCheckedIds.includes(m.id))?.name;
        if (!selectedName) return;
        setPendingItems(prev =>
            prev.map(i => i.id === editingItem.id ? { ...i, name: selectedName } : i)
        );
        setEditDialogVisible(false);
        setEditingItem(null);
        setEditCheckedIds([]);
        onFormModeChange?.('list');
    };

    const handleEditClearPopup = () => setEditCheckedIds([]);
    const closeEditDialog = () => {
        setEditDialogVisible(false);
        setEditingItem(null);
        setEditCheckedIds([]);
        onFormModeChange?.('list');
    };

    // ── Delete ─────────────────────────────────────────────────────────────────
    const handleDelete = (item: ListItem) => {
        confirmDialog({
            message: `Are you sure you want to Delete " ${item.name}"?`,
            header: 'Delete Item',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Delete',
            rejectLabel: 'Cancel',
            acceptClassName: 'p-button-danger',
            draggable: false,
            resizable: false,
            accept: () => setPendingItems(prev => prev.filter(i => i.id !== item.id)),
        });
    };

    // ── Right panel ────────────────────────────────────────────────────────────
    const handleRightClear = () => {
        setPendingItems([]);
        setPendingMandatoryOption(2);
        setPendingMandatoryComments(false);
    };

    // ── Filter submit ──────────────────────────────────────────────────────────

    // ── Checkbox list renderer (shared by Add & Edit popups) ──────────────────
    const renderCheckList = (
        selectedIds: number[],
        onToggle: (id: number) => void
    ) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', paddingTop: '4px' }}>
            {TAB_MASTER_ITEMS[activeTab].map(item => {
                const isChecked = selectedIds.includes(item.id);
                return (
                    <div
                        key={item.id}
                        style={styles.checkRow}
                        onClick={() => onToggle(item.id)}
                    >
                        <div style={{
                            ...styles.checkbox,
                            borderColor: isChecked ? '#00897b' : '#ccc',
                            backgroundColor: isChecked ? '#00897b' : '#fff',
                        }}>
                            {isChecked && (
                                <i className="pi pi-check" style={{ fontSize: '10px', color: '#fff' }} />
                            )}
                        </div>
                        <span style={{
                            fontSize: '13px',
                            fontWeight: isChecked ? 600 : 400,
                            color: isChecked ? '#00897b' : '#333',
                        }}>
                            {item.name}
                        </span>
                    </div>
                );
            })}
        </div>
    );

    // ─── Render ────────────────────────────────────────────────────────────────
    return (
        <div style={{
            background: '#fff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
        }}>

            <Toast ref={toastRef} position="top-right" />
            <ConfirmDialog />

            {/* ── Top filter bar ── */}
            {/* <div style={styles.filterBar}>

                <div style={styles.filterField}>
                    <label className="form-label">Performance Period</label>
                    <Dropdown
                        value={performancePeriod}
                        options={PERFORMANCE_PERIOD_OPTIONS}
                        onChange={e => { setPerformancePeriod(e.value); setIsSubmitted(false); }}
                        placeholder="Select Performance Period"
                        style={{ width: '220px' }}
                    />
                </div>

                <div style={styles.filterField}>
                    <label className="form-label">Recommendation Category</label>
                    <Dropdown
                        value={recommendationCategory}
                        options={RECOMMENDATION_CATEGORY_OPTIONS}
                        onChange={e => { setRecommendationCategory(e.value); setIsSubmitted(false); }}
                        placeholder="Select Recommendation Category"
                        style={{ width: '260px' }}
                    />
                </div>

                <div style={{ paddingTop: '22px' }}>
                    <Button label="Submit" className="ab-btn-submit" onClick={handleFilterSubmit} />
                </div>

            </div> */}

            {/* ── Tabs + Two panels — only visible after filter Submit ── */}
            {/* {isSubmitted && ( */}
            <>
                {/* Tabs */}
                <div style={styles.tabBar}>
                    {TABS.map(tab => (
                        <button
                            key={tab}
                            style={activeTab === tab ? { ...styles.tab, ...styles.tabActive } : styles.tab}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Two-panel body */}
                <div style={styles.body}>

                    {/* LEFT — List card */}
                    <div style={styles.leftCard}>
                        <div style={styles.listHeader}>
                            <span className="ab-card-title">List</span>
                            <Button label="Add" icon="pi pi-plus" className="btn-add" onClick={openAdd} />
                        </div>

                        <div style={styles.listBody}>
                            {pendingItems.length === 0 ? (
                                <div className="empty-state" style={{ padding: '40px 20px' }}>
                                    <i className="pi pi-inbox" style={{ fontSize: '2rem', color: '#ccc' }} />
                                    <p>No items yet. Click <strong>+ Add</strong>.</p>
                                </div>
                            ) : (
                                pendingItems.map(item => (
                                    <div key={item.id} style={styles.listItem}>
                                        <span style={styles.listItemName}>{item.name}</span>
                                        <div className="action-icons">
                                            <button
                                                className="action-btn action-btn-edit"
                                                title="Edit"
                                                onClick={() => openEdit(item)}
                                            >
                                                <img src={editIcon} alt="edit" style={{ width: '16px', height: '16px' }} />
                                            </button>
                                            <button
                                                className="action-btn action-btn-delete"
                                                title="Delete"
                                                onClick={() => handleDelete(item)}
                                            >
                                                <i className="pi pi-trash" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* RIGHT — Config card */}
                    <div style={styles.rightCard}>
                        <div style={styles.rightRow}>

                            <div>
                                <label className="form-label">Mandatory Option selection</label>
                                <Dropdown
                                    value={pendingMandatoryOption}
                                    options={MANDATORY_OPTION_OPTIONS}
                                    onChange={e => setPendingMandatoryOption(e.value)}
                                    style={{ width: '180px' }}
                                />
                            </div>

                            <div style={styles.toggleRow}>
                                <span className="form-label" style={{ marginBottom: 0 }}>
                                    Mandatory Comments
                                </span>
                                <div
                                    style={{
                                        ...styles.toggle,
                                        background: pendingMandatoryComments ? '#00897b' : '#ccc',
                                    }}
                                    onClick={() => setPendingMandatoryComments(p => !p)}
                                >
                                    <div
                                        style={{
                                            ...styles.toggleThumb,
                                            left: pendingMandatoryComments ? '21px' : '3px',
                                        }}
                                    />
                                </div>
                            </div>

                        </div>

                        <div style={{ flex: 1 }} />

                        <div style={styles.rightFooter}>
                            <Button label="Clear" className="ab-btn-clear" onClick={handleRightClear} />
                            <Button label="Submit" className="ab-btn-submit" onClick={() => {
                                if (pendingItems.length === 0) {
                                    toastRef.current?.show({
                                        severity: 'warn',
                                        summary: 'Warning',
                                        detail: 'Please add at least one item to the list before saving.',
                                        life: 3000,
                                    });
                                    return;
                                }
                                // Save pending state to tabData and localStorage
                                const updatedTabData = {
                                    ...tabData,
                                    [activeTab]: {
                                        items: pendingItems,
                                        mandatoryOptionSelection: pendingMandatoryOption,
                                        mandatoryComments: pendingMandatoryComments,
                                    },
                                };
                                setTabData(updatedTabData);
                                localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTabData));
                                toastRef.current?.show({
                                    severity: 'success',
                                    summary: 'Saved',
                                    detail: `${activeTab} configuration saved successfully!`,
                                    life: 3000,
                                });
                            }} />
                        </div>
                    </div>

                </div>
            </>
            {/* )} */}

            {/* ── ADD popup ── */}
            <Dialog
                visible={addDialogVisible}
                onHide={closeAddDialog}
                header="Add"
                className="ab-modal"
                style={{ width: '420px' }}
                draggable={false}
                resizable={false}
                footer={
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <Button label="Clear" className="ab-btn-clear" onClick={handleAddClear} />
                        <Button label="Submit" className="ab-btn-submit" onClick={handleAddSubmit} />
                    </div>
                }
            >
                {renderCheckList(checkedIds, toggleCheck)}
            </Dialog>

            {/* ── EDIT popup ── */}
            <Dialog
                visible={editDialogVisible}
                onHide={closeEditDialog}
                header="Edit"
                className="ab-modal"
                style={{ width: '420px' }}
                draggable={false}
                resizable={false}
                footer={
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <Button label="Clear" className="ab-btn-clear" onClick={handleEditClearPopup} />
                        <Button label="Update" className="ab-btn-submit" onClick={handleEditSubmit} />
                    </div>
                }
            >
                {renderCheckList(editCheckedIds, toggleEditCheck)}
            </Dialog>

        </div>
    );
};

export default PerformanceRecommendationConfig;