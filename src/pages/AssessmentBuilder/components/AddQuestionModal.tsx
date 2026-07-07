import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { v4 as uuidv4 } from 'uuid';
import TimeInput from '../../../components/TimeInput';

interface Option {
  id: string;
  value: string;
}

interface Props {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: any) => void;
  editData?: any;
  durationType?: string;
  showCorrectAnswer?: boolean;
}

const AddQuestionModal: React.FC<Props> = ({
  visible,
  onHide,
  onSubmit,
  editData,
  durationType,
  showCorrectAnswer,
}) => {
  const [questionDescription, setQuestionDescription] = useState(
    editData?.questionDescription || ''
  );
  const [duration, setDuration] = useState(editData?.duration || '');
  const [options, setOptions] = useState<Option[]>(
    editData?.options || [
      { id: uuidv4(), value: '' },
      { id: uuidv4(), value: '' },
    ]
  );
  const [correctAnswer, setCorrectAnswer] = useState(
    editData?.correctAnswer || null
  );

 
  React.useEffect(() => {
    if (editData) {
      setQuestionDescription(editData.questionDescription || '');
      setDuration(editData.duration || '');
      setOptions(
        editData?.options || [
          { id: uuidv4(), value: '' },
          { id: uuidv4(), value: '' },
        ]
      );
      setCorrectAnswer(editData.correctAnswer || null);

      setErrors({});

    } else {
      setQuestionDescription('');
      setDuration('');
      setOptions([
        { id: uuidv4(), value: '' },
        { id: uuidv4(), value: '' },
      ]);
      setCorrectAnswer(null);
      setErrors({});
    }
  }, [editData, visible,]);

  const handleAddOption = () => {
    setOptions([...options, { id: uuidv4(), value: '' }]);
  };

  const handleOptionChange = (id: string, value: string) => {
    setOptions(options.map((o) => (o.id === id ? { ...o, value } : o)));
  };

  const handleClear = () => {
    setQuestionDescription('');
    setDuration('');
    setOptions([
      { id: uuidv4(), value: '' },
      { id: uuidv4(), value: '' },
    ]);
    setCorrectAnswer(null);
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: any = {};

    if (!questionDescription.trim()) {
      newErrors.questionDescription = 'Question Description is required';
    }

   if (durationType === 'against_question') {
  if (!duration) {
    newErrors.duration = 'Duration is required';
  } else if (duration === '00:00') {
    newErrors.duration = 'Duration must be at least 00:01';
  }
}

    if (options.length < 2) {
      newErrors.options = 'Minimum 2 options required';
    }

    options.forEach((option, index) => {
      if (!option.value.trim()) {
        newErrors[`option_${index}`] = 'Option is required';
      }
    });

    if (
      showCorrectAnswer &&
      !correctAnswer
    ) {
      newErrors.correctAnswer = 'Correct Answer is required';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    onSubmit({
      questionDescription,
      duration,
      options,
      correctAnswer,
    });

    handleClear();
    onHide();
  };

  
  const correctAnswerOptions = options
    .filter((o) => o.value.trim() !== '')
    .map((o) => ({ label: o.value, value: o.value }));

  // Custom header
  const modalHeader = (
    <div style={{
      fontSize: '15px',
      fontWeight: 700,
      color: '#1a1a2e',
    }}>
      Add Question
    </div>
  );

  // Custom footer
  const modalFooter = (
    <div className="d-flex justify-content-end gap-2" style={{ padding: '4px 0' }}>
      <Button
        label="Clear"
        className="ab-btn-clear"
        type="button"
        onClick={handleClear}
      />
      <Button
        label="Submit"
        className="ab-btn-submit"
        type="button"
        onClick={handleSubmit}
      />
    </div>
  );
  const [errors, setErrors] = useState<any>({});

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={modalHeader}
      footer={modalFooter}
      style={{ width: '580px' }}
      breakpoints={{ '768px': '95vw' }}
      modal
      draggable={false}
      resizable={false}
      className="ab-modal"
    >
      <div className="ab-modal-body">

        {/* Row 1 — Question Description + Duration */}
        <div className="row g-3 mb-3">
          <div className="col-md-7">
            <label className="form-label">Question Description</label>
            <InputText
              value={questionDescription}
              onChange={(e) => setQuestionDescription(e.target.value)}
              placeholder="Enter Question"
              className="w-100"
            />
            {errors.questionDescription && (
              <small style={{ color: '#d93025' }}>
                {errors.questionDescription}
              </small>
            )}
          </div>
          {durationType === 'against_question' && (
            <div className="col-md-5">
              <label className="form-label">Duration (HH:MM)</label>
              <TimeInput
                value={duration}
                onChange={(val: any) => setDuration(val)}
              />
              {errors.duration && (
                <small style={{ color: '#d93025' }}>
                  {errors.duration}
                </small>
              )}
            </div>
          )}

          {/* Options */}
          <div className="mb-3">
            {options.map((option, index) => (
              <div key={option.id} className="mb-2">
                <div className="d-flex align-items-center gap-3">
                  {/* Radio indicator */}
                  <div className="option-radio-dot" />
                  <InputText
                    value={option.value}
                    onChange={(e) => handleOptionChange(option.id, e.target.value)}
                    placeholder={`Enter Option ${index + 1}`}
                    style={{ flex: 1, minWidth: 0 }}
                  />

                 
                  {options.length > 2 && (
                    <i
                      className="pi pi-times"
                      style={{
                        color: '#aaa',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                      onClick={() =>
                        setOptions(options.filter((o) => o.id !== option.id))
                      }
                    />
                  )}
                </div>
                {errors[`option_${index}`] && (
                  <small
                    style={{
                      color: '#d93025',
                      display: 'block',
                      marginTop: '4px',
                      marginLeft: '32px',
                    }}
                  >
                    {errors[`option_${index}`]}
                  </small>
                )}
              </div>
            ))}

            {/* Add Options link */}
            <div
              className="add-options-link"
              onClick={handleAddOption}
            >
              <i className="pi pi-plus" style={{ fontSize: '11px' }} />
              <span>Add Options</span>
            </div>
          </div>

          {/* Correct Answer */}
          {showCorrectAnswer && (
            <div className="row">
              <div className="col-md-7">
                <label className="form-label">Correct Answer</label>
                <Dropdown
                  value={correctAnswer}
                  options={correctAnswerOptions}
                  onChange={(e) => setCorrectAnswer(e.value)}
                  placeholder="Select Correct Answer"
                  className="w-100"
                />
                {errors.correctAnswer && (
                  <small style={{ color: '#d93025' }}>
                    {errors.correctAnswer}
                  </small>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </Dialog>
  );
};

export default AddQuestionModal;