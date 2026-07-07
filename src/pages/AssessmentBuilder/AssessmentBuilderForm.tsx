import React, { forwardRef, useImperativeHandle, useCallback, useState, } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { InputText } from 'primereact/inputtext';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { v4 as uuidv4 } from 'uuid';
import ScoringList, { ScoringListHandle } from './components/ScoringList';
import AddQuestionModal from './components/AddQuestionModal';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import AddRatingQuestionModal from './components/AddRatingQuestionModal';
import sectionIcon from '../../assets/icons/section-icon.svg';
import editIcon from '../../assets/icons/edit-icon.svg';
import TimeInput from '../../components/TimeInput';
import dragQuestionIcon from '../../assets/icons/drag-question.svg';
import { MultiSelect } from 'primereact/multiselect';

export interface AssessmentBuilderFormHandle {
  validate: () => Promise<boolean>;
  getValues: () => any;
  resetForm: () => void;
}

interface Props {
  initialValues?: any;
  onCancel: () => void;
  onSubmit: (values: any) => void;
  viewOnly?: boolean;
}

interface QuestionRow {
  id: string;
  assessmentQuestion: string;
  documentMandatory: boolean;
  maximumScore: string;
  duration: string;
}

const defaultQuestionRow = (): QuestionRow => ({
  id: uuidv4(),
  assessmentQuestion: '',
  documentMandatory: false,
  maximumScore: '',
  duration: '',
});

const responseTypeOptions = [
  { label: 'Text', value: 'text' },
  { label: 'Multiple Choice', value: 'multiple_choice' },
  { label: 'Rating', value: 'rating' },
];

const defaultValues = {
  assessmentCode: '',
  assessmentTitle: '',
  description: '',
  // status: 'Active',
  responseType: null,
  documentEnabled: false,
  recruiterScoreEnabled: false,
  ifRecruiterScore: null,
  maxScorePerQuestion: '',
  durationType: '',
  totalDuration: '00:30',
  questionBuilder: [],
  questionRows: [],
  othersEnabled: false,
  questionConsideration: "",
  shuffle: false,
  lockQuestion: false,
  questionNumber: [],
  numberOfQuestion: '',
};

