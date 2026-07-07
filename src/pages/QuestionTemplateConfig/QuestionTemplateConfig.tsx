// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React, { useState, Fragment } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import editIcon from '../../assets/icons/edit-icon.svg';

// ─── Types ────────────────────────────────────────────────────────────────────

type TabKey = 'Evaluation' | 'Appraisee' | 'Appraiser';
type DialogMode = 'add' | 'edit';

interface QuestionRow {
    id: number;
    section: string;
    question: string;
    responseType: 'Rating' | 'Text Area' | 'Input';
}

interface AddFormWithSection { section: string; question: string; }
interface AddFormNoSection { question: string; responseType: string; }
interface EditFormWithSection { section: string; question: string; responseType: string; }
interface EditFormNoSection { question: string; responseType: string; }

// ─── Tab rules ────────────────────────────────────────────────────────────────

const TABS_WITH_SECTION: TabKey[] = ['Evaluation'];

const hasSection = (tab: TabKey) => TABS_WITH_SECTION.includes(tab);
const hasPrevNext = (tab: TabKey) => TABS_WITH_SECTION.includes(tab);

// ─── Seed data ────────────────────────────────────────────────────────────────

const seedData: Record<TabKey, QuestionRow[]> = {
    Evaluation: [
        { id: 1, section: 'Performance', question: 'Accomplishment at work', responseType: 'Rating' },
        { id: 2, section: 'Performance', question: 'Challenges faced to complete the task', responseType: 'Text Area' },
        { id: 3, section: 'Performance', question: 'Strengths helped to perform the job', responseType: 'Input' },
        { id: 4, section: 'Requirements', question: 'Areas of improvement planned', responseType: 'Rating' },
        { id: 5, section: 'Requirements', question: 'Short term & Long term goal', responseType: 'Rating' },
        { id: 6, section: 'Requirements', question: 'What motivates you to get your job done', responseType: 'Rating' },
        { id: 7, section: 'Leadership', question: 'How do you lead by example?', responseType: 'Text Area' },
        { id: 8, section: 'Leadership', question: 'Team collaboration effectiveness', responseType: 'Rating' },
    ],
    Appraisee: [
        { id: 1, section: 'Self Review', question: 'Accomplishment at work', responseType: 'Rating' },
        { id: 2, section: 'Self Review', question: 'Challenges faced to complete the task', responseType: 'Text Area' },
        { id: 3, section: 'Self Review', question: 'Strengths helped to perform the job', responseType: 'Input' },
        { id: 4, section: 'Development', question: 'Areas of improvement planned', responseType: 'Rating' },
        { id: 5, section: 'Development', question: 'Short term & Long term goal', responseType: 'Rating' },
        { id: 6, section: 'Development', question: 'What motivates you to get your job done', responseType: 'Rating' },
    ],
    Appraiser: [
        { id: 1, section: 'Manager Review', question: 'Accomplishment at work', responseType: 'Rating' },
        { id: 2, section: 'Manager Review', question: 'Challenges faced to complete the task', responseType: 'Text Area' },
        { id: 3, section: 'Manager Review', question: 'Strengths helped to perform the job', responseType: 'Input' },
        { id: 4, section: 'Feedback', question: 'Areas of improvement planned', responseType: 'Rating' },
        { id: 5, section: 'Feedback', question: 'Short term & Long term goal', responseType: 'Rating' },
        { id: 6, section: 'Feedback', question: 'What motivates you to get your job done', responseType: 'Rating' },
    ],
};

// ─── Dropdown catalogues ──────────────────────────────────────────────────────

const SECTION_OPTIONS = [
    { label: 'Performance', value: 'Performance' },
    { label: 'Requirements', value: 'Requirements' },
    { label: 'Leadership', value: 'Leadership' },
    { label: 'Self Review', value: 'Self Review' },
    { label: 'Development', value: 'Development' },
    { label: 'Manager Review', value: 'Manager Review' },
    { label: 'Feedback', value: 'Feedback' },
];

const RESPONSE_TYPE_OPTIONS = [
    { label: 'Rating', value: 'Rating' },
    { label: 'Text Area', value: 'Text Area' },
    { label: 'Input', value: 'Input' },
];

