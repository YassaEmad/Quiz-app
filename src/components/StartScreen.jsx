import { useState, useRef, useEffect } from "react";

const template = {
  questions: [
    {
      question: "What does PLC stand for?",
      options: [
        "Programmable Logic Controller",
        "Power Line Control",
        "Process Loop Counter",
        "Pulse Level Circuit",
      ],
      correctOption: 0,
      points: 1,
    },
  ],
};

function StartScreen({ dispatch, showAnswers, changeAnswer, upload }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectError, setSelectError] = useState(false);
  const [fileError, setFileError] = useState("");
  const [showFormat, setShowFormat] = useState(false);
  const [selectedOption, setSelectedOption] = useState({
    value: "",
    label: "Select Exam",
  });
  const [mins, setMins] = useState(30);
  const dropdownRef = useRef(null);
  const fileRef = useRef(null);
  const fileRead = useRef(0);

  const options = [
    { value: "db1", label: "MODEL1_Claude_Vehicle" },
    { value: "db2", label: "MODEL2_Claude_Vehicle" },
    { value: "db3", label: "MODEL3_Chatgbt_Vehicle" },
    { value: "db4", label: "MODEL4_Chatgbt_Vehicle" },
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
    fileRead.current++;
    setSelectedOption(option);
    setSelectError(false);
    setFileError("");
    dispatch({ type: "changeApi", payload: option.value });
    if (option.value === "db3" || option.value === "db4") {
      setMins(120);
      dispatch({ type: "changeTime", payload: 120 });
    }
    setIsOpen(false);
  };

  const handleUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    const read = ++fileRead.current;
    setSelectedOption({ value: "", label: "Select Exam" });
    setSelectError(false);
    setFileError("");
    dispatch({ type: "changeApi", payload: "" });

    try {
      if (!file.name.toLowerCase().endsWith(".json")) throw new Error();
      const data = JSON.parse(await file.text());
      if (read !== fileRead.current) return;
      if (
        !Array.isArray(data?.questions) ||
        !data.questions.length ||
        !data.questions.every(
          (q) =>
            q &&
            typeof q.question === "string" &&
            q.question.trim() &&
            Array.isArray(q.options) &&
            q.options.length >= 2 &&
            q.options.every(
              (option) => typeof option === "string" && option.trim(),
            ) &&
            Number.isInteger(q.correctOption) &&
            q.correctOption >= 0 &&
            q.correctOption < q.options.length &&
            Number.isFinite(q.points),
        )
      )
        throw new Error();
      setSelectError(false);
      dispatch({
        type: "upload",
        payload: { name: file.name, questions: data.questions },
      });
    } catch {
      if (read === fileRead.current)
        setFileError("Invalid exam file. Check the file format.");
    }
  };

  const downloadTemplate = () => {
    const file = new Blob([JSON.stringify(template, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "exam-template.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleTime = (time) => {
    setMins(time);
    dispatch({ type: "changeTime", payload: time });
  };

  const handleStart = () => {
    if (upload) {
      dispatch({ type: "daRe", payload: upload.questions });
      return;
    }
    if (!selectedOption.value) {
      if (fileError) return;
      setSelectError(true);
      return;
    }
    dispatch({ type: "start" });
  };

  return (
    <div className="start">
      <div className="exam-select">
        <div className="exam-row">
          <div
            className={`custom-dropdown ${selectError ? "dropdown-error" : ""}`}
            ref={dropdownRef}
          >
            <button
              className="dropdown-button"
              onClick={() => setIsOpen(!isOpen)}
              type="button"
            >
              <span className="dropdown-label">{selectedOption.label}</span>
              <span className={`dropdown-arrow ${isOpen ? "open" : ""}`}>
                ▼
              </span>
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

          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={handleUpload}
          />
          <button
            className="exam-icon"
            type="button"
            title="Upload exam"
            aria-label="Upload exam"
            onClick={() => fileRef.current.click()}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4" />
            </svg>
          </button>
          <button
            className="exam-icon"
            type="button"
            title="File format"
            aria-label="File format"
            aria-expanded={showFormat}
            onClick={() => setShowFormat(!showFormat)}
          >
            ?
          </button>
        </div>
        {selectError && (
          <p className="select-error">Please select an exam first</p>
        )}
        <div className="upload-exam">
          {upload && <p className="file-name">{upload.name}</p>}
          {fileError && <p className="select-error">{fileError}</p>}
          {showFormat && (
            <div className="file-format">
              <p>
                Use a questions array with question text, options, correctOption
                and points. correctOption starts from 0.
              </p>
              <pre>{JSON.stringify(template, null, 2)}</pre>
              <button
                className="time-btn"
                type="button"
                onClick={downloadTemplate}
              >
                Download template
              </button>
            </div>
          )}
        </div>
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
            onChange={(event) =>
              dispatch({ type: "showAnswers", payload: event.target.checked })
            }
          />
          Hide correct answers during the quiz
        </label>
        {showAnswers && (
          <label>
            <input
              type="checkbox"
              checked={changeAnswer}
              onChange={(event) =>
                dispatch({
                  type: "changeAnswer",
                  payload: event.target.checked,
                })
              }
            />
            Allow changing my answer
          </label>
        )}
      </div>

      <button className="btn" onClick={handleStart} type="button">
        lets start
      </button>
    </div>
  );
}

export default StartScreen;
