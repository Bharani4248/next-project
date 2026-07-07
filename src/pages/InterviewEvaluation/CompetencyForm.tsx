import React, { useState, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { MultiSelect } from 'primereact/multiselect';
import { ColumnGroup } from 'primereact/columngroup';
import { Row } from 'primereact/row';
import sectionIcon from '../../assets/icons/edit-icon.svg';
import { saveToFormList, updateFormById, IEFFormEntry } from '../../utils/localstoragehelper';

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

const minimumScoreOptions = Array.from({ length: 100 }, (_, i) => ({
  label: `${i + 1}%`,
  value: `${i + 1}`,
}));

const selectedOptions = [
  { label: 'Selected', value: 'Selected' },
  { label: 'Must Hired', value: 'Must Hired' },
  { label: 'Recommended', value: 'Recommended' },
  { label: 'Strong Fit', value: 'Strong Fit' },
];

const holdOptions = [
  { label: 'Hold', value: 'Hold' },
  { label: 'Under Review', value: 'Under Review' },
  { label: 'Pending Discussion', value: 'Pending Discussion' },
  { label: 'Need Second Round', value: 'Need Second Round' },
];

const rejectedOptions = [
  { label: 'Rejected', value: 'Rejected' },
  { label: 'Not Suitable', value: 'Not Suitable' },
  { label: 'Skill Mismatch', value: 'Skill Mismatch' },
  { label: 'Position Closed', value: 'Position Closed' },
];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CompetencyRow {
  id: number;
  framework: string;
  code: string;
  name: string;
  rpl: string;
  apl: string;
}

interface CompetencyFormProps {
  templateCode: string;
  templateName: string;
  evaluationType: string;
  triggerSave: boolean;
  editData?: IEFFormEntry | null;
  onSaveDone: () => void;
  onCancel: () => void;
  viewOnly?: boolean;
}

// ── Exposed ref type ────────────────────────────────────────────────────────
export interface CompetencyFormRef {
  validate: () => boolean;
}

// ---------------------------------------------------------------------------
// RadioBtn
// ---------------------------------------------------------------------------

const RadioBtn = ({
  label, value, selected, onSelect,
}: {
  label: string;
  value: string;
  selected: string;
  onSelect: (v: string) => void;
}) => (
  <div
    onClick={() => onSelect(value)}
    style={{
      display: 'flex', alignItems: 'center', gap: '6px',
      padding: '5px 14px', borderRadius: '6px', cursor: 'pointer',
      border: selected === value ? '1.5px solid #00897b' : '1.5px solid #e0e0e0',
      background: selected === value ? '#e8f5f3' : '#fff',
      fontSize: '14px', color: selected === value ? '#00897b' : '#555',
      fontWeight: selected === value ? 600 : 400, userSelect: 'none',
    }}
  >
    <div style={{
      width: '12px', height: '12px', borderRadius: '50%',
      border: selected === value ? '3px solid #00897b' : '1.5px solid #ccc',
      background: '#fff', flexShrink: 0,
    }} />
    {label}
  </div>
);

// ---------------------------------------------------------------------------
// SectionHeader
// ---------------------------------------------------------------------------

const SectionHeader = ({ title }: { title: string }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '10px 16px', background: '#fff',
    borderRadius: '8px', marginBottom: '8px',
    boxShadow: '0 3px 10px rgba(0,0,0,0.12)',
    border: '1px solid rgba(0,0,0,0.04)',
  }}>
    <img src={sectionIcon} alt="icon" style={{ width: '18px', height: '18px' }} />
    <span style={{ fontWeight: 600, fontSize: '16px', color: '#0f8b7d' }}>
      {title}
    </span>
  </div>
);

// ---------------------------------------------------------------------------
// CompetencyForm
// ---------------------------------------------------------------------------

