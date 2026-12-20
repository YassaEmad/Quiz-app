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
};
function getSaved() {
  const saved = JSON.parse(localStorage.getItem("quiz"));
  if (!saved) return inital;
  const secs = Math.round((saved.end - Date.now()) / 1000);
  if (secs <= 0)
    return {
      ...inital,
      ...saved,
      secs: 0,
      status: "finish",
      highScore: Math.max(saved.points, saved.highScore),
    };
  return { ...inital, ...saved, secs, status: "active" };
}
function reducer(state, action) {
  const quest = state.questions.at(state.index);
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
      const answers = [...state.answers];
      answers[state.index] = action.payload;
      return {
        ...state,
        answers,
        points:
          action.payload === quest.correctOption
            ? state.points + quest.points
            : state.points,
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
      };
    case "changeApi":
      return { ...state, api: action.payload };
    case "changeTime":
      return { ...state, mins: action.payload };

    default:
      throw new Error("action unknown");
  }
}

function App() {
  const [
    { questions, status, index, answers, points, highScore, api, end, secs },
    dispatch,
  ] = useReducer(reducer, null, getSaved);

  useEffect(
    function () {
      if (status !== "loading" || !api) return;
      fetch(
        `https://raw.githubusercontent.com/YassaEmad/Quiz-app/main/api/${api}.json`
      )
        .then((res) => res.json())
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
      if (status !== "active") {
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
        })
      );
    },
    [status, questions, index, answers, points, highScore, api, end]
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
          {status === "ready" && <StartScreen dispatch={dispatch} />}

          {status === "active" && (
            <>
              <Timer secs={secs} />
              <Progress
                index={index}
                num={num}
                points={points}
                max={max}
                answer={answer}
              />
              <Question
                question={questions[index]}
                answer={answer}
                dispatch={dispatch}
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
            />
          )}
        </Main>
      </div>
    </>
  );
}

export default App;
