function Progress({ index, num, points, max, answer, showAnswers }) {
  return (
    <header className="progress">
      <progress max={num} value={index + Number(answer !== null)}></progress>
      <p>
        Question{" "}
        <strong>
          {index + 1}/{num}
        </strong>
      </p>
      {!showAnswers && (
        <p>
          <strong>
            {points}/{max}
          </strong>
        </p>
      )}
    </header>
  );
}

export default Progress;
