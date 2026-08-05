const form3MathematicsMalawi = {
  levelName: "Form 3",
  course: {
    title: "Mathematics",
    description: "A comprehensive Form 3 mathematics course for Malawian secondary students, covering quadratic equations, coordinate geometry, and trigonometry.",
    isPublished: true,
    lessons: [
      {
        title: "Quadratic Equations",
        description: "Solving quadratic equations using various methods.",
        topics: [
          {
            title: "Methods of Solving Quadratics",
            subtopics: [
              {
                title: "Factorization and Formula Method",
                blocks: [
                  "A quadratic equation is in the form ax^2 + bx + c = 0.",
                  "Factorization involves finding two numbers that multiply to ac and add to b.",
                  "The quadratic formula, x = [-b ± sqrt(b^2 - 4ac)] / 2a, can solve any quadratic equation.",
                  "The discriminant (b^2 - 4ac) determines the nature of the roots (real, repeated, or complex)."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Coordinate Geometry",
        description: "Understanding points, lines, and equations on the Cartesian plane.",
        topics: [
          {
            title: "Linear Equations",
            subtopics: [
              {
                title: "Gradient and Equation of a Line",
                blocks: [
                  "The gradient (m) of a line between two points is the change in y divided by the change in x.",
                  "The equation of a straight line is y = mx + c, where c is the y-intercept.",
                  "Parallel lines have the same gradient, while perpendicular lines have gradients that multiply to -1."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Trigonometry",
        description: "Study of relationships between angles and sides of triangles.",
        topics: [
          {
            title: "Trigonometric Ratios",
            subtopics: [
              {
                title: "Sine, Cosine, and Tangent",
                blocks: [
                  "In a right-angled triangle, SOH CAH TOA is used to remember the ratios.",
                  "Sine = Opposite / Hypotenuse.",
                  "Cosine = Adjacent / Hypotenuse.",
                  "Tangent = Opposite / Adjacent.",
                  "These ratios can be used to find missing side lengths or angles."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form3MathematicsMalawi;
