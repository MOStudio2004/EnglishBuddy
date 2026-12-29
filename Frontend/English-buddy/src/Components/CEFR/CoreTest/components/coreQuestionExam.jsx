import { useCoreTest } from "../hooks/useCoreTest";
import LoadingAnimation from "./LoadingAnimation";
import "./coreQuestions.css"
import GlassAudioPlayer from "./GlassAudioPlayer";
import { Link } from "react-router";
import { submitCoreTest } from "../services/coreTestAPI";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
function CoreTestQ() {
    
  const {
    exam,
    loading,
    error,
    loadExam,
    answers,
    setAnswers,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    currentPart,
    setCurrentPart,
    showTransition,
    setShowTransition,
    submitting,
   setSubmitting,
   submitError,
   setSubmitError,
  } = useCoreTest();
const navigate = useNavigate();

  useEffect(() => {
    if (!showTransition) return;

    const timer = setTimeout(() => {
      setShowTransition(false);
    }, 3500);

    return () => clearTimeout(timer);
  }, [showTransition, setShowTransition]);



  const [showCalculating, setShowCalculating] = useState(false);
  

  useEffect(() => {
    loadExam();
  }, [loadExam]);

  if (loading) {
    return <LoadingAnimation />;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!exam) {
    return <LoadingAnimation />;
  }

  const sections = ["grammar", "vocabulary", "reading", "listening"];

  const section = sections[currentPart];

  const questions = currentPart === 1 ? exam.vocabQ : exam[`${section}Q`];

  const currentQuestion = questions[currentQuestionIndex];

  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  function handleAnswerChange(answer) {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [section]: {
        ...prevAnswers[section],
        [currentQuestion.id]: answer,
      },
    }));
  }

  async function handleNext() {
    if (!isLastQuestion) {
      setCurrentQuestionIndex((prevIndex) => prevIndex + 1);
      return;
      }

      if(currentPart !== sections.length - 1){
      setShowTransition(true);
      setCurrentPart((prevPart) => prevPart + 1);
      setCurrentQuestionIndex(0);
      return;
    } 

    try {
      const startTime = Date.now();
      
      setSubmitting(true);
      setShowCalculating(true);
      setSubmitError(null);
      await submitCoreTest(answers);

       const elapsedTime = Date.now() - startTime;
  const remainingTime = Math.max(0, 10000 - elapsedTime);

    await new Promise((resolve) => setTimeout(resolve, remainingTime));
      navigate("/CEFR/core-test/report")

    } catch (error) {
      setSubmitError(error.message);
      setShowCalculating(false);
    }finally{
      setSubmitting(false);
    }
  }


  return (
    <>
{showCalculating ? (
  <LoadingAnimation message="We are calculating your score..." />
) : showTransition ? (
  <LoadingAnimation message="Moving to the next section..." />
) : (
        <div className="core-exam-page"
          tabIndex={0}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.repeat &&
              answers[section][currentQuestion.id]
            ) {
              handleNext();
            }
          }}
        >
            
            <div className="title-and-info">
                <h1 className="core-title text-2xl">Core English Assesment Test</h1>
                <p className="remaining-q">
            Question {currentQuestionIndex + 1} of {questions.length}
          </p>
          <Link className="exit-test-btn" to="/CEFR">Exit Test</Link>
            </div>

           <div className="exam-block">
          {section === "reading" && (
            <div>
              <p className="text-xl">{currentQuestion.passage_text}</p>
            </div>
          )}

          {section === "listening" && (
<GlassAudioPlayer
  key={currentQuestion.id}
  src={currentQuestion.audio_url}
/>
          )}
          <h2 className="question">{currentQuestion.question_text}</h2>

<div className="options-list">
  {["A", "B", "C", "D"].map((letter) => {
    const isSelected = answers[section][currentQuestion.id] === letter;
    const optionText = currentQuestion[`option_${letter.toLowerCase()}`];

    return (
      <label
        key={letter}
        className={`option-item ${isSelected ? "selected" : ""}`}
      >
        <input
          className="answer-options"
          type="radio"
          name="grammar-answer"
          value={letter}
          checked={isSelected}
          onChange={() => handleAnswerChange(letter)}
          required
        />
        <span className="option-letter">{letter}</span>
        <span className="option-text">{optionText}</span>
        <span className="option-check" aria-hidden="true" />
      </label>
    );
  })}
</div>

          <button  className="next-btn"
            disabled={submitting}
            onClick={handleNext}
          >
           {submitting ? "Submiting..." : isLastQuestion && currentPart === sections.length - 1 ? "Submit" : "Next"}
          </button>

          {submitError && <p className="submit-exam-error">{submitError}</p>}
          </div>
        </div>
      )}
    </>
  );
}

export default CoreTestQ;
