const form1MathematicsMalawi = {
  levelName: "Form 1",
  course: {
    title: "Mathematics",
    description:
      "A Form 1 mathematics course for Malawian secondary students, covering numbers, algebra, geometry, statistics, and basic problem solving.",
    isPublished: true,
    lessons: [
      {
        title: "Numbers and Operations",
        description: "Understanding integers, fractions, decimals, and basic operations.",
        topics: [
          {
            title: "Integers",
            subtopics: [
              {
                title: "Introduction to Integers",
                blocks: [
                  "Integers include positive numbers, negative numbers, and zero.",
                  "They are used to represent quantities like temperature, altitude, and financial balances."
                ]
              },
              {
                title: "Operations on Integers",
                blocks: [
                  "Addition, subtraction, multiplication, and division of integers follow specific rules based on their signs.",
                  "Mastering these operations is fundamental to algebra."
                ]
              }
            ]
          },
          {
            title: "Fractions and Decimals",
            subtopics: [
              {
                title: "Working with Fractions",
                blocks: [
                  "Fractions represent parts of a whole.",
                  "Operations include finding common denominators for addition and subtraction, and multiplying straight across."
                ]
              },
              {
                title: "Decimals and Percentages",
                blocks: [
                  "Decimals and percentages are other ways to represent fractional quantities.",
                  "Converting between fractions, decimals, and percentages is a key skill."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Algebraic Expressions",
        description: "Introduction to variables, terms, and algebraic equations.",
        topics: [
          {
            title: "Introduction to Algebra",
            subtopics: [
              {
                title: "Variables and Constants",
                blocks: [
                  "Variables are letters used to represent unknown numbers.",
                  "Constants are fixed numbers."
                ]
              },
              {
                title: "Simplifying Expressions",
                blocks: [
                  "Like terms can be grouped and combined to simplify expressions.",
                  "This prepares students for solving equations."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Geometry",
        description: "Exploring points, lines, angles, and basic shapes.",
        topics: [
          {
            title: "Angles and Lines",
            subtopics: [
              {
                title: "Types of Angles",
                blocks: [
                  "Angles can be acute, right, obtuse, straight, or reflex depending on their measure.",
                  "Understanding angle properties helps in solving geometric problems."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form1MathematicsMalawi;