const CompetencyForm = forwardRef<CompetencyFormRef, CompetencyFormProps>(({
  templateCode,
  templateName,
  evaluationType,
  triggerSave,
  editData,
  onSaveDone,
  onCancel,
  viewOnly = false,
}, ref) => {

  const errorStyle: React.CSSProperties = {
    color: 'red',
    fontSize: '0.72rem',
    display: 'block',
    marginTop: '4px',
  };

  // ── State ───────────────────────────────────────────────────────────────
  const [panelRequirement, setPanelRequirement] = useState<string>('Single Panel Only');
  const [scoreAggregation, setScoreAggregation] = useState<string>('Average');
  const [minimumScore, setMinimumScore] = useState<string>('');
  const [allowComments, setAllowComments] = useState<string>('No');
  const [attachFiles, setAttachFiles] = useState<string>('No');
  const [selectedResult, setSelectedResult] = useState<string[]>([]);
  const [holdResult, setHoldResult] = useState<string[]>([]);
  const [rejectedResult, setRejectedResult] = useState<string[]>([]);
  const [resultOverride, setResultOverride] = useState<string>('Disable Manual Override');
  const [searchJob, setSearchJob] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hasTriggered, setHasTriggered] = useState<boolean>(false);

  const competencyRows: CompetencyRow[] = [
    { id: 1, framework: 'test', code: 'test', name: 'test', rpl: '1', apl: '' },
    { id: 2, framework: 'RDRS1', code: 'RDRS1', name: 'RDRS1', rpl: '2', apl: '' },
    { id: 3, framework: 'RDRS3', code: 'RDRS3', name: 'RDRS3', rpl: '1', apl: '' },
    { id: 4, framework: 'RDRS2', code: 'RDRS2', name: 'RDRS2', rpl: '2', apl: '' },
  ];
  const filteredCompetencyRows = competencyRows.filter((row) =>
    Object.values(row).some((value) =>
      String(value)
        .toLowerCase()
        .includes(searchJob.toLowerCase())
    )
  );

  const resultGroupData = [
    { group: 'Selected', type: selectedResult.length > 0 ? selectedResult.join(', ') : '-' },
    { group: 'Hold', type: holdResult.length > 0 ? holdResult.join(', ') : '-' },
    { group: 'Rejected', type: rejectedResult.length > 0 ? rejectedResult.join(', ') : '-' },
  ];

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const competencyHeaderGroup = (
    <ColumnGroup>
      <Row>
        <Column
          header="Competency Matrix"
          colSpan={5}
          className="matrix-main-header"
          headerStyle={{
            color: '#fff', textAlign: 'center', verticalAlign: 'middle',
            justifyContent: 'center', fontWeight: 600, fontSize: '14px',
            padding: '12px', border: '1px solid #00897b',
          }}
        />
      </Row>
    </ColumnGroup>
  );

  // ── Pre-fill when editData provided ─────────────────────────────────────
  useEffect(() => {
    if (editData) {
      setPanelRequirement(editData.panelRequirement || 'Single Panel Only');
      setScoreAggregation(editData.scoreAggregation || 'Average');
      setMinimumScore(editData.minimumScore || '');
      setAllowComments(editData.allowComments || 'No');
      setAttachFiles(editData.attachFiles || 'No');
      setSelectedResult(editData.selectedResult || []);
      setHoldResult(editData.holdResult || []);
      setRejectedResult(editData.rejectedResult || []);
      setResultOverride(editData.resultOverride || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editData]);

  // ── Validate ────────────────────────────────────────────────────────────
  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!panelRequirement)
      newErrors.panelRequirement = 'Panel Requirement is required';

    if (
      !scoreAggregation &&
      (panelRequirement === 'All Panel Members (Mandatory)' ||
        panelRequirement === 'Optional Multi-Panel')
    )
      newErrors.scoreAggregation = 'Score Aggregation is required';

    if (!minimumScore)
      newErrors.minimumScore = 'Minimum Score is required';

    if (!allowComments)
      newErrors.allowComments = 'Allow Comments selection is required';

    if (!attachFiles)
      newErrors.attachFiles = 'Attach Files selection is required';

    if (selectedResult.length === 0)
      newErrors.selectedResult = 'At least one Selected result is required';

    if (holdResult.length === 0)
      newErrors.holdResult = 'At least one Hold result is required';

    if (rejectedResult.length === 0)
      newErrors.rejectedResult = 'At least one Rejected result is required';

    // if (!resultOverride)
    //     newErrors.resultOverride = 'Result Override is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;

  }, [
    panelRequirement, scoreAggregation, minimumScore,
    allowComments, attachFiles,
    selectedResult, holdResult, rejectedResult,
  ]);

  // ── Expose validate to parent via ref ───────────────────────────────────
  useImperativeHandle(ref, () => ({ validate }));

  // ── Save or Update ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!triggerSave) {
      setHasTriggered(false);
      return;
    }
    if (hasTriggered) return;
    setHasTriggered(true);

    if (!validate()) return;

    const formData = {
      templateCode,
      templateName,
      evaluationType,
      panelRequirement,
      scoreAggregation,
      minimumScore,
      allowComments,
      attachFiles,
      selectedResult,
      holdResult,
      rejectedResult,
      resultOverride,
      competencyRows,
    };

    if (editData) {
      updateFormById(editData.id, formData);
    } else {
      saveToFormList(formData);
    }

    onSaveDone();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerSave, validate, hasTriggered]);

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div style={{ marginTop: '24px', borderTop: '1px solid #eee', paddingTop: '20px', pointerEvents: viewOnly ? 'none' : 'auto', opacity: viewOnly ? 0.85 : 1 }}>
      {/* Title */}
      <h5 style={{ color: '#00574e', fontWeight: 600, fontSize: '16px', marginBottom: '16px', paddingBottom: '12px' }}>
        Competency / Skill Based
      </h5>

      {/* Panel Configuration */}
      <SectionHeader title="Panel Configuration" />
      <div style={sectionBoxStyle}>
        <div style={{ marginBottom: '20px' }}>
          <p style={subLabelStyle}>Panel Requirement</p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <RadioBtn label="Single Panel Only" value="Single Panel Only" selected={panelRequirement}
              onSelect={(v) => { setPanelRequirement(v); setErrors((p) => ({ ...p, panelRequirement: '' })); }} />
            <RadioBtn label="All Panel Members (Mandatory)" value="All Panel Members (Mandatory)" selected={panelRequirement}
              onSelect={(v) => { setPanelRequirement(v); setErrors((p) => ({ ...p, panelRequirement: '' })); }} />
            <RadioBtn label="Optional Multi-Panel" value="Optional Multi-Panel" selected={panelRequirement}
              onSelect={(v) => { setPanelRequirement(v); setErrors((p) => ({ ...p, panelRequirement: '' })); }} />
          </div>
          {errors.panelRequirement && <small style={errorStyle}>{errors.panelRequirement}</small>}
        </div>

        {/* Score Aggregation — only show when 2nd or 3rd panel option selected */}
        {(panelRequirement === 'All Panel Members (Mandatory)' || panelRequirement === 'Optional Multi-Panel') && (
          <>
            <SectionHeader title="Score Aggregation" />
            <div style={{ paddingTop: '10px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}>
                <RadioBtn label="Average" value="Average" selected={scoreAggregation}
                  onSelect={(v) => { setScoreAggregation(v); setErrors((p) => ({ ...p, scoreAggregation: '' })); }} />
                <RadioBtn label="Highest Score" value="Highest Score" selected={scoreAggregation}
                  onSelect={(v) => { setScoreAggregation(v); setErrors((p) => ({ ...p, scoreAggregation: '' })); }} />
                <RadioBtn label="Lowest Score" value="Lowest Score" selected={scoreAggregation}
                  onSelect={(v) => { setScoreAggregation(v); setErrors((p) => ({ ...p, scoreAggregation: '' })); }} />
              </div>
              {errors.scoreAggregation && <small style={errorStyle}>{errors.scoreAggregation}</small>}
            </div>
          </>
        )}
      </div>

      {/* Others */}
      <div style={{ marginTop: '2px' }}>
        <SectionHeader title="Others" />
      </div>
      <div style={sectionBoxStyle}>

        {/* Minimum Score Required */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '22px' }}>
          <label style={{ ...labelStyle, width: '220px', marginBottom: 0, flexShrink: 0 }}>
            Minimum Score Required
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', width: '220px', flexShrink: 0 }}>
            <Dropdown
              value={minimumScore}
              options={minimumScoreOptions}
              onChange={(e) => { setMinimumScore(e.value); setErrors((p) => ({ ...p, minimumScore: '' })); }}
              placeholder="Select %"
              filter
              filterPlaceholder="Search 1-100..."
              style={{ ...inputStyle, width: '220px' }} />
            {errors.minimumScore && <small style={errorStyle}>{errors.minimumScore}</small>}
          </div>
        </div>

        {/* Allow Panel Member Comments */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '22px' }}>
          <label style={{ ...labelStyle, width: '220px', marginBottom: 0, flexShrink: 0 }}>
            Allow Panel Member Comments
          </label>
          <div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <RadioBtn label="Yes" value="Yes" selected={allowComments}
                onSelect={(v) => { setAllowComments(v); setErrors((p) => ({ ...p, allowComments: '' })); }} />
              <RadioBtn label="No" value="No" selected={allowComments}
                onSelect={(v) => { setAllowComments(v); setErrors((p) => ({ ...p, allowComments: '' })); }} />
            </div>
            {errors.allowComments && <small style={errorStyle}>{errors.allowComments}</small>}
          </div>
        </div>

        {/* Attach Files */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <label style={{ ...labelStyle, width: '220px', marginBottom: 0, flexShrink: 0 }}>
            Attach Files
          </label>
          <div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <RadioBtn label="Mandatory" value="Mandatory" selected={attachFiles}
                onSelect={(v) => { setAttachFiles(v); setErrors((p) => ({ ...p, attachFiles: '' })); }} />
              <RadioBtn label="Optional" value="Optional" selected={attachFiles}
                onSelect={(v) => { setAttachFiles(v); setErrors((p) => ({ ...p, attachFiles: '' })); }} />
              <RadioBtn label="No" value="No" selected={attachFiles}
                onSelect={(v) => { setAttachFiles(v); setErrors((p) => ({ ...p, attachFiles: '' })); }} />
            </div>
            {errors.attachFiles && <small style={errorStyle}>{errors.attachFiles}</small>}
          </div>
        </div>

      </div>

      {/* Result Type */}
      <SectionHeader title="Result Type" />
      <div style={sectionBoxStyle}>
        <div style={{ display: 'flex', gap: '34px', flexWrap: 'wrap', marginBottom: '20px' }}>
          <div style={{ width: '200px', flexShrink: 0 }}>
            <label style={labelStyle}>Selected</label>
            <MultiSelect
              value={selectedResult} options={selectedOptions}
              onChange={(e) => { setSelectedResult(e.value); setErrors((p) => ({ ...p, selectedResult: '' })); }}
              placeholder="Select"
              style={{ ...inputStyle, width: '200px', border: errors.selectedResult ? '1px solid red' : '1px solid #e0e0e0' }}
              maxSelectedLabels={0} selectedItemsLabel="{0} Selected"
            />
            {errors.selectedResult && <small style={errorStyle}>{errors.selectedResult}</small>}
          </div>
          <div style={{ width: '200px', flexShrink: 0 }}>
            <label style={labelStyle}>Hold</label>
            <MultiSelect
              value={holdResult} options={holdOptions}
              onChange={(e) => { setHoldResult(e.value); setErrors((p) => ({ ...p, holdResult: '' })); }}
              placeholder="Select"
              style={{ ...inputStyle, width: '200px', border: errors.holdResult ? '1px solid red' : '1px solid #e0e0e0' }}
              maxSelectedLabels={0} selectedItemsLabel="{0} Selected"
            />
            {errors.holdResult && <small style={errorStyle}>{errors.holdResult}</small>}
          </div>
          <div style={{ width: '200px', flexShrink: 0 }}>
            <label style={labelStyle}>Rejected</label>
            <MultiSelect
              value={rejectedResult} options={rejectedOptions}
              onChange={(e) => { setRejectedResult(e.value); setErrors((p) => ({ ...p, rejectedResult: '' })); }}
              placeholder="Select"
              style={{ ...inputStyle, width: '200px', border: errors.rejectedResult ? '1px solid red' : '1px solid #e0e0e0' }}
              maxSelectedLabels={0} selectedItemsLabel="{0} Selected"
            />
            {errors.rejectedResult && <small style={errorStyle}>{errors.rejectedResult}</small>}
          </div>
        </div>

        <DataTable value={resultGroupData} showGridlines className="ief-table"
          style={{ border: '1px solid #d9d9d9', borderRadius: '6px', overflow: 'hidden' }}>
          <Column field="group" header="Result Group"
            style={{ width: '180px', minWidth: '180px', maxWidth: '180px', paddingLeft: '16px' }}
            headerStyle={{ width: '180px', minWidth: '180px', maxWidth: '180px', paddingLeft: '16px', background: '#e8fdf5', color: '#00897b', fontWeight: 700, fontSize: '14px', borderBottom: '1px solid #d0ede8' }}
            body={(row) => <span style={{ color: '#00897b', fontWeight: 600, fontSize: '14px' }}>{row.group}</span>}
          />
          <Column field="type" header="Result Type"
            style={{ width: '500px', minWidth: '500px', paddingLeft: '16px' }}
            headerStyle={{ width: '500px', minWidth: '500px', paddingLeft: '16px', background: '#e8fdf5', color: '#00897b', fontWeight: 700, fontSize: '14px', borderBottom: '1px solid #d0ede8' }}
            body={(row) => (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {row.type.split(',').filter(Boolean).map((item: string, i: number) => (
                  <span key={i} style={{ border: '1px solid #454646', borderRadius: '4px', padding: '2px 8px', fontSize: '14px', color: '#4e4e4e', fontWeight: 500, background: '#f3f3f3' }}>
                    {item.trim()}
                  </span>
                ))}
              </div>
            )}
          />
        </DataTable>
      </div>

      {/* Result Override Permissions */}
      <SectionHeader title="Result Override Permissions" />
      <div style={sectionBoxStyle}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <RadioBtn label="Recruiter" value="Recruiter" selected={resultOverride}
            onSelect={(v) => { setResultOverride(v); setErrors((p) => ({ ...p, resultOverride: '' })); }} />
          <RadioBtn label="Recruitment Lead" value="Recruitment Lead" selected={resultOverride}
            onSelect={(v) => { setResultOverride(v); setErrors((p) => ({ ...p, resultOverride: '' })); }} />
          <RadioBtn label="Panel Member" value="Panel Member" selected={resultOverride}
            onSelect={(v) => { setResultOverride(v); setErrors((p) => ({ ...p, resultOverride: '' })); }} />
          <RadioBtn label="Disable Manual Override" value="Disable Manual Override" selected={resultOverride}
            onSelect={(v) => { setResultOverride(v); setErrors((p) => ({ ...p, resultOverride: '' })); }} />
        </div>
        {/* {errors.resultOverride && <small style={errorStyle}>{errors.resultOverride}</small>} */}
      </div>

      {/* Competency Evaluation */}
      <SectionHeader title="Competency Evaluation" />
      <div style={sectionBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #ccc', borderRadius: '20px', padding: '4px 14px', width: '200px' }}>
            <i className="pi pi-search" style={{ color: '#888', fontSize: '14px' }} />
            <InputText
              value={searchJob}
              onChange={(e) => setSearchJob(e.target.value)}
              placeholder="Search Job"
              className="competency-search-input"
              style={{ border: 'none', outline: 'none', fontSize: '14px', width: '100%', padding: 0, boxShadow: 'none' }}
            />
          </div>
        </div>

        <DataTable value={filteredCompetencyRows} showGridlines={false} className="ief-table competency-table" emptyMessage=" No available options "
          header={
            <div style={{ background: '#00897b', color: '#fff', padding: '10px 16px', fontWeight: 700, fontSize: '16px', borderRadius: '6px 6px 0 0', margin: '-1px -1px 0 -1px', textAlign: 'center' }}>
              Competency Matrix
            </div>
          }
        >
          <Column field="framework" header="Competency Framework" style={{ paddingLeft: '16px', width: '24%', borderRight: '1px solid #e0e0e0' }} headerStyle={{ paddingLeft: '16px', width: '24%', background: '#f5f5f5', color: '#444', fontWeight: 600, fontSize: '14px', borderBottom: '1px solid #e0e0e0', borderRight: '1px solid #e0e0e0' }} />
          <Column field="code" header="Competency Code" style={{ paddingLeft: '16px', width: '20%', borderRight: '1px solid #e0e0e0' }} headerStyle={{ paddingLeft: '16px', width: '20%', background: '#f5f5f5', color: '#444', fontWeight: 600, fontSize: '14px', borderBottom: '1px solid #e0e0e0', borderRight: '1px solid #e0e0e0' }} />
          <Column field="name" header="Competency Name" style={{ paddingLeft: '16px', width: '26%', borderRight: '1px solid #e0e0e0' }} headerStyle={{ paddingLeft: '16px', width: '26%', background: '#f5f5f5', color: '#444', fontWeight: 600, fontSize: '14px', borderBottom: '1px solid #e0e0e0', borderRight: '1px solid #e0e0e0' }} />
          <Column field="rpl" header="RPL" style={{ paddingLeft: '16px', width: '15%', borderRight: '1px solid #e0e0e0' }} headerStyle={{ paddingLeft: '16px', width: '15%', background: '#f5f5f5', color: '#444', fontWeight: 600, fontSize: '14px', borderBottom: '1px solid #e0e0e0', borderRight: '1px solid #e0e0e0' }} />
          <Column field="apl" header="APL" style={{ paddingLeft: '16px', width: '15%' }} headerStyle={{ paddingLeft: '16px', width: '15%', background: '#f5f5f5', color: '#444', fontWeight: 600, fontSize: '14px', borderBottom: '1px solid #e0e0e0' }} />
        </DataTable>
      </div>

    </div>
  );
});

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const sectionBoxStyle: React.CSSProperties = {
  background: '#fff',
  border: 'none',
  borderRadius: '8px',
  padding: '18px 0px',
  marginBottom: '16px',
  boxShadow: 'none',
};

const subLabelStyle: React.CSSProperties = {
  fontSize: '14px',
  fontWeight: 600,
  color: '#555',
  marginBottom: '10px',
};

const labelStyle: React.CSSProperties = {
  fontSize: '14px',
  fontWeight: 500,
  color: '#444',
  display: 'block',
  marginBottom: '6px',
};

const inputStyle: React.CSSProperties = {
  height: '36px',
  fontSize: '14px',
  borderRadius: '6px',
  border: '1px solid #e0e0e0',
  width: '100%',
};

export default CompetencyForm;