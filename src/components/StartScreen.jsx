import { useState, useRef, useEffect } from "react";

function StartScreen({ dispatch }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState({
    value: "",
    label: "Select Exam",
  });
  const [mins, setMins] = useState(30);
  const dropdownRef = useRef(null);

  const options = [
    { value: "db1", label: "MECHATRONIC_MODEL1_Chat" },
    { value: "db2", label: "MECHATRONIC_MODEL2_Chat" },
    { value: "db3", label: "MECHATRONIC_MODEL3_Claude" },
    { value: "db4", label: "MECHATRONIC_MODEL4_Claude" },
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
    dispatch({ type: "changeApi", payload: option.value });
    setIsOpen(false);
  };

  const handleTime = (time) => {
    setMins(time);
    dispatch({ type: "changeTime", payload: time });
  };

  return (
    <div className="start">
      <div className="custom-dropdown" ref={dropdownRef}>
        <button
          className="dropdown-button"
          onClick={() => setIsOpen(!isOpen)}
          type="button"
        >
          {selectedOption.label}
          <span className={`dropdown-arrow ${isOpen ? "open" : ""}`}>▼</span>
        </button>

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

      <button
        className="btn"
        onClick={() => dispatch({ type: "start" })}
        type="button"
      >
        lets start
      </button>
    </div>
  );
}

export default StartScreen;
