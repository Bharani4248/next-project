export interface AssessmentBuilderItem {
  id: string;
  assessmentCode: string;
  assessmentTitle: string;
  status: 'Active' | 'Inactive';
  description?: string;
  responseType?: string;
  documentEnabled?: boolean;
  recruiterScoreEnabled?: boolean;
  ifRecruiterScore?: string;
  maxScorePerQuestion?: string;
  durationType?: string;
  totalDuration?: string;
  othersEnabled?: boolean;
  questionConsideration?: string;
  shuffle?: boolean;
  lockQuestion?: boolean;
  questionNumber?: string;
  numberOfQuestion?: string;
  setCorrectAnswer?: boolean;
  questionRows?: any[];
  questionList?: any[];
  ratingQuestionList?: any[];
  predefinedScale?: string | null;
  setLabelValue?: boolean;
  scoringRows?: any[];
  scoringPassmark?: boolean;
  scoringMinPassMark?: string;
}






// time keeper for duration.
// question builder data table - icon place la number  varanum.
// multiple choice la set correct  answer toggle buton on panna than question builder popup la correct
// answer show aaganum.
// rating la - add rating level placeholder vaikanum.
// label value toggle button on pannaama popup la show aaga koodathu.
