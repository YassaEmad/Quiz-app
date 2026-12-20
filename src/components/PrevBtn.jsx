function PrevBtn({ dispatch, index }) {
  if (index === 0) return null;

  return (
    <button
      className="btn btn-ui btn-prev"
      onClick={() => dispatch({ type: "prevQuest" })}
    >
      Previous
    </button>
  );
}

export default PrevBtn;
