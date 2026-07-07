import React, { useState, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { MultiSelect } from 'primereact/multiselect';
import sectionIcon from '../../assets/icons/edit-icon.svg';
import dragIcon from '../../assets/icons/drag-question.svg';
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

const predefinedScaleOptions = [
  { label: '3-Point Scale', value: '3-Point Scale' },
  { label: '5-Point Scale', value: '5-Point Scale' },
  { label: '10-Point Scale', value: '10-Point Scale' },
];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Question {
  id: number;
  text: string;
}

interface CompetencyRow {
  id: number;
  framework: string;
  code: string;
  name: string;
  rpl: string;
  apl: string;
}

interface RatingLevel {
  id: number;
  label: string;
  commentBox: boolean;
}

interface BothFormProps {
  templateCode: string;
  templateName: string;
  evaluationType: string;
  triggerSave: boolean;
  editData?: IEFFormEntry | null;
  onSaveDone: () => void;
  onCancel: () => void;
  viewOnly?: boolean;
}

// ---------------------------------------------------------------------------
// RadioBtn
// ---------------------------------------------------------------------------

const RadioBtn = ({ label, value, selected, onSelect }: {
  label: string; value: string; selected: string; onSelect: (v: string) => void;
}) => (
  <div onClick={() => onSelect(value)} style={{
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '6px 16px', borderRadius: '6px', cursor: 'pointer',
    border: selected === value ? '1.5px solid #00897b' : '1.5px solid #e0e0e0',
    background: selected === value ? '#e8f5f3' : '#fff',
    fontSize: '14px', color: selected === value ? '#00897b' : '#555',
    fontWeight: selected === value ? 600 : 400, userSelect: 'none',
  }}>
    <div style={{
      width: '14px', height: '14px', borderRadius: '50%',
      border: selected === value ? '4px solid #00897b' : '1.5px solid #ccc',
      background: '#fff', flexShrink: 0,
    }} />
    {label}
  </div>
);

// ---------------------------------------------------------------------------
// ToggleSwitch
// ---------------------------------------------------------------------------

const ToggleSwitch = ({ value, onChange }: {
  value: boolean; onChange: (v: boolean) => void;
}) => (
  <div onClick={() => onChange(!value)} style={{
    width: '40px', height: '22px', borderRadius: '11px',
    background: value ? '#00897b' : '#ccc', cursor: 'pointer',
    position: 'relative', transition: 'background 0.2s', flexShrink: 0,
  }}>
    <div style={{
      width: '16px', height: '16px', borderRadius: '50%',
      background: '#fff', position: 'absolute', top: '3px',
      left: value ? '21px' : '3px', transition: 'left 0.2s',
    }} />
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
// Main Component
// ---------------------------------------------------------------------------

export interface BothFormRef {
  validate: () => boolean;
}

const BothForm = forwardRef<BothFormRef, BothFormProps>(({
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

  const [panelRequirement, setPanelRequirement] = useState<string>('Single Panel Only');
  const [scoreAggregation, setScoreAggregation] = useState<string>('Average');
  const [minimumScore, setMinimumScore] = useState<string>('');
  const [evaluationWeightage, setEvaluationWeightage] = useState<boolean>(false);
  const [allowComments, setAllowComments] = useState<string>('No');
  const [attachFiles, setAttachFiles] = useState<string>('No');
  const [selectedResult, setSelectedResult] = useState<string[]>([]);
  const [holdResult, setHoldResult] = useState<string[]>([]);
  const [rejectedResult, setRejectedResult] = useState<string[]>([]);
  const [resultOverride, setResultOverride] = useState<string>('Disable Manual Override');
  const [searchJob, setSearchJob] = useState<string>('');
  const [predefinedScale, setPredefinedScale] = useState<string>('');
  const [ratingLevels, setRatingLevels] = useState<RatingLevel[]>([]);
  const [competencyWeight, setCompetencyWeight] = useState<string>('');
  const [questionWeight, setQuestionWeight] = useState<string>('');
  const [weightageError, setWeightageError] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [questions, setQuestions] = useState<Question[]>([{ id: 1, text: '' }]);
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

  // ── Question helpers ────────────────────────────────────────────────────
  const addQuestion = () => {
    setQuestions((prev) => [...prev, { id: prev.length + 1, text: '' }]);
  };

  const deleteQuestion = (id: number) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const updateQuestion = (index: number, text: string) => {
    setQuestions((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], text };
      return next;
    });
    // Clear question error as soon as user types
    setErrors((p) => ({ ...p, questions: '' }));
  };

  // ── Rating helpers ──────────────────────────────────────────────────────
  const addRatingLevel = () => {
    setRatingLevels((prev) => [...prev, { id: prev.length + 1, label: '', commentBox: false }]);
    setErrors((p) => ({ ...p, predefinedScale: '' }));
  };

  const deleteRatingLevel = (id: number) => {
    setRatingLevels((prev) => prev.filter((r) => r.id !== id));
  };

  const updateRatingLabel = (id: number, value: string) => {
    setRatingLevels((prev) => prev.map((r) => r.id === id ? { ...r, label: value } : r));
    setErrors((p) => ({ ...p, predefinedScale: '', ratingLevels: '' }));
  };

  const handlePredefinedScaleChange = (value: string) => {
    setPredefinedScale(value);
    setErrors((p) => ({ ...p, predefinedScale: '', ratingLevels: '' }));
    if (value === '3-Point Scale') {
      setRatingLevels([
        { id: 1, label: 'Poor', commentBox: false },
        { id: 2, label: 'Average', commentBox: false },
        { id: 3, label: 'Good', commentBox: false },
      ]);
    } else if (value === '5-Point Scale') {
      setRatingLevels([
        { id: 1, label: 'Poor', commentBox: false },
        { id: 2, label: 'Fair', commentBox: false },
        { id: 3, label: 'Good', commentBox: false },
        { id: 4, label: 'Very Good', commentBox: false },
        { id: 5, label: 'Excellent', commentBox: false },
      ]);
    } else if (value === '10-Point Scale') {
      setRatingLevels(
        Array.from({ length: 10 }, (_, i) => ({ id: i + 1, label: '', commentBox: false }))
      );
    }
  };

  // ── Pre-fill fields when editData is provided ───────────────────────────
  useEffect(() => {
    if (editData) {
      setPanelRequirement(editData.panelRequirement || 'Single Panel Only');
      setScoreAggregation(editData.scoreAggregation || 'Average');
      setMinimumScore(editData.minimumScore || '');
      setEvaluationWeightage(editData.evaluationWeightage || false);
      setAllowComments(editData.allowComments || 'No');
      setAttachFiles(editData.attachFiles || 'No');
      setSelectedResult(editData.selectedResult || []);
      setHoldResult(editData.holdResult || []);
      setRejectedResult(editData.rejectedResult || []);
      setResultOverride(editData.resultOverride || '');
      setPredefinedScale(editData.predefinedScale || '');
      setCompetencyWeight(editData.competencyWeight || '');
      setQuestionWeight(editData.questionWeight || '');
      setQuestions(editData.questions || []);
      setRatingLevels(
        (editData.ratingLevels || []).map((item: any) => ({
          id: item.id,
          label: item.label,
          commentBox: item.commentBox || false,
        }))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editData]);

  // ── Validate — useCallback so useEffect always gets latest state ────────
  // FIX: validate is defined with useCallback so the useEffect dependency
  // always captures the current state values, not stale closures.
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

    if (evaluationWeightage) {
      if (!competencyWeight && !questionWeight) {
        // both empty — show single message
        newErrors.competencyWeight = 'Competency weightage is required';
        newErrors.questionWeight = 'Question weightage is required';
      } else {
        if (!competencyWeight)
          newErrors.competencyWeight = 'Competency weightage is required';
        if (!questionWeight)
          newErrors.questionWeight = 'Question weightage is required';
        if (competencyWeight && questionWeight) {
          const total = Number(competencyWeight) + Number(questionWeight);
          if (total > 100)
            newErrors.weightage = 'Total weightage should not exceed 100';
          else if (total !== 100)
            newErrors.weightage = 'Total weightage must equal exactly 100';
        }
      }
    }

    if (!allowComments)
      newErrors.allowComments = 'Allow Comments is required';

    if (!attachFiles)
      newErrors.attachFiles = 'Attach Files is required';

    if (selectedResult.length === 0)
      newErrors.selectedResult = 'At least one Selected result is required';

    if (holdResult.length === 0)
      newErrors.holdResult = 'At least one Hold result is required';

    if (rejectedResult.length === 0)
      newErrors.rejectedResult = 'At least one Rejected result is required';

    // if (!resultOverride)
    //     newErrors.resultOverride = 'Result Override is required';

    // Question Builder validation
    // FIX: Only error if questions exist but some are empty.
    // Do NOT error if questions list is empty (questions are optional).
    // Question Builder validation
    if (questions.some((q) => q.text.trim() === ''))
      newErrors.questions = 'Please enter text for all questions';

    if (!predefinedScale && ratingLevels.length === 0)
      newErrors.predefinedScale = 'Rating Type is required';

    if (ratingLevels.length > 0 && ratingLevels.some((r) => r.label.trim() === ''))
      newErrors.ratingLevels = 'Please enter label for all rating levels';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;

  }, [
    panelRequirement, scoreAggregation, minimumScore,
    evaluationWeightage, competencyWeight, questionWeight,
    allowComments, attachFiles,
    selectedResult, holdResult, rejectedResult,
    questions, predefinedScale, ratingLevels,
  ]);
  useImperativeHandle(ref, () => ({ validate }));

  // ── Save or Update ──────────────────────────────────────────────────────
  // ── Save or Update ──────────────────────────────────────────────────────
  // ── Save or Update ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!triggerSave) {
      setHasTriggered(false);
      return;
    }
    if (hasTriggered) return;

    const isValid = validate();
    setHasTriggered(true);

    if (!isValid) return;

    const formData = {
      templateCode,
      templateName,
      evaluationType,
      panelRequirement,
      scoreAggregation,
      minimumScore,
      evaluationWeightage,
      allowComments,
      attachFiles,
      selectedResult,
      holdResult,
      rejectedResult,
      resultOverride,
      responseType: 'Rating',
      predefinedScale,
      competencyWeight,
      questionWeight,
      questions,
      ratingLevels,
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

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div style={{ marginTop: '20px', paddingTop: '16px', pointerEvents: viewOnly ? 'none' : 'auto', opacity: viewOnly ? 0.85 : 1 }}>

      {/* Title */}
      <h5 style={{ color: '#00574e', fontWeight: 600, fontSize: '16px', marginBottom: '16px', paddingBottom: '12px' }}>
        Competency / Skill Based & Question-Based
      </h5>

      {/* Panel Configuration */}
      <SectionHeader title="Panel Configuration" />
      <div style={sectionBoxStyle}>
        <div style={{ marginBottom: '0px' }}>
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
      </div>

      {/* Score Aggregation — only when 2nd or 3rd panel option selected */}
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

      {/* Others */}
      <div style={{ marginTop: '28px' }}>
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

        {/* Evaluation Weightage */}
        <div style={{ marginBottom: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <label style={{ ...labelStyle, width: '220px', marginBottom: 0, flexShrink: 0 }}>
              Evaluation Weightage
            </label>
            <ToggleSwitch
              value={evaluationWeightage}
              onChange={(v) => {
                setEvaluationWeightage(v);
                if (!v) {
                  // clear weightage fields and errors when toggle off
                  setCompetencyWeight('');
                  setQuestionWeight('');
                  setWeightageError('');
                  setErrors((p) => ({ ...p, competencyWeight: '', questionWeight: '', weightage: '' }));
                }
              }}
            />                    </div>
          {evaluationWeightage && (
            <div style={{ display: 'flex', gap: '38px', marginTop: '18px', marginLeft: '220px' }}>
              <div>
                <label style={labelStyle}>Competency/Skill</label>
                <InputText
                  keyfilter="int"
                  value={competencyWeight}
                  onChange={(e) => {
                    const value = e.target.value;
                    const total = Number(value || 0) + Number(questionWeight || 0);
                    if (total > 100)
                      setWeightageError('Total weightage should not exceed 100');
                    else if (value !== '' && questionWeight !== '' && total !== 100)
                      setWeightageError('Total weightage must equal exactly 100');
                    else
                      setWeightageError('');
                    setCompetencyWeight(value);
                    setErrors((p) => ({ ...p, competencyWeight: '', weightage: '' }));
                  }}
                  placeholder="0-100"
                  style={{ ...inputStyle, width: '220px', paddingLeft: '12px' }} />
                {errors.competencyWeight && <small style={errorStyle}>{errors.competencyWeight}</small>}
              </div>
              <div>
                <label style={labelStyle}>Question Based</label>
                <InputText
                  keyfilter="int"
                  value={questionWeight}
                  onChange={(e) => {
                    const value = e.target.value;
                    const total = Number(competencyWeight || 0) + Number(value || 0);
                    if (total > 100)
                      setWeightageError('Total weightage should not exceed 100');
                    else if (competencyWeight !== '' && value !== '' && total !== 100)
                      setWeightageError('Total weightage must equal exactly 100');
                    else
                      setWeightageError('');
                    setQuestionWeight(value);
                    setErrors((p) => ({ ...p, questionWeight: '', weightage: '' }));
                  }}
                  placeholder="0-100"
                  style={{ ...inputStyle, width: '220px', paddingLeft: '12px' }} />
                {errors.questionWeight && <small style={errorStyle}>{errors.questionWeight}</small>}
              </div>
            </div>
          )}
          {weightageError && (
            <small style={{ color: 'red', fontSize: '0.72rem', marginLeft: '220px', display: 'block', marginTop: '8px' }}>
              {weightageError}
            </small>
          )}
          {errors.weightage && (
            <small style={{ color: 'red', fontSize: '0.72rem', marginLeft: '220px', display: 'block', marginTop: '4px' }}>
              {errors.weightage}
            </small>
          )}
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
              style={{ ...inputStyle, width: '200px', border: errors.selectedResult ? '1px solid red' : '1px solid #d9d9d9' }}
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
              style={{ ...inputStyle, width: '200px', border: errors.holdResult ? '1px solid red' : '1px solid #d9d9d9' }}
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
              style={{ ...inputStyle, width: '200px', border: errors.rejectedResult ? '1px solid red' : '1px solid #d9d9d9' }}
              maxSelectedLabels={0} selectedItemsLabel="{0} Selected"
            />
            {errors.rejectedResult && <small style={errorStyle}>{errors.rejectedResult}</small>}
          </div>
        </div>

        <DataTable value={resultGroupData} showGridlines className="ief-table" style={{ border: '1px solid #d9d9d9', borderRadius: '6px', overflow: 'hidden' }}>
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

      {/* Result Override */}
      <SectionHeader title="Result Override Permissions" />
      <div style={sectionBoxStyle}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <RadioBtn label="Recruiter" value="Recruiter" selected={resultOverride}
            onSelect={(v) => { setResultOverride(v); setErrors((p) => ({ ...p, resultOverride: '' })); }} />
          <RadioBtn label="Recruitment Lead" value="Recruitment Lead" selected={resultOverride}
            onSelect={(v) => { setResultOverride(v); setErrors((p) => ({ ...p, resultOverride: '' })); }} />
          {/* <RadioBtn label="Panel Member" value="Panel Member" selected={resultOverride}
                        onSelect={(v) => { setResultOverride(v); setErrors((p) => ({ ...p, resultOverride: '' })); }} /> */}
          <RadioBtn label="Disable Manual Override" value="Disable Manual Override" selected={resultOverride}
            onSelect={(v) => { setResultOverride(v); setErrors((p) => ({ ...p, resultOverride: '' })); }} />
        </div>
        {/* {errors.resultOverride && <small style={errorStyle}>{errors.resultOverride}</small>} */}
      </div>

      {/* Competency Evaluation */}
      <SectionHeader title="Competency Evaluation" />
      <div style={sectionBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #e0e0e0', borderRadius: '20px', padding: '4px 14px', width: '200px' }}>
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
        <DataTable
          value={filteredCompetencyRows}
          showGridlines={false}
          className="ief-table competency-table"
          emptyMessage="No available options"
          header={
            <div style={{ background: '#00897b', color: '#fff', padding: '10px 16px', fontWeight: 700, fontSize: '14px', borderRadius: '6px 6px 0 0', margin: '-1px -1px 0 -1px', textAlign: 'center' }}>
              Competency Matrix
            </div>
          }
        >
          <Column
            field="framework"
            header="Competency Framework"
            style={{ paddingLeft: '16px' }}
            headerStyle={{
              paddingLeft: '16px',
              background: '#f5f5f5',
              color: '#444',
              fontWeight: 600,
              fontSize: '14px',
              borderTop: '1px solid #e0e0e0',
              borderBottom: '1px solid #e0e0e0'
            }}
          />

          <Column
            field="code"
            header="Competency Code"
            style={{ paddingLeft: '16px' }}
            headerStyle={{
              paddingLeft: '16px',
              background: '#f5f5f5',
              color: '#444',
              fontWeight: 600,
              fontSize: '14px',
              borderTop: '1px solid #e0e0e0',
              borderBottom: '1px solid #e0e0e0'
            }}
          />

          <Column
            field="name"
            header="Competency Name"
            style={{ paddingLeft: '16px' }}
            headerStyle={{
              paddingLeft: '16px',
              background: '#f5f5f5',
              color: '#444',
              fontWeight: 600,
              fontSize: '14px',
              borderTop: '1px solid #e0e0e0',
              borderBottom: '1px solid #e0e0e0'
            }}
          />

          <Column
            field="rpl"
            header="RPL"
            style={{ paddingLeft: '16px' }}
            headerStyle={{
              paddingLeft: '16px',
              background: '#f5f5f5',
              color: '#444',
              fontWeight: 600,
              fontSize: '14px',
              borderTop: '1px solid #e0e0e0',
              borderBottom: '1px solid #e0e0e0'
            }}
          />

          <Column
            field="apl"
            header="APL"
            style={{ paddingLeft: '16px' }}
            headerStyle={{
              paddingLeft: '16px',
              background: '#f5f5f5',
              color: '#444',
              fontWeight: 600,
              fontSize: '14px',
              borderTop: '1px solid #e0e0e0',
              borderBottom: '1px solid #e0e0e0'
            }}
          />
        </DataTable>
      </div>

      {/* Question Builder */}
      <SectionHeader title="Question Builder" />
      <div style={{ border: '1px solid #e8e8e8', borderRadius: '8px', overflow: 'hidden', marginBottom: '16px', marginTop: '28px', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#f5f5f5', borderBottom: '1px solid #e0e0e0' }}>
          <img src={dragIcon} alt="drag" style={{ width: '16px', height: '16px', opacity: 0.5 }} />
          <span style={{ fontSize: '16px', fontWeight: 600, color: '#333' }}>Assessment Questionnaire</span>
        </div>
        <div style={{ padding: '12px 16px' }}>
          {questions.map((q, i) => (
            <div key={q.id} style={{ marginBottom: '8px' }}>


              {/* Input row */}
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ position: 'relative', width: '360px' }}>
                  <img src={dragIcon} alt="drag" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '15px', height: '15px', opacity: 0.4, cursor: 'grab', zIndex: 1 }} />
                  <InputText
                    value={q.text}
                    onChange={(e) => updateQuestion(i, e.target.value)}
                    placeholder={`Question ${i + 1}`}
                    style={{ width: '100%', height: '34px', fontSize: '14px', borderRadius: '4px', paddingLeft: '36px' }}
                  />
                </div>

                {/* Delete — pushed to far right */}
                {i > 0 && (
                  <div
                    onClick={() => deleteQuestion(q.id)}
                    style={{ width: '28px', height: '28px', border: '1.5px solid #e53935', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginLeft: 'auto' }}
                  >
                    <i className="pi pi-trash" style={{ color: '#e53935', fontSize: '0.75rem' }} />
                  </div>
                )}
              </div>

              {/* Error message below each empty input */}
              {errors.questions && q.text.trim() === '' && (
                <small style={{ color: 'red', fontSize: '0.72rem', display: 'block', marginTop: '4px', marginLeft: '2px' }}>
                  Please enter question text
                </small>
              )}

            </div>
          ))}
          <div onClick={addQuestion} style={{ color: '#00897b', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '10px' }}>
            <i className="pi pi-plus" style={{ fontSize: '0.75rem' }} />
            Add Question
          </div>

          {/* Question builder validation errors */}
          {/* {errors.questions && (
                        <small style={{ color: 'red', fontSize: '0.72rem', display: 'block', marginTop: '6px' }}>
                            {errors.questions}
                        </small>
                    )} */}
        </div>
      </div>

      {/* Response Type + Rating Config */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '24px', flexWrap: 'nowrap' }}>

          {/* Dropdown — fixed width, error below does not shift button */}
          <div style={{ display: 'flex', flexDirection: 'column', width: '200px' }}>
            <label style={labelStyle}>Rating Type</label>
            <Dropdown
              value={predefinedScale}
              options={predefinedScaleOptions}
              onChange={(e) => handlePredefinedScaleChange(e.value)}
              placeholder="Select Rating Type"
              style={{ ...inputStyle, width: '200px', border: errors.predefinedScale ? '1px solid red' : '1px solid #d9d9d9' }}
            />
            {errors.predefinedScale && (
              <small style={{ color: 'red', fontSize: '12px', display: 'block', marginTop: '4px' }}>
                {errors.predefinedScale}
              </small>
            )}
          </div>

          {/* Button — fixed at bottom aligned with dropdown */}
          <div style={{ flexShrink: 0, marginBottom: errors.predefinedScale ? '20px' : '0px' }}>
            <Button
              label="Add Rating Level"
              onClick={addRatingLevel}
              style={{ background: '#fff', color: '#00897b', border: '1.5px solid #00897b', padding: '6px 16px', borderRadius: '6px', fontSize: '14px', fontWeight: 600, height: '36px', whiteSpace: 'nowrap' }}
            />
          </div>

        </div>

        {ratingLevels.length > 0 && (
          <div style={{ marginTop: '18px', maxWidth: '380px' }}>
            <label style={labelStyle}>Rating Scale Configuration</label>
            {ratingLevels.map((level) => (
              <div key={level.id} style={{ marginBottom: '10px' }}>

                {/* Input row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '28px', height: '28px', background: '#00897b', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '14px', fontWeight: 700, flexShrink: 0 }}>
                    {level.id}
                  </div>
                  <InputText
                    value={level.label}
                    onChange={(e) => updateRatingLabel(level.id, e.target.value)}
                    placeholder="Enter label"
                    style={{ width: '140px', height: '34px', fontSize: '14px', borderRadius: '4px', paddingLeft: '10px' }}
                  />
                  <div
                    onClick={() => deleteRatingLevel(level.id)}
                    style={{ width: '28px', height: '28px', border: '1.5px solid #e53935', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#fff' }}
                  >
                    <i className="pi pi-times" style={{ color: '#e53935', fontSize: '0.75rem' }} />
                  </div>
                </div>

                {/* Error below input */}
                {errors.ratingLevels && level.label.trim() === '' && (
                  <small style={{ color: 'red', fontSize: '12px', display: 'block', marginTop: '4px', marginLeft: '38px' }}>
                    Required
                  </small>
                )}

              </div>
            ))}
          </div>
        )}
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


export default BothForm;
