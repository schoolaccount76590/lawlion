const tiers = [
  { name: 'Docket Rookie', points: 10 },
  { name: 'Brief Builder', points: 25 },
  { name: 'Courtroom Counsel', points: 45 },
  { name: 'Circuit Scholar', points: 65 },
  { name: 'High Court Sage', points: 85 },
  { name: 'One in a Lawlion', points: 100 }
];

const questions = [
  {
    category: 'CONSTITUTION · AMENDMENTS',
    prompt: 'Which amendment protects people from unreasonable searches and seizures?',
    answers: [{ aliases: ['fourth amendment', 'the fourth amendment', 'fourth', 'amendment four', 'amendment iv', '4th amendment'], tier: 0 }],
    explanation: 'The Fourth Amendment protects people against unreasonable searches and seizures and sets requirements for warrants.',
    source: 'Constitution Annotated · Amendment IV', url: 'https://constitution.congress.gov/constitution/amendment-4/'
  },
  {
    category: 'CONSTITUTION · CONGRESS',
    prompt: 'What constitutional clause gives Congress power over commerce among the states?',
    answers: [{ aliases: ['commerce clause', 'the commerce clause', 'interstate commerce clause'], tier: 1 }],
    explanation: 'The Commerce Clause appears in Article I, Section 8, Clause 3.',
    source: 'Constitution Annotated · Commerce Clause', url: 'https://constitution.congress.gov/browse/article-1/section-8/clause-3/'
  },
  {
    category: 'CONSTITUTION · AMENDMENTS',
    prompt: 'Which amendment guarantees a jury trial in federal criminal prosecutions?',
    answers: [{ aliases: ['sixth amendment', 'the sixth amendment', 'sixth', 'amendment vi', 'amendment six', '6th amendment'], tier: 2 }],
    explanation: 'The Sixth Amendment includes the right to a speedy and public trial by an impartial jury in criminal prosecutions.',
    source: 'Constitution Annotated · Amendment VI', url: 'https://constitution.congress.gov/constitution/amendment-6/'
  },
  {
    category: 'FEDERAL COURTS · PRECEDENT',
    prompt: 'Which 1803 Supreme Court case is commonly associated with establishing judicial review of federal laws?',
    answers: [{ aliases: ['marbury v madison', 'marbury v. madison', 'marbury versus madison', 'marbury'], tier: 3 }],
    explanation: 'Marbury v. Madison is the landmark decision associated with the Supreme Court’s power of judicial review.',
    source: 'Constitution Annotated · Marbury v. Madison', url: 'https://constitution.congress.gov/browse/essay/artIII-S1-8-2/ALDE_00013500/'
  },
  {
    category: 'FEDERAL LAW · COURTS',
    prompt: 'What is the name of the writ used to challenge unlawful detention?',
    answers: [{ aliases: ['habeas corpus', 'writ of habeas corpus', 'the writ of habeas corpus'], tier: 4 }],
    explanation: 'Habeas corpus is a judicial proceeding used to test the legality of a person’s detention.',
    source: 'U.S. Code · 28 U.S.C. §§ 2241–2255', url: 'https://uscode.house.gov/view.xhtml?path=/prelim@title28/part6/chapter153&edition=prelim'
  },
  {
    category: 'ADMINISTRATIVE LAW · AGENCIES',
    prompt: 'Which federal statute generally sets procedures for agency rulemaking and adjudication?',
    answers: [{ aliases: ['administrative procedure act', 'the administrative procedure act', 'apa'], tier: 4 }],
    explanation: 'The Administrative Procedure Act (APA) establishes core procedures for many federal agency actions. Specific requirements vary by action and statute.',
    source: 'U.S. Code · 5 U.S.C. Chapter 5', url: 'https://uscode.house.gov/view.xhtml?path=/prelim@title5/part1/partI/chapter5&edition=prelim'
  },
  {
    category: 'CONSTITUTION · STATES',
    prompt: 'Which Article IV clause requires states to recognize the public acts, records, and judicial proceedings of other states?',
    answers: [{ aliases: ['full faith and credit clause', 'full faith and credit', 'the full faith and credit clause'], tier: 5 }],
    explanation: 'Article IV, Section 1 contains the Full Faith and Credit Clause. Congress may prescribe how those acts, records, and proceedings are proved and their effect.',
    source: 'Constitution Annotated · Article IV, Section 1', url: 'https://constitution.congress.gov/browse/article-4/section-1/'
  }
];

const intro = document.querySelector('#gameIntro');
const questionPanel = document.querySelector('#questionPanel');
const resultsPanel = document.querySelector('#resultsPanel');
const questionText = document.querySelector('#questionText');
const questionCount = document.querySelector('#questionCount');
const questionCategory = document.querySelector('#questionCategory');
const answerForm = document.querySelector('#answerForm');
const answerInput = document.querySelector('#answerInput');
const feedback = document.querySelector('#feedback');
const progressBar = document.querySelector('#progressBar');
const progressTrack = document.querySelector('.progress-track');
const scoreValue = document.querySelector('#scoreValue');
const gavelMarker = document.querySelector('#gavelMarker');
const tierList = document.querySelector('#tierList');
const skipButton = document.querySelector('#skipButton');

let round = [];
let questionIndex = 0;
let score = 0;
let answered = 0;
let bestScore = Number(localStorage.getItem('lawlion-best-score') || 0);

document.querySelector('#year').textContent = new Date().getFullYear();
tierList.innerHTML = [...tiers].reverse().map((tier, index) => {
  const originalIndex = tiers.length - 1 - index;
  return `<li class="tier" data-tier="${originalIndex}"><span>${tier.name}</span><span class="tier-points">${tier.points} PTS</span></li>`;
}).join('');

