export async function getQuestions() {
  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/core-questions",
      {
        method: "POST",
        credentials: "include",
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch questions");
    }

    return data.exam;
  } catch (error) {
    console.log(error);
    throw error;
  }
}



export async function submitCoreTest(answers) {
  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/core-test/submit",
      {
        method:"POST",
        credentials:"include",
        headers:{
          "Content-Type":"application/json",

        },
        body:JSON.stringify({answers}),

      },
    );
    const data = await response.json();

    if(!response.ok){
      throw new Error(data.message || "Failed to submit core test");
    }
    return data;
  } catch (error) {
        console.log(error);
    throw error;
  }
}