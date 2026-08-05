const densityExperiment = require("../../../src/data/experiments/density_experiment.json");
const acidBaseExperiment = require("../../../src/data/experiments/acid_base_experiment.json");
const pendulumExperiment = require("../../../src/data/experiments/pendulum_experiment.json");
const osmosisExperiment = require("../../../src/data/experiments/osmosis_experiment.json");
const simpleCircuitExperiment = require("../../../src/data/experiments/simple_circuit_experiment.json");
const filtrationExperiment = require("../../../src/data/experiments/filtration_experiment.json");
const photosynthesisExperiment = require("../../../src/data/experiments/photosynthesis_experiment.json");

const form1ScienceContent = {
  quizzes: [
    {
      courseTitle: "Physics",
      lessonTitle: "Introduction to Physics",
      passScore: 80,
      questions: [
        {
          text: "What does physics mainly study?",
          options: ["Matter, energy, and their interactions", "Only living things", "Only chemicals in solutions", "Only the weather"],
          correctIndex: 0,
        },
        {
          text: "Which activity is part of scientific investigation?",
          options: ["Guessing without evidence", "Observing, testing, and drawing conclusions", "Memorizing only", "Ignoring results"],
          correctIndex: 1,
        },
        {
          text: "Why is laboratory safety important?",
          options: ["To make lessons longer", "To avoid thinking", "To protect learners and equipment", "To remove the need for experiments"],
          correctIndex: 2,
        },
      ],
    },
    {
      courseTitle: "Physics",
      lessonTitle: "Measurement and Units",
      passScore: 80,
      questions: [
        {
          text: "Which of these is a basic physical quantity?",
          options: ["Density", "Speed", "Length", "Pressure"],
          correctIndex: 2,
        },
        {
          text: "Which instrument is most suitable for measuring mass?",
          options: ["Stopwatch", "Balance", "Thermometer", "Metre rule"],
          correctIndex: 1,
        },
        {
          text: "Why should a scale be read at eye level?",
          options: ["To avoid parallax error", "To make the scale larger", "To change the unit", "To reduce the mass"],
          correctIndex: 0,
        },
      ],
    },
    {
      courseTitle: "Physics",
      lessonTitle: "Force, Motion and Pressure",
      passScore: 80,
      questions: [
        {
          text: "A force can be described as a:",
          options: ["Push or pull", "Type of energy only", "Measuring instrument", "Chemical reaction"],
          correctIndex: 0,
        },
        {
          text: "Speed is found by dividing:",
          options: ["Distance by time", "Time by distance", "Force by area", "Mass by volume"],
          correctIndex: 0,
        },
        {
          text: "Pressure increases when:",
          options: ["The same force acts on a larger area", "The same force acts on a smaller area", "Area increases with the same force", "No force is applied"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Physics",
      lessonTitle: "Work, Energy and Power",
      passScore: 80,
      questions: [
        {
          text: "In physics, work is done when:",
          options: ["A force causes movement", "Someone feels tired", "A machine is switched off", "An object has color"],
          correctIndex: 0,
        },
        {
          text: "Which of these is a form of energy?",
          options: ["Light", "Volume", "Area", "Distance"],
          correctIndex: 0,
        },
        {
          text: "Power tells us:",
          options: ["The total mass of an object", "The rate of doing work", "The pressure in a liquid", "The color of a material"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Physics",
      lessonTitle: "Heat and Temperature",
      passScore: 80,
      questions: [
        {
          text: "Temperature tells us how:",
          options: ["Heavy a body is", "Hot or cold a body is", "Fast light moves", "Strong a magnet is"],
          correctIndex: 1,
        },
        {
          text: "Heat moves naturally from:",
          options: ["Cold to hot", "Hot to cold", "Low pressure to high pressure only", "Anywhere without difference"],
          correctIndex: 1,
        },
        {
          text: "Which method of heat transfer does not need a medium?",
          options: ["Conduction", "Convection", "Radiation", "Evaporation"],
          correctIndex: 2,
        },
      ],
    },
    {
      courseTitle: "Physics",
      lessonTitle: "Light and Sound",
      passScore: 80,
      questions: [
        {
          text: "Light usually travels in:",
          options: ["Curved lines only", "Straight lines in a uniform medium", "Circles only", "Random paths only"],
          correctIndex: 1,
        },
        {
          text: "Sound is produced by:",
          options: ["Magnetism", "Vibrating bodies", "Cold objects", "Only electricity"],
          correctIndex: 1,
        },
        {
          text: "We see an object when:",
          options: ["It becomes heavier", "Light from it or reflected by it enters the eye", "It makes sound", "It touches the eye"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Physics",
      lessonTitle: "Electricity and Magnetism",
      passScore: 80,
      questions: [
        {
          text: "Current flows in a simple circuit when:",
          options: ["The circuit is complete", "The switch is always open", "There is no cell", "The wire is broken"],
          correctIndex: 0,
        },
        {
          text: "Unlike magnetic poles:",
          options: ["Repel", "Attract", "Disappear", "Produce heat only"],
          correctIndex: 1,
        },
        {
          text: "A rubbed comb attracting paper pieces is an example of:",
          options: ["Static electricity", "Gravity", "Convection", "Sound reflection"],
          correctIndex: 0,
        },
      ],
    },
    {
      courseTitle: "Physics",
      lessonTitle: "Matter, Density and Floating",
      passScore: 80,
      questions: [
        {
          text: "Density describes how much:",
          options: ["Force is on an area", "Mass is in a given volume", "Heat is in a color", "Sound is in a liquid"],
          correctIndex: 1,
        },
        {
          text: "Matter is made of tiny:",
          options: ["Magnets", "Particles", "Currents", "Reflections"],
          correctIndex: 1,
        },
        {
          text: "An object is more likely to float if it is:",
          options: ["Denser than the fluid", "Less dense than the fluid", "Hotter than the fluid", "Louder than the fluid"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Chemistry",
      lessonTitle: "Introduction to Chemistry",
      passScore: 80,
      questions: [
        {
          text: "Chemistry is the study of:",
          options: ["The composition and changes of matter", "Stars only", "Maps only", "Plant classification only"],
          correctIndex: 0,
        },
        {
          text: "Which is a chemistry-related career?",
          options: ["Pharmacist", "Goalkeeper only", "Pilot only", "Musician only"],
          correctIndex: 0,
        },
        {
          text: "Chemistry helps explain:",
          options: ["Rusting and burning", "Only rainfall", "Only mountain height", "Only shadows"],
          correctIndex: 0,
        },
      ],
    },
    {
      courseTitle: "Chemistry",
      lessonTitle: "Laboratory Safety and Apparatus",
      passScore: 80,
      questions: [
        {
          text: "Which behavior is safe in the laboratory?",
          options: ["Tasting substances", "Running between benches", "Following instructions carefully", "Ignoring broken glass"],
          correctIndex: 2,
        },
        {
          text: "Which apparatus is used to measure liquid volume?",
          options: ["Measuring cylinder", "Broom", "Balance only", "Tripod stand only"],
          correctIndex: 0,
        },
        {
          text: "Why should apparatus be cleaned after use?",
          options: ["To change their color", "To keep them accurate and safe", "To increase mass", "To stop all reactions forever"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Chemistry",
      lessonTitle: "Matter and Its States",
      passScore: 80,
      questions: [
        {
          text: "Matter is anything that has:",
          options: ["Color only", "Mass and occupies space", "Heat only", "Light only"],
          correctIndex: 1,
        },
        {
          text: "In gases, particles are:",
          options: ["Closely packed and fixed", "Far apart and move freely", "Always frozen", "Unable to move"],
          correctIndex: 1,
        },
        {
          text: "Boiling is an example of:",
          options: ["A change of state", "A type of element", "A method of classification", "A metal property"],
          correctIndex: 0,
        },
      ],
    },
    {
      courseTitle: "Chemistry",
      lessonTitle: "Mixtures and Separation Techniques",
      passScore: 80,
      questions: [
        {
          text: "A mixture contains:",
          options: ["Only one pure atom", "Two or more substances physically combined", "Only metals", "Only liquids"],
          correctIndex: 1,
        },
        {
          text: "Which method is best for separating sand from water?",
          options: ["Melting", "Filtration", "Rusting", "Burning"],
          correctIndex: 1,
        },
        {
          text: "Chromatography is useful for separating:",
          options: ["Large stones", "Colored substances such as dyes", "Only gases in balloons", "Only magnets"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Chemistry",
      lessonTitle: "Elements, Compounds and Symbols",
      passScore: 80,
      questions: [
        {
          text: "An element contains:",
          options: ["Only one type of atom", "Any number of mixed substances", "Two compounds only", "Only liquids"],
          correctIndex: 0,
        },
        {
          text: "Water is a:",
          options: ["Mixture only", "Compound", "Single element", "Metal"],
          correctIndex: 1,
        },
        {
          text: "What is the symbol for iron?",
          options: ["Ir", "Fe", "In", "Io"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Chemistry",
      lessonTitle: "Acids, Bases and Salts",
      passScore: 80,
      questions: [
        {
          text: "An indicator is used to:",
          options: ["Measure mass", "Test whether a substance is acidic or basic", "Heat a liquid", "Store gases"],
          correctIndex: 1,
        },
        {
          text: "Neutralization forms:",
          options: ["Salt and water", "Only oxygen", "Only heat", "Metal and gas only"],
          correctIndex: 0,
        },
        {
          text: "Vinegar is a common example of a:",
          options: ["Base", "Acid", "Salt crystal", "Metal"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Chemistry",
      lessonTitle: "Air, Oxygen and Combustion",
      passScore: 80,
      questions: [
        {
          text: "Air is best described as a:",
          options: ["Single element", "Mixture of gases", "Pure compound", "Liquid metal"],
          correctIndex: 1,
        },
        {
          text: "Oxygen supports:",
          options: ["Only freezing", "Combustion and respiration", "Only rust prevention", "Only dissolving"],
          correctIndex: 1,
        },
        {
          text: "A fire can stop if one condition of combustion is removed, such as:",
          options: ["Fuel", "Sound", "Color", "Smell"],
          correctIndex: 0,
        },
      ],
    },
    {
      courseTitle: "Chemistry",
      lessonTitle: "Water, Metals and Useful Chemical Changes",
      passScore: 80,
      questions: [
        {
          text: "Which method can help purify water?",
          options: ["Filtration", "Rusting", "Burning only", "Painting"],
          correctIndex: 0,
        },
        {
          text: "Rusting mainly affects:",
          options: ["Plastic", "Iron", "Glass", "Wood"],
          correctIndex: 1,
        },
        {
          text: "Which is a chemical change?",
          options: ["Melting ice", "Burning charcoal", "Breaking glass", "Cutting paper"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Biology",
      lessonTitle: "Introduction to Biology",
      passScore: 80,
      questions: [
        {
          text: "Biology is the study of:",
          options: ["Living things", "Only rocks", "Only stars", "Only machines"],
          correctIndex: 0,
        },
        {
          text: "Biology is useful in:",
          options: ["Health and agriculture", "Only map drawing", "Only bridge design", "Only electricity"],
          correctIndex: 0,
        },
        {
          text: "Which is a biology-related career?",
          options: ["Wildlife manager", "Brick only", "Tailor only", "Driver only"],
          correctIndex: 0,
        },
      ],
    },
    {
      courseTitle: "Biology",
      lessonTitle: "Characteristics of Living Things",
      passScore: 80,
      questions: [
        {
          text: "Which of these is a characteristic of living things?",
          options: ["Reproduction", "Being made of stone only", "Never changing", "Not needing energy"],
          correctIndex: 0,
        },
        {
          text: "Living things can be distinguished from non-living things because they:",
          options: ["Always shine", "Carry out life processes", "Are always large", "Never move"],
          correctIndex: 1,
        },
        {
          text: "Growth in living things means:",
          options: ["An increase in size", "A loss of all water", "Stopping all movement", "Only changing color"],
          correctIndex: 0,
        },
      ],
    },
    {
      courseTitle: "Biology",
      lessonTitle: "Cells and Organization of Life",
      passScore: 80,
      questions: [
        {
          text: "The basic unit of life is the:",
          options: ["Cell", "Leaf", "Organ system", "Organism"],
          correctIndex: 0,
        },
        {
          text: "Which structure is commonly found in plant cells?",
          options: ["Cell wall", "Spark plug", "Circuit wire", "Gear"],
          correctIndex: 0,
        },
        {
          text: "Tissues combine to form:",
          options: ["Atoms", "Organs", "Only cells", "Nothing larger"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Biology",
      lessonTitle: "Nutrition in Plants and Animals",
      passScore: 80,
      questions: [
        {
          text: "Photosynthesis allows plants to:",
          options: ["Make their own food", "Only absorb heat", "Move from place to place", "Become animals"],
          correctIndex: 0,
        },
        {
          text: "Which nutrient is mainly used for body building and repair?",
          options: ["Proteins", "Dust", "Smoke", "Sand"],
          correctIndex: 0,
        },
        {
          text: "A balanced diet contains:",
          options: ["Only carbohydrates", "The right types and amounts of nutrients", "Only vitamins", "Only water"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Biology",
      lessonTitle: "Human Health and Hygiene",
      passScore: 80,
      questions: [
        {
          text: "Handwashing helps to:",
          options: ["Spread disease", "Reduce the spread of disease", "Replace all food", "Increase pollution"],
          correctIndex: 1,
        },
        {
          text: "Safe water and proper sanitation are important because they:",
          options: ["Cause infection", "Help prevent disease", "Stop all plant growth", "Make food less useful"],
          correctIndex: 1,
        },
        {
          text: "Which is a disease prevention method?",
          options: ["Vaccination", "Sharing dirty water", "Leaving waste uncovered", "Ignoring mosquitoes"],
          correctIndex: 0,
        },
      ],
    },
    {
      courseTitle: "Biology",
      lessonTitle: "Classification of Living Things",
      passScore: 80,
      questions: [
        {
          text: "Classification helps scientists to:",
          options: ["Organize living things into groups", "Remove all differences", "Stop observation", "Ignore habitats"],
          correctIndex: 0,
        },
        {
          text: "Plants, animals, and microorganisms can be grouped using:",
          options: ["Shared features", "Only their color", "Only their age", "Only their price"],
          correctIndex: 0,
        },
        {
          text: "Classification makes identification:",
          options: ["Harder", "Easier", "Impossible", "Less scientific"],
          correctIndex: 1,
        },
      ],
    },
    {
      courseTitle: "Biology",
      lessonTitle: "Ecology and the Environment",
      passScore: 80,
      questions: [
        {
          text: "A habitat is:",
          options: ["The natural place where an organism lives", "A laboratory tool", "A kind of nutrient", "A human disease"],
          correctIndex: 0,
        },
        {
          text: "Green plants in a food chain are called:",
          options: ["Consumers", "Producers", "Predators only", "Parasites"],
          correctIndex: 1,
        },
        {
          text: "Which action can harm habitats?",
          options: ["Pollution", "Conservation", "Tree planting", "Safe waste disposal"],
          correctIndex: 0,
        },
      ],
    },
    {
      courseTitle: "Biology",
      lessonTitle: "Reproduction, Growth and Development",
      passScore: 80,
      questions: [
        {
          text: "Reproduction is important because it:",
          options: ["Ensures continuity of species", "Stops growth", "Removes food", "Prevents all change"],
          correctIndex: 0,
        },
        {
          text: "Growth is best described as:",
          options: ["An increase in size and dry mass", "Only changing color", "Stopping development", "Only making sound"],
          correctIndex: 0,
        },
        {
          text: "A life cycle shows:",
          options: ["Only one stage forever", "The stages an organism passes through", "Only the habitat color", "Only food type"],
          correctIndex: 1,
        },
      ],
    },
  ],
  experiments: [
    {
      title: pendulumExperiment.title,
      description: "Compare swing times and decide how pendulum length affects period.",
      subject: "Physics",
      topicTag: "Motion",
      config: pendulumExperiment,
      lessonTitle: "Force, Motion and Pressure",
      subtopicTitle: "Distance, time, and speed",
      placement: "after",
      displayMode: "inline",
      observePrompt: "Compare the swing times carefully before answering.",
      tryPrompt: "Test the short and long pendulum cards, then explain which one takes longer per swing.",
    },
    {
      title: densityExperiment.title,
      description: "Measure mass and volume displacement to calculate density.",
      subject: "Physics",
      topicTag: "Density",
      config: densityExperiment,
      lessonTitle: "Matter, Density and Floating",
      subtopicTitle: "Meaning of density",
      placement: "after",
      displayMode: "modal",
      observePrompt: "Watch what happens to the water level when the rock is submerged.",
      tryPrompt: "Use the mass reading and displaced volume to calculate density.",
    },
    {
      title: simpleCircuitExperiment.title,
      description: "Assemble the main parts of a simple circuit and explain why the bulb lights.",
      subject: "Physics",
      topicTag: "Electricity",
      config: simpleCircuitExperiment,
      lessonTitle: "Electricity and Magnetism",
      subtopicTitle: "Electric current in circuits",
      placement: "after",
      displayMode: "inline",
      observePrompt: "Notice what changes when the circuit becomes closed.",
      tryPrompt: "Click the components in order and then explain the result.",
    },
    {
      title: acidBaseExperiment.title,
      description: "Use an indicator to classify an unknown solution as acidic or basic.",
      subject: "Chemistry",
      topicTag: "Acids and Bases",
      config: acidBaseExperiment,
      lessonTitle: "Acids, Bases and Salts",
      subtopicTitle: "Indicators",
      placement: "after",
      displayMode: "inline",
      observePrompt: "Watch the indicator color change before choosing an answer.",
      tryPrompt: "Use the observation to classify the unknown solution.",
    },
    {
      title: filtrationExperiment.title,
      description: "Choose the best method to separate an insoluble solid from water.",
      subject: "Chemistry",
      topicTag: "Separation",
      config: filtrationExperiment,
      lessonTitle: "Mixtures and Separation Techniques",
      subtopicTitle: "Filtration, decantation, sieving, and evaporation",
      placement: "after",
      displayMode: "inline",
      observePrompt: "Think about whether the solid is dissolved or insoluble.",
      tryPrompt: "Choose the best apparatus and explain where the residue remains.",
    },
    {
      title: osmosisExperiment.title,
      description: "Compare potato strips in different solutions to reason about osmosis.",
      subject: "Biology",
      topicTag: "Cells",
      config: osmosisExperiment,
      lessonTitle: "Cells and Organization of Life",
      subtopicTitle: "Plant and animal cells",
      placement: "after",
      displayMode: "modal",
      observePrompt: "Compare what happens to the potato strip in salt solution and pure water.",
      tryPrompt: "Decide where water moves into the cells by osmosis.",
    },
    {
      title: photosynthesisExperiment.title,
      description: "Compare plant setups to identify the role of light in photosynthesis.",
      subject: "Biology",
      topicTag: "Photosynthesis",
      config: photosynthesisExperiment,
      lessonTitle: "Nutrition in Plants and Animals",
      subtopicTitle: "Photosynthesis",
      placement: "after",
      displayMode: "inline",
      observePrompt: "Compare the plant in light with the one kept in darkness.",
      tryPrompt: "Use the comparison to predict which plant makes starch.",
    },
  ],
};

module.exports = form1ScienceContent;
