import React, { useState, useRef } from 'react';
import { Toast } from 'primereact/toast';
import { v4 as uuidv4 } from 'uuid';
import AssessmentBuilderList from './AssessmentBuilderList';
import AssessmentBuilderForm, { AssessmentBuilderFormHandle, } from './AssessmentBuilderForm';
import { AssessmentBuilderItem } from '../../types/assessmentBuilder';


const AssessmentBuilderFormComponent = AssessmentBuilderForm as React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof AssessmentBuilderForm> & {
    viewOnly?: boolean;
  } & React.RefAttributes<AssessmentBuilderFormHandle>
>;

const STORAGE_KEY = 'assessmentBuilderList';
type Mode = 'list' | 'add' | 'edit' | 'view';

interface Props {
  onFormModeChange?: (mode: string) => void;
}

const AssessmentBuilder: React.FC<Props> = ({ onFormModeChange }) => {
  const toast = useRef<Toast>(null);
  const formRef = useRef<AssessmentBuilderFormHandle>(null);
  const [mode, setMode] = useState<Mode>('list');
  const [editItem, setEditItem] = useState<AssessmentBuilderItem | null>(null);
  const [listKey, setListKey] = useState(0);

  const getStored = (): AssessmentBuilderItem[] => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const handleAdd = () => {
    setEditItem(null);
    setMode('add');
    onFormModeChange?.('add');
  };

  const handleView = (item: AssessmentBuilderItem) => {
    setEditItem(item);
    setMode('view');
    onFormModeChange?.('view');
  };

  const handleEdit = (item: AssessmentBuilderItem) => {
    setEditItem(item);
    setMode('edit');
    onFormModeChange?.('edit');
  };

  const handleCancel = () => {
    setMode('list');
    setEditItem(null);
    onFormModeChange?.('list');
  };

  const handleSubmit = (values: any) => {
    const list = getStored();

    const itemToSave: AssessmentBuilderItem = {
      id: mode === 'edit' && editItem ? editItem.id : uuidv4(),
      assessmentCode: values.assessmentCode,
      assessmentTitle: values.assessmentTitle,
      status: values.status || 'Active',
      description: values.description,
      responseType: values.responseType,
      documentEnabled: values.documentEnabled,
      recruiterScoreEnabled: values.recruiterScoreEnabled,
      ifRecruiterScore: values.ifRecruiterScore,
      maxScorePerQuestion: values.maxScorePerQuestion,
      durationType: values.durationType,
      totalDuration: values.totalDuration,
      othersEnabled: values.othersEnabled,
      questionConsideration: values.questionConsideration,
      shuffle: values.shuffle,
      lockQuestion: values.lockQuestion,
      questionNumber: values.questionNumber,
      numberOfQuestion: values.numberOfQuestion,
      setCorrectAnswer: values.setCorrectAnswer,
      questionRows: values.questionRows,
      questionList: values.questionList,
      ratingQuestionList: values.ratingQuestionList,
      predefinedScale: values.predefinedScale,
      setLabelValue: values.setLabelValue,
      scoringRows: values.scoringRows,
      scoringPassmark: values.scoringPassmark,
      scoringMinPassMark: values.scoringMinPassMark,
    };

    if (mode === 'edit' && editItem) {
      const updated = list.map((i) =>
        i.id === editItem.id ? itemToSave : i
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } else {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([...list, itemToSave])
      );
    }

    toast.current?.show({
      severity: 'success',
      summary: 'Success',
      detail: 'Assessment saved successfully.',
      life: 3000,
    });
    setListKey(prev => prev + 1);
    setMode('list');
    onFormModeChange?.('list');
  };

  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const goBackToList = () => {
    setMode('list');
    setEditItem(null);
    onFormModeChange?.('list');
  };

  return (
    <div>
      <Toast ref={toast} />
      {mode === 'list' && (
        <AssessmentBuilderList
          key={listKey}
          onAdd={handleAdd}
          onView={handleView}
          onEdit={handleEdit}
        />
      )}
      {(mode === 'add' || mode === 'edit' || mode === 'view') && (
        <div className="ab-form-card">
          <AssessmentBuilderFormComponent
            ref={formRef}
            initialValues={editItem || undefined}
            onCancel={handleCancel}
            onSubmit={handleSubmit}
            viewOnly={mode === 'view'}
          />
        </div>
      )}
    </div>
  );
};

export { AssessmentBuilder as default };
export type { Props as AssessmentBuilderProps };