function normalize(value) {
  return value.toLocaleLowerCase('en-US').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function updateDescent() {
  scoreValue.textContent = score;
  const tierIndex = score === 0 ? 0 : Math.min(tiers.length - 1, tiers.findIndex((tier) => score < tier.points));
  const activeIndex = tierIndex < 0 ? tiers.length - 1 : tierIndex;
  document.querySelectorAll('.tier').forEach((item) => {
    item.classList.toggle('is-active', Number(item.dataset.tier) === activeIndex);
  });
  const meterHeight = tierList.getBoundingClientRect().height;
  const maxDepth = 7000;
  const depth = Math.min(score * 10, maxDepth);
  gavelMarker.style.transform = `translateY(${Math.max(0, (depth / maxDepth) * (meterHeight - 27))}px)`;
  gavelMarker.setAttribute('aria-label', `Gavel at ${depth.toLocaleString()} meters`);
}

function showQuestion() {
  if (questionIndex >= round.length) {
    showResults();
    return;
  }
  const question = round[questionIndex];
  questionText.textContent = question.prompt;
  questionCategory.textContent = question.category;
  questionCount.textContent = `${String(questionIndex + 1).padStart(2, '0')} / ${round.length}`;
  progressBar.style.width = `${(questionIndex / round.length) * 100}%`;
  progressTrack.setAttribute('aria-valuenow', String(questionIndex));
  feedback.hidden = true;
  feedback.className = 'feedback';
  answerInput.value = '';
  answerInput.disabled = false;
  answerForm.querySelector('button').disabled = false;
  skipButton.disabled = false;
  requestAnimationFrame(updateDescent);
  answerInput.focus({ preventScroll: true });
}

function startRound() {
  round = shuffle(questions);
  questionIndex = 0;
  score = 0;
  answered = 0;
  intro.hidden = true;
  resultsPanel.hidden = true;
  questionPanel.hidden = false;
  updateDescent();
  showQuestion();
  document.querySelector('#game').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function revealAnswer(message, isWrong = false) {
  feedback.classList.toggle('is-wrong', isWrong);
  feedback.innerHTML = message;
  feedback.hidden = false;
}

function nextQuestion() {
  questionIndex += 1;
  showQuestion();
}

function submitAnswer(event) {
  event.preventDefault();
  const guess = normalize(answerInput.value);
  if (!guess) {
    revealAnswer('Enter an answer or pass on the question.', true);
    answerInput.focus();
    return;
  }
  const question = round[questionIndex];
  const match = question.answers.find((answer) => answer.aliases.some((alias) => normalize(alias) === guess));
  if (!match) {
    revealAnswer('That answer is not on this round’s answer sheet. Try another wording, or pass to see the next question.', true);
    answerInput.focus();
    return;
  }
  const tier = tiers[match.tier];
  score += tier.points;
  answered += 1;
  answerInput.disabled = true;
  answerForm.querySelector('button').disabled = true;
  skipButton.disabled = true;
  progressBar.style.width = `${((questionIndex + 1) / round.length) * 100}%`;
  progressTrack.setAttribute('aria-valuenow', String(questionIndex + 1));
  revealAnswer(`<strong>${tier.name} · +${tier.points} points</strong><br>${question.explanation}<br><a href="${question.url}" target="_blank" rel="noopener noreferrer">${question.source} ↗</a>`);
  updateDescent();
  window.setTimeout(nextQuestion, 2100);
}

function passQuestion() {
  answered += 1;
  const question = round[questionIndex];
  const answer = question.answers[0];
  revealAnswer(`<strong>No points this time.</strong> A recognized answer: ${answer.aliases[0]}.<br><a href="${question.url}" target="_blank" rel="noopener noreferrer">${question.source} ↗</a>`, true);
  answerInput.disabled = true;
  skipButton.disabled = true;
  progressBar.style.width = `${((questionIndex + 1) / round.length) * 100}%`;
  progressTrack.setAttribute('aria-valuenow', String(questionIndex + 1));
  window.setTimeout(nextQuestion, 2100);
}

function showResults() {
  questionPanel.hidden = true;
  resultsPanel.hidden = false;
  const isBest = score > bestScore;
  if (isBest) {
    bestScore = score;
    localStorage.setItem('lawlion-best-score', String(bestScore));
  }
  const reached = [...tiers].reverse().find((tier) => score >= tier.points);
  const finalTier = reached ? reached.name : 'Docket Rookie';
  resultsPanel.innerHTML = `<p class="eyebrow">THE DOCKET IS CLOSED</p><h3>${score === 700 ? 'A record-setting round.' : 'Your case is on the record.'}</h3><div class="result-score">${score}<small> / 700 POINTS</small></div><p>${answered} of 7 questions answered · ${score * 10} meters of descent.<br>Highest tier reached: <strong>${score ? finalTier : 'No tier yet'}</strong>.</p><a class="result-source" href="#sources">Read the primary sources ↓</a><div class="results-actions"><button class="button button-dark" id="playAgain" type="button">Take another docket <span aria-hidden="true">↻</span></button><span class="result-best">${isBest && score > 0 ? 'New personal best' : `Personal best: ${bestScore}`}</span></div>`;
  document.querySelector('#playAgain').addEventListener('click', startRound);
  updateDescent();
}

document.querySelector('#startButton').addEventListener('click', startRound);
answerForm.addEventListener('submit', submitAnswer);
skipButton.addEventListener('click', passQuestion);
window.addEventListener('resize', () => requestAnimationFrame(updateDescent));
