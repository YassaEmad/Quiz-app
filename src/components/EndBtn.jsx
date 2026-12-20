function EndBtn({ dispatch }) {
  function handleEnd() {
    if (window.confirm("Are you sure you want to end the exam now?"))
      dispatch({ type: "final" });
  }

  return (
    <button className="btn btn-end" onClick={handleEnd}>
      End Exam
    </button>
  );
}

export default EndBtn;