// Questions filtered by section — used in Evaluation Add/Edit dialogs
const QUESTION_MAP: Record<string, { label: string; value: string; responseType: 'Rating' | 'Text Area' | 'Input' }[]> = {
    Performance: [
        { label: 'Accomplishment at work', value: 'Accomplishment at work', responseType: 'Rating' },
        { label: 'Challenges faced to complete the task', value: 'Challenges faced to complete the task', responseType: 'Text Area' },
        { label: 'Strengths helped to perform the job', value: 'Strengths helped to perform the job', responseType: 'Input' },
        { label: 'Job satisfaction level', value: 'Job satisfaction level', responseType: 'Rating' },
    ],
    Requirements: [
        { label: 'Areas of improvement planned', value: 'Areas of improvement planned', responseType: 'Rating' },
        { label: 'Short term & Long term goal', value: 'Short term & Long term goal', responseType: 'Rating' },
        { label: 'What motivates you to get your job done', value: 'What motivates you to get your job done', responseType: 'Rating' },
    ],
    Leadership: [
        { label: 'How do you lead by example?', value: 'How do you lead by example?', responseType: 'Text Area' },
        { label: 'Team collaboration effectiveness', value: 'Team collaboration effectiveness', responseType: 'Rating' },
        { label: 'Conflict resolution approach', value: 'Conflict resolution approach', responseType: 'Text Area' },
    ],
    'Self Review': [
        { label: 'Accomplishment at work', value: 'Accomplishment at work', responseType: 'Rating' },
        { label: 'Challenges faced to complete the task', value: 'Challenges faced to complete the task', responseType: 'Text Area' },
        { label: 'Strengths helped to perform the job', value: 'Strengths helped to perform the job', responseType: 'Input' },
        { label: 'Rate your overall performance', value: 'Rate your overall performance', responseType: 'Rating' },
        { label: 'Key achievements this period', value: 'Key achievements this period', responseType: 'Text Area' },
    ],
    Development: [
        { label: 'Areas of improvement planned', value: 'Areas of improvement planned', responseType: 'Rating' },
        { label: 'Short term & Long term goal', value: 'Short term & Long term goal', responseType: 'Rating' },
        { label: 'What motivates you to get your job done', value: 'What motivates you to get your job done', responseType: 'Rating' },
        { label: 'Skills you want to develop', value: 'Skills you want to develop', responseType: 'Input' },
        { label: 'Training needs for next cycle', value: 'Training needs for next cycle', responseType: 'Text Area' },
    ],
    'Manager Review': [
        { label: 'Accomplishment at work', value: 'Accomplishment at work', responseType: 'Rating' },
        { label: 'Challenges faced to complete the task', value: 'Challenges faced to complete the task', responseType: 'Text Area' },
        { label: 'Strengths helped to perform the job', value: 'Strengths helped to perform the job', responseType: 'Input' },
        { label: 'Overall employee performance rating', value: 'Overall employee performance rating', responseType: 'Rating' },
        { label: 'Key contributions observed', value: 'Key contributions observed', responseType: 'Text Area' },
    ],
    Feedback: [
        { label: 'Areas of improvement planned', value: 'Areas of improvement planned', responseType: 'Rating' },
        { label: 'Short term & Long term goal', value: 'Short term & Long term goal', responseType: 'Rating' },
        { label: 'What motivates you to get your job done', value: 'What motivates you to get your job done', responseType: 'Rating' },
        { label: 'Areas requiring immediate improvement', value: 'Areas requiring immediate improvement', responseType: 'Input' },
        { label: 'Recommended next steps for growth', value: 'Recommended next steps for growth', responseType: 'Rating' },
    ],
};

// All questions flat list — used in Appraisee / Appraiser Add/Edit dialogs
const ALL_QUESTIONS = Object.values(QUESTION_MAP)
    .flat()
    .filter((q, i, arr) => arr.findIndex(x => x.value === q.value) === i)
    .map(q => ({ label: q.label, value: q.value }));

const TABS: TabKey[] = ['Evaluation', 'Appraisee', 'Appraiser'];
const ITEMS_PER_PAGE = 8;

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
    onFormModeChange?: (mode: string) => void;
}

