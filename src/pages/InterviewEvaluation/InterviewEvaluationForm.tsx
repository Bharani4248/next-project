import React, { useState, useEffect, useImperativeHandle, forwardRef, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { useFormik } from 'formik';
import CompetencyForm, { CompetencyFormRef } from './CompetencyForm';
import QuestionBasedForm from './QuestionBasedForm';
import BothForm, { BothFormRef } from './BothForm';
import { getAllForms, deleteFormById, IEFFormEntry } from '../../utils/localstoragehelper';
import { Toast } from 'primereact/toast';
import SectionHeader from '../../components/SectionHeader';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';
import editIcon from '../../assets/icons/edit-icon.svg';
import './InterviewEvaluationForm.css';
import { interviewEvaluationSchema } from './InterviewEvaluationSchema';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface InterviewEvaluationFormProps {
    onFormModeChange?: (mode: 'list' | 'add' | 'edit') => void;
}

export interface InterviewEvaluationFormRef {
    goBackToList: () => void;
}

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

const evaluationTypeOptions = [
    { label: 'Competency / Skill Based', value: 'Competency / Skill Based' },
    { label: 'Question Based', value: 'Question Based' },
    { label: 'Both', value: 'Both' },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const InterviewEvaluationForm = forwardRef<
    InterviewEvaluationFormRef,
    InterviewEvaluationFormProps
>(({ onFormModeChange }, ref) => {

    const [showForm, setShowForm] = useState<boolean>(false);
    const [showCompetencyForm, setShowCompetencyForm] = useState<boolean>(false);
    const [showQuestionForm, setShowQuestionForm] = useState<boolean>(false);
    const [showBothForm, setShowBothForm] = useState<boolean>(false);
    const [triggerSave, setTriggerSave] = useState<boolean>(false);
    const [tableData, setTableData] = useState<IEFFormEntry[]>([]);
    const [viewData, setViewData] = useState<IEFFormEntry | null>(null);
    const [showViewModal, setShowViewModal] = useState<boolean>(false);
    const [editData, setEditData] = useState<IEFFormEntry | null>(null);
    const [formMode, setFormMode] = useState<'list' | 'add' | 'edit'>('list');

    // ── Refs for toast and sub-forms ────────────────────────────────────────
    const toastRef = useRef<Toast>(null);
    const competencyRef = useRef<CompetencyFormRef>(null);
    const questionRef = useRef<any>(null);
    const bothRef = useRef<BothFormRef>(null);

    // Load from localStorage whenever list view is shown
    useEffect(() => {
        if (!showForm) {
            setTableData(getAllForms());
        }
    }, [showForm]);

    useEffect(() => {
        const path =
            formMode === 'list' ? '/interview-evaluation'
                : formMode === 'add' ? '/interview-evaluation/add'
                    : '/interview-evaluation/edit';
        window.history.pushState({}, '', path);
    }, [formMode]);

    const formik = useFormik({
        initialValues: {
            templateCode: '',
            templateName: '',
            evaluationType: '',
        },
        validationSchema: interviewEvaluationSchema,
        onSubmit: () => {
            // ── Validate sub-form before triggering save ──────────────────────
            let subFormValid = true;
            if (showCompetencyForm) subFormValid = competencyRef.current?.validate() ?? true;
            if (showQuestionForm) subFormValid = questionRef.current?.validate() ?? true;
            if (showBothForm) subFormValid = bothRef.current?.validate() ?? true;
            if (!subFormValid) return; // stop if child validation fails
            setTriggerSave(true);
        },
    });

    // ── Go back to list — also exposed via ref ──────────────────────────────
    const goBackToList = () => {
        formik.resetForm();
        setEditData(null);
        setShowCompetencyForm(false);
        setShowQuestionForm(false);
        setShowBothForm(false);
        setShowForm(false);
        setTriggerSave(false);
        setFormMode('list');
        onFormModeChange?.('list');
    };

    // Expose goBackToList to parent via ref
    useImperativeHandle(ref, () => ({
        goBackToList,
    }));

    // Called by each sub-form after saving to localStorage
    const handleSaveSuccess = () => {
        formik.resetForm();
        setShowCompetencyForm(false);
        setShowQuestionForm(false);
        setShowBothForm(false);
        setEditData(null);
        setShowForm(false);
        setTriggerSave(false);
        setFormMode('list');
        onFormModeChange?.('list');
        toastRef.current?.show({
            severity: 'success',
            summary: 'Success',
            detail: 'Form saved successfully!',
            life: 3000,
        });
    };

    // Called when Add button is clicked
    const handleAddNew = () => {
        formik.resetForm();
        setEditData(null);
        setShowCompetencyForm(false);
        setShowQuestionForm(false);
        setShowBothForm(false);
        setShowForm(true);
        setTriggerSave(false);
        setFormMode('add');
        onFormModeChange?.('add');
    };

    // Delete a row from localStorage and reload table
    const handleDelete = (row: IEFFormEntry) => {
        confirmDialog({
            message: `Are you sure you want to Delete "${row.templateName}"?`,
            header: 'Confirm Delete',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            draggable: false,
            resizable: false,
            accept: () => {
                deleteFormById(row.id);
                setTableData(getAllForms());
                toastRef.current?.show({
                    severity: 'success',
                    summary: 'Deleted',
                    detail: 'Record deleted successfully.',
                    life: 3000,
                });
            },
        });
    };

    // Edit — pre-fill form with existing row data
    const handleEdit = (row: IEFFormEntry) => {
        setEditData(row);
        formik.setValues({
            templateCode: row.templateCode,
            templateName: row.templateName,
            evaluationType: row.evaluationType,
        });
        setShowCompetencyForm(row.evaluationType === 'Competency / Skill Based');
        setShowQuestionForm(row.evaluationType === 'Question Based');
        setShowBothForm(row.evaluationType === 'Both');
        setShowForm(true);
        setTriggerSave(false);
        setFormMode('edit');
        onFormModeChange?.('edit');
    };

    // Action buttons
    const actionTemplate = (rowData: IEFFormEntry) => (
        <div className="action-icons">

            {/* View Button */}
            <div
                style={actionBtnStyle('#e0e0e0')}
                onClick={() => {
                    setViewData(rowData);
                    setShowViewModal(true);
                }}
            >
                <i className="pi pi-eye" style={{ color: '#0955f8', fontSize: '0.96rem' }} />
            </div>

            {/* Edit Button */}
            <div
                style={actionBtnStyle('#e0e0e0')}
                onClick={() => handleEdit(rowData)}
            >
                <img src={editIcon} alt="edit" style={{ width: '16px', height: '16px' }} />
            </div>

            {/* Delete Button */}
            <div
                style={actionBtnStyle('#e0e0e0')}
                onClick={() => handleDelete(rowData)}
            >
                <i className="pi pi-trash" style={{ color: '#e53935', fontSize: '0.96rem' }} />
            </div>

        </div>
    );

    // ---------------------------------------------------------------------------
    // Render
    // ---------------------------------------------------------------------------

    return (
        <div className="ief-wrapper">
            <Toast ref={toastRef} position="top-right" />
            <ConfirmDialog />
            <div className="ief-card">

                {/* ── Card Header ─────────────────────────────────────────────── */}
                <div className="ief-card-header">

                    {/* Breadcrumb */}
                    {/* <div style={{ fontSize: '12px', color: '#888', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>

    {/* List — green only when on list page, grey when on add/edit */}
                    {/* <span
        onClick={goBackToList}
        style={{
            color: formMode === 'list' ? '#00897b' : '#888',
            cursor: formMode === 'list' ? 'default' : 'pointer',
            fontWeight: formMode === 'list' ? 600 : 400,
            textDecoration: 'none',
        }}
    >
        Interview Evaluation
    </span> */}

                    {/* Add page */}
                    {/* {formMode === 'add' && (
        <>
            <span style={{ color: '#ccc' }}>&gt;</span>
            <span style={{
                color: '#00897b',
                fontWeight: 600,
                textDecoration: 'none',
            }}>
                Add
            </span>
        </>
    )} */}

                    {/* Edit page */}
                    {/* {formMode === 'edit' && (
        <>
            <span style={{ color: '#ccc' }}>&gt;</span>
            <span style={{
                color: '#00897b',
                fontWeight: 600,
                textDecoration: 'none',
            }}>
                Edit
            </span>
        </>
    )}

</div> */}

                    {showForm && (
                        <h5 className="ief-form-title">Template Details</h5>
                    )}
                </div>

                {/* ── List View ─────────────────────────────────────────────── */}
                {!showForm && (
                    <div className="ab-card">
                        <SectionHeader title="List" showAdd onAdd={handleAddNew} />
                        <DataTable
                            value={tableData}
                            showGridlines={false}
                            stripedRows={false}
                            responsiveLayout="scroll"
                            className="ief-table interview-list-table"
                            emptyMessage="No records found. Click Add to create one."
                            style={{ width: '100%' }}
                        >
                            <Column field="templateCode" header="Template Code" sortable style={{ width: '16%' }} headerStyle={{ width: '16%' }} />
                            <Column field="templateName" header="Template Name" sortable style={{ width: '16%' }} headerStyle={{ width: '16%' }} />
                            <Column field="evaluationType" header="Evaluation Type" sortable style={{ width: '16%' }} headerStyle={{ width: '16%' }} />
                            <Column header="Action" body={actionTemplate} style={{ width: '26%', textAlign: 'center' }} headerClassName="action-header" />
                        </DataTable>
                    </div>
                )}

                {/* ── Form View ───────────────────────────────────────────────── */}
                {showForm && (
                    <div style={{ padding: '12px 28px 100px 28px' }}>

                        {/* Template Details Row */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '32px', flexWrap: 'wrap', marginBottom: '8px' }}>

                            {/* Template Code */}
                            <div>
                                <label className="ief-label">Template Code</label>
                                <InputText
                                    name="templateCode"
                                    value={formik.values.templateCode}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    placeholder="Enter Template Code"
                                    className=""
                                    style={inputStyle} />
                                {formik.touched.templateCode && formik.errors.templateCode && (
                                    <small style={{ color: 'red', fontSize: '0.72rem', display: 'block', marginTop: '4px' }}>{formik.errors.templateCode}</small>
                                )}
                            </div>

                            {/* Template Name */}
                            <div>
                                <label className="ief-label">Template Name</label>
                                <InputText
                                    name="templateName"
                                    value={formik.values.templateName}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    placeholder="Enter Template Name"
                                    className=""
                                    style={inputStyle} />
                                {formik.touched.templateName && formik.errors.templateName && (
                                    <small style={{ color: 'red', fontSize: '0.72rem', display: 'block', marginTop: '4px' }}>{formik.errors.templateName}</small>
                                )}
                            </div>

                            {/* Evaluation Type */}
                            <div>
                                <label className="ief-label">Evaluation Type</label>
                                <Dropdown
                                    name="evaluationType"
                                    value={formik.values.evaluationType}
                                    options={evaluationTypeOptions}
                                    onChange={(e) => {
                                        formik.setFieldValue('evaluationType', e.value);
                                        setShowCompetencyForm(e.value === 'Competency / Skill Based');
                                        setShowQuestionForm(e.value === 'Question Based');
                                        setShowBothForm(e.value === 'Both');
                                        setTriggerSave(false); // reset save trigger on type change
                                    }}
                                    onBlur={() => formik.setFieldTouched('evaluationType', true)}
                                    placeholder="Select Evaluation Type"
                                    className="evaluation-dropdown"
                                    style={inputStyle} />
                                {formik.touched.evaluationType && formik.errors.evaluationType && (
                                    <small style={{ color: 'red', fontSize: '0.72rem', display: 'block', marginTop: '4px' }}>{formik.errors.evaluationType}</small>
                                )}
                            </div>
                        </div>

                        {/* Sub Forms — each gets its ref */}
                        {showCompetencyForm && (
                            <CompetencyForm
                                ref={competencyRef}
                                templateCode={formik.values.templateCode}
                                templateName={formik.values.templateName}
                                evaluationType={formik.values.evaluationType}
                                triggerSave={triggerSave}
                                editData={editData}
                                onSaveDone={() => { setTriggerSave(false); handleSaveSuccess(); }}
                                onCancel={goBackToList}
                            />
                        )}
                        {showQuestionForm && (
                            <QuestionBasedForm
                                ref={questionRef}
                                templateCode={formik.values.templateCode}
                                templateName={formik.values.templateName}
                                evaluationType={formik.values.evaluationType}
                                triggerSave={triggerSave}
                                editData={editData}
                                onSaveDone={() => { setTriggerSave(false); handleSaveSuccess(); }}
                                onCancel={goBackToList}
                            />
                        )}
                        {showBothForm && (
                            <BothForm
                                ref={bothRef}
                                templateCode={formik.values.templateCode}
                                templateName={formik.values.templateName}
                                evaluationType={formik.values.evaluationType}
                                triggerSave={triggerSave}
                                editData={editData}
                                onSaveDone={() => { setTriggerSave(false); handleSaveSuccess(); }}
                                onCancel={goBackToList}
                            />
                        )}

                        {/* Clear + Submit Buttons */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                            <Button
                                label="Clear"
                                onClick={() => {
                                    formik.resetForm();
                                    setEditData(null);
                                    setShowCompetencyForm(false);
                                    setShowQuestionForm(false);
                                    setShowBothForm(false);
                                    setTriggerSave(false);
                                }}
                                style={{ background: '#fff', color: '#333', border: '1px solid #ccc', padding: '8px 28px', borderRadius: '8px', fontSize: '14px', fontWeight: 500 }}
                            />
                            <Button
                                label="Submit"
                                onClick={() => {
                                    // Trigger child validation immediately on click
                                    // so errors show at the same time as parent errors
                                    if (showCompetencyForm) competencyRef.current?.validate();
                                    if (showQuestionForm) questionRef.current?.validate();
                                    if (showBothForm) bothRef.current?.validate();

                                    // Then trigger parent formik validation
                                    formik.handleSubmit();
                                }}
                                style={{ background: '#00897b', color: '#fff', border: 'none', padding: '8px 28px', borderRadius: '8px', fontSize: '14px', fontWeight: 600 }}
                            />
                        </div>

                    </div>
                )}

            </div>

            {/* ── View Modal ──────────────────────────────────────────────────── */}
            {showViewModal && viewData && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.4)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#fff', borderRadius: '10px', padding: '28px', width: '480px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h5 style={{ color: '#00897b', fontWeight: 700, fontSize: '1rem', margin: 0 }}>View Details</h5>
                            <div onClick={() => setShowViewModal(false)} style={{ cursor: 'pointer', fontSize: '1.1rem', color: '#666' }}>
                                <i className="pi pi-times" />
                            </div>
                        </div>

                        {[
                            { label: 'Template Code', value: viewData.templateCode },
                            { label: 'Template Name', value: viewData.templateName },
                            { label: 'Evaluation Type', value: viewData.evaluationType },
                            { label: 'Panel Requirement', value: viewData.panelRequirement },
                            { label: 'Score Aggregation', value: viewData.scoreAggregation },
                            { label: 'Minimum Score', value: viewData.minimumScore ? viewData.minimumScore + '%' : '-' },
                            { label: 'Allow Comments', value: viewData.allowComments },
                            { label: 'Attach Files', value: viewData.attachFiles },
                            { label: 'Result Override', value: viewData.resultOverride },
                            { label: 'Selected Result', value: (viewData.selectedResult || []).join(', ') },
                            { label: 'Hold Result', value: (viewData.holdResult || []).join(', ') },
                            { label: 'Rejected Result', value: (viewData.rejectedResult || []).join(', ') },
                            { label: 'Rating Type', value: viewData.ratingType || '-' },
                            { label: 'Response Type', value: viewData.responseType || '-' },
                        ].map((item, i) => (
                            <div key={i} style={{ display: 'flex', marginBottom: '12px', borderBottom: '1px solid #f5f5f5', paddingBottom: '10px' }}>
                                <span style={{ width: '160px', fontSize: '0.80rem', fontWeight: 600, color: '#666', flexShrink: 0 }}>{item.label}</span>
                                <span style={{ fontSize: '0.80rem', color: '#333' }}>{item.value || '-'}</span>
                            </div>
                        ))}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                            <Button
                                label="Close"
                                onClick={() => setShowViewModal(false)}
                                style={{ background: '#00897b', color: '#fff', border: 'none', padding: '8px 24px', borderRadius: '8px', fontSize: '0.82rem' }}
                            />
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
});

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const actionBtnStyle = (color: string): React.CSSProperties => ({
    width: '28px',
    height: '28px',
    border: `1.5px solid ${color}`,
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    background: 'transparent',
});

const inputStyle: React.CSSProperties = {
    height: '38px',
    fontSize: '14px',
    borderRadius: '6px',
    border: '1px solid #e0e0e0',
    width: '230px',
    paddingLeft: '12px',
};

export default InterviewEvaluationForm;