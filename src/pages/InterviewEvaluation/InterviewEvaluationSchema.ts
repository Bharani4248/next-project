import * as Yup from 'yup';

export const interviewEvaluationSchema = Yup.object({
  templateCode: Yup.string().required('Template Code is required'),
  templateName: Yup.string().required('Template Name is required'),
  evaluationType: Yup.string().required('Evaluation Type is required'),
});







// change the fonts size as they using fonts size and format.

// in Panel configuration - panel requirement field - first option by default clickable
// and if we click other two options - then only "Score Aggregation" should show.
// and in that score aggregation - first option by default clickable. {FINISHED}.

// in minimum score required - field -set numbers 1 to 100 in dropdown.
// allow panel members and attach files fields - make by default click in "No" inputs in both. {FINISHED}.

// response type remove dropdown . make rating as clickable and
// change "choose pre defined scale" and "add rating level" nearby response type header.
// it should open nearby not in a next line. and delete button "X" place in nearby input .
// dont want space . and remove clear and save button in reponse type and rating level. {FINISHED}.

// add validation for all the inputs . show error message.