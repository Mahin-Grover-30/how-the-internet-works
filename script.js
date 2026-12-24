// Internet Explainer
// Interactive simulation and knowledge quiz

const websiteInput = document.getElementById("website");
const startButton = document.getElementById("start-button");
const resetButton = document.getElementById("reset-button");
const simulationMessage = document.getElementById("simulation-message");

const stages = document.querySelectorAll(".journey-stage");

let simulationRunning = false;
let simulationVersion = 0;


// Each stage represents one part of loading a website.

const journey = [
  {
    title: "Your browser",
    description: "Your browser is preparing a request.",
    message: "Your browser is getting ready to contact the website."
  },
  {
    title: "DNS lookup",
    description: "The domain name is being matched to an IP address.",
    message: "DNS helps your browser find the server's IP address."
  },
  {
    title: "Web server",
    description: "A request is sent to the website's server.",
    message: "The server receives your request and prepares a response."
  },
  {
    title: "Data packets",
    description: "The website's information travels across the network.",
    message: "The information is sent back in smaller pieces called packets."
  },
  {
    title: "Website loaded",
    description: "Your browser puts the received information together.",
    message: "The browser processes the files and displays the website."
  }
];


function updateStage(index, status) {
  const stage = stages[index];

  if (!stage) return;

  const statusText = stage.querySelector(".stage-status");
  const description = stage.querySelector("p");

  stage.classList.remove("active", "complete");

  if (status === "active") {
    stage.classList.add("active");
    statusText.textContent = "IN PROGRESS";
  }

  if (status === "complete") {
    stage.classList.add("complete");
    statusText.textContent = "COMPLETE";
  }

  if (status === "waiting") {
    statusText.textContent = "WAITING";
    description.textContent = journey[index].description;
  }
}


function resetSimulation() {
  // Changing the version cancels any simulation already running.
  simulationVersion++;
  simulationRunning = false;

  stages.forEach((stage, index) => {
    updateStage(index, "waiting");
  });

  startButton.disabled = false;
  startButton.textContent = "Go →";

  simulationMessage.textContent =
    "Enter a website address to begin.";
}


function pause(milliseconds) {
  return new Promise(resolve => {
    setTimeout(resolve, milliseconds);
  });
}


function isValidWebsite(value) {
  let address = value.trim();

  if (!address) return false;

  // Allow users to enter example.com or a complete URL.
  if (!/^https?:\/\//i.test(address)) {
    address = "https://" + address;
  }

  try {
    const parsedAddress = new URL(address);

    return (
      parsedAddress.hostname.includes(".") &&
      !parsedAddress.hostname.startsWith(".") &&
      !parsedAddress.hostname.endsWith(".")
    );
  } catch {
    return false;
  }
}


async function startSimulation() {
  if (simulationRunning) return;

  const address = websiteInput.value.trim();

  if (!isValidWebsite(address)) {
    simulationMessage.textContent =
      "Please enter a valid website address, such as example.com.";

    websiteInput.focus();
    return;
  }

  resetSimulation();

  simulationRunning = true;
  startButton.disabled = true;
  startButton.textContent = "Running...";

  const currentVersion = simulationVersion;

  for (let i = 0; i < journey.length; i++) {
    if (currentVersion !== simulationVersion) return;

    updateStage(i, "active");

    simulationMessage.textContent = journey[i].message;

    await pause(1200);

    if (currentVersion !== simulationVersion) return;

    updateStage(i, "complete");
  }

  if (currentVersion === simulationVersion) {
    simulationMessage.textContent =
      `Finished! Your browser has completed the simulated journey for ${address}.`;

    simulationRunning = false;
    startButton.disabled = false;
    startButton.textContent = "Go again →";
  }
}


startButton.addEventListener("click", startSimulation);

resetButton.addEventListener("click", resetSimulation);

websiteInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    startSimulation();
  }
});


// ----------------------------------
// QUIZ
// ----------------------------------

