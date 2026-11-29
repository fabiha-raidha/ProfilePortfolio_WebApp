-- ==============================================================================
-- Portfolio & Personal Blog Database Schema
-- Designed for: Fabiha Raidha Khan
-- Stack: MySQL 8.0+ / MariaDB
-- ==============================================================================

-- 1. Create Database if not exists
CREATE DATABASE IF NOT EXISTS `portfolio_db` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `portfolio_db`;

-- ------------------------------------------------------------------------------
-- 2. Projects Table
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `projects`;
CREATE TABLE `projects` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `description` TEXT NOT NULL,
  `technologies` VARCHAR(255) NOT NULL,
  `live_url` VARCHAR(500) DEFAULT NULL,
  `github_url` VARCHAR(500) DEFAULT NULL,
  `image_url` VARCHAR(500) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. Blogs Table
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `blogs`;
CREATE TABLE `blogs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `excerpt` TEXT NOT NULL,
  `content` LONGTEXT NOT NULL,
  `author` VARCHAR(100) DEFAULT 'Fabiha Raidha Khan',
  `read_time` VARCHAR(50) DEFAULT '5 min read',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- 4. Sample Seed Data (Populated from Fabiha Raidha Khan's Resume & Expertise)
-- ==============================================================================

-- Seed Projects
INSERT INTO `projects` (`title`, `category`, `description`, `technologies`, `live_url`, `github_url`, `image_url`) VALUES
(
  'IUB SDG & University Ranking Analytics Portal',
  'Data & Governance',
  'A strategic institutional intelligence dashboard designed for higher-education policy planners. Tracks key performance indicators aligned with UN Sustainable Development Goals (SDGs), institutional research productivity, and global university ranking metrics.',
  'HTML5, CSS3, JavaScript, Node.js, Express, MySQL, Chart.js',
  'https://fabiha-sdg-ranking.example.com',
  'https://github.com/fabiha-rk/sdg-ranking-analytics',
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80'
),
(
  'LexTech: Admiralty & Corporate Legal Knowledgebase',
  'Legal Tech',
  'A full-text searchable repository and statutory intelligence system developed during research at Tanjib Alam and Associates. Organizes admiralty maritime precedents, company law jurisprudence, and regulatory compliance filings with indexing and metadata tags.',
  'Node.js, Express, MySQL2, RESTful API, Vanilla JS, Flexbox',
  'https://lextech-archive.example.com',
  'https://github.com/fabiha-rk/lextech-admiralty-db',
  'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80'
),
(
  'AI Rights & Tech Policy Regulatory Matrix',
  'AI & Policy',
  'An interactive comparative analysis framework examining the intersection of emerging artificial intelligence models, automated decision-making, and international human rights frameworks, developed in conjunction with global think-tank research.',
  'Vanilla JavaScript, Semantic HTML5, CSS Grid, Express API, MySQL',
  'https://techpolicy-matrix.example.com',
  'https://github.com/fabiha-rk/ai-governance-matrix',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
),
(
  'CholPori E-Book & Audio Literacy Cloud Hub',
  'EdTech & Outreach',
  'A community digital publishing and audio asset distribution platform built to serve primary literacy programs. Manages dual-language English & Bengali publications, audio read-aloud files, and teacher-guided interactive reading clubs.',
  'JavaScript ES6+, Node.js, MySQL, Cloud Storage CDN, Responsive CSS',
  'https://cholpori-literacy.example.com',
  'https://github.com/fabiha-rk/cholpori-literacy-platform',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'
);

-- Seed Blog Posts
INSERT INTO `blogs` (`title`, `category`, `excerpt`, `content`, `author`, `read_time`) VALUES
(
  'Bridging Computer Science and Jurisprudence: The Future of AI Governance',
  'AI Governance',
  'Exploring why the next generation of technologists must understand statutory liability, and why modern legal scholars need an intimate grasp of neural networks and algorithmic bias.',
  'As artificial intelligence transitions from experimental labs into judicial sentencing support, credit scoring, healthcare diagnostics, and automated governance, a profound disciplinary schism has emerged. Computer scientists often optimize for empirical accuracy and loss convergence, while jurists prioritize proportionality, due process, and explainability.\n\nDuring my interdisciplinary study across Computer Science & Engineering at Independent University, Bangladesh and the Bachelor of Laws (LL.B.) program with the University of London, this gap became undeniably clear. True algorithmic accountability cannot be bolted on through post-hoc legislation; it must be architected at the database, pipeline, and API layers.\n\nKey pillars for responsible AI governance include:\n1. Algorithmic transparency through immutable audit logs.\n2. Strict boundaries around sensitive demographic attributes under human rights conventions.\n3. Continuous vulnerability assessments against adversarial attacks.\n\nWhen legal doctrines and software architecture align, we construct systems that are both mathematically robust and societally trustworthy.',
  'Fabiha Raidha Khan',
  '5 min read'
),
(
  'Advancing Sustainable Development Goals in Higher Education',
  'SDG & Policy',
  'How university student committees and administrative offices can operationalize the UN SDGs into tangible, measurable academic and ecological benchmarks.',
  'Sustainable development is frequently treated as an abstract diplomatic ideal rather than an actionable institutional mandate. In my role serving on the IUB Sustainable Committee and the Office of the Pro-Vice Chancellor, our objective has been to translate high-level United Nations benchmarks into day-to-day university practice.\n\nBy tracking carbon footprint reductions, digital resource transitions (minimizing unnecessary printing), and fostering educational outreach initiatives with secondary students, universities can become living laboratories for sustainability.\n\nInstitutional ranking frameworks (such as the Times Higher Education Impact Rankings) are increasingly weighting these metrics. Transparent data tracking powered by accessible web software allows universities to benchmark progress, engage student bodies, and drive authentic civic impact.',
  'Fabiha Raidha Khan',
  '4 min read'
),
(
  'Pedagogy, Precision, and Communication: Teaching High-Stakes IELTS and STEM',
  'Education & Outreach',
  'Reflections from years of instructing IELTS examinees and tutoring O/A Level physics and mathematics: why clarity of communication is a developer''s superpower.',
  'Teaching complex technical concepts—whether explaining electromagnetic induction to A Level physics candidates or guiding advanced language learners through lexical cohesion in the IELTS speaking assessment (where precision is paramount for high band scores)—is fundamentally about user experience.\n\nIn both code architecture and classroom instruction, cognitive load must be managed with care. Breaking down an intimidating system into modular, understandable components allows learners (and end-users of software) to build genuine confidence.\n\nAs technical professionals, our code is only as powerful as our ability to communicate its rationale to cross-functional stakeholders, clients, and society at large.',
  'Fabiha Raidha Khan',
  '6 min read'
);
