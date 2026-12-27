import Options from "./Options";

function Question({ question, dispatch, answer, showAnswers, changeAnswer }) {
  return (
    <div>
      <h4>{question.question}</h4>
      <Options question={question} dispatch={dispatch} answer={answer} showAnswers={showAnswers} changeAnswer={changeAnswer} />
    </div>
  );
}

export default Question;
