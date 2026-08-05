const form4HistoryMalawi = {
  levelName: "Form 4",
  course: {
    title: "History",
    description: "A Form 4 History course covering post-colonial Africa, the Cold War, and modern Malawian history.",
    isPublished: true,
    lessons: [
      {
        title: "Post-Colonial Africa",
        description: "Challenges and developments in African nations after independence.",
        topics: [
          {
            title: "Nation Building",
            subtopics: [
              {
                title: "Political and Economic Challenges",
                blocks: [
                  "Many newly independent African nations faced challenges like ethnic divisions, lack of infrastructure, and political instability.",
                  "Economic reliance on single cash crops made economies vulnerable to global market fluctuations.",
                  "The rise of one-party states and military coups were common political developments in the decades following independence."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "The Cold War",
        description: "The global ideological struggle and its impact on Africa.",
        topics: [
          {
            title: "Proxy Wars in Africa",
            subtopics: [
              {
                title: "Impact of Superpower Rivalry",
                blocks: [
                  "The Cold War was a period of geopolitical tension between the USA and the Soviet Union.",
                  "Africa became a battleground for proxy wars, such as in Angola and Mozambique, where superpowers supported opposing factions.",
                  "This rivalry often fueled conflicts and delayed development in the affected regions."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Modern Malawi History",
        description: "Malawi's political transition from a one-party state to a multi-party democracy.",
        topics: [
          {
            title: "Transition to Democracy",
            subtopics: [
              {
                title: "The 1993 Referendum",
                blocks: [
                  "Dr. Hastings Kamuzu Banda ruled Malawi as a one-party state for three decades.",
                  "Internal pressure from groups like the Catholic Bishops (Pastoral Letter of 1992) and external donor pressure led to calls for change.",
                  "In 1993, a national referendum overwhelmingly voted for a return to a multi-party system, leading to democratic elections in 1994."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form4HistoryMalawi;
