import { useState, useRef, useEffect } from "react";

function StartScreen({ dispatch, showAnswers, changeAnswer }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectError, setSelectError] = useState(false);
  const [selectedOption, setSelectedOption] = useState({
    value: "",
    label: "Select Exam",
  });
  const [mins, setMins] = useState(30);
  const dropdownRef = useRef(null);

  const options = [
    { value: "db1", label: "MODEL1_Chatgpt" },
    { value: "db2", label: "MODEL2_Chatgpt" },
    { value: "db3", label: "MODEL3_Claude" },
    { value: "db4", label: "MODEL4_Claude" },
    { value: "db5", label: "final_lab_2024" }
  ];

  const times = [30, 60, 90, 120];

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    setSelectedOption(option);
    setSelectError(false);
    dispatch({ type: "changeApi", payload: option.value });
    setIsOpen(false);
  };

  const handleTime = (time) => {
    setMins(time);
    dispatch({ type: "changeTime", payload: time });
  };

  const handleStart = () => {
    if (!selectedOption.value) {
      setSelectError(true);
      return;
    }
    dispatch({ type: "start" });
  };

  return (
    <div className="start">
      <div className={`custom-dropdown ${selectError ? "dropdown-error" : ""}`} ref={dropdownRef}>
        <button
          className="dropdown-button"
          onClick={() => setIsOpen(!isOpen)}
          type="button"
        >
          {selectedOption.label}
          <span className={`dropdown-arrow ${isOpen ? "open" : ""}`}>▼</span>
        </button>

        {selectError && <p className="select-error">Please select an exam first</p>}

        {isOpen && (
          <div className="dropdown-menu">
            {options.map((option) => (
              <button
                key={option.value}
                className={`dropdown-item ${
                  selectedOption.value === option.value ? "selected" : ""
                }`}
                onClick={() => handleSelect(option)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="time-options">
        {times.map((time) => (
          <button
            key={time}
            className={`time-btn ${mins === time ? "selected" : ""}`}
            onClick={() => handleTime(time)}
            type="button"
          >
            {time} min
          </button>
        ))}
      </div>

      <div className="quiz-options">
        <label>
          <input
            type="checkbox"
            checked={showAnswers}
            onChange={(event) => dispatch({ type: "showAnswers", payload: event.target.checked })}
          />
          Hide correct answers during the quiz
        </label>
        {showAnswers && (
          <label>
            <input
              type="checkbox"
              checked={changeAnswer}
              onChange={(event) => dispatch({ type: "changeAnswer", payload: event.target.checked })}
            />
            Allow changing my answer
          </label>
        )}
      </div>

      <button
        className="btn"
        onClick={handleStart}
        type="button"
      >
        lets start
      </button>
    </div>
  );
}

export default StartScreen;
