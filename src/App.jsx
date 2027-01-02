import { useEffect, useReducer } from "react";
import "./App.css";
import Header from "./components/Header";
import Main from "./components/Main";
import Loader from "./components/Loader";
import Error from "./components/Error";
import StartScreen from "./components/StartScreen";
import Question from "./components/Question";
import NextBtn from "./components/NextBtn";
import PrevBtn from "./components/PrevBtn";
import EndBtn from "./components/EndBtn";
import Progress from "./components/Progress";
import Finish from "./components/Finish";
import Timer from "./components/Timer";

const examFiles = import.meta.glob("../api/db*.json", { import: "default" });

const total = 30 * 60;
const inital = {
  questions: [],
  status: "ready",
  index: 0,
  answers: [],
  points: 0,
  highScore: 0,
  api: "",
  mins: 30,
  end: null,
  secs: total,
  showAnswers: false,
  changeAnswer: false,
  upload: null,
};
function getPoints(questions, answers) {
  return questions.reduce(
    (sum, quest, index) =>
      sum + (answers[index] === quest.correctOption ? quest.points : 0),
    0
  );
}
function getSaved() {
  const saved = JSON.parse(localStorage.getItem("quiz"));
  const settings = JSON.parse(localStorage.getItem("quizSettings"));
  if (!saved) return { ...inital, ...settings };
  const points = getPoints(saved.questions, saved.answers);
  if (saved.status === "finish")
    return {
      ...inital,
      ...settings,
      ...saved,
      points,
      highScore: Math.max(points, saved.highScore),
    };
  const secs = Math.round((saved.end - Date.now()) / 1000);
  if (secs <= 0)
    return {
      ...inital,
      ...settings,
      ...saved,
      points,
      secs: 0,
      status: "finish",
      highScore: Math.max(points, saved.highScore),
    };
  return { ...inital, ...settings, ...saved, points, secs, status: "active" };
}
function reducer(state, action) {
  switch (action.type) {
    case "daRe":
      return {
        ...state,
        questions: action.payload,
        status: "active",
        end: Date.now() + state.mins * 60 * 1000,
        secs: state.mins * 60,
      };
    case "daFa":
      return { ...state, status: "error" };
    case "start":
      return { ...state, status: "loading" };
    case "newAnswer": {
      if (state.answers[state.index] != null && !state.changeAnswer) return state;
      const answers = [...state.answers];
      answers[state.index] = action.payload;
      return {
        ...state,
        answers,
        points: getPoints(state.questions, answers),
      };
    }
    case "nextQuest":
      return { ...state, index: state.index + 1 };
    case "prevQuest":
      return { ...state, index: state.index - 1 };
    case "tick": {
      const secs = Math.round((state.end - Date.now()) / 1000);
      if (secs > 0) return { ...state, secs };
      return {
        ...state,
        secs: 0,
        status: "finish",
        highScore: Math.max(state.points, state.highScore),
      };
    }
    case "final":
      return {
        ...state,
        status: "finish",
        highScore: Math.max(state.points, state.highScore),
      };
    case "reset":
      return {
        ...state,
        answers: [],
        status: "ready",
        index: 0,
        points: 0,
        highScore: 0,
        api: null,
        mins: 30,
        end: null,
        secs: total,
        showAnswers: false,
        changeAnswer: false,
        upload: null,
      };
    case "changeApi":
      return { ...state, api: action.payload, upload: null };
    case "upload":
      return { ...state, api: "", upload: action.payload };
    case "changeTime":
      return { ...state, mins: action.payload };
    case "showAnswers":
      return { ...state, showAnswers: action.payload, changeAnswer: false };
    case "changeAnswer":
      return { ...state, changeAnswer: action.payload };

    default:
      throw new Error("action unknown");
  }
}

function App() {
  const [
    { questions, status, index, answers, points, highScore, api, end, secs, mins, showAnswers, changeAnswer, upload },
    dispatch,
  ] = useReducer(reducer, null, getSaved);

  useEffect(
    function () {
      localStorage.setItem("quizSettings", JSON.stringify({ showAnswers, changeAnswer, upload }));
    },
    [showAnswers, changeAnswer, upload]
  );

  useEffect(
    function () {
      if (status !== "loading" || !api) return;
      const loadExam = examFiles[`../api/${api}.json`];
      if (!loadExam) {
        dispatch({ type: "daFa" });
        return;
      }
      loadExam()
        .then((data) => dispatch({ type: "daRe", payload: data.questions }))
        .catch((error) => dispatch({ type: "daFa", payload: error }));
    },
    [api, status]
  );
  useEffect(
    function () {
      if (status !== "active") return;
      const id = setInterval(() => dispatch({ type: "tick" }), 1000);
      return () => clearInterval(id);
    },
    [status]
  );

  useEffect(
    function () {
      if (status !== "active" && status !== "finish") {
        localStorage.removeItem("quiz");
        return;
      }
      localStorage.setItem(
        "quiz",
        JSON.stringify({
          questions,
          index,
          answers,
          points,
          highScore,
          api,
          end,
          mins,
          showAnswers,
          changeAnswer,
          status,
        })
      );
    },
    [status, questions, index, answers, points, highScore, api, end, mins, showAnswers, changeAnswer]
  );

  const answer = answers[index] ?? null;
  const num = questions.length;
  const max = questions.reduce((prev, cur) => prev + cur.points, 0);
  return (
    <>
      <div className="app">
        <Header />
        <Main>
          {status === "loading" && <Loader />}
          {status === "error" && <Error />}
          {status === "ready" && <StartScreen dispatch={dispatch} showAnswers={showAnswers} changeAnswer={changeAnswer} upload={upload} />}

          {status === "active" && (
            <>
              <Timer secs={secs} />
              <Progress
                index={index}
                num={num}
                points={points}
                max={max}
                answer={answer}
                showAnswers={showAnswers}
              />
              <Question
                question={questions[index]}
                answer={answer}
                dispatch={dispatch}
                showAnswers={showAnswers}
                changeAnswer={changeAnswer}
              />
              <PrevBtn dispatch={dispatch} index={index} />
              <NextBtn
                dispatch={dispatch}
                answer={answer}
                index={index}
                num={num}
              />
              <EndBtn dispatch={dispatch} />
            </>
          )}
          {status === "finish" && (
            <Finish
              points={points}
              max={max}
              highScore={highScore}
              dispatch={dispatch}
              questions={questions}
              answers={answers}
            />
          )}
        </Main>
      </div>
    </>
  );
}

export default App;
