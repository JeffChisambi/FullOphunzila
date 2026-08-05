const form3PhysicsMalawi = {
  levelName: "Form 3",
  course: {
    title: "Physics",
    description: "A comprehensive Form 3 Physics course covering waves, optics, electromagnetism, and radioactivity.",
    isPublished: true,
    lessons: [
      {
        title: "Waves and Sound",
        description: "Understanding the properties of waves and how sound travels.",
        topics: [
          {
            title: "Properties of Waves",
            subtopics: [
              {
                title: "Transverse and Longitudinal Waves",
                blocks: [
                  "A wave transfers energy from one place to another without transferring matter.",
                  "In transverse waves (e.g., light, water waves), particle oscillation is perpendicular to the direction of wave travel.",
                  "In longitudinal waves (e.g., sound waves), particle oscillation is parallel to the direction of wave travel.",
                  "The wave equation relates wave speed (v), frequency (f), and wavelength (λ): v = f * λ."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Light and Optics",
        description: "Exploring reflection, refraction, and the behavior of lenses.",
        topics: [
          {
            title: "Reflection and Refraction",
            subtopics: [
              {
                title: "Laws of Reflection and Snell's Law",
                blocks: [
                  "The law of reflection states that the angle of incidence equals the angle of reflection.",
                  "Refraction is the bending of light as it passes from one medium to another of different optical density.",
                  "Snell's Law describes refraction: n1 * sin(θ1) = n2 * sin(θ2), where n is the refractive index."
                ]
              }
            ]
          },
          {
            title: "Lenses",
            subtopics: [
              {
                title: "Convex and Concave Lenses",
                blocks: [
                  "Convex (converging) lenses focus parallel rays to a single principal focus, used in magnifying glasses and correcting long-sightedness.",
                  "Concave (diverging) lenses spread out parallel rays, used for correcting short-sightedness."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Electromagnetism",
        description: "The relationship between electricity and magnetism.",
        topics: [
          {
            title: "Magnetic Fields and Motors",
            subtopics: [
              {
                title: "Electromagnets",
                blocks: [
                  "An electric current passing through a wire creates a magnetic field around it.",
                  "A coil of wire (solenoid) acts like a bar magnet when current flows through it; adding an iron core makes it a strong electromagnet.",
                  "The motor effect occurs when a current-carrying wire is placed in a magnetic field, experiencing a force that causes motion."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form3PhysicsMalawi;
