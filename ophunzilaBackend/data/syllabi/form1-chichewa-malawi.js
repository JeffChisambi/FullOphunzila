const form1ChichewaMalawi = {
  levelName: "Form 1",
  course: {
    title: "Chichewa",
    description:
      "A Form 1 Chichewa course for Malawian secondary students, covering language structure, literature, and communication skills.",
    isPublished: true,
    lessons: [
      {
        title: "Kagwiritsidwe Ntchito ka Chilankhulo",
        description: "Understanding the grammar and structure of Chichewa.",
        topics: [
          {
            title: "Galamala",
            subtopics: [
              {
                title: "Magawo a Mankhani",
                blocks: [
                  "Kumvetsa maina (nouns), mneni (verbs), ndi mafotokozeri awo.",
                  "Kugwiritsa ntchito magawowa molondola polemba ndi poyankhula."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Mabuku a Nthano ndi Ndakatulo",
        description: "Exploring Chichewa literature and poetry.",
        topics: [
          {
            title: "Nthano Zosiyanasiyana",
            subtopics: [
              {
                title: "Kusanthula Nthano",
                blocks: [
                  "Kuwerenga ndi kumvetsa uthenga womwe uli m'nthano.",
                  "Kuzindikira magulu a anthu ndi zikhalidwe m'mabuku."
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = form1ChichewaMalawi;
