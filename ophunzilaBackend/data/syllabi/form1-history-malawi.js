const form1HistoryMalawi = {
  levelName: "Form 1",
  course: {
    title: "History",
    description:
      "A Form 1 history course for Malawian secondary students, covering the basics of historical study, early human development, and the history of Malawi.",
    isPublished: true,
    lessons: [
      {
        title: "Introduction to History",
        description: "Understanding what history is and how we study the past.",
        topics: [
          {
            title: "Meaning and Sources of History",
            subtopics: [
              {
                title: "What is History?",
                blocks: [
                  "History is the study of past events, particularly in human affairs.",
                  "It helps us understand how the present world came to be."
                ]
              },
              {
                title: "Sources of History",
                blocks: [
                  "Historians use oral traditions, written records, and archaeology to learn about the past.",
                  "Each source has its strengths and weaknesses."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Early Human Development",
        description: "Tracing the origins of humanity.",
        topics: [
          {
            title: "Evolution and Early Societies",
            subtopics: [
              {
                title: "The Stone Age",
                blocks: [
                  "The Stone Age is divided into the Old, Middle, and New Stone Ages.",
                  "During this time, humans developed basic tools and discovered fire."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form1HistoryMalawi;
