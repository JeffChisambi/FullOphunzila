const form4MathematicsMalawi = {
  levelName: "Form 4",
  course: {
    title: "Mathematics",
    description: "An advanced Form 4 mathematics course preparing students for the MSCE, covering vectors, advanced trigonometry, and probability.",
    isPublished: true,
    lessons: [
      {
        title: "Vectors and Matrices",
        description: "Understanding vector quantities and matrix operations.",
        topics: [
          {
            title: "Vectors",
            subtopics: [
              {
                title: "Vector Operations",
                blocks: [
                  "A vector has both magnitude and direction, often represented as a column matrix or with i and j components.",
                  "To add vectors, add their corresponding components.",
                  "The magnitude of a vector (x, y) is calculated using Pythagoras' theorem: sqrt(x^2 + y^2)."
                ]
              }
            ]
          },
          {
            title: "Matrices",
            subtopics: [
              {
                title: "Matrix Multiplication and Determinants",
                blocks: [
                  "Matrices can be multiplied if the number of columns in the first matrix equals the number of rows in the second.",
                  "The determinant of a 2x2 matrix [[a, b], [c, d]] is ad - bc.",
                  "If the determinant is zero, the matrix is singular and has no inverse."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Advanced Trigonometry",
        description: "Solving non-right-angled triangles and 3D problems.",
        topics: [
          {
            title: "Sine and Cosine Rules",
            subtopics: [
              {
                title: "Applying the Rules",
                blocks: [
                  "The Sine Rule: a/sinA = b/sinB = c/sinC, used when you know two angles and a side, or two sides and a non-included angle.",
                  "The Cosine Rule: a^2 = b^2 + c^2 - 2bc*cosA, used when you know three sides, or two sides and the included angle.",
                  "The area of a triangle can be found using Area = 1/2 * a * b * sinC."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Probability",
        description: "Calculating the likelihood of events occurring.",
        topics: [
          {
            title: "Probability of Events",
            subtopics: [
              {
                title: "Mutually Exclusive and Independent Events",
                blocks: [
                  "Probability is the measure of how likely an event is to occur, ranging from 0 (impossible) to 1 (certain).",
                  "For mutually exclusive events (cannot happen at the same time), P(A or B) = P(A) + P(B).",
                  "For independent events (one does not affect the other), P(A and B) = P(A) * P(B).",
                  "Tree diagrams are useful for visualizing and calculating probabilities of multiple events."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form4MathematicsMalawi;
