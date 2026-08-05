const fs = require('fs');
const path = require('path');

const subjects = [
  "physics", "chemistry", "biology", "mathematics", 
  "geography", "english", "agriculture", "history", "chichewa"
];

const forms = [3, 4];

forms.forEach(form => {
  subjects.forEach(subject => {
    const camelSubject = subject.charAt(0).toUpperCase() + subject.slice(1);
    const content = `const form${form}${camelSubject}Malawi = {
  levelName: "Form ${form}",
  course: {
    title: "${camelSubject}",
    description: "A Form ${form} ${subject} course for Malawian secondary students.",
    isPublished: true,
    lessons: []
  }
};

module.exports = form${form}${camelSubject}Malawi;
`;

    const filePath = path.join(__dirname, 'data', 'syllabi', `form${form}-${subject}-malawi.js`);
    fs.writeFileSync(filePath, content);
    console.log('Created:', filePath);
  });
});
