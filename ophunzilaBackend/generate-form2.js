const fs = require('fs');
const path = require('path');

const subjects = [
  "physics", "chemistry", "biology", "mathematics", 
  "geography", "english", "agriculture", "history", "chichewa"
];

subjects.forEach(subject => {
  const camelSubject = subject.charAt(0).toUpperCase() + subject.slice(1);
  const content = `const form2${camelSubject}Malawi = {
  levelName: "Form 2",
  course: {
    title: "${camelSubject}",
    description: "A Form 2 ${subject} course for Malawian secondary students.",
    isPublished: true,
    lessons: []
  }
};

module.exports = form2${camelSubject}Malawi;
`;

  const filePath = path.join(__dirname, 'data', 'syllabi', `form2-${subject}-malawi.js`);
  fs.writeFileSync(filePath, content);
  console.log('Created:', filePath);
});