const questions = [
  {
    question: "What does DNS do?",
    answers: [
      "Stores website pictures",
      "Matches domain names with IP addresses",
      "Creates internet connections",
      "Protects your keyboard"
    ],
    correct: 1,
    explanation:
      "DNS helps translate a website name into an IP address that computers can use."
  },

  {
    question: "What is an IP address?",
    answers: [
      "A type of browser",
      "A website password",
      "An address used to identify a device on a network",
      "A computer screen"
    ],
    correct: 2,
    explanation:
      "An IP address helps identify devices so information can reach the right destination."
  },

  {
    question: "What does a web server do?",
    answers: [
      "Responds to requests for website content",
      "Connects your mouse",
      "Creates Wi-Fi signals",
      "Stores your browser history"
    ],
    correct: 0,
    explanation:
      "A web server receives requests and sends back the files or information needed."
  },

  {
    question: "Why is information split into data packets?",
    answers: [
      "To make websites look colourful",
      "To reduce the size of a computer",
      "To make internet passwords stronger",
      "To send information in manageable pieces"
    ],
    correct: 3,
    explanation:
      "Packets divide information into smaller pieces that can travel across networks."
  },

  {
    question: "What happens after your browser receives website files?",
    answers: [
      "It deletes the files",
      "It processes them and displays the page",
      "It shuts down the internet",
      "It sends everything to DNS"
    ],
    correct: 1,
    explanation:
      "Your browser processes the received files and displays the website on your screen."
  }
];


const questionCount = document.getElementById("question-count");
const scoreDisplay = document.getElementById("score-display");
const questionTitle = document.getElementById("question");
const answerContainer = document.getElementById("answers");
const feedback = document.getElementById("quiz-feedback");
const nextButton = document.getElementById("next-button");
const progressBar = document.getElementById("quiz-progress");

let currentQuestion = 0;
let score = 0;
let answered = false;


function loadQuestion() {
  const current = questions[currentQuestion];

  answered = false;

  questionCount.textContent =
    `QUESTION ${currentQuestion + 1} OF ${questions.length}`;

  scoreDisplay.textContent = `SCORE: ${score}`;

  questionTitle.textContent = current.question;

  feedback.textContent = "";

  nextButton.disabled = true;
  nextButton.textContent = "Next question →";

  progressBar.style.width =
    `${(currentQuestion / questions.length) * 100}%`;

  answerContainer.innerHTML = "";

  current.answers.forEach((answer, index) => {
    const option = document.createElement("button");

    option.type = "button";
    option.className = "answer-option";
    option.textContent = answer;

    option.addEventListener("click", () => {
      chooseAnswer(index);
    });

    answerContainer.appendChild(option);
  });
}


function chooseAnswer(selectedIndex) {
  if (answered) return;

  answered = true;

  const current = questions[currentQuestion];
  const options = answerContainer.querySelectorAll(".answer-option");

  options.forEach((option, index) => {
    option.disabled = true;

    if (index === current.correct) {
      option.classList.add("correct");
    }

    if (index === selectedIndex && index !== current.correct) {
      option.classList.add("wrong");
    }
  });

  if (selectedIndex === current.correct) {
    score++;

    feedback.textContent =
      "Correct! " + current.explanation;
  } else {
    feedback.textContent =
      "Not quite. " + current.explanation;
  }

  scoreDisplay.textContent = `SCORE: ${score}`;

  progressBar.style.width =
    `${((currentQuestion + 1) / questions.length) * 100}%`;

  nextButton.disabled = false;

  if (currentQuestion === questions.length - 1) {
    nextButton.textContent = "See your results →";
  }
}


function showResults() {
  questionCount.textContent = "QUIZ COMPLETED";

  questionTitle.textContent = "That's the end of the quiz.";

  answerContainer.innerHTML = "";

  progressBar.style.width = "100%";

  const result = document.createElement("p");

  result.textContent = `You scored ${score} out of ${questions.length}.`;

  result.style.fontSize = "20px";
  result.style.marginTop = "15px";

  answerContainer.appendChild(result);

  let resultMessage;

  if (score === 5) {
    resultMessage = "Perfect score. You've understood the whole journey!";
  } else if (score >= 3) {
    resultMessage = "Good work! You have a solid understanding of the internet.";
  } else {
    resultMessage = "Keep exploring. There's more to learn about how the internet works.";
  }

  feedback.textContent = resultMessage;

  nextButton.disabled = false;
  nextButton.textContent = "Try again ↻";
}


function nextQuestion() {
  if (!answered && currentQuestion < questions.length) return;

  if (currentQuestion === questions.length - 1) {
    if (questionCount.textContent === "QUIZ COMPLETED") {
      restartQuiz();
    } else {
      showResults();
    }

    return;
  }

  currentQuestion++;
  loadQuestion();
}


function restartQuiz() {
  currentQuestion = 0;
  score = 0;
  answered = false;

  loadQuestion();
}


nextButton.addEventListener("click", nextQuestion);


// Start everything in its initial state.

resetSimulation();
loadQuestion();