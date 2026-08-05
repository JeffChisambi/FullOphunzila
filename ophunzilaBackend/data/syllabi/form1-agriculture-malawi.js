const form1AgricultureMalawi = {
  levelName: "Form 1",
  course: {
    title: "Agriculture",
    description:
      "A Form 1 agriculture course for Malawian secondary students, covering crop production, livestock, soils, and farm tools.",
    isPublished: true,
    lessons: [
      {
        title: "Introduction to Agriculture",
        description: "Understanding the importance of agriculture to the economy and society.",
        topics: [
          {
            title: "Importance of Agriculture",
            subtopics: [
              {
                title: "Food Security and Economy",
                blocks: [
                  "Agriculture provides food for the population and raw materials for industries.",
                  "It is a major source of income and employment in Malawi."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Soil Science",
        description: "Learning about soil composition, types, and fertility.",
        topics: [
          {
            title: "Soil Composition and Types",
            subtopics: [
              {
                title: "Components of Soil",
                blocks: [
                  "Soil is composed of mineral matter, organic matter, air, and water.",
                  "Healthy soil is necessary for crop production."
                ]
              },
              {
                title: "Types of Soil",
                blocks: [
                  "Main soil types include sandy, clay, and loamy soils.",
                  "Loamy soil is generally best for growing most crops."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Farm Tools and Machinery",
        description: "Identifying and using basic farm tools safely.",
        topics: [
          {
            title: "Basic Farm Tools",
            subtopics: [
              {
                title: "Hand Tools",
                blocks: [
                  "Common hand tools include the hoe, panga knife, slasher, and watering can.",
                  "Proper maintenance of these tools ensures they last longer."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form1AgricultureMalawi;
