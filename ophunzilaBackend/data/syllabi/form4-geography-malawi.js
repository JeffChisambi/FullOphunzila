const form4GeographyMalawi = {
  levelName: "Form 4",
  course: {
    title: "Geography",
    description: "A Form 4 Geography course covering economic geography, environmental issues, and map reading.",
    isPublished: true,
    lessons: [
      {
        title: "Economic Geography of Malawi",
        description: "Study of agriculture, mining, and industry in Malawi.",
        topics: [
          {
            title: "Agriculture and Mining",
            subtopics: [
              {
                title: "Key Economic Sectors",
                blocks: [
                  "Agriculture is the backbone of Malawi's economy, with tobacco, tea, and sugar being major cash crops.",
                  "Subsistence farming is practiced by the majority of the population.",
                  "Mining is a growing sector, with deposits of uranium, coal, and limestone."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Environmental Issues",
        description: "Understanding global and local environmental challenges.",
        topics: [
          {
            title: "Climate Change and Deforestation",
            subtopics: [
              {
                title: "Causes and Mitigation",
                blocks: [
                  "Deforestation in Malawi is primarily driven by the need for firewood, charcoal, and agricultural land expansion.",
                  "It leads to soil erosion, loss of biodiversity, and altered rainfall patterns.",
                  "Mitigation strategies include afforestation, promoting alternative energy sources, and sustainable land management."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Practical Geography",
        description: "Advanced map reading and interpretation skills.",
        topics: [
          {
            title: "Topographical Maps",
            subtopics: [
              {
                title: "Scale, Relief, and Drainage",
                blocks: [
                  "Understanding contour lines is crucial for determining the relief (height and shape) of the land.",
                  "Drainage patterns (e.g., dendritic, radial) indicate the underlying rock structure and topography.",
                  "Calculating gradients and interpreting cross-sections from topographical maps."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form4GeographyMalawi;
