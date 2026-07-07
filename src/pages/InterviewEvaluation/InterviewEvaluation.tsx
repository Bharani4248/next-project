import React, { useEffect, useRef, useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import SectionHeader from '../../components/SectionHeader';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';
import BothForm from './BothForm';
import CompetencyForm from './CompetencyForm';
import QuestionBasedForm from './QuestionBasedForm';
import { IEFFormEntry, getAllForms, deleteFormById } from '../../utils/localstoragehelper';
import editIcon from '../../assets/icons/edit-icon.svg';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const BothFormAny = BothForm as React.ComponentType<any>;

interface InterviewEvaluationProps {
  onFormModeChange?: (mode: 'list' | 'add' | 'edit' | 'view') => void;
}

const evaluationTypeOptions = [
  { label: 'Competency / Skill Based', value: 'Competency / Skill Based' },
  { label: 'Question Based', value: 'Question Based' },
  { label: 'Both', value: 'Both' },
];

const formSchema = yup.object().shape({
  templateCode: yup.string().required('Template Code is required'),
  templateName: yup.string().required('Template Name is required'),
  evaluationType: yup.string().required('Evaluation Type is required'),
});

const inputStyle: React.CSSProperties = {
  height: '38px',
  fontSize: '14px',
  borderRadius: '6px',
  border: '1px solid #e0e0e0',
  width: '230px',
  paddingLeft: '12px',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '6px',
  fontWeight: 600,
  color: '#333',
};

const actionBtnStyle = (borderColor: string): React.CSSProperties => ({
  width: '30px',
  height: '30px',
  border: `1.5px solid ${borderColor}`,
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  background: '#fff',
});

const InterviewEvaluation: React.FC<InterviewEvaluationProps> = ({ onFormModeChange }) => {
  const [showForm, setShowForm] = useState(false);
  const [showCompetencyForm, setShowCompetencyForm] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [showBothForm, setShowBothForm] = useState(false);
  const [triggerSave, setTriggerSave] = useState(false);
  const [tableData, setTableData] = useState<IEFFormEntry[]>([]);
  const [editData, setEditData] = useState<IEFFormEntry | null>(null);
  const [formMode, setFormMode] = useState<'list' | 'add' | 'edit' | 'view'>('list');

  const toastRef = useRef<Toast>(null);

  const formik = useFormik({
    initialValues: {
      templateCode: '',
      templateName: '',
      evaluationType: '',
    },
    validationSchema: formSchema,
    onSubmit: () => {
      setTriggerSave(true);
    },
  });

  useEffect(() => {
    setTableData(getAllForms());
  }, []);

  useEffect(() => {
    if (!showForm) {
      setTableData(getAllForms());
    }
  }, [showForm]);

  const resetFormState = () => {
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

  const handleSaveSuccess = () => {
    setTableData(getAllForms());
    setTriggerSave(false);
    resetFormState();
    toastRef.current?.show({
      severity: 'success',
      summary: 'Success',
      detail: 'Form saved successfully!',
      life: 3000,
    });
  };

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

  const handleView = (row: IEFFormEntry) => {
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
    setFormMode('view');
    onFormModeChange?.('view');
  };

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

  const actionTemplate = (rowData: IEFFormEntry) => (
    <div className="action-icons">
      <div
        style={actionBtnStyle('#c1c1c1')}
        onClick={() => handleView(rowData)}
      >
        <i className="pi pi-eye" style={{ color: '#0955f8', fontSize: '0.95rem' }} />
      </div>
      <div style={actionBtnStyle('#c1c1c1')} onClick={() => handleEdit(rowData)}>
        <img src={editIcon} alt="edit" style={{ width: '16px', height: '16px' }} />
      </div>
      <div
        style={actionBtnStyle('#c1c1c1')}
        onClick={() => handleDelete(rowData)}
      >
        <i className="pi pi-trash" style={{ color: '#e53935', fontSize: '0.95rem' }} />
      </div>
    </div>
  );

  return (
    <div style={{ width: '100%' }}>
      <Toast ref={toastRef} position="top-right" />
      <ConfirmDialog />

      {showForm && (
        <h4 style={{ margin: '0 0 18px 0' }}>Template Details</h4>
      )}

      {!showForm && (
        <div className="ab-card">
          <SectionHeader title="List" showAdd onAdd={handleAddNew} />
          <DataTable
            value={tableData}
            emptyMessage="No records found. Click Add to create one."
            responsiveLayout="scroll"
            className="p-datatable-sm"
            style={{ width: '100%' }}
          >
            <Column field="templateCode" header="Template Code" sortable style={{ width: '18%' }} />
            <Column field="templateName" header="Template Name" sortable style={{ width: '22%' }} />
            <Column field="evaluationType" header="Evaluation Type" sortable style={{ width: '24%' }} />
            <Column header="Actions" body={actionTemplate} headerClassName='dt-header-text-center' style={{ width: '26%' }} />
          </DataTable>
        </div>
      )}

      {showForm && (
        <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 8px 30px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '28px', marginBottom: '18px' }}>
            <div style={{ width: '230px', flexShrink: 0 }}>
              <label style={labelStyle}>Template Code</label>
              <InputText
                name="templateCode"
                value={formik.values.templateCode}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter Template Code"
                style={{ ...inputStyle, width: '230px' }}
                disabled={formMode === 'view'}
              />
              {formik.touched.templateCode && formik.errors.templateCode && (
                <small style={{ color: 'red' }}>{formik.errors.templateCode}</small>
              )}
            </div>
            <div style={{ width: '230px', flexShrink: 0 }}>
              <label style={labelStyle}>Template Name</label>
              <InputText
                name="templateName"
                value={formik.values.templateName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter Template Name"
                style={{ ...inputStyle, width: '230px' }}
                disabled={formMode === 'view'}
              />
              {formik.touched.templateName && formik.errors.templateName && (
                <small style={{ color: 'red' }}>{formik.errors.templateName}</small>
              )}
            </div>
            <div style={{ width: '230px', flexShrink: 0 }}>
              <label style={labelStyle}>Evaluation Type</label>
              <Dropdown
                name="evaluationType"
                value={formik.values.evaluationType}
                options={evaluationTypeOptions}
                onChange={(e) => {
                  formik.setFieldValue('evaluationType', e.value);
                  setShowCompetencyForm(e.value === 'Competency / Skill Based');
                  setShowQuestionForm(e.value === 'Question Based');
                  setShowBothForm(e.value === 'Both');
                }}
                placeholder="Select Evaluation Type"
                style={{ ...inputStyle, width: '230px' }}
                disabled={formMode === 'view'}
              />
              {formik.touched.evaluationType && formik.errors.evaluationType && (
                <small style={{ color: 'red' }}>{formik.errors.evaluationType}</small>
              )}
            </div>
          </div>

          {showCompetencyForm && (
            <CompetencyForm
              templateCode={formik.values.templateCode}
              templateName={formik.values.templateName}
              evaluationType={formik.values.evaluationType}
              triggerSave={triggerSave}
              editData={editData}
              onSaveDone={handleSaveSuccess}
              onCancel={resetFormState}
              viewOnly={formMode === 'view'}
            />
          )}
          {showQuestionForm && (
            <QuestionBasedForm
              templateCode={formik.values.templateCode}
              templateName={formik.values.templateName}
              evaluationType={formik.values.evaluationType}
              triggerSave={triggerSave}
              editData={editData}
              onSaveDone={handleSaveSuccess}
              onCancel={resetFormState}
              viewOnly={formMode === 'view'}
            />
          )}
          {showBothForm && (
            <BothForm
              templateCode={formik.values.templateCode}
              templateName={formik.values.templateName}
              evaluationType={formik.values.evaluationType}
              triggerSave={triggerSave}
              editData={editData}
              onSaveDone={handleSaveSuccess}
              onCancel={resetFormState}
              viewOnly={formMode === 'view'}
            />
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '18px' }}>
            {formMode === 'view' ? (
              <Button
                label="Close"
                onClick={resetFormState}
                style={{ background: '#fff', color: '#333', border: '1px solid #ccc', borderRadius: '8px', padding: '8px 24px' }}
              />
            ) : (
              <>
                <Button
                  label="Cancel"
                  onClick={resetFormState}
                  style={{ background: '#fff', color: '#333', border: '1px solid #ccc', borderRadius: '8px', padding: '8px 24px' }}
                />
                <Button
                  label="Submit"
                  onClick={() => formik.handleSubmit()}
                  style={{ background: '#00897b', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 24px' }}
                />
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default InterviewEvaluation;

