const form1EnglishMalawi = {
  levelName: "Form 1",
  course: {
    title: "English",
    description:
      "A Form 1 English course for Malawian secondary students, covering grammar, reading comprehension, writing skills, and literature.",
    isPublished: true,
    lessons: [
      {
        title: "Grammar Basics",
        description: "Understanding parts of speech and basic sentence structure.",
        topics: [
          {
            title: "Parts of Speech",
            subtopics: [
              {
                title: "Nouns and Pronouns",
                blocks: [
                  "Nouns are naming words used for people, places, and things.",
                  "Pronouns are used in place of nouns to avoid repetition."
                ]
              },
              {
                title: "Verbs and Adjectives",
                blocks: [
                  "Verbs denote action, state, or occurrence.",
                  "Adjectives describe or modify nouns."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Reading and Comprehension",
        description: "Developing skills to read and understand different types of texts.",
        topics: [
          {
            title: "Reading Strategies",
            subtopics: [
              {
                title: "Skimming and Scanning",
                blocks: [
                  "Skimming is reading quickly to get the main idea of a text.",
                  "Scanning is reading to find specific information."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Writing Skills",
        description: "Learning to write clear and structured paragraphs.",
        topics: [
          {
            title: "Paragraph Writing",
            subtopics: [
              {
                title: "Topic Sentences",
                blocks: [
                  "A topic sentence introduces the main idea of a paragraph.",
                  "Supporting sentences provide details and examples."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form1EnglishMalawi;
