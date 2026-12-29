import { useState, useEffect } from "react";

function useCoreReport() {
  const [finalGrade, setFinalGrade] = useState(null);
  const [score , setFinalScore] = useState(0);
  const [grammarScore , setGrammarScore] = useState(0);
  const [vocScore , setVocScore] = useState(0);
  const [readingScore , setReadingScore] = useState(0);
  const [listeningScore , setListeningScore] = useState(0);
  
  async function getCoreGrade() {
    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/core-test/report",
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Error while fetching your degree");
      }

      const data = await response.json();
      setFinalGrade(data.report.final_grade);
      setFinalScore(data.report.overall_score);
      setGrammarScore(data.report.grammar_score);
      setVocScore(data.report.vocabulary_score);
      setReadingScore(data.report.reading_score);
      setListeningScore(data.report.listening_score)
    } catch (error) {
      console.log("error is:", error.message);
    }
  }

  useEffect(() => {
    async function fetchGrade() {
      await getCoreGrade();
    }

    fetchGrade();
  }, []);

  return { finalGrade, score, grammarScore, vocScore, readingScore, listeningScore };
}

export default useCoreReport;