const form4AgricultureMalawi = {
  levelName: "Form 4",
  course: {
    title: "Agriculture",
    description: "An advanced Form 4 Agriculture course covering farm management, crop processing, and animal husbandry.",
    isPublished: true,
    lessons: [
      {
        title: "Farm Management and Economics",
        description: "Principles of managing a farm as a business.",
        topics: [
          {
            title: "Farm Records and Accounts",
            subtopics: [
              {
                title: "Types of Records",
                blocks: [
                  "Farm records are crucial for tracking inputs, outputs, and financial performance.",
                  "Types include production records, inventory, labor records, and financial accounts (cash book).",
                  "Good record-keeping helps farmers make informed decisions and secure loans."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Crop Processing and Storage",
        description: "Post-harvest handling of major crops.",
        topics: [
          {
            title: "Post-Harvest Management",
            subtopics: [
              {
                title: "Drying and Storage",
                blocks: [
                  "Proper drying reduces moisture content, preventing fungal growth and spoilage.",
                  "Storage structures like granaries must be well-ventilated and protected from pests.",
                  "Value addition processes, such as milling maize into flour, increase the economic value of the crop."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Advanced Animal Husbandry",
        description: "Management and breeding of livestock.",
        topics: [
          {
            title: "Livestock Breeding",
            subtopics: [
              {
                title: "Selection and Breeding Systems",
                blocks: [
                  "Selection involves choosing animals with desirable traits (e.g., high milk yield) as parents for the next generation.",
                  "Breeding systems include inbreeding (mating closely related animals) and crossbreeding (mating different breeds to achieve hybrid vigor).",
                  "Artificial insemination is a common technique used to improve herd genetics quickly."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form4AgricultureMalawi;
