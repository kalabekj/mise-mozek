import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validateQuestion, validateQuestions } from "../src/js/questionEngine.js";
import { adaptQuestionsForGrade, expandQuestionsForAllGrades } from "../src/js/questionEngine.js";

test("Digital Fortress has at least five questions per mission", () => {
  const questions = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
  const missions = [...new Set(questions.filter(q => q.world === "digital-fortress").map(q => q.mission))];
  for (const mission of missions) {
    assert.ok(questions.filter(q => q.mission === mission).length >= 5);
  }
});

test("question IDs are unique", () => {
  const questions = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
  const ids = questions.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("invalid question is rejected", () => {
  const errors = validateQuestion({ id: "BROKEN" });
  assert.ok(errors.length > 0);
});

test("duplicate and identical question IDs are rejected", () => {
  const questions = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
  const duplicated = [questions[0], { ...questions[0] }];
  const errors = validateQuestions(duplicated);
  assert.ok(errors.some(error => error.includes("Duplicitní ID otázky")));
});

test("question validation catches unknown types and bad correct-answer references", () => {
  const questions = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
  const invalidType = validateQuestion({ ...questions[0], type: "unknown" });
  assert.ok(invalidType.some(error => error.includes("Neznámý typ")));
  const invalidReference = validateQuestion({ ...questions[0], correctAnswers: ["NOT-AN-ANSWER"] });
  assert.ok(invalidReference.some(error => error.includes("neexistující možnost")));
});

test("every grade receives a distinct question set", () => {
  const questions = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
  for (let grade = 3; grade <= 9; grade += 1) {
    const adapted = adaptQuestionsForGrade(questions, grade);
    assert.ok(adapted.length >= 5);
    assert.ok(adapted.every(question => question.grade === grade));
    assert.ok(adapted.every(question =>
      question.id.includes(`G${grade}`) ||
      question.id.includes(`GRADE-`) ||
      grade === 7
    ));
  }
});

test("different grades receive unique question IDs", () => {
  const questions = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
  const grades = [3, 4, 5, 6, 7, 8, 9].map(grade =>
    adaptQuestionsForGrade(questions, grade).map(question => question.id)
  );
  for (let index = 0; index < grades.length; index += 1) {
    for (let other = index + 1; other < grades.length; other += 1) {
      assert.equal(grades[index].every(id => grades[other].includes(id)), false);
    }
  }
});

test("grade sets include additional fitting cyber questions", () => {
  const questions = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
  for (let grade = 3; grade <= 9; grade += 1) {
    const adapted = adaptQuestionsForGrade(questions, grade);
    assert.ok(adapted.some(question => question.id === `GRADE-PHISH-${grade}`));
    assert.ok(adapted.some(question => question.id === `GRADE-PASS-${grade}`));
    assert.ok(adapted.some(question => question.id === `GRADE-NET-${grade}`));
  }
});

test("teacher question bank contains every grade 3 through 9", () => {
  const questions = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
  const bank = expandQuestionsForAllGrades(questions);
  for (let grade = 3; grade <= 9; grade += 1) {
    assert.ok(bank.some(question => question.grade === grade));
  }
  assert.ok(new Set(bank.map(question => question.id)).size === bank.length);
});

test("a single saved grade is expanded for the teacher bank", () => {
  const questions = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
  const gradeSixOnly = adaptQuestionsForGrade(questions, 6);
  const bank = expandQuestionsForAllGrades(gradeSixOnly);
  for (let grade = 3; grade <= 9; grade += 1) {
    assert.ok(bank.some(question => question.grade === grade));
  }
});

test("matching and classification questions are valid", () => {
  const base = {
    id: "NEW-TYPE", world: "digital-fortress", mission: "network-defense",
    grade: 7, difficulty: 2, title: "Interaktivní typ",
    question: "Přiřaď položky", correctAnswers: ["A:X"],
    explanation: "Správné přiřazení", hint: "Porovnej dvojice",
    points: 100, timeLimit: null, skills: ["kyberbezpečnost"],
    answers: [{ id: "A", text: "Událost" }]
  };
  assert.deepEqual(validateQuestion({
    ...base, type: "matching",
    rightAnswers: [{ id: "X", text: "Reakce" }]
  }), []);
  assert.deepEqual(validateQuestion({
    ...base, type: "classification",
    categories: [{ id: "safe", text: "Bezpečné" }, { id: "risk", text: "Rizikové" }],
    correctAnswers: ["A:safe"]
  }), []);
});

test("guided rooms receive and show selected grade", () => {
  const appSource = fs.readFileSync("src/js/app.js", "utf8");
  const phishingSource = fs.readFileSync("src/components/PhishingRoom.js", "utf8");
  assert.match(appSource, /grade: state\.player\.grade/);
  assert.match(phishingSource, /Otázky pro \$\{gradeLevel\}\. ročník/);
});
