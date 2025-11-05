exports.generateInterviewQuestions = (candidate, job) => {
  const questions = [];

  // Technical questions based on required skills
  if (job.mandatorySkills && job.mandatorySkills.length > 0) {
    const skillQuestions = generateSkillBasedQuestions(candidate.skills, job.mandatorySkills);
    questions.push(...skillQuestions);
  }

  // Experience-based questions
  if (job.yearsOfExperience > 0) {
    const expQuestions = generateExperienceQuestions(candidate.experience, job.role);
    questions.push(...expQuestions);
  }

  // Role-specific questions
  const roleQuestions = generateRoleSpecificQuestions(job.role);
  questions.push(...roleQuestions);

  // GitHub project questions
  if (candidate.githubUsername && candidate.githubScore > 0) {
    questions.push({
      category: 'GitHub Projects',
      question: 'Can you walk us through one of your most significant GitHub projects? What challenges did you face and how did you overcome them?',
      difficulty: 'medium'
    });
  }

  // Behavioral questions
  questions.push(...generateBehavioralQuestions());

  return questions;
};

const generateSkillBasedQuestions = (candidateSkills, requiredSkills) => {
  const questions = [];
  const skillQuestionBank = {
    'javascript': [
      { question: 'Explain the concept of closures in JavaScript with an example.', difficulty: 'medium' },
      { question: 'What is the difference between == and === in JavaScript?', difficulty: 'easy' },
      { question: 'Explain event delegation and its benefits.', difficulty: 'medium' }
    ],
    'react': [
      { question: 'What are React hooks and why were they introduced?', difficulty: 'medium' },
      { question: 'Explain the virtual DOM and how React uses it.', difficulty: 'medium' },
      { question: 'What is the difference between controlled and uncontrolled components?', difficulty: 'easy' }
    ],
    'python': [
      { question: 'Explain list comprehensions in Python with examples.', difficulty: 'easy' },
      { question: 'What are decorators in Python and how do you use them?', difficulty: 'medium' },
      { question: 'Explain the difference between deep copy and shallow copy.', difficulty: 'medium' }
    ],
    'node.js': [
      { question: 'Explain the event loop in Node.js.', difficulty: 'hard' },
      { question: 'What is the purpose of the package.json file?', difficulty: 'easy' },
      { question: 'How do you handle asynchronous operations in Node.js?', difficulty: 'medium' }
    ],
    'java': [
      { question: 'Explain the difference between abstract classes and interfaces.', difficulty: 'medium' },
      { question: 'What is the Java Collections Framework?', difficulty: 'easy' },
      { question: 'Explain garbage collection in Java.', difficulty: 'hard' }
    ],
    'sql': [
      { question: 'Explain the difference between INNER JOIN and LEFT JOIN.', difficulty: 'easy' },
      { question: 'What are database indexes and why are they important?', difficulty: 'medium' },
      { question: 'Explain ACID properties in database transactions.', difficulty: 'hard' }
    ],
    'aws': [
      { question: 'Explain the difference between S3 and EBS.', difficulty: 'medium' },
      { question: 'What is AWS Lambda and when would you use it?', difficulty: 'medium' },
      { question: 'How do you ensure high availability in AWS?', difficulty: 'hard' }
    ],
    'docker': [
      { question: 'What is the difference between a Docker image and a container?', difficulty: 'easy' },
      { question: 'Explain the purpose of a Dockerfile.', difficulty: 'medium' },
      { question: 'How do you optimize Docker images for production?', difficulty: 'hard' }
    ]
  };

  for (const skill of requiredSkills) {
    const normalizedSkill = skill.toLowerCase();
    if (skillQuestionBank[normalizedSkill]) {
      const skillQs = skillQuestionBank[normalizedSkill];
      const randomQ = skillQs[Math.floor(Math.random() * skillQs.length)];
      questions.push({
        category: 'Technical - ' + skill,
        ...randomQ
      });
    } else {
      questions.push({
        category: 'Technical - ' + skill,
        question: `Describe your experience working with ${skill}. What projects have you used it in?`,
        difficulty: 'medium'
      });
    }
  }

  return questions.slice(0, 5); // Limit to 5 technical questions
};

const generateExperienceQuestions = (experience, role) => {
  const questions = [];

  if (experience > 0) {
    questions.push({
      category: 'Experience',
      question: `You have ${experience} years of experience. Can you describe your most challenging project and how you handled it?`,
      difficulty: 'medium'
    });
  }

  questions.push({
    category: 'Experience',
    question: `What interests you about this ${role} position at our company?`,
    difficulty: 'easy'
  });

  return questions;
};

const generateRoleSpecificQuestions = (role) => {
  const roleLower = role.toLowerCase();

  if (roleLower.includes('senior') || roleLower.includes('lead')) {
    return [
      {
        category: 'Leadership',
        question: 'Describe your experience mentoring junior developers.',
        difficulty: 'medium'
      },
      {
        category: 'Architecture',
        question: 'How do you approach system design for large-scale applications?',
        difficulty: 'hard'
      }
    ];
  }

  if (roleLower.includes('frontend')) {
    return [
      {
        category: 'Frontend',
        question: 'How do you ensure your web applications are accessible and responsive?',
        difficulty: 'medium'
      }
    ];
  }

  if (roleLower.includes('backend')) {
    return [
      {
        category: 'Backend',
        question: 'How do you design RESTful APIs? What are the best practices you follow?',
        difficulty: 'medium'
      }
    ];
  }

  if (roleLower.includes('fullstack') || roleLower.includes('full stack')) {
    return [
      {
        category: 'Full Stack',
        question: 'How do you manage state between frontend and backend in your applications?',
        difficulty: 'medium'
      }
    ];
  }

  return [
    {
      category: 'General',
      question: 'What are your strengths as a developer?',
      difficulty: 'easy'
    }
  ];
};

const generateBehavioralQuestions = () => {
  return [
    {
      category: 'Behavioral',
      question: 'Tell me about a time when you had to work with a difficult team member. How did you handle it?',
      difficulty: 'medium'
    },
    {
      category: 'Problem Solving',
      question: 'Describe a situation where you had to learn a new technology quickly. How did you approach it?',
      difficulty: 'easy'
    },
    {
      category: 'Teamwork',
      question: 'How do you handle disagreements about technical decisions within your team?',
      difficulty: 'medium'
    }
  ];
};
