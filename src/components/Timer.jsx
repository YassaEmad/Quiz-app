function Timer({ secs }) {
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return (
    <div className={`timer ${secs <= 60 ? "low" : ""}`}>
      {String(mins).padStart(2, "0")}:{String(rem).padStart(2, "0")}
    </div>
  );
}

export default Timer;
