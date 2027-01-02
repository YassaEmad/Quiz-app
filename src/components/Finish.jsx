function Finish({ points, max, highScore, dispatch, questions, answers }) {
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

        <div className="finish-buttons">
          <button className="btn" onClick={() => window.print()}>
            Download PDF
          </button>
          <button className="btn" onClick={() => dispatch({ type: "reset" })}>
            Restart Quiz
          </button>
        </div>
      </div>
      <section className="report print-only">
        <h2>Quiz Report</h2>
        <p>Final score: {points} out of {max} ({Math.ceil(prec)}%)</p>
        <div className="report-legend">
          <p className="report-option chosen"><span>Yellow</span> — Your correct answer</p>
          <p className="report-option missed"><span>Red</span> — Your incorrect answer</p>
          <p className="report-option right"><span>Blue</span> — Correct answer if you were wrong or unanswered</p>
        </div>
        {questions.map((question, index) => {
          const answer = answers[index];
          const correct = answer === question.correctOption;
          return (
            <div className="report-question" key={index}>
              <h3>{index + 1}. {question.question}</h3>
              <p>Result: {answer == null ? "Unanswered" : correct ? "Right" : "Wrong"}</p>
              <div className="report-options">
                {question.options.map((option, optionIndex) => {
                  const chosen = optionIndex === answer;
                  const right = optionIndex === question.correctOption;
                  return (
                    <p className={`report-option ${chosen ? correct ? "chosen" : "missed" : right ? "right" : ""}`} key={optionIndex}>
                      <span>
                        {optionIndex + 1}. {option}
                        {chosen ? " (Your answer)" : right ? " (Correct answer)" : ""}
                      </span>
                    </p>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}

export default Finish;
