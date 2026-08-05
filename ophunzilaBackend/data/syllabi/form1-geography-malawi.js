const form1GeographyMalawi = {
  levelName: "Form 1",
  course: {
    title: "Geography",
    description:
      "A Form 1 geography course for Malawian secondary students, covering map work, the physical environment, weather, and climate.",
    isPublished: true,
    lessons: [
      {
        title: "Introduction to Geography",
        description: "Understanding what geography is and its importance.",
        topics: [
          {
            title: "Meaning and Scope",
            subtopics: [
              {
                title: "What is Geography?",
                blocks: [
                  "Geography is the study of the earth's surface and its environment.",
                  "It helps us understand the relationship between humans and their physical surroundings."
                ]
              },
              {
                title: "Branches of Geography",
                blocks: [
                  "The main branches are Physical Geography, Human Geography, and Practical Geography.",
                  "Each branch focuses on different aspects of our world."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Map Work",
        description: "Learning how to read and interpret maps.",
        topics: [
          {
            title: "Types of Maps",
            subtopics: [
              {
                title: "Topographical and Thematic Maps",
                blocks: [
                  "Topographical maps show physical features and human-made structures.",
                  "Thematic maps highlight specific information like climate or population."
                ]
              }
            ]
          },
          {
            title: "Map Elements",
            subtopics: [
              {
                title: "Scales and Symbols",
                blocks: [
                  "A map scale shows the relationship between distance on the map and distance on the ground.",
                  "Symbols are used to represent features on the map."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "The Solar System",
        description: "Understanding the earth's place in space.",
        topics: [
          {
            title: "Earth and its Movements",
            subtopics: [
              {
                title: "Rotation and Revolution",
                blocks: [
                  "The earth rotates on its axis causing day and night.",
                  "It revolves around the sun, which causes seasons."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form1GeographyMalawi;
