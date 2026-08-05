const form3EnglishMalawi = {
  levelName: "Form 3",
  course: {
    title: "English",
    description: "A comprehensive Form 3 English course focusing on advanced grammar, essay writing, and literary analysis.",
    isPublished: true,
    lessons: [
      {
        title: "Advanced Grammar",
        description: "Mastering reported speech, conditional clauses, and complex sentence structures.",
        topics: [
          {
            title: "Direct and Indirect Speech",
            subtopics: [
              {
                title: "Rules of Conversion",
                blocks: [
                  "Direct speech quotes the exact words spoken, enclosed in quotation marks.",
                  "Indirect (reported) speech expresses what was said without using the exact words.",
                  "When converting from direct to indirect speech, you often need to change pronouns, tenses, and time/place references.",
                  "For example, 'I am going now,' she said becomes She said that she was going then."
                ]
              }
            ]
          },
          {
            title: "Conditional Clauses",
            subtopics: [
              {
                title: "Types of Conditionals",
                blocks: [
                  "Conditionals express a condition and its result, usually using 'if'.",
                  "Type 1 (Real): Likely situations in the present/future (If it rains, I will stay home).",
                  "Type 2 (Unreal): Unlikely or hypothetical situations (If I won the lottery, I would buy a car).",
                  "Type 3 (Past Unreal): Impossible past situations (If I had studied, I would have passed)."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Essay Writing",
        description: "Developing skills for argumentative, descriptive, and narrative essays.",
        topics: [
          {
            title: "Argumentative Essays",
            subtopics: [
              {
                title: "Structure and Persuasion",
                blocks: [
                  "An argumentative essay presents a clear thesis and defends it with logical evidence.",
                  "It must acknowledge opposing views (counterarguments) and refute them.",
                  "Use transitional words like 'furthermore', 'however', and 'consequently' to build a coherent argument."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Literature Analysis",
        description: "Introduction to analyzing themes, characters, and literary devices in prose and poetry.",
        topics: [
          {
            title: "Elements of Literature",
            subtopics: [
              {
                title: "Theme and Characterization",
                blocks: [
                  "A theme is the central message or underlying meaning of a literary work.",
                  "Characterization is how an author reveals a character's personality, either directly or indirectly through their actions and dialogue.",
                  "Figures of speech, such as metaphors, similes, and personification, enhance the imagery and emotional impact of a text."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form3EnglishMalawi;
