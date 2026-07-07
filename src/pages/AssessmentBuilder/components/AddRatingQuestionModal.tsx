import React, { useState, useEffect, useCallback } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import TimeInput from '../../../components/TimeInput';

interface RatingScaleRow {
    id: string;
    number: number;
    label: string;
    // commentBox: boolean;
}

interface LabelValueRow {
    id: string;
    number: number;
    label: string;
    value: string;
}

interface Props {
    visible: boolean;
    onHide: () => void;
    onSubmit: (data: any) => void;
    editData?: any;
    ratingScaleRows: RatingScaleRow[];
    showLabelValue: boolean;
    durationType?: string;
}

const AddRatingQuestionModal: React.FC<Props> = ({
    visible,
    onHide,
    onSubmit,
    editData,
    ratingScaleRows,
    showLabelValue,
    durationType,
}) => {
    const [questionDescription, setQuestionDescription] = useState('');
    const [duration, setDuration] = useState('');
    const [labelValues, setLabelValues] = useState<LabelValueRow[]>([]);

    // Define buildLabelValues with useCallback BEFORE useEffect
    const buildLabelValues = useCallback(
        (): LabelValueRow[] =>
            ratingScaleRows.map((r) => ({
                id: r.id,
                number: r.number,
                label: r.label,
                value: '',
            })),
        [ratingScaleRows]
    );

    // Now useEffect can safely use buildLabelValues
    useEffect(() => {
        if (!visible) return;
        if (editData) {
            setQuestionDescription(editData.questionDescription || '');
            setDuration(editData.duration || '');
            setLabelValues(
                editData.labelValues && editData.labelValues.length > 0
                    ? editData.labelValues
                    : buildLabelValues()
            );
            setErrors({});
        } else {
            setQuestionDescription('');
            setDuration('');
            setLabelValues(buildLabelValues());
        }
    }, [visible, editData, buildLabelValues]);

    const handleValueChange = (id: string, value: string) => {
        setLabelValues(
            labelValues.map((lv) => (lv.id === id ? { ...lv, value } : lv))
        );
    };

    const handleClear = () => {
        setQuestionDescription('');
        setDuration('');
        setLabelValues(buildLabelValues());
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

  if (showLabelValue) {
    labelValues.forEach((lv, index) => {
      if (!lv.value.trim()) {
        newErrors[`labelValue_${index}`] = 'Label Value is required';
      }
    });
  }

  setErrors(newErrors);

  return Object.keys(newErrors).length === 0;
};

    const handleSubmit = () => {

        if (!validateForm()) {
            return;
        }

        const labelValue = labelValues
            .filter((lv) => lv.value.trim() !== '')
            .map((lv) => `${lv.label} - ${lv.value}`)
            .join(', ');

        onSubmit({
            questionDescription,
            duration,
            labelValues,
            labelValue,
        });

        handleClear();
        onHide();
    };

    const modalHeader = (
        <div style={{
            fontSize: '15px',
            fontWeight: 700,
            color: '#1a1a2e',
        }}>
            Add Question
        </div>
    );

    const modalFooter = (
        <div
            className="d-flex justify-content-end gap-2"
            style={{ padding: '4px 0' }}
        >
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
            style={{ width: '680px' }}
            breakpoints={{ '768px': '95vw' }}
            modal
            draggable={false}
            resizable={false}
            className="ab-modal"
        >
            <div className="ab-modal-body">

                {/* Row 1 — Question Description + Duration */}
                <div className="row g-3 mb-4">
                    <div className="col-md-7">
                        <label className="form-label">Question Description</label>
                        <InputText
                            value={questionDescription}
                            onChange={(e) => setQuestionDescription(e.target.value)}
                            placeholder="Enter Question"
                            className="w-100"
                        />
                        {errors.questionDescription && (
                            <small
                                style={{
                                    color: '#d93025',
                                    display: 'block',
                                    marginTop: '4px',
                                }}
                            >
                                {errors.questionDescription}
                            </small>
                        )}
                    </div>
                    {durationType === 'against_question' && (
                        <div className="col-md-5">
                            <label className="form-label">Duration (HH:MM)</label>
                            <TimeInput
                                value={duration}
                                onChange={(val) => setDuration(val)}
                            />
                            {errors.duration && (
                                <small
                                    style={{
                                        color: '#d93025',
                                        display: 'block',
                                        marginTop: '4px',
                                    }}
                                >
                                    {errors.duration}
                                </small>
                            )}
                        </div>
                    )}
                </div>

               
                {showLabelValue && labelValues.length > 0 ? (
                    <div className="rating-modal-table">

                        {/* Table Headers */}
                        <div className="rating-modal-head">
                            <div className="rating-modal-col-label">
                                <span className="rating-modal-header-text">
                                    Rating Label
                                </span>
                            </div>
                            <div className="rating-modal-col-value">
                                <span className="rating-modal-header-text">
                                    Label Value
                                </span>
                            </div>
                        </div>

                        {/* Rows */}
                        {labelValues.map((lv, index) => (
                            <div key={lv.id} className="rating-modal-row">

                               
                                <div className="rating-modal-col-label">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="rating-modal-number">
                                            {lv.number}
                                        </div>
                                        <span className="rating-modal-label-text">
                                            {lv.label}
                                        </span>
                                    </div>
                                </div>

                                {/* Right — value input */}
                                <div className="rating-modal-col-value">
                                    <InputText
                                        value={lv.value}
                                        onChange={(e) =>
                                            handleValueChange(lv.id, e.target.value)
                                        }
                                        placeholder="Enter"
                                        className="w-100"
                                    />
                                    {errors[`labelValue_${index}`] && (
                                        <small
                                            style={{
                                                color: '#d93025',
                                                display: 'block',
                                                marginTop: '4px',
                                            }}
                                        >
                                            {errors[`labelValue_${index}`]}
                                        </small>
                                    )}
                                </div>

                            </div>
                        ))}

                    </div>
                ) : null}

            </div>
        </Dialog>
    );
};

export default AddRatingQuestionModal;