const QuestionTemplateConfig: React.FC<Props> = ({ onFormModeChange }) => {
    const [activeTab, setActiveTab] = useState<TabKey>('Evaluation');
    const [tableData, setTableData] = useState<Record<TabKey, QuestionRow[]>>(() => {
        try {
            const saved = localStorage.getItem('qtc_tableData');
            return saved ? JSON.parse(saved) : seedData;
        } catch {
            return seedData;
        }
    });
    const [currentPage, setCurrentPage] = useState(1);

    // dialog
    const [dialogMode, setDialogMode] = useState<DialogMode>('add');
    const [dialogVisible, setDialogVisible] = useState(false);
    const [editingRow, setEditingRow] = useState<QuestionRow | null>(null);

    // ADD — Evaluation (Section + Question)
    const [addWS, setAddWS] = useState<AddFormWithSection>({ section: '', question: '' });
    const [addWSErr, setAddWSErr] = useState<Partial<AddFormWithSection>>({});

    // ADD — Appraisee / Appraiser (Question + ResponseType)
    const [addNS, setAddNS] = useState<AddFormNoSection>({ question: '', responseType: '' });
    const [addNSErr, setAddNSErr] = useState<Partial<AddFormNoSection>>({});

    // EDIT — Evaluation (Section readonly + Question + ResponseType)
    const [editWS, setEditWS] = useState<EditFormWithSection>({ section: '', question: '', responseType: '' });
    const [editWSErr, setEditWSErr] = useState<Partial<EditFormWithSection>>({});

    // EDIT — Appraisee / Appraiser (Question + ResponseType, fresh)
    const [editNS, setEditNS] = useState<EditFormNoSection>({ question: '', responseType: '' });
    const [editNSErr, setEditNSErr] = useState<Partial<EditFormNoSection>>({});

    // ── sync to localStorage whenever tableData changes ──────────────────────
    React.useEffect(() => {
        try {
            localStorage.setItem('qtc_tableData', JSON.stringify(tableData));
        } catch {
            // storage full or unavailable — fail silently
        }
    }, [tableData]);

    // ── derived ────────────────────────────────────────────────────────────────
    const rows = tableData[activeTab];
    const totalItems = rows.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
    const pagedRows = rows.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
    const withSection = hasSection(activeTab);
    const withPrevNext = hasPrevNext(activeTab);

    // section rowspan map (Evaluation only)
    const sectionSpanMap: Record<number, number | null> = {};
    if (withSection) {
        let i = 0;
        while (i < pagedRows.length) {
            const sec = pagedRows[i].section;
            let count = 1;
            while (i + count < pagedRows.length && pagedRows[i + count].section === sec) count++;
            sectionSpanMap[i] = count;
            for (let k = 1; k < count; k++) sectionSpanMap[i + k] = null;
            i += count;
        }
    }

    // filtered question options for Evaluation Add/Edit
    const addWSQuestionOptions = addWS.section ? (QUESTION_MAP[addWS.section] ?? []) : [];
    const editWSQuestionOptions = editWS.section ? (QUESTION_MAP[editWS.section] ?? []) : [];

    // ── tab switch ─────────────────────────────────────────────────────────────
    const handleTabChange = (tab: TabKey) => {
        setActiveTab(tab);
        setCurrentPage(1);
    };

    // ── open Add ───────────────────────────────────────────────────────────────
    const openAdd = () => {
        setDialogMode('add');
        setEditingRow(null);
        setAddWS({ section: '', question: '' }); setAddWSErr({});
        setAddNS({ question: '', responseType: '' }); setAddNSErr({});
        setDialogVisible(true);
        onFormModeChange?.('add');
    };

    // ── open Edit ──────────────────────────────────────────────────────────────
    const openEdit = (row: QuestionRow) => {
        setDialogMode('edit');
        setEditingRow(row);
        setEditWS({ section: row.section, question: row.question, responseType: row.responseType });
        setEditWSErr({});
        setEditNS({ question: '', responseType: '' });
        setEditNSErr({});
        setDialogVisible(true);
        onFormModeChange?.('edit');
    };

    // ── close ──────────────────────────────────────────────────────────────────
    const closeDialog = () => {
        setDialogVisible(false);
        setEditingRow(null);
        setAddWS({ section: '', question: '' }); setAddWSErr({});
        setAddNS({ question: '', responseType: '' }); setAddNSErr({});
        setEditWS({ section: '', question: '', responseType: '' }); setEditWSErr({});
        setEditNS({ question: '', responseType: '' }); setEditNSErr({});
        onFormModeChange?.('list');
    };

    // ── clear handlers ─────────────────────────────────────────────────────────
    const handleAddClear = () => {
        if (withSection) { setAddWS({ section: '', question: '' }); setAddWSErr({}); }
        else { setAddNS({ question: '', responseType: '' }); setAddNSErr({}); }
    };

    const handleEditClear = () => {
        if (withSection) {
            if (editingRow) setEditWS({ section: editingRow.section, question: editingRow.question, responseType: editingRow.responseType });
            setEditWSErr({});
        } else {
            setEditNS({ question: '', responseType: '' });
            setEditNSErr({});
        }
    };

    // ── ADD submit — Evaluation ────────────────────────────────────────────────
    const handleAddWSSubmit = () => {
        const e: Partial<AddFormWithSection> = {};
        if (!addWS.section) e.section = 'Please select a section.';
        if (!addWS.question) e.question = 'Please select a question.';
        setAddWSErr(e);
        if (Object.keys(e).length > 0) return;

        const selectedQ = (QUESTION_MAP[addWS.section] ?? []).find(q => q.value === addWS.question);
        const responseType = selectedQ?.responseType ?? 'Rating';

        setTableData(prev => {
            const current = [...prev[activeTab]];
            const newId = current.length ? Math.max(...current.map(r => r.id)) + 1 : 1;
            current.push({ id: newId, section: addWS.section, question: addWS.question, responseType });
            return { ...prev, [activeTab]: current };
        });
        closeDialog();
    };

    // ── ADD submit — Appraisee / Appraiser ────────────────────────────────────
    const handleAddNSSubmit = () => {
        const e: Partial<AddFormNoSection> = {};
        if (!addNS.question) e.question = 'Please select a question.';
        if (!addNS.responseType) e.responseType = 'Please select a response type.';
        setAddNSErr(e);
        if (Object.keys(e).length > 0) return;

        setTableData(prev => {
            const current = [...prev[activeTab]];
            const newId = current.length ? Math.max(...current.map(r => r.id)) + 1 : 1;
            current.push({ id: newId, section: '', question: addNS.question, responseType: addNS.responseType as QuestionRow['responseType'] });
            return { ...prev, [activeTab]: current };
        });
        closeDialog();
    };

    // ── EDIT update — Evaluation ───────────────────────────────────────────────
    const handleEditWSUpdate = () => {
        const e: Partial<EditFormWithSection> = {};
        if (!editWS.question) e.question = 'Please select a question.';
        if (!editWS.responseType) e.responseType = 'Please select a response type.';
        setEditWSErr(e);
        if (Object.keys(e).length > 0) return;

        setTableData(prev => {
            const current = [...prev[activeTab]];
            const idx = current.findIndex(r => r.id === editingRow?.id);
            if (idx > -1) {
                current[idx] = { ...current[idx], question: editWS.question, responseType: editWS.responseType as QuestionRow['responseType'] };
            }
            return { ...prev, [activeTab]: current };
        });
        closeDialog();
    };

    // ── EDIT update — Appraisee / Appraiser ───────────────────────────────────
    const handleEditNSUpdate = () => {
        const e: Partial<EditFormNoSection> = {};
        if (!editNS.question) e.question = 'Please select a question.';
        if (!editNS.responseType) e.responseType = 'Please select a response type.';
        setEditNSErr(e);
        if (Object.keys(e).length > 0) return;

        setTableData(prev => {
            const current = [...prev[activeTab]];
            const idx = current.findIndex(r => r.id === editingRow?.id);
            if (idx > -1) {
                current[idx] = { ...current[idx], question: editNS.question, responseType: editNS.responseType as QuestionRow['responseType'] };
            }
            return { ...prev, [activeTab]: current };
        });
        closeDialog();
    };

    // ── delete ─────────────────────────────────────────────────────────────────
    const handleDelete = (row: QuestionRow) => {
        confirmDialog({
            message: `Are you sure you want to Delete "${row.question}"?`,
            header: 'Delete Question',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Delete',
            rejectLabel: 'Cancel',
            acceptClassName: 'p-button-danger',
            draggable: false,
            resizable: false,
            accept: () => {
                setTableData(prev => {
                    const updated = prev[activeTab].filter(r => r.id !== row.id);
                    return { ...prev, [activeTab]: updated };
                });
                const newPages = Math.max(1, Math.ceil((rows.length - 1) / ITEMS_PER_PAGE));
                if (currentPage > newPages) setCurrentPage(newPages);
            },
        });
    };

    // ── pagination pages ───────────────────────────────────────────────────────
    const getPaginationPages = (): (number | '...')[] => {
        if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
        const pages: (number | '...')[] = [1];
        if (currentPage > 3) pages.push('...');
        for (let p = Math.max(2, currentPage - 1); p <= Math.min(totalPages - 1, currentPage + 1); p++) pages.push(p);
        if (currentPage < totalPages - 2) pages.push('...');
        pages.push(totalPages);
        return pages;
    };

    // ─── Render ───────────────────────────────────────────────────────────────
    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <ConfirmDialog />

            {/* ── Tabs ── */}
            <div style={styles.tabBar}>
                {TABS.map(tab => (
                    <button
                        key={tab}
                        style={activeTab === tab ? { ...styles.tab, ...styles.tabActive } : styles.tab}
                        onClick={() => handleTabChange(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* ── Card ── */}
            <div className="ab-card" style={{ padding: 0, overflow: 'hidden' }}>

                {/* Card Header */}
                <div className="ab-card-header" style={{ padding: '14px 20px', borderBottom: '1px solid #f0f0f0' }}>
                    <span className="ab-card-title">List</span>
                    <Button label="Add" icon="pi pi-plus" className="btn-add" onClick={openAdd} />
                </div>

                {/* ── Table ── */}
                <table style={styles.table}>
                    <thead>
                        <tr style={{ background: '#e9ecef' }}>
                            {withSection && (
                                <th style={{ ...styles.th, width: '20%' }}>
                                    <span style={styles.thInner}>
                                        Section <i className="pi pi-sort-alt" style={styles.sortIcon} />
                                    </span>
                                </th>
                            )}
                            <th style={{ ...styles.th, width: withSection ? '46%' : '60%' }}>
                                <span style={styles.thInner}>
                                    Questions <i className="pi pi-sort-alt" style={styles.sortIcon} />
                                </span>
                            </th>
                            <th style={{ ...styles.th, width: '20%' }}>
                                <span style={styles.thInner}>
                                    Response Type <i className="pi pi-sort-alt" style={styles.sortIcon} />
                                </span>
                            </th>
                            <th style={{ ...styles.th, width: '14%', textAlign: 'center' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pagedRows.length === 0 ? (
                            <tr>
                                <td colSpan={withSection ? 4 : 3}>
                                    <div className="empty-state">
                                        <i className="pi pi-inbox" style={{ fontSize: '2rem', color: '#ccc' }} />
                                        <p>No questions found. Click <strong>+ Add</strong> to get started.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            pagedRows.map((row, idx) => {
                                const span = withSection ? sectionSpanMap[idx] : undefined;
                                return (
                                    <tr key={row.id} style={{ borderBottom: '1px solid #f0f0f0' }}>

                                        {/* Section — merged cell, Evaluation only */}
                                        {withSection && span !== null && (
                                            <td
                                                rowSpan={span ?? 1}
                                                style={{
                                                    ...styles.td,
                                                    fontWeight: 500,
                                                    color: '#444',
                                                    verticalAlign: 'middle',
                                                    textAlign: 'center',
                                                    borderRight: '1px solid #f0f0f0',
                                                    background: '#fafafa',
                                                }}
                                            >
                                                {row.section}
                                            </td>
                                        )}

                                        <td style={styles.td}>{row.question}</td>
                                        <td style={styles.td}>{row.responseType}</td>

                                        <td style={{ ...styles.td, textAlign: 'center' }}>
                                            <div className="action-icons">
                                                <button className="action-btn action-btn-edit" title="Edit" onClick={() => openEdit(row)}>
                                                    <img
                                                        src={editIcon}
                                                        alt="Edit"
                                                        style={{ width: '16px', height: '16px' }}
                                                    />
                                                </button>
                                                <button className="action-btn action-btn-delete" title="Delete" onClick={() => handleDelete(row)}>
                                                    <i className="pi pi-trash" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>

                {/* ── Pagination ── */}
                {totalItems > 0 && (
                    <div style={withPrevNext ? styles.paginationFull : styles.paginationSimple}>

                        {/* Previous — Evaluation only */}
                        {withPrevNext && (
                            <button
                                style={currentPage === 1
                                    ? { ...styles.prevNextBtn, ...styles.prevNextDisabled }
                                    : styles.prevNextBtn}
                                onClick={() => currentPage > 1 && setCurrentPage(p => p - 1)}
                                disabled={currentPage === 1}
                            >
                                <i className="pi pi-arrow-left" style={{ fontSize: '11px' }} />&nbsp;Previous
                            </button>
                        )}

                        {/* Page numbers + info */}
                        <div style={styles.paginationCenter}>
                            {getPaginationPages().map((p, i) =>
                                p === '...' ? (
                                    <span key={`e-${i}`} style={styles.ellipsis}>...</span>
                                ) : (
                                    <button
                                        key={p}
                                        style={currentPage === p
                                            ? { ...styles.pageBtn, ...styles.pageBtnActive }
                                            : styles.pageBtn}
                                        onClick={() => setCurrentPage(p as number)}
                                    >
                                        {p}
                                    </button>
                                )
                            )}
                            <span style={styles.pageInfo}>
                                {(currentPage - 1) * ITEMS_PER_PAGE + 1} –{' '}
                                {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} of {totalItems} items
                            </span>
                        </div>

                        {/* Next — Evaluation only */}
                        {withPrevNext && (
                            <button
                                style={currentPage === totalPages
                                    ? { ...styles.prevNextBtn, ...styles.prevNextDisabled }
                                    : styles.prevNextBtn}
                                onClick={() => currentPage < totalPages && setCurrentPage(p => p + 1)}
                                disabled={currentPage === totalPages}
                            >
                                Next&nbsp;<i className="pi pi-arrow-right" style={{ fontSize: '11px' }} />
                            </button>
                        )}

                    </div>
                )}
            </div>

            {/* ══════════════════════════════════════════════════════
          DIALOG 1 — ADD — Evaluation Fields : Section dropdown → Questions dropdown (filtered by section)
          Buttons: Clear | Submit
      ══════════════════════════════════════════════════════ */}
            <Dialog
                visible={dialogVisible && dialogMode === 'add' && withSection}
                onHide={closeDialog}
                header="Add Section"
                className="ab-modal"
                style={{ width: '460px' }}
                draggable={false}
                resizable={false}
                footer={
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <Button label="Clear" className="ab-btn-clear" onClick={handleAddClear} />
                        <Button label="Submit" className="ab-btn-submit" onClick={handleAddWSSubmit} />
                    </div>
                }
            >
                <div style={styles.formBody}>
                    <div>
                        <label className="form-label">Section <span className="required">*</span></label>
                        <Dropdown
                            value={addWS.section}
                            options={SECTION_OPTIONS}
                            onChange={e => setAddWS({ section: e.value, question: '' })}
                            placeholder="Select Section"
                            className={addWSErr.section ? 'p-invalid' : ''}
                        />
                        {addWSErr.section && <span className="error-text">{addWSErr.section}</span>}
                    </div>
                    <div>
                        <label className="form-label">Questions <span className="required">*</span></label>
                        <Dropdown
                            value={addWS.question}
                            options={addWSQuestionOptions}
                            onChange={e => setAddWS(f => ({ ...f, question: e.value }))}
                            placeholder="Select Question"
                            disabled={!addWS.section}
                            className={addWSErr.question ? 'p-invalid' : ''}
                        />
                        {addWSErr.question && <span className="error-text">{addWSErr.question}</span>}
                    </div>
                </div>
            </Dialog>

            {/* ══════════════════════════════════════════════════════
          DIALOG 2 — ADD — Appraisee / Appraiser Fields : Questions dropdown (all) + Response Type dropdown
          Buttons: Clear | Submit
      ══════════════════════════════════════════════════════ */}
            <Dialog
                visible={dialogVisible && dialogMode === 'add' && !withSection}
                onHide={closeDialog}
                header="Add Question"
                className="ab-modal"
                style={{ width: '460px' }}
                draggable={false}
                resizable={false}
                footer={
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <Button label="Clear" className="ab-btn-clear" onClick={handleAddClear} />
                        <Button label="Submit" className="ab-btn-submit" onClick={handleAddNSSubmit} />
                    </div>
                }
            >
                <div style={styles.formBody}>
                    <div>
                        <label className="form-label">Questions <span className="required">*</span></label>
                        <Dropdown
                            value={addNS.question}
                            options={ALL_QUESTIONS}
                            onChange={e => setAddNS(f => ({ ...f, question: e.value }))}
                            placeholder="Select Question"
                            className={addNSErr.question ? 'p-invalid' : ''}
                        />
                        {addNSErr.question && <span className="error-text">{addNSErr.question}</span>}
                    </div>
                    <div>
                        <label className="form-label">Response Type <span className="required">*</span></label>
                        <Dropdown
                            value={addNS.responseType}
                            options={RESPONSE_TYPE_OPTIONS}
                            onChange={e => setAddNS(f => ({ ...f, responseType: e.value }))}
                            placeholder="Select Response Type"
                            className={addNSErr.responseType ? 'p-invalid' : ''}
                        />
                        {addNSErr.responseType && <span className="error-text">{addNSErr.responseType}</span>}
                    </div>
                </div>
            </Dialog>

            {/* ══════════════════════════════════════════════════════
          DIALOG 3 — EDIT — Evaluation Fields : Section (readonly text) + Questions dropdown (filtered) + Response Type dropdown (pre-filled)
          Buttons: Clear | Update
      ══════════════════════════════════════════════════════ */}
            <Dialog
                visible={dialogVisible && dialogMode === 'edit' && withSection}
                onHide={closeDialog}
                header="Edit Question"
                className="ab-modal"
                style={{ width: '460px' }}
                draggable={false}
                resizable={false}
                footer={
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <Button label="Clear" className="ab-btn-clear" onClick={handleEditClear} />
                        <Button label="Update" className="ab-btn-submit" onClick={handleEditWSUpdate} />
                    </div>
                }
            >
                <div style={styles.formBody}>
                    <div>
                        <label className="form-label">Section</label>
                        <InputText
                            value={editWS.section}
                            disabled
                            style={{ background: '#f9f9f9', color: '#555', cursor: 'default' }}
                        />
                    </div>
                    <div>
                        <label className="form-label">Questions <span className="required">*</span></label>
                        <Dropdown
                            value={editWS.question}
                            options={editWSQuestionOptions}
                            onChange={e => setEditWS(f => ({ ...f, question: e.value }))}
                            placeholder="Select Question"
                            className={editWSErr.question ? 'p-invalid' : ''}
                        />
                        {editWSErr.question && <span className="error-text">{editWSErr.question}</span>}
                    </div>
                    <div>
                        <label className="form-label">Response Type <span className="required">*</span></label>
                        <Dropdown
                            value={editWS.responseType}
                            options={RESPONSE_TYPE_OPTIONS}
                            onChange={e => setEditWS(f => ({ ...f, responseType: e.value }))}
                            placeholder="Select Response Type"
                            className={editWSErr.responseType ? 'p-invalid' : ''}
                        />
                        {editWSErr.responseType && <span className="error-text">{editWSErr.responseType}</span>}
                    </div>
                </div>
            </Dialog>

            {/* ══════════════════════════════════════════════════════
          DIALOG 4 — EDIT — Appraisee / Appraiser Fields : Questions dropdown (all, fresh/empty) + Response Type dropdown (fresh/empty)
          Buttons: Clear | Update
      ══════════════════════════════════════════════════════ */}
            <Dialog
                visible={dialogVisible && dialogMode === 'edit' && !withSection}
                onHide={closeDialog}
                header="Edit Question"
                className="ab-modal"
                style={{ width: '460px' }}
                draggable={false}
                resizable={false}
                footer={
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <Button label="Clear" className="ab-btn-clear" onClick={handleEditClear} />
                        <Button label="Update" className="ab-btn-submit" onClick={handleEditNSUpdate} />
                    </div>
                }
            >
                <div style={styles.formBody}>
                    <div>
                        <label className="form-label">Questions <span className="required">*</span></label>
                        <Dropdown
                            value={editNS.question}
                            options={ALL_QUESTIONS}
                            onChange={e => setEditNS(f => ({ ...f, question: e.value }))}
                            placeholder="Select Question"
                            className={editNSErr.question ? 'p-invalid' : ''}
                        />
                        {editNSErr.question && <span className="error-text">{editNSErr.question}</span>}
                    </div>
                    <div>
                        <label className="form-label">Response Type <span className="required">*</span></label>
                        <Dropdown
                            value={editNS.responseType}
                            options={RESPONSE_TYPE_OPTIONS}
                            onChange={e => setEditNS(f => ({ ...f, responseType: e.value }))}
                            placeholder="Select Response Type"
                            className={editNSErr.responseType ? 'p-invalid' : ''}
                        />
                        {editNSErr.responseType && <span className="error-text">{editNSErr.responseType}</span>}
                    </div>
                </div>
            </Dialog>

        </div>
    );
};

// ─── Inline styles ─────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
    tabBar: {
        display: 'flex', borderBottom: '2px solid #e0e0e0', marginBottom: '18px',
    },
    tab: {
        padding: '10px 22px', fontSize: '14px', fontWeight: 500, color: '#666',
        background: 'transparent', border: 'none', borderBottom: '2px solid transparent',
        marginBottom: '-2px', cursor: 'pointer', transition: 'all 0.18s',
    },
    tabActive: {
        color: '#00897b', borderBottom: '2px solid #00897b', fontWeight: 600,
    },
    table: {
        width: '100%', borderCollapse: 'collapse',
    },
    th: {
        padding: '12px 20px', fontWeight: 600, fontSize: '13px',
        color: '#555', textAlign: 'left', borderBottom: '1px solid #d0d0d0',
    },
    thInner: {
        display: 'inline-flex', alignItems: 'center', gap: '5px',
    },
    sortIcon: { fontSize: '11px', color: '#888' },
    td: {
        padding: '13px 20px', fontSize: '13px', color: '#333', verticalAlign: 'middle',
    },
    formBody: {
        display: 'flex', flexDirection: 'column' as const, gap: '18px', paddingTop: '6px',
    },
    paginationFull: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderTop: '1px solid #f0f0f0', flexWrap: 'wrap' as const, gap: '8px',
    },
    paginationSimple: {
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '14px 16px', borderTop: '1px solid #f0f0f0', gap: '8px', flexWrap: 'wrap' as const,
    },
    prevNextBtn: {
        display: 'flex', alignItems: 'center', gap: '4px',
        padding: '7px 16px', fontSize: '13px', fontWeight: 500,
        color: '#fff', background: '#00897b', border: 'none',
        borderRadius: '6px', cursor: 'pointer', height: '34px', transition: 'background 0.15s',
    },
    prevNextDisabled: { background: '#b2dfdb', cursor: 'not-allowed' },
    paginationCenter: {
        display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' as const,
    },
    pageBtn: {
        minWidth: '32px', height: '32px', border: '1px solid #e0e0e0',
        borderRadius: '6px', background: '#fff', color: '#555',
        fontSize: '13px', fontWeight: 500, cursor: 'pointer',
        padding: '0 8px', transition: 'all 0.15s',
    },
    pageBtnActive: {
        background: '#00897b', borderColor: '#00897b', color: '#fff', fontWeight: 700,
    },
    ellipsis: { padding: '0 4px', color: '#888', fontSize: '13px' },
    pageInfo: { fontSize: '12px', color: '#888', marginLeft: '8px' },
};

export default QuestionTemplateConfig;