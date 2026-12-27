function Finish({ points, max, highScore, dispatch, questions, answers, showAnswers }) {
  const prec = max ? (points / max) * 100 : 0;
  let emo;

  if (prec === 100) emo = "🥇";
  if (prec >= 80 && prec < 100) emo = "🎉";
  if (prec >= 50 && prec < 80) emo = "😊";
  if (prec >= 0 && prec < 50) emo = "🤔";
  if (prec === 0) emo = "😔";
  return (
    <>
      <div className="finish-summary">
        <p className="result">
          <span>{emo}</span>
          You Scored <strong>{points}</strong> out of {max} ( {Math.ceil(prec)}%)
        </p>
        <p className="highscore">(Highscore : {highScore})</p>

        <button
          className="btn btn-ui"
          onClick={() => dispatch({ type: "reset" })}
        >
          Restart Quiz
        </button>
        <button className="btn" onClick={() => window.print()}>
          Download PDF
        </button>
      </div>
      <section className={`report ${showAnswers ? "" : "print-only"}`}>
        <h2>Quiz Report</h2>
        <p>Final score: {points} out of {max} ({Math.ceil(prec)}%)</p>
        {questions.map((question, index) => {
          const answer = answers[index];
          const correct = answer === question.correctOption;
          return (
            <div className="report-question" key={index}>
              <h3>{index + 1}. {question.question}</h3>
              <p>Your answer: {answer == null ? "Unanswered" : question.options[answer]}</p>
              <p>Result: {answer == null ? "Unanswered" : correct ? "Right" : "Wrong"}</p>
              {!correct && <p>Correct answer: {question.options[question.correctOption]}</p>}
            </div>
          );
        })}
      </section>
    </>
  );
}

export default Finish;
