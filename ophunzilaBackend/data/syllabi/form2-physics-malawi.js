const form2PhysicsMalawi = {
  levelName: "Form 2",
  course: {
    title: "Physics",
    description: "A comprehensive Form 2 Physics course covering mechanics, energy, and electricity.",
    isPublished: true,
    lessons: [
      {
        title: "Forces and Motion",
        description: "Understanding Newton's laws of motion and their applications.",
        topics: [
          {
            title: "Newton's First Law",
            subtopics: [
              {
                title: "Inertia",
                blocks: [
                  "An object at rest stays at rest, and an object in motion stays in motion with the same speed and in the same direction unless acted upon by an unbalanced force.",
                  "This property of matter is known as inertia. Mass is a measure of an object's inertia."
                ]
              }
            ]
          },
          {
            title: "Newton's Second Law",
            subtopics: [
              {
                title: "Force, Mass, and Acceleration",
                blocks: [
                  "The acceleration of an object depends on the mass of the object and the amount of force applied.",
                  "This is described by the equation F = ma (Force equals mass times acceleration)."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Work, Energy, and Power",
        description: "Exploring different forms of energy and how work is done.",
        topics: [
          {
            title: "Kinetic and Potential Energy",
            subtopics: [
              {
                title: "Energy Transformations",
                blocks: [
                  "Kinetic energy is the energy of motion (KE = 1/2 mv^2).",
                  "Potential energy is stored energy based on position, such as gravitational potential energy (PE = mgh).",
                  "The principle of conservation of energy states that energy cannot be created or destroyed, only transformed from one form to another."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Current Electricity",
        description: "Introduction to electric circuits, voltage, current, and resistance.",
        topics: [
          {
            title: "Ohm's Law",
            subtopics: [
              {
                title: "Voltage, Current, and Resistance",
                blocks: [
                  "Current (I) is the rate of flow of electric charge, measured in Amperes (A).",
                  "Voltage (V) is the electrical pressure that drives the current, measured in Volts (V).",
                  "Resistance (R) is the opposition to current flow, measured in Ohms.",
                  "Ohm's Law states that V = I * R."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form2PhysicsMalawi;
