function Options({ question, dispatch, answer, showAnswers, changeAnswer }) {
  const hans = answer !== null;
  return (
    <div className="options">
      {question.options.map((option, index) => {
        return (
          <button
            className={`btn btn-option  ${index == answer ? "answer" : ""} ${showAnswers && index === answer ? "selected" : ""} ${
              hans && !showAnswers
                ? index == question.correctOption
                  ? "correct"
                  : "wrong"
                : ""
            }`}
            disabled={hans && !changeAnswer}
            key={option}
            onClick={() => dispatch({ type: "newAnswer", payload: index })}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export default Options;
