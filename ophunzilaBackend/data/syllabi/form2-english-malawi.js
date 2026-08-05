const form2EnglishMalawi = {
  levelName: "Form 2",
  course: {
    title: "English",
    description: "A comprehensive Form 2 English course focusing on grammar, writing skills, and reading comprehension.",
    isPublished: true,
    lessons: [
      {
        title: "Grammar and Usage",
        description: "Mastering complex tenses, passive voice, and conjunctions.",
        topics: [
          {
            title: "Advanced Tenses",
            subtopics: [
              {
                title: "Present Perfect and Past Perfect",
                blocks: [
                  "The present perfect tense connects the past to the present (e.g., 'I have finished my homework').",
                  "It is formed using 'has' or 'have' + the past participle of the verb.",
                  "The past perfect tense describes an action completed before another action in the past (e.g., 'I had eaten before he arrived').",
                  "It is formed using 'had' + the past participle."
                ]
              }
            ]
          },
          {
            title: "Active and Passive Voice",
            subtopics: [
              {
                title: "Transforming Sentences",
                blocks: [
                  "In the active voice, the subject performs the action (e.g., 'The dog chased the cat').",
                  "In the passive voice, the subject receives the action (e.g., 'The cat was chased by the dog').",
                  "The passive voice is useful when the focus is on the action or when the actor is unknown."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Writing Skills",
        description: "Developing skills for various types of formal and informal writing.",
        topics: [
          {
            title: "Letter Writing",
            subtopics: [
              {
                title: "Formal Letters",
                blocks: [
                  "Formal letters are written for official purposes, such as applications, complaints, or business inquiries.",
                  "They require a strict format: sender's address, date, recipient's address, salutation, subject line, body, and formal closing (e.g., 'Yours faithfully').",
                  "The tone should be polite, concise, and professional."
                ]
              },
              {
                title: "Informal Letters",
                blocks: [
                  "Informal letters are written to friends, family, or acquaintances.",
                  "The tone is casual and conversational.",
                  "The format includes the sender's address, date, informal salutation (e.g., 'Dear John'), body, and warm closing (e.g., 'Best wishes')."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Reading Comprehension",
        description: "Improving the ability to understand and analyze written texts.",
        topics: [
          {
            title: "Analyzing Passages",
            subtopics: [
              {
                title: "Identifying the Main Idea",
                blocks: [
                  "The main idea is the central point the author is trying to make.",
                  "Look for topic sentences, usually at the beginning of paragraphs, to find the main idea.",
                  "Supporting details provide evidence or examples for the main idea."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form2EnglishMalawi;
