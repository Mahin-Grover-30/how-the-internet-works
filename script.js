// The simulation is deliberately local: it demonstrates the steps without making a real request.
const sendButton = document.querySelector("#send");
const siteInput = document.querySelector("#site");
const result = document.querySelector("#result");
const routeSteps = [...document.querySelectorAll(".route > div")];
let simulationTimer = null;

function cleanWebsiteName(value) {
  let name = value.trim();
  name = name.replace(/^https?:\/\//i, "");
  name = name.split("/")[0].split("?")[0].split("#")[0];
  return name;
}

function runSimulation() {
  const website = cleanWebsiteName(siteInput.value);
  if (!website) {
    result.textContent = "Type a website name first.";
    siteInput.focus();
    return;
  }

  clearInterval(simulationTimer);
  sendButton.disabled = true;
  sendButton.textContent = "Sending…";
  routeSteps.forEach((step) => step.classList.remove("active", "done"));

  const stages = [
    `Your browser prepares a request for ${website}.`,
    `DNS looks up the IP address linked to ${website}.`,
    "The website's server receives the request and sends back the page files.",
    "The data packets arrive. Your browser puts the page together. Done!"
  ];

  let currentStage = 0;
  result.textContent = stages[currentStage];
  routeSteps[currentStage].classList.add("active");

  simulationTimer = setInterval(() => {
    routeSteps[currentStage].classList.remove("active");
    routeSteps[currentStage].classList.add("done");
    currentStage += 1;

    if (currentStage >= stages.length) {
      clearInterval(simulationTimer);
      sendButton.disabled = false;
      sendButton.textContent = "Go again";
      return;
    }

    result.textContent = stages[currentStage];
    routeSteps[currentStage].classList.add("active");
  }, 1100);
}

sendButton.addEventListener("click", runSimulation);
siteInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") runSimulation();
});

const questions = [
  {
    question: "What does DNS help your device find?",
    answers: ["The website's IP address", "The colour of your screen", "Your Wi-Fi password"],
    correct: 0,
    explanation: "DNS matches a readable website name with the IP address computers use to locate it."
  },
  {
    question: "What is a URL?",
    answers: ["A website's address", "A type of computer cable", "A small piece of data"],
    correct: 0,
    explanation: "A URL is the address your browser uses to locate a page or resource."
  },
  {
    question: "What does a web server do?",
    answers: ["Stores or sends website resources", "Translates every language", "Makes your Wi-Fi signal stronger"],
    correct: 0,
    explanation: "A web server responds to requests by providing resources such as HTML, images and other files."
  },
  {
    question: "What are data packets?",
    answers: ["Small chunks of data sent across a network", "Passwords saved in a browser", "The physical buttons on a router"],
    correct: 0,
    explanation: "Network data is split into packets that travel across networks and are reassembled at the destination."
  },
  {
    question: "What does your browser do with the files it receives?",
    answers: ["Uses them to display the web page", "Turns them into a Wi-Fi password", "Sends them straight to DNS"],
    correct: 0,
    explanation: "The browser interprets the received resources and displays the page on your screen."
  }
];

const questionLabel = document.querySelector("#quiz-question");
const answerArea = document.querySelector("#quiz-answers");
const feedback = document.querySelector("#feedback");
const countLabel = document.querySelector("#quiz-count");
const scoreLabel = document.querySelector("#quiz-score");
const progressBar = document.querySelector("#quiz-progress");
const nextButton = document.querySelector("#quiz-next");
let questionIndex = 0;
let score = 0;
let answered = false;

function renderQuestion() {
  const question = questions[questionIndex];
  answered = false;
  countLabel.textContent = `Question ${questionIndex + 1} of ${questions.length}`;
  scoreLabel.textContent = `Score: ${score}`;
  progressBar.style.width = `${(questionIndex / questions.length) * 100}%`;
  questionLabel.textContent = question.question;
  feedback.textContent = "";
  answerArea.replaceChildren();
  nextButton.disabled = true;
  nextButton.textContent = questionIndex === questions.length - 1 ? "See my result →" : "Next question →";

  question.answers.forEach((answer, answerIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${String.fromCharCode(65 + answerIndex)}. ${answer}`;
    button.addEventListener("click", () => chooseAnswer(answerIndex));
    answerArea.append(button);
  });
}

function chooseAnswer(selectedIndex) {
  if (answered) return;
  answered = true;
  const question = questions[questionIndex];
  const buttons = [...answerArea.querySelectorAll("button")];
  buttons.forEach((button, index) => {
    button.disabled = true;
    if (index === question.correct) button.classList.add("correct");
    else if (index === selectedIndex) button.classList.add("wrong");
  });

  if (selectedIndex === question.correct) {
    score += 1;
    feedback.textContent = `That's right! ${question.explanation}`;
  } else {
    feedback.textContent = `Not quite. ${question.explanation}`;
  }

  scoreLabel.textContent = `Score: ${score}`;
  progressBar.style.width = `${((questionIndex + 1) / questions.length) * 100}%`;
  nextButton.disabled = false;
}

function showResults() {
  countLabel.textContent = "Quiz complete";
  scoreLabel.textContent = `Final score: ${score}/${questions.length}`;
  progressBar.style.width = "100%";
  questionLabel.textContent = score === questions.length
    ? "Perfect score. You understand the basics!"
    : score >= 3
      ? "Nice work. You have the main ideas."
      : "Good start. Read through the explainer and try again.";
  answerArea.replaceChildren();
  feedback.textContent = `You got ${score} out of ${questions.length} questions right.`;
  nextButton.disabled = false;
  nextButton.textContent = "Try again ↻";
  nextButton.dataset.restart = "true";
}

nextButton.addEventListener("click", () => {
  if (nextButton.dataset.restart === "true") {
    questionIndex = 0;
    score = 0;
    delete nextButton.dataset.restart;
    renderQuestion();
    return;
  }

  if (!answered) return;
  if (questionIndex === questions.length - 1) {
    showResults();
    return;
  }

  questionIndex += 1;
  renderQuestion();
});

renderQuestion();
