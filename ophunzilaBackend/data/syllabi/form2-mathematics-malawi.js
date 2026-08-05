const form2MathematicsMalawi = {
  levelName: "Form 2",
  course: {
    title: "Mathematics",
    description: "A comprehensive Form 2 mathematics course for Malawian secondary students, covering algebra, geometry, statistics, and more.",
    isPublished: true,
    lessons: [
      {
        title: "Algebraic Expressions and Equations",
        description: "Deep dive into algebra, focusing on simultaneous equations and factorization.",
        topics: [
          {
            title: "Simultaneous Linear Equations",
            subtopics: [
              {
                title: "Solving by Substitution",
                blocks: [
                  "Simultaneous equations are a set of two or more equations with the same variables.",
                  "To solve by substitution, express one variable in terms of the other from one equation.",
                  "Then, substitute this expression into the second equation to find the value of one variable.",
                  "Finally, substitute the found value back into the first equation to find the second variable."
                ]
              },
              {
                title: "Solving by Elimination",
                blocks: [
                  "The elimination method involves adding or subtracting the equations to eliminate one of the variables.",
                  "You may need to multiply one or both equations by a constant so that the coefficients of one variable are equal or opposites.",
                  "Once one variable is eliminated, solve for the remaining variable and substitute it back to find the other."
                ]
              }
            ]
          },
          {
            title: "Factorisation of Quadratic Expressions",
            subtopics: [
              {
                title: "Common Factors and Grouping",
                blocks: [
                  "Factorisation is the reverse of expanding brackets.",
                  "The simplest form of factorisation is taking out the highest common factor (HCF) from all terms.",
                  "For expressions with four terms, factorisation by grouping can be used by pairing terms with common factors."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Geometry and Mensuration",
        description: "Study of properties of angles, circles, and polygons.",
        topics: [
          {
            title: "Angles and Polygons",
            subtopics: [
              {
                title: "Properties of Polygons",
                blocks: [
                  "A polygon is a closed figure with straight sides.",
                  "The sum of interior angles of an n-sided polygon is given by the formula (n - 2) * 180 degrees.",
                  "For regular polygons, all sides and interior angles are equal."
                ]
              }
            ]
          },
          {
            title: "Circles",
            subtopics: [
              {
                title: "Circumference and Area",
                blocks: [
                  "The circumference of a circle is the distance around it, calculated using C = 2 * pi * r or C = pi * d.",
                  "The area of a circle is the space enclosed within it, calculated using A = pi * r^2.",
                  "Understanding these formulas is crucial for solving real-world problems involving circular shapes."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Data and Statistics",
        description: "Introduction to data handling, representation, and measures of central tendency.",
        topics: [
          {
            title: "Measures of Central Tendency",
            subtopics: [
              {
                title: "Mean, Median, and Mode",
                blocks: [
                  "The mean is the average of a dataset, found by dividing the sum of all values by the number of values.",
                  "The median is the middle value when the data is arranged in ascending order.",
                  "The mode is the value that appears most frequently in a dataset."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form2MathematicsMalawi;