const AssessmentBuilderForm = forwardRef(
  ({ initialValues, onCancel, onSubmit, viewOnly = false }: Props, ref: React.Ref<AssessmentBuilderFormHandle>) => {
    const [othersEnabled, setOthersEnabled] = useState(
      initialValues?.othersEnabled || false
    );
    const [documentEnabled, setDocumentEnabled] = useState(
      initialValues?.documentEnabled || false
    );
    const [recruiterScoreEnabled, setRecruiterScoreEnabled] = useState(
      initialValues?.recruiterScoreEnabled || false
    );
    const [setCorrectAnswer, setSetCorrectAnswer] = useState(
      initialValues?.setCorrectAnswer || false
    );
    const [questionRows, setQuestionRows] = useState<QuestionRow[]>(
      initialValues?.questionRows || []
    );
    const [questionRowErrors, setQuestionRowErrors] = useState<Record<string, string>>({});
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [mcQuestionErrors, setMcQuestionErrors] = useState<Record<string, string>>({});
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [ratingQuestionErrors, setRatingQuestionErrors] = useState<Record<string, string>>({});
    const [showAddQuestion, setShowAddQuestion] = useState(false);
    const [questionList, setQuestionList] = useState<any[]>(
      initialValues?.questionList || []
    );
    const [editingQuestion, setEditingQuestion] = useState<any>(null);
    const [showAddRatingQuestion, setShowAddRatingQuestion] = useState(false);
    const [ratingQuestionList, setRatingQuestionList] = useState<any[]>(
      initialValues?.ratingQuestionList || []
    );
    const [editingRatingQuestion, setEditingRatingQuestion] = useState<any>(null);
    const [predefinedScale, setPredefinedScale] = useState<string | null>(
      initialValues?.predefinedScale || null
    );
    const [setLabelValue, setSetLabelValue] = useState(
      initialValues?.setLabelValue || false
    );
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [questionBuilderError, setQuestionBuilderError] = useState('');
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const scoringRef = React.useRef<ScoringListHandle>(null);
    const [scoringRows, setScoringRows] = useState<any[]>(
      initialValues?.scoringRows || []
    );
    const [scoringPassmark, setScoringPassmark] = useState<boolean>(
      initialValues?.scoringPassmark || false
    );
    const [scoringMinPassMark, setScoringMinPassMark] = useState<string>(
      initialValues?.scoringMinPassMark || ''
    );

    const [ratingScaleErrors, setRatingScaleErrors] = useState<any>({});
    const [showResponseTypeConfirm, setShowResponseTypeConfirm] = useState(false);
    const [pendingResponseType, setPendingResponseType] = useState<string | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [questionAddRowError, setQuestionAddRowError] = useState('');

    const inputStyle: React.CSSProperties = {
      fontSize: '13px',
      padding: '8px 12px',
      ...(viewOnly
        ? {
          pointerEvents: 'none' as const,
          opacity: 0.7,
          cursor: 'default',
        }
        : {}),
    };

    const viewOnlyWrapperStyle: React.CSSProperties | undefined = viewOnly
      ? { pointerEvents: 'none' as const }
      : undefined;

    interface RatingScaleRow {
      id: string;
      number: number;
      label: string;
      // commentBox: boolean;
    }

    const predefinedScaleMap: Record<string, RatingScaleRow[]> = {
      '3_point': [
        { id: '1', number: 1, label: 'Poor', },
        { id: '2', number: 2, label: 'Average', },
        { id: '3', number: 3, label: 'Good', },
      ],
      '5_point': [
        { id: '1', number: 1, label: 'Very Poor', },
        { id: '2', number: 2, label: 'Poor', },
        { id: '3', number: 3, label: 'Average', },
        { id: '4', number: 4, label: 'Good', },
        { id: '5', number: 5, label: 'Excellent', },
      ],
      '10_point': Array.from({ length: 10 }, (_, i) => ({
        id: String(i + 1),
        number: i + 1,
        label: `Level ${i + 1}`,
        commentBox: false,
      })),
    };

    const [ratingScaleRows, setRatingScaleRows] = useState<RatingScaleRow[]>([]);
    // const [setLabelValue, setSetLabelValue] = useState(true);

    const formik = useFormik({
      initialValues: initialValues || defaultValues,
      enableReinitialize: true,
      validationSchema: Yup.object({
        assessmentCode: Yup.string().required('Assessment Code is required'),
        assessmentTitle: Yup.string().required('Assessment Title is required'),
        responseType: Yup.string().nullable().required('Response Type is required'),
        durationType: Yup.string().required('Please select Duration Type'),
        totalDuration: Yup.string().when('durationType', {
          is: 'against_assessment',
          then: (schema) =>
            schema
              .required('Total Duration is required')
              .test('min-duration', 'Duration must be at least 00:01', (value) => {
                if (!value) return false;
                return value !== '00:00';
              }),
          otherwise: (schema) => schema.notRequired(),
        }),
        numberOfQuestion: Yup.string(),
        // questionRows validation removed from here
      }),
      onSubmit: (values) => {
        onSubmit({
          ...values,
          othersEnabled,
          documentEnabled,
          recruiterScoreEnabled,
          setCorrectAnswer,
          questionRows,
          questionList,
          ratingQuestionList,
          predefinedScale,
          setLabelValue,
          scoringRows,
          scoringPassmark,
          scoringMinPassMark,
        });
      },
    });

    const validate = useCallback(async () => {
      setSubmitAttempted(true);
      setQuestionBuilderError('');

      const errors = await formik.validateForm();
      formik.setTouched(
        Object.keys(errors).reduce(
          (acc, k) => ({ ...acc, [k]: true }),
          {}
        )
      );

      let customValid = true;

      // ── Others validation ──
      if (othersEnabled) {
        if (!formik.values.questionConsideration) {
          formik.setFieldError(
            'questionConsideration',
            'Please select Question Consideration'
          );
          formik.setFieldTouched('questionConsideration', true);
          customValid = false;
        }
        if (
          formik.values.questionConsideration === 'limit_questions'
        ) {
          const totalQuestions =
            formik.values.responseType === 'multiple_choice'
              ? questionList.length
              : formik.values.responseType === 'rating'
                ? ratingQuestionList.length
                : questionRows.length;

          if (!formik.values.numberOfQuestion) {
            formik.setFieldError(
              'numberOfQuestion',
              'Number of Question is required'
            );
            formik.setFieldTouched('numberOfQuestion', true);
            customValid = false;
          } else if (
            Number(formik.values.numberOfQuestion) > totalQuestions
          ) {
            formik.setFieldError(
              'numberOfQuestion',
              `Cannot exceed total questions (${totalQuestions})`
            );
            formik.setFieldTouched('numberOfQuestion', true);
            customValid = false;
          }
        }
        if (
          formik.values.questionConsideration === 'all_questions' &&
          (formik.values.questionNumber || []).length === 0
        ) {
          formik.setFieldError(
            'questionNumber',
            'Question Number is required'
          );
          formik.setFieldTouched('questionNumber', true);
          customValid = false;
        }
      }

      // ── Rating Scale validation ──
      const newRatingScaleErrors: any = {};

      if (formik.values.responseType === 'rating' && !predefinedScale && ratingScaleRows.length === 0) {
        formik.setFieldError('predefinedScale', 'Predefined Scale is required');
        formik.setFieldTouched('predefinedScale', true);
        customValid = false;
      }

      ratingScaleRows.forEach((row) => {
        if (!row.label.trim()) {
          newRatingScaleErrors[row.id] = 'Label is required';
        }
      });
      setRatingScaleErrors(newRatingScaleErrors);
      if (Object.keys(newRatingScaleErrors).length > 0) {
        customValid = false;
      }

      // ── Scoring validation ──
      if (
        (formik.values.responseType === 'text' && recruiterScoreEnabled) ||
        (formik.values.responseType === 'multiple_choice' && setCorrectAnswer) ||
        formik.values.responseType === 'rating'
      ) {
        const event = new CustomEvent('validateScoring');
        window.dispatchEvent(event);
        if (scoringRef.current) {
          const scoringValid = scoringRef.current.validate();
          if (!scoringValid) customValid = false;
        }
      }

      // ── Question Builder validation ──
      if (formik.values.responseType === 'text') {
        
        if (questionRows.length === 0) {
          setQuestionBuilderError('Please add at least one question');
          customValid = false;
        } else {
          
          const rowErrors: Record<string, string> = {};
          questionRows.forEach((row) => {
            if (!row.assessmentQuestion.trim()) {
              rowErrors[`${row.id}_question`] = 'Required';
            }
            if (recruiterScoreEnabled && !row.maximumScore.trim()) {
              rowErrors[`${row.id}_score`] = 'Required';
            }
            if (formik.values.durationType === 'against_question') {
              if (!row.duration.trim()) {
                rowErrors[`${row.id}_duration`] = 'Required';
              } else if (row.duration === '00:00') {
                rowErrors[`${row.id}_duration`] = 'Duration must be at least 00:01';
              }
            }
          });
          setQuestionRowErrors(rowErrors);
          if (Object.keys(rowErrors).length > 0) customValid = false;
        }
      }

      if (formik.values.responseType === 'multiple_choice') {
        if (questionList.length === 0) {
          setQuestionBuilderError('Please add at least one question');
          customValid = false;
        } else {
          const mcErrors: Record<string, string> = {};
          questionList.forEach((q) => {
            if (!q.questionDescription?.trim()) {
              mcErrors[`${q.id}_question`] = 'Required';
            }
            const validOptions = q.options?.filter(
              (o: any) => o.value.trim() !== ''
            );
            if (!validOptions || validOptions.length < 2) {
              mcErrors[`${q.id}_options`] = 'At least 2 options required';
            }
            if (setCorrectAnswer && !q.correctAnswer) {
              mcErrors[`${q.id}_answer`] = 'Correct answer required';
            }
            if (formik.values.durationType === 'against_question') {
              if (!q.duration?.trim()) {
                mcErrors[`${q.id}_duration`] = 'Duration required';
              } else if (q.duration === '00:00') {
                mcErrors[`${q.id}_duration`] = 'Duration must be at least 00:01';
              }
            }
            const duplicateQ = questionList.filter(
              (item) =>
                item.id !== q.id &&
                item.questionDescription?.trim().toLowerCase() ===
                q.questionDescription?.trim().toLowerCase()
            );
            if (duplicateQ.length > 0) {
              mcErrors[`${q.id}_question`] = 'Duplicate question';
            }
          });
          setMcQuestionErrors(mcErrors);
          if (Object.keys(mcErrors).length > 0) customValid = false;
        }
      }

      if (formik.values.responseType === 'rating') {
        if (ratingQuestionList.length === 0) {
          setQuestionBuilderError('Please add at least one question');
          customValid = false;
        } else {
          const ratingErrors: Record<string, string> = {};
          ratingQuestionList.forEach((q) => {
            if (!q.questionDescription?.trim()) {
              ratingErrors[`${q.id}_question`] = 'Required';
            }
            if (formik.values.durationType === 'against_question') {
              if (!q.duration?.trim()) {
                ratingErrors[`${q.id}_duration`] = 'Duration required';
              } else if (q.duration === '00:00') {
                ratingErrors[`${q.id}_duration`] = 'Duration must be at least 00:01';
              }
            }
            const duplicateQ = ratingQuestionList.filter(
              (item) =>
                item.id !== q.id &&
                item.questionDescription?.trim().toLowerCase() ===
                q.questionDescription?.trim().toLowerCase()
            );
            if (duplicateQ.length > 0) {
              ratingErrors[`${q.id}_question`] = 'Duplicate question';
            }
          });
          setRatingQuestionErrors(ratingErrors);
          if (Object.keys(ratingErrors).length > 0) customValid = false;
        }
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const applyResponseTypeChange = (newValue: string) => {
        formik.setFieldValue('responseType', newValue);
        // Clear response type error immediately
        formik.setFieldError('responseType', '');
        formik.setFieldTouched('responseType', false);
        setDocumentEnabled(false);
        setRecruiterScoreEnabled(false);
        setSetCorrectAnswer(false);
        setPredefinedScale(null);
        setRatingScaleRows([]);
        setSetLabelValue(false);
        setRatingScaleErrors({});
        setQuestionBuilderError('');
        setQuestionRowErrors({});
        setMcQuestionErrors({});
        setRatingQuestionErrors({});
        setSubmitAttempted(false);
        setQuestionRows([]);
        setQuestionList([]);
        setRatingQuestionList([]);
        setScoringRows([]);
        setScoringPassmark(false);
        setScoringMinPassMark('');
      };


      return Object.keys(errors).length === 0 && customValid;
    },
     [formik, othersEnabled, ratingScaleRows, recruiterScoreEnabled, setCorrectAnswer, questionRows, questionList, ratingQuestionList, predefinedScale]);


    useImperativeHandle(ref, () => ({
      validate,
      getValues: () => formik.values,
      resetForm: () => {
        formik.resetForm();
        setOthersEnabled(false);
        setDocumentEnabled(false);
        setRecruiterScoreEnabled(false);
      },

    }));


    const err = (name: string) => {
      console.log("name", name);
      return (formik.touched as any)[name] && (formik.errors as any)[name] ? (

        <span className="error-text">{(formik.errors as any)[name]}</span>
      ) : null;
    }



    function applyResponseTypeChange(pendingResponseType: string) {
      formik.setFieldValue('responseType', pendingResponseType);
      setDocumentEnabled(false);
      setRecruiterScoreEnabled(false);
      setSetCorrectAnswer(false);
      setPredefinedScale(null);
      setRatingScaleRows([]);
      setSetLabelValue(false);
      setRatingScaleErrors({});
      setQuestionBuilderError('');
      setQuestionRowErrors({});
      setMcQuestionErrors({});
      setRatingQuestionErrors({});
      setSubmitAttempted(false);
      setQuestionRows([]);
      setQuestionList([]);
      setRatingQuestionList([]);
      setScoringRows([]);
      setScoringPassmark(false);
      setScoringMinPassMark('');
      formik.setFieldValue('ifRecruiterScore', null);
      formik.setFieldValue('maxScorePerQuestion', '');
    }

    const totalQuestions =
      formik.values.responseType === 'multiple_choice'
        ? questionList.length
        : formik.values.responseType === 'rating'
          ? ratingQuestionList.length
          : questionRows.length;


    return (
      <div className="ab-form-wrapper">
        <div style={viewOnlyWrapperStyle}>

          {/*SECTION 1 — ASSESSMENT*/}
          <div className="ab-section">
            <div className="ab-section-header">
              <img
                src={sectionIcon}
                alt="section icon"
                style={{
                  width: '22px',
                  height: '22px',
                  flexShrink: 0,
                }}
              />
              <span className="ab-section-title">ASSESSMENT</span>
            </div>
            <div className="ab-section-body">
              <div className="row g-3">

                {/* Assessment Code */}
                <div className="col-md-3">
                  <label className="form-label">
                    Assessment Code <span className="required">*</span>
                  </label>
                  <InputText
                    value={formik.values.assessmentCode}
                    onChange={(e) =>
                      !viewOnly && formik.setFieldValue('assessmentCode', e.target.value)
                    }
                    onBlur={() =>
                      !viewOnly && formik.setFieldTouched('assessmentCode', true)
                    }
                    placeholder="Enter Assessment Code"
                    className="w-100"
                    style={inputStyle}
                    disabled={viewOnly}
                  />
                  {err('assessmentCode')}
                </div>

                {/* Assessment Title */}
                <div className="col-md-3">
                  <label className="form-label">
                    Assessment Title <span className="required">*</span>
                  </label>
                  <InputText
                    value={formik.values.assessmentTitle}
                    onChange={(e) =>
                      !viewOnly && formik.setFieldValue('assessmentTitle', e.target.value)
                    }
                    onBlur={() =>
                      !viewOnly && formik.setFieldTouched('assessmentTitle', true)
                    }
                    placeholder="Enter Assessment Title"
                    className="w-100"
                    disabled={viewOnly}
                  />
                  {err('assessmentTitle')}
                </div>

                {/* Row break */}
                <div className="w-100" />

               
                {/* Description — textarea */}
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    value={formik.values.description}
                    onChange={(e) =>
                      !viewOnly && formik.setFieldValue('description', e.target.value)
                    }
                    disabled={viewOnly}
                    rows={3}
                    placeholder="Enter Description"
                    style={{
                      width: '50%',
                      resize: 'none',
                      fontSize: '13px',
                      padding: '8px 12px',
                      border: '1px solid #d0d0d0',
                      borderRadius: '6px',
                      outline: 'none',
                      fontFamily: 'inherit',
                      color: '#333',
                      lineHeight: '1.5',
                    }}
                  />
                </div>

              </div>
            </div>
          </div>

          {/*SECTION 2 — RESPONSE*/}
          <div className="ab-section">
            <div className="ab-section-header">
              <img
                src={sectionIcon}
                alt="section icon"
                style={{
                  width: '22px',
                  height: '22px',
                  flexShrink: 0,
                }}
              />
              <span className="ab-section-title">RESPONSE</span>
            </div>
            <div className="ab-section-body">
              <div className="row g-6 align-items-end">

                {/* Response Type */}
                <div className="col-md-3">
                  <label className="form-label">
                    Response Type
                    <span className="required">*</span>
                  </label>
                  <Dropdown
                    value={formik.values.responseType}
                    options={responseTypeOptions}
                    disabled={viewOnly}
                    onChange={(e) => {
                      const newValue = e.value;
                      const currentType = formik.values.responseType;

                      formik.setFieldError('responseType', '');
                      formik.setFieldTouched('responseType', false);

                      const hasData =
                        (currentType === 'text' && questionRows.length > 0) ||
                        (currentType === 'multiple_choice' && questionList.length > 0) ||
                        (currentType === 'rating' && ratingQuestionList.length > 0) ||
                        scoringRows.length > 0 ||
                        ratingScaleRows.length > 0;

                      if (currentType && currentType !== newValue && hasData) {
                       
                        setPendingResponseType(newValue);
                        setShowResponseTypeConfirm(true);
                      } else {
                       
                        applyResponseTypeChange(newValue);
                      }
                    }}
                    placeholder="Select Response Type"
                    className="w-100"
                  />
                  {err('responseType')}
                </div>


                {/* ── TEXT type fields ── */}
                {formik.values.responseType === 'text' && (
                  <>
                    {/* Document Toggle */}
                    <div className="col-auto me-3">
                      <label className="form-label">Document</label>
                      <div
                        className="d-flex align-items-center"
                        style={{ height: '38px' }}
                      >
                        <div
                          className={`ab-toggle ${documentEnabled ? 'ab-toggle-on' : ''}`}
                          onClick={() => {
                            if (viewOnly) return;
                            const newVal = !documentEnabled;
                            setDocumentEnabled(newVal);
                          }}
                        >
                          <div className="ab-toggle-thumb" />
                        </div>
                      </div>
                    </div>

                    {/* Recruiter Score Toggle */}
                    <div className="col-auto me-3">
                      <label className="form-label">Recruiter Score</label>
                      <div
                        className="d-flex align-items-center"
                        style={{ height: '38px' }}
                      >
                        <div
                          className={`ab-toggle ${recruiterScoreEnabled ? 'ab-toggle-on' : ''}`}
                          onClick={() => {
                            if (viewOnly) return;
                            const newVal = !recruiterScoreEnabled;
                            setRecruiterScoreEnabled(newVal);
                            if (!newVal) {
                              // Recruiter Score OFF → clear only
                              formik.setFieldValue('ifRecruiterScore', null);
                              formik.setFieldValue('maxScorePerQuestion', '');
                            }
                          }}
                        >
                          <div className="ab-toggle-thumb" />
                        </div>
                      </div>
                    </div>

                    {/* If Recruiter Score — only when recruiterScoreEnabled */}
                    {recruiterScoreEnabled && (
                      <div className="col-md-3">
                        <label className="form-label">
                          If recruiter score
                        </label>
                        <div
                          className="d-flex align-items-center gap-4"
                          style={{ height: '38px' }}
                        >
                          <label
                            className="ab-radio-label"
                            style={{
                              color:
                                formik.values.ifRecruiterScore === 'standard'
                                  ? '#00897b'
                                  : '#444',
                              fontWeight:
                                formik.values.ifRecruiterScore === 'standard' ? 600 : 400,
                            }}
                          >
                            <input
                              type="radio"
                              name="ifRecruiterScore"
                              value="standard"
                              checked={formik.values.ifRecruiterScore === 'standard' && formik.values.ifRecruiterScore !== null}
                              onChange={() =>
                                !viewOnly && formik.setFieldValue('ifRecruiterScore', 'standard')
                              }
                              disabled={viewOnly}
                              className="ab-radio"
                            />
                            Standard
                          </label>
                          <label
                            className="ab-radio-label"
                            style={{
                              color:
                                formik.values.ifRecruiterScore === 'customized'
                                  ? '#00897b'
                                  : '#444',
                              fontWeight:
                                formik.values.ifRecruiterScore === 'customized' ? 600 : 400,
                            }}
                          >
                            <input
                              type="radio"
                              name="ifRecruiterScore"
                              value="customized"
                              checked={formik.values.ifRecruiterScore === 'customized' && formik.values.ifRecruiterScore !== null}
                              onChange={() =>
                                !viewOnly && formik.setFieldValue('ifRecruiterScore', 'customized')
                              }
                              disabled={viewOnly}
                              className="ab-radio"
                            />
                            Customized
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Maximum Score / Question — shows when Recruiter Score ON + Standard */}
                    {recruiterScoreEnabled &&
                      formik.values.ifRecruiterScore === 'standard' && (
                        <div className="col-md-3">
                          <label className="form-label">
                            Maximum Score / Question
                          </label>
                          <InputText
                            value={formik.values.maxScorePerQuestion || ''}
                            onChange={(e) =>
                              formik.setFieldValue(
                                'maxScorePerQuestion',
                                e.target.value
                              )
                            }
                            placeholder="Enter Score"
                            className="w-100"
                            disabled={viewOnly}
                          />
                        </div>
                      )}

                  </>
                )}

                {/* ── MULTIPLE CHOICE type fields ── */}
                {formik.values.responseType === 'multiple_choice' && (
                  <div className="col-auto">
                    <label className="form-label">Set Correct Answer</label>
                    <div className="d-flex align-items-center" style={{ height: '38px' }}>
                      <div
                        className={`ab-toggle ${setCorrectAnswer ? 'ab-toggle-on' : ''}`}
                        onClick={() => {
                          if (viewOnly) return;
                          setSetCorrectAnswer(!setCorrectAnswer);
                        }}
                      >
                        <div className="ab-toggle-thumb" />
                      </div>
                    </div>
                  </div>
                )}

                {/* ── RATING type fields ── */}
                {formik.values.responseType === 'rating' && (
                  <>
                    {/* Choose Predefined Scale */}
                    <div className="col-md-3">
                      <label className="form-label">Choose Predefined Scale</label>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <Dropdown
                          value={predefinedScale}
                          options={[
                            { label: '3-Point Scale', value: '3_point' },
                            { label: '5-Point Scale', value: '5_point' },
                            { label: '10-Point Scale', value: '10_point' },
                          ]}
                          disabled={viewOnly}
                          onChange={(e) => {
                            if (viewOnly) return;
                            setPredefinedScale(e.value);
                            setRatingScaleRows(
                              predefinedScaleMap[e.value]
                                ? predefinedScaleMap[e.value].map((r) => ({ ...r }))
                                : []
                            );
                            formik.setFieldError('predefinedScale', '');
                            formik.setFieldTouched('predefinedScale', false);
                          }}
                          placeholder="Select Scale"
                          className="w-100"
                        />
                        {predefinedScale && !viewOnly && (
                          <i
                            className="pi pi-times"
                            onClick={() => {
                              setPredefinedScale(null);
                              setRatingScaleRows([]);
                            }}
                            style={{
                              position: 'absolute',
                              right: '36px',
                              fontSize: '11px',
                              color: '#888',
                              cursor: 'pointer',
                              zIndex: 1,
                              padding: '4px',
                            }}
                          />
                        )}
                      </div>
                      {err('predefinedScale')}
                    </div>

                    {/* Or Customize */}
                    <div className="col-auto">
                      <label className="form-label" style={{ color: '#888' }}>
                        Or Customize Your Own
                      </label>
                      <div style={{ height: '38px', display: 'flex', alignItems: 'center' }}>
                        <Button
                          label="Add Rating Level"
                          className="ab-btn-rating-level"
                          type="button"
                          disabled={viewOnly}
                          onClick={() => {
                            if (viewOnly) return;
                            setRatingScaleRows([
                              ...ratingScaleRows,
                              {
                                id: uuidv4(),
                                number: ratingScaleRows.length + 1,
                                label: '',
                              },
                            ]);
                          }}
                        />
                      </div>
                    </div>

                    {/* Set Label Value toggle */}
                    <div className="col-auto">
                      <label className="form-label">Set Label Value</label>
                      <div
                        className="d-flex align-items-center"
                        style={{ height: '38px' }}
                      >
                        <div
                          className={`ab-toggle ${setLabelValue ? 'ab-toggle-on' : ''}`}
                          onClick={() => {
                            if (viewOnly) return;
                            setSetLabelValue(!setLabelValue);
                          }}
                        >
                          <div className="ab-toggle-thumb" />
                        </div>
                      </div>
                    </div>

                    {/* Rating Scale Configuration */}
                    {ratingScaleRows.length > 0 && (
                      <div className="col-12 mt-2">
                        <label
                          style={{
                            fontSize: '12px',
                            color: '#999',
                            marginBottom: '8px',
                            display: 'block',
                          }}
                        >
                          Rating Scale Configuration
                        </label>
                        <div className="rating-scale-config">
                          {ratingScaleRows.map((row) => (
                            <div key={row.id} className="rating-scale-row">

                              {/* Number Badge */}
                              <div className="rating-scale-number">
                                {row.number}
                              </div>

                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                }}
                              >
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                  <InputText
                                    value={row.label}
                                    onChange={(e) => {
                                      setRatingScaleRows(
                                        ratingScaleRows.map((r) =>
                                          r.id === row.id
                                            ? { ...r, label: e.target.value }
                                            : r
                                        )
                                      );

                                      setRatingScaleErrors((prev: any) => ({
                                        ...prev,
                                        [row.id]: '',
                                      }));
                                    }}
                                    className="rating-scale-label-input"
                                    placeholder="Enter Label"
                                  />

                                  {ratingScaleErrors[row.id] && (
                                    <small
                                      style={{
                                        color: '#d93025',
                                        marginTop: '4px',
                                        display: 'block',
                                      }}
                                    >
                                      {ratingScaleErrors[row.id]}
                                    </small>
                                  )}
                                </div>
                                <div
                                  className="rating-scale-remove"
                                  onClick={() =>
                                    setRatingScaleRows(
                                      ratingScaleRows.filter((r) => r.id !== row.id)
                                    )
                                  }
                                >
                                  ✕
                                </div>
                              </div>

                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

              </div>
            </div>
          </div>

          {/*  SECTION 3 — SCORING*/}
          {(
            (formik.values.responseType === 'text' && recruiterScoreEnabled) ||
            (formik.values.responseType === 'multiple_choice' && setCorrectAnswer) ||
            (formik.values.responseType === 'rating' && setLabelValue) ||
            (formik.values.responseType !== 'text' &&
              formik.values.responseType !== 'multiple_choice' &&
              formik.values.responseType !== 'rating' &&
              formik.values.responseType !== null)
          ) && (
              <div className="ab-section">
                <div className="ab-section-header">
                  <img
                    src={sectionIcon}
                    alt="section icon"
                    style={{
                      width: '22px',
                      height: '22px',
                      flexShrink: 0,
                    }}
                  />
                  <span className="ab-section-title">SCORING</span>
                </div>
                <div className="ab-section-body">
                  <ScoringList
                    ref={scoringRef}
                    showPassmark={
                      formik.values.responseType === 'text'
                        ? formik.values.ifRecruiterScore === 'customized'
                        : true
                    }
                    submitAttempted={submitAttempted}
                    initialRows={scoringRows}
                    initialPassmark={scoringPassmark}
                    initialMinPassMark={scoringMinPassMark}
                    onRowsChange={(rows) => setScoringRows(rows)}
                    onPassmarkChange={(enabled, value) => {
                      setScoringPassmark(enabled);
                      setScoringMinPassMark(value);
                    }}
                  />
                </div>
              </div>
            )}

          {/*SECTION 4 — DURATION*/}
          <div className="ab-section">
            <div className="ab-section-header">
              <img
                src={sectionIcon}
                alt="section icon"
                style={{
                  width: '22px',
                  height: '22px',
                  flexShrink: 0,
                }}
              />
              <span className="ab-section-title">DURATION</span>
            </div>
            <div className="ab-section-body">
              <div className="d-flex align-items-end gap-4 flex-wrap">

                <div>
                  <label className="form-label">
                    Select Duration Type <span className="required">*</span>
                  </label>
                  <div className="d-flex align-items-center gap-4 mt-1">
                    <label
                      className="ab-radio-label"
                      style={{
                        color:
                          formik.values.durationType === 'against_assessment' && formik.values.durationType !== ''
                            ? '#00897b'
                            : '#444',
                        fontWeight:
                          formik.values.durationType === 'against_assessment' && formik.values.durationType !== ''
                            ? 600
                            : 400,
                      }}
                    >
                      <input
                        type="radio"
                        name="durationType"
                        value="against_assessment"
                        checked={formik.values.durationType === 'against_assessment'}
                        onChange={() =>
                          !viewOnly && formik.setFieldValue('durationType', 'against_assessment')
                        }
                        disabled={viewOnly}
                        className="ab-radio"
                      />
                      Against Assessment
                    </label>
                    <label
                      className="ab-radio-label"
                      style={{
                        color:
                          formik.values.durationType === 'against_question'
                            ? '#00897b'
                            : '#444',
                        fontWeight:
                          formik.values.durationType === 'against_question'
                            ? 600
                            : 400,
                      }}
                    >
                      <input
                        type="radio"
                        name="durationType"
                        value="against_question"
                        checked={formik.values.durationType === 'against_question'}
                        onChange={() =>
                          !viewOnly && formik.setFieldValue('durationType', 'against_question')
                        }
                        disabled={viewOnly}
                        className="ab-radio"
                      />
                      Against Question
                    </label>
                  </div>
                  {err('durationType')}
                </div>

                {formik.values.durationType === 'against_assessment' && formik.values.durationType !== '' && (
                  <div>
                    <label className="form-label">Total Duration (HH:MM)</label>
                    <TimeInput
                      value={formik.values.totalDuration || ''}
                      onChange={(val: any) => !viewOnly && formik.setFieldValue('totalDuration', val)}
                      style={{ width: '160px' }}
                      disabled={viewOnly}
                    />
                    {err('totalDuration')}
                  </div>
                )}

              </div>
            </div>
          </div>

          {/*SECTION 5 — QUESTION BUILDER*/}
          <div className="ab-section">
            <div className="ab-section-header">
              <img
                src={sectionIcon}
                alt="section icon"
                style={{
                  width: '22px',
                  height: '22px',
                  flexShrink: 0,
                }}
              />
              <span className="ab-section-title">QUESTION BUILDER</span>
            </div>

           
            {formik.values.responseType === 'multiple_choice' ? (
              <div style={{
                margin: '16px',
                border: '1px solid #e0e0e0',
                borderRadius: '6px',
                overflow: 'hidden',
              }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: '#e9ecef',
                    borderBottom: '1px solid #d0d0d0',
                    padding: '10px 19px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#444',
                  }}
                >
                  <div style={{ width: '25%' }}>Question</div>

                  <div style={{ width: '30%' }}>Options</div>

                  {setCorrectAnswer && (
                    <div style={{ width: '20%' }}>Correct Answer</div>
                  )}

                  {formik.values.durationType === 'against_question' && (
                    <div style={{ width: '15%' }}>Duration</div>
                  )}

                  <div
                    style={{
                      flex: 1,
                      textAlign: 'right',
                    }}
                  >
                    Action
                  </div>
                </div>

                {questionList.length === 0 ? (
                  <div style={{ padding: '30px', textAlign: 'center', color: '#bbb', fontSize: '14px' }}>
                    Click "+ Add" to add questions
                  </div>

                ) : (
                  questionList.map((q, index) => (
                    <div
                      key={q.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '10px 19px',
                        borderBottom: index === questionList.length - 1
                          ? 'none'
                          : '1px solid #f0f0f0',
                        background: index % 2 === 0 ? '#fff' : '#fafafa',
                      }}
                    >
                      {/* Question */}
                      <div style={{
                        width: '25%',
                        fontSize: '13px',
                        color: '#444',
                        paddingRight: '8px',
                      }}>
                        {q.questionDescription || `Question ${index + 1}`}
                      </div>

                      {/* Options */}
                      <div style={{
                        width: '30%',
                        fontSize: '13px',
                        color: '#666',
                        paddingRight: '8px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {q.options?.filter((o: any) => o.value.trim() !== '')
                          .map((o: any) => o.value).join(', ') || '—'}
                      </div>

                      {/* Correct Answer */}
                      {setCorrectAnswer && (
                        <div style={{
                          width: '20%',
                          fontSize: '13px',
                          color: '#666',
                          fontWeight: 500,
                          paddingRight: '8px',
                        }}>
                          {q.correctAnswer || '—'}
                        </div>
                      )}

                      {/* Duration */}
                      {formik.values.durationType === 'against_question' && (
                        <div style={{
                          width: '15%',
                          fontSize: '13px',
                          color: '#444',
                          paddingRight: '8px',
                        }}>
                          {q.duration || '—'}
                        </div>
                      )}

                      {/* Action */}

                      <div style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '6px',
                      }}>
                        <div
                          className="action-btn action-btn-edit"
                          onClick={() => {
                            setEditingQuestion(q);
                            setShowAddQuestion(true);
                          }}
                        >
                          <img
                            src={editIcon}
                            alt="edit"
                            style={{ width: '13px', height: '13px' }}
                          />
                        </div>
                        <div
                          className="action-btn action-btn-delete"
                          onClick={() =>
                            setQuestionList(
                              questionList.filter((item) => item.id !== q.id)
                            )
                          }
                        >
                          <i className="pi pi-trash" />
                        </div>
                      </div>
                    </div>
                  ))
                )}
                {/* Add Row link */}
                <div
                  onClick={() => {
                    setShowAddQuestion(true);
                    setQuestionBuilderError('');
                    setMcQuestionErrors({});
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '10px 16px',
                    fontSize: '14px',
                    color: '#00897b',
                    fontWeight: 500,
                    cursor: 'pointer',
                    background: '#fff',
                  }}
                >
                  <i className="pi pi-plus" style={{ fontSize: '11px' }} />
                  <span>Add Row</span>
                </div>

              </div>
              // </div>
            ) : formik.values.responseType === 'rating' ? (
              <div style={{
                margin: '16px',
                border: '1px solid #e0e0e0',
                borderRadius: '6px',
                overflow: 'hidden',
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: '#e9ecef',
                  borderBottom: '1px solid #d0d0d0',
                  padding: '10px 14px',
                }}>
                  {/* Question */}
                  <div style={{
                    width: '25%',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#444',
                    paddingRight: '8px',
                  }}>
                    Question
                  </div>

                  {/* Options */}
                  {setLabelValue && (
                    <div style={{
                      width: '30%',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#444',
                      paddingRight: '8px',
                    }}>
                      Label Value
                    </div>
                  )}

                  {/* Correct Answer */}
                  {setCorrectAnswer && (
                    <div style={{
                      width: '20%',
                      fontSize: '14px',
                      color: '#181818',
                      fontWeight: 500,
                      paddingRight: '8px',
                    }}>
                      Correct Answer
                    </div>
                  )}

                  {/* Duration */}
                  {formik.values.durationType === 'against_question' && (
                    <div style={{
                      width: '25%',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#666',
                      paddingRight: '8px',
                    }}>
                      Duration
                    </div>
                  )}

                  {/* Action */}
                  <div style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '6px',
                  }}>
                    Action
                  </div>
                </div>
                {ratingQuestionList.length === 0 ? (
                  <div style={{ padding: '30px', textAlign: 'center', color: '#bbb', fontSize: '14px' }}>
                    Click "+ Add" to add rating questions
                  </div>
                ) : (
                  ratingQuestionList.map((q, index) => (
                    <div key={q.id} className={`qb-mc-row ${index % 2 === 0 ? '' : 'qb-row-alt'}`}>
                      <div style={{
                        width: '25%',
                        fontSize: '13px',
                        color: '#444',
                        paddingRight: '8px',
                      }}>
                        {q.questionDescription || `Question ${index + 1}`}
                      </div>
                      {setLabelValue && (
                        <div style={{
                          width: '30%',
                          fontSize: '13px',
                          color: '#666',
                          paddingRight: '8px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {q.labelValue || '—'}
                        </div>
                      )}
                      {formik.values.durationType === 'against_question' && (
                        <div style={{
                          width: '25%',
                          fontSize: '14px',
                          color: '#666',
                          paddingRight: '8px',
                        }}>
                          {q.duration || '—'}
                        </div>
                      )}
                      <div style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '6px',
                      }}>
                        <div className="d-flex align-items-center gap-1">
                          <div className="action-btn action-btn-edit"
                            onClick={() => { setEditingRatingQuestion(q); setShowAddRatingQuestion(true); }}>
                            <img src={editIcon} alt="edit" style={{ width: '13px', height: '13px' }} />
                          </div>
                          <div className="action-btn action-btn-delete"
                            onClick={() => {
                              setRatingQuestionList(
                                ratingQuestionList.filter((item) => item.id !== q.id)
                              );
                              setRatingQuestionErrors((p) => {
                                const updated = { ...p };
                                delete updated[`${q.id}_question`];
                                delete updated[`${q.id}_duration`];
                                return updated;
                              });
                            }}>
                            <i className="pi pi-trash" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
                {/* Add Row link */}
                <div
                  onClick={() => {
                    // Check if any rating scale row has empty label
                    if (ratingScaleRows.length === 0) {
                      setQuestionBuilderError('Please add at least one rating level before adding questions');
                      return;
                    }

                    const hasEmptyLabel = ratingScaleRows.some((r) => !r.label.trim());
                    if (hasEmptyLabel) {
                      setQuestionBuilderError('Please enter label names for all rating levels before adding questions');
                      return;
                    }

                    setShowAddRatingQuestion(true);
                    setQuestionBuilderError('');
                    setRatingQuestionErrors({});
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '10px 16px',
                    fontSize: '14px',
                    color: '#00897b',
                    fontWeight: 500,
                    cursor: 'pointer',
                    borderTop: '1px solid #f0f0f0',
                    background: '#fff',
                  }}
                >
                  <i className="pi pi-plus" style={{ fontSize: '11px' }} />
                  <span>Add Row</span>
                </div>
              </div>

            ) : (
              /* ── Against Question → rows table ── */
              <div style={{
                margin: '16px',
                border: '1px solid #e0e0e0',
                borderRadius: '6px',
                overflow: 'hidden',
              }}>
                <div className="qb-table-head">
                  <div className="qb-col-drag">
                    <img
                      src={dragQuestionIcon}
                      alt="drag"
                      style={{
                        width: '12px',
                        height: '12px',
                        opacity: 0.8,
                      }}
                    />
                  </div>
                  <div className="qb-col-question">Assessment Question</div>
                  {documentEnabled && (
                    <div className="qb-col-doc">Document Mandatory</div>
                  )}
                  {formik.values.ifRecruiterScore === 'customized' && (
                    <div className="qb-col-score">Maximum Score</div>
                  )}
                  {formik.values.durationType === 'against_question' && (
                    <div className="qb-col-duration">Duration (HH:MM)</div>
                  )}
                  <div className="qb-col-action">Action</div>
                </div>
                {questionRows.length === 0 ? (
                  <div style={{ padding: '30px', textAlign: 'center', color: '#bbb', fontSize: '14px' }}>
                    Click "+ Add" to add questions
                  </div>
                ) : (
                  questionRows.map((row, index) => (
                    <div key={row.id} className={`qb-table-row ${index % 2 === 0 ? '' : 'qb-row-alt'}`}>
                      <div className="qb-col-drag">
                        <div style={{
                          width: '22px',
                          height: '22px',
                          background: '#00897b',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#fff',
                          flexShrink: 0,
                        }}>
                          {index + 1}
                        </div>
                      </div>
                      <div className="qb-col-question"
                        style={{ display: 'flex', flexDirection: 'column' }}
                      >
                        <InputText
                          value={row.assessmentQuestion}
                          onChange={(e) => {
                            setQuestionRows(questionRows.map((r) =>
                              r.id === row.id
                                ? { ...r, assessmentQuestion: e.target.value }
                                : r
                            ));
                            setQuestionRowErrors((p) => ({
                              ...p,
                              [`${row.id}_question`]: '',
                            }));
                          }}
                          placeholder="Enter Assessment Question"
                          className="w-100"
                        />
                        {questionRowErrors[`${row.id}_question`] &&
                          submitAttempted && (
                            <span style={{
                              color: '#d93025',
                              fontSize: '11px',
                              marginTop: '3px',
                              display: 'block',
                            }}>
                              {questionRowErrors[`${row.id}_question`]}
                            </span>
                          )}
                      </div>
                      {documentEnabled && (
                        <div className="qb-col-doc">
                          <div className={`ab-toggle ${row.documentMandatory ? 'ab-toggle-on' : ''}`}
                            onClick={() => setQuestionRows(questionRows.map((r) =>
                              r.id === row.id ? { ...r, documentMandatory: !r.documentMandatory } : r))}>
                            <div className="ab-toggle-thumb" />
                          </div>
                        </div>
                      )}
                      {formik.values.ifRecruiterScore === 'customized' && (
                        <div className="qb-col-score"
                          style={{ display: 'flex', flexDirection: 'column' }}
                        >
                          <InputText
                            value={row.maximumScore}
                            onChange={(e) => {
                              const val = e.target.value.replace(/[^0-9]/g, '');
                              setQuestionRows(questionRows.map((r) =>
                                r.id === row.id ? { ...r, maximumScore: val } : r
                              ));
                              setQuestionRowErrors((p) => ({
                                ...p,
                                [`${row.id}_score`]: '',
                              }));
                            }}
                            keyfilter="int"
                            placeholder="Enter Score"
                            className="w-100"
                          />
                          {questionRowErrors[`${row.id}_score`] &&
                            submitAttempted && (
                              <span style={{
                                color: '#d93025',
                                fontSize: '11px',
                                marginTop: '3px',
                                display: 'block',
                              }}>
                                {questionRowErrors[`${row.id}_score`]}
                              </span>
                            )}
                        </div>
                      )}
                      {formik.values.durationType === 'against_question' && (
                        <div className="qb-col-duration"
                          style={{ display: 'flex', flexDirection: 'column' }}
                        >
                          <TimeInput
                            value={row.duration}
                            onChange={(val) => {
                              setQuestionRows(questionRows.map((r) =>
                                r.id === row.id ? { ...r, duration: val } : r
                              ));
                              setQuestionRowErrors((p) => ({
                                ...p,
                                [`${row.id}_duration`]: '',
                              }));
                            }}
                          />
                          {questionRowErrors[`${row.id}_duration`] &&
                            submitAttempted && (
                              <span style={{
                                color: '#d93025',
                                fontSize: '11px',
                                marginTop: '3px',
                                display: 'block',
                              }}>
                                {questionRowErrors[`${row.id}_duration`]}
                              </span>
                            )}
                        </div>
                      )}
                      <div className="qb-col-action">
                        <div
                          className="action-btn action-btn-delete"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            setQuestionRows(questionRows.filter((r) => r.id !== row.id));

                          }}
                        >
                          <i className="pi pi-trash" />
                        </div>
                      </div>
                    </div>
                  ))
                )}
                {/* Add Row link */}
                <div
                  onClick={() => {
                    const errors: Record<string, string> = {};

                    questionRows.forEach((row) => {
                      if (!row.assessmentQuestion.trim()) {
                        errors[`${row.id}_question`] = 'Assessment Question is required';
                      }

                      if (
                        formik.values.ifRecruiterScore === 'customized' &&
                        !row.maximumScore.trim()
                      ) {
                        errors[`${row.id}_score`] = 'Maximum Score is required';
                      }

                      if (
                        formik.values.durationType === 'against_question' &&
                        !row.duration.trim()
                      ) {
                        errors[`${row.id}_duration`] = 'Duration is required';
                      }
                    });

                    if (Object.keys(errors).length > 0) {
                      setQuestionBuilderError(
                        'Please fill all existing question rows before adding a new row'
                      );
                      return;
                    }

                    setQuestionRows([...questionRows, defaultQuestionRow()]);
                    setQuestionBuilderError('');
                    setQuestionRowErrors({});
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '10px 16px',
                    fontSize: '14px',
                    color: '#00897b',
                    fontWeight: 500,
                    cursor: 'pointer',
                    borderTop: '1px solid #f0f0f0',
                    background: '#fff',
                  }}
                >
                  <i className="pi pi-plus" style={{ fontSize: '11px' }} />
                  <span>Add Row</span>
                </div>

              </div>

            )}

            {/* Question Builder errors — show only after submit */}
            {submitAttempted && (
              <div style={{ padding: '0 16px 12px 16px' }}>

                {/* Text — no rows */}
                {/* {formik.values.responseType === 'text' &&
                  questionRows.length === 0 && (
                    <span style={{
                      color: '#d93025',
                      fontSize: '11px',
                      display: 'block',
                      marginTop: '4px',
                    }}>
                      Please add at least one question
                    </span>
                  )} */}

                {/* Multiple Choice — no questions */}
                {/* {formik.values.responseType === 'multiple_choice' &&
                  questionList.length === 0 && (
                    <span style={{
                      color: '#d93025',
                      fontSize: '11px',
                      display: 'block',
                      marginTop: '4px',
                    }}>
                      Please add at least one question
                    </span>
                  )} */}

                {/* Multiple Choice — row errors */}
                {formik.values.responseType === 'multiple_choice' &&
                  Object.keys(mcQuestionErrors).length > 0 && (
                    <div>
                      {Array.from(new Set(Object.values(mcQuestionErrors))).map(
                        (err, i) => (
                          <span key={i} style={{
                            color: '#d93025',
                            fontSize: '11px',
                            display: 'block',
                            marginTop: '4px',
                          }}>
                            {err as string}
                          </span>
                        )
                      )}
                    </div>
                  )}

                {/* Rating — no questions */}
                {/* {formik.values.responseType === 'rating' &&
                  ratingQuestionList.length === 0 && (
                    <span style={{
                      color: '#d93025',
                      fontSize: '11px',
                      display: 'block',
                      marginTop: '4px',
                    }}>
                      Please add at least one question
                    </span>
                  )} */}

                {/* Rating — row errors */}
                {formik.values.responseType === 'rating' &&
                  Object.keys(ratingQuestionErrors).length > 0 && (
                    <div>
                      {Array.from(new Set(Object.values(ratingQuestionErrors))).map(
                        (err, i) => (
                          <span key={i} style={{
                            color: '#d93025',
                            fontSize: '11px',
                            display: 'block',
                            marginTop: '4px',
                          }}>
                            {err as string}
                          </span>
                        )
                      )}
                    </div>
                  )}

              </div>
            )}
          </div> {/* This closes the ab-section */}
          {questionBuilderError && (
            <span
              style={{
                color: '#d93025',
                fontSize: '11px',
                display: 'block',
                marginTop: '6px',
                paddingLeft: '16px',
                paddingBottom: '8px',
              }}
            >
              {questionBuilderError}
            </span>
          )}

          {/*SECTION 6 — OTHERS*/}
          <div className="ab-section">
            <div
              className="ab-section-header"
              style={{ justifyContent: 'space-between' }}
            >
              <div className="d-flex align-items-center gap-2">
                <img
                  src={sectionIcon}
                  alt="section icon"
                  style={{
                    width: '22px',
                    height: '22px',
                    flexShrink: 0,
                  }}
                />
                <span className="ab-section-title">OTHERS</span>

              </div>
              {/* Toggle */}
              <div
                className={`ab-toggle ${othersEnabled ? 'ab-toggle-on' : ''}`}
                onClick={() => !viewOnly && setOthersEnabled(!othersEnabled)}
              >
                <div className="ab-toggle-thumb" />
              </div>
            </div>

            <div className="ab-section-body">
              {othersEnabled && (
                <>
                  
                  <div className="d-flex align-items-start gap-5 flex-wrap">

                    {/* Left — Question Consideration */}
                    <div>
                      <label className="form-label">Question Consideration</label>
                      <div className="d-flex align-items-center gap-4 mt-1">
                        <label
                          className="ab-radio-label"
                          style={{
                            color: formik.values.questionConsideration === 'all_questions'
                              ? '#00897b' : '#444',
                            fontWeight: formik.values.questionConsideration === 'all_questions'
                              ? 600 : 400,
                          }}
                        >
                          <input
                            type="radio"
                            name="questionConsideration"
                            value="all_questions"
                            checked={formik.values.questionConsideration === 'all_questions'}
                            onChange={() =>
                              formik.setFieldValue('questionConsideration', 'all_questions')
                            }
                            className="ab-radio"
                          />
                          All Questions
                        </label>
                        <label
                          className="ab-radio-label"
                          style={{
                            color: formik.values.questionConsideration === 'limit_questions'
                              ? '#00897b' : '#444',
                            fontWeight: formik.values.questionConsideration === 'limit_questions'
                              ? 600 : 400,
                          }}
                        >
                          <input
                            type="radio"
                            name="questionConsideration"
                            value="limit_questions"
                            checked={formik.values.questionConsideration === 'limit_questions'}
                            onChange={() =>
                              formik.setFieldValue('questionConsideration', 'limit_questions')
                            }
                            className="ab-radio"
                          />
                          Limit Questions
                        </label>
                      </div>
                    </div>

                    {/* Right — Number of Question */}
                    {formik.values.questionConsideration === 'limit_questions' && (
                      <div>
                        <label className="form-label">Number of Question</label>
                        <InputText
                          value={formik.values.numberOfQuestion || ''}
                          onChange={(e) => {
                            const value = e.target.value.replace(/[^0-9]/g, '');

                            if (value && Number(value) > totalQuestions) {
                              return;
                            }
                            formik.setFieldValue('numberOfQuestion', value);
                            formik.setFieldTouched('numberOfQuestion', true);
                          }}
                          placeholder="Enter Question Number"
                          style={{ width: '220px', display: 'block' }}
                        />
                        <span style={{ fontSize: '11px', color: '#999', marginTop: '4px', display: 'block' }}>
                          Total no. of questions is {totalQuestions}
                        </span>
                        {err('numberOfQuestion')}
                      </div>
                    )}
                  </div>
                 
                  {(formik.values.questionConsideration === 'all_questions' ||
                    formik.values.questionConsideration === 'limit_questions') && (
                      <div className="others-extra mt-3">

                        {/* Shuffle */}
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <input
                            type="checkbox"
                            id="shuffle"
                            checked={formik.values.shuffle || false}
                            onChange={(e) => formik.setFieldValue('shuffle', e.target.checked)}
                            style={{ width: '14px', height: '14px', cursor: 'pointer', accentColor: '#00897b' }}
                          />
                          <label
                            htmlFor="shuffle"
                            style={{
                              fontSize: '13px',
                              color: formik.values.shuffle ? '#00897b' : '#444',
                              fontWeight: formik.values.shuffle ? 600 : 400,
                              cursor: 'pointer',
                              marginBottom: 0,
                            }}
                          >
                            Shuffle
                          </label>
                        </div>

                       
                        {/* Lock Question */}
                        <div className="d-flex align-items-center gap-2 mb-3">
                          <input
                            type="checkbox"
                            id="lockQuestion"
                            checked={formik.values.lockQuestion || false}
                            onChange={(e) => {
                              formik.setFieldValue('lockQuestion', e.target.checked);
                              if (!e.target.checked) formik.setFieldValue('questionNumber', []);
                            }}
                            style={{ width: '14px', height: '14px', cursor: 'pointer', accentColor: '#00897b' }}
                          />
                          <label
                            htmlFor="lockQuestion"
                            style={{
                              fontSize: '13px',
                              color: formik.values.lockQuestion ? '#00897b' : '#444',
                              fontWeight: formik.values.lockQuestion ? 600 : 400,
                              cursor: 'pointer',
                              marginBottom: 0,
                            }}
                          >
                            Lock Question
                          </label>
                        </div>

                        
                        {formik.values.lockQuestion && (
                          <div style={{ maxWidth: '320px' }}>
                            <label className="form-label">Question Number</label>
                            <MultiSelect
                              value={formik.values.questionNumber || []}
                              options={Array.from({ length: totalQuestions }, (_, i) => ({
                                label: `Question ${i + 1}`,
                                value: i + 1,
                              }))}
                              onChange={(e) => formik.setFieldValue('questionNumber', e.value)}
                              placeholder="Select question numbers"
                              display="chip"
                              disabled={viewOnly}
                              style={{ width: '100%' }}
                              panelStyle={{ maxHeight: '220px' }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                </>
              )}
            </div>
          </div>
        </div>

        {/*BOTTOM BUTTONS*/}
        <div className="ab-form-footer">
          {!viewOnly ? (
            <>
              <Button
                label="Clear"
                className="ab-btn-clear"
                onClick={() => {
                  formik.resetForm();
                  setOthersEnabled(false);
                  setDocumentEnabled(false);
                  setRecruiterScoreEnabled(false);
                  setSubmitAttempted(false);
                  setQuestionBuilderError('');
                  setQuestionRowErrors({});
                  setMcQuestionErrors({});
                  setRatingQuestionErrors({});
                }}
                type="button"
              />
              <Button
                label="Submit"
                className="ab-btn-submit"
                onClick={async () => {
                  setSubmitAttempted(true);
                  const valid = await validate();
                  if (valid) formik.submitForm();
                }}
                type="button"
              />
            </>
          ) : (
            <Button
              label="Close"
              className="ab-btn-clear"
              onClick={onCancel}
              type="button"
            />
          )}
        </div>

        {/* Add Question Modal */}
        <AddQuestionModal
          visible={showAddQuestion}
          onHide={() => {
            setShowAddQuestion(false);
            setEditingQuestion(null);
          }}
          editData={editingQuestion}
          durationType={formik.values.durationType}
          showCorrectAnswer={setCorrectAnswer}
          onSubmit={(data) => {
            if (editingQuestion) {
              setQuestionList(
                questionList.map((q) =>
                  q.id === editingQuestion.id ? { ...q, ...data } : q
                )
              );
            } else {
              setQuestionList([...questionList, { id: uuidv4(), ...data }]);
            }
            setShowAddQuestion(false);
            setEditingQuestion(null);
          }}
        />

        {/* Add Rating Question Modal */}
        <AddRatingQuestionModal
          visible={showAddRatingQuestion}
          onHide={() => {
            setShowAddRatingQuestion(false);
            setEditingRatingQuestion(null);
          }}
          editData={editingRatingQuestion}
          ratingScaleRows={ratingScaleRows}
          showLabelValue={setLabelValue}
          durationType={formik.values.durationType}
          onSubmit={(data) => {
            if (editingRatingQuestion) {
              setRatingQuestionList(
                ratingQuestionList.map((q) =>
                  q.id === editingRatingQuestion.id ? { ...q, ...data } : q
                )
              );
            } else {
              setRatingQuestionList([
                ...ratingQuestionList,
                { id: uuidv4(), ...data },
              ]);
            }
            setShowAddRatingQuestion(false);
            setEditingRatingQuestion(null);
          }}
        />

        {/* Response Type Change Confirmation */}
        <ConfirmDialog
          visible={showResponseTypeConfirm}
          onHide={() => {
            setShowResponseTypeConfirm(false);
            setPendingResponseType(null);
          }}
          message={
            <div style={{ fontSize: '14px', color: '#444', lineHeight: 1.6 }}>
              Changing the response type will <strong>delete all existing data</strong> you have entered including questions, scoring, and other settings.
              <br /><br />
              Are you sure you want to continue?
            </div>
          }
          header="Change Response Type?"
          icon="pi pi-exclamation-triangle"
          acceptLabel="Yes"
          rejectLabel="No"
          acceptClassName="ab-btn-submit"
          rejectClassName="ab-btn-clear"
          draggable={false}
          accept={() => {
            if (pendingResponseType) {
              applyResponseTypeChange(pendingResponseType);
            }
            setShowResponseTypeConfirm(false);
            setPendingResponseType(null);
          }}
          reject={() => {
            setShowResponseTypeConfirm(false);
            setPendingResponseType(null);
          }}
        />

      </div>
    );
  }
);

export default AssessmentBuilderForm;