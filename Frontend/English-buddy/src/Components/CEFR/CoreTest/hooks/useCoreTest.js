import { useState, useCallback } from "react";
import { getQuestions } from "../services/coreTestAPI";
export function useCoreTest() {

 const [exam, setExam] = useState(null);

const [loading, setLoading] = useState(false);


const [error, setError] = useState(null);

const [currentPart, setCurrentPart] = useState(0);

const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);


const [answers, setAnswers] = useState({
  grammar: {},
  vocabulary: {},
  reading: {},
  listening: {},
});


const [showTransition, setShowTransition] = useState(false);


const [submitting, setSubmitting] = useState(false);


const [submitError, setSubmitError] = useState(null);


const loadExam = useCallback(async () => {
  setLoading(true);
  setError(null);

  try {
    const examData = await getQuestions();
    setExam(examData);
    setAnswers({
      grammar:Object.fromEntries(
        examData.grammarQ.map((q) => [q.id,""])
      ),
            vocabulary:Object.fromEntries(
        examData.vocabQ.map((q) => [q.id,""])
      ),
            reading:Object.fromEntries(
        examData.readingQ.map((q) => [q.id,""])
      ),

            listening:Object.fromEntries(
        examData.listeningQ.map((q) => [q.id,""])
      ),
    })

  } catch (error) {
    setError(error.message);

  } finally {
    setLoading(false);
  }
}, []);

return {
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
};

}

