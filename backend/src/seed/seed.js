import bcrypt from 'bcrypt';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import env from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import Admin from '../models/Admin.js';
import Profile from '../models/Profile.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import ProjectCategory from '../models/ProjectCategory.js';
import Technology from '../models/Technology.js';
import Project from '../models/Project.js';
import SkillCategory from '../models/SkillCategory.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import Certificate from '../models/Certificate.js';
import Achievement from '../models/Achievement.js';
import { slugify } from '../utils/slugify.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PERSONAL_INFO_DIR = path.resolve(__dirname, '../../../personal info');

async function readJsonSafe(filename, fallback) {
  try {
    const raw = await fs.readFile(path.join(PERSONAL_INFO_DIR, filename), 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function seedAdmin() {
  const email = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD;
  const name = process.env.ADMIN_SEED_NAME?.trim() || 'Portfolio Administrator';

  if (!email || !password) {
    console.warn(
      '[Seed] Skipping admin creation: set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD in backend/.env or environment.'
    );
    return;
  }

  if (password.length < 8) {
    throw new Error('ADMIN_SEED_PASSWORD must be at least 8 characters');
  }

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`[Seed] Admin already exists: ${email}`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.create({ name, email, passwordHash, role: 'admin' });
  console.log(`[Seed] Created initial administrator: ${email}`);
}

async function seedPortfolioContent({ refresh = false } = {}) {
  const personal = await readJsonSafe('personal-info.json', {});
  const rawProjects = await readJsonSafe('projects.json', []);

  const fullName = personal.name || 'Yihalem Girma';
  const email = personal.email || 'yihalemgirma@gmail.com';
  const github =
    personal.github && !personal.github.startsWith('REPLACE_WITH') ? personal.github : '';
  const linkedin =
    personal.linkedin && !personal.linkedin.startsWith('REPLACE_WITH') ? personal.linkedin : '';

  const profilePayload = {
    key: 'primary',
    fullName,
    professionalTitle:
      personal.professionalTitle || 'Software Engineering Student | Full-Stack Developer',
    shortIntroduction:
      personal.shortBio ||
      'I am a Software Engineering student passionate about building modern, scalable, and user-friendly web applications.',
    fullBiography:
      'I am a Software Engineering student based in Ethiopia with a strong focus on full-stack web development using React, Node.js, Express.js, and MongoDB.\n\nI enjoy designing clean architectures, building responsive interfaces, and turning real-world ideas into practical, maintainable software products.',
    tagline: 'Building Modern, Scalable Web Applications.',
    availabilityStatus: 'open_to_offers',
    availabilityLabel:
      personal.availability ||
      'Open to internships, collaboration, and suitable freelance opportunities',
    location: personal.location || 'Ethiopia',
    email,
    yearsOfExperience: null,
    careerObjectives:
      'Seeking software engineering internships, collaborative builds, and full-stack opportunities to grow and deliver impactful products.',
    technicalInterests: ['Full-Stack Web Development', 'RESTful APIs', 'MongoDB & Data Modeling', 'Modern UI/UX'],
    personalInterests: ['Software Architecture', 'Problem Solving', 'Continuous Learning'],
    personalHighlights: [
      'Pursuing B.Sc. in Software Engineering',
      'Building full-stack MERN applications including JobConnect, EthioCart, and Task Manager',
      'Focused on clean code, validation, and responsive dark-mode user interfaces',
    ],
    socialLinks: {
      github,
      linkedin,
    },
  };

  if (refresh || (await Profile.countDocuments()) === 0) {
    await Profile.findOneAndUpdate(
      { key: 'primary' },
      { $set: profilePayload },
      { upsert: true, new: true }
    );
    console.log(`[Seed] ${refresh ? 'Updated' : 'Created'} Profile for ${fullName}`);
  }

  const settingsPayload = {
    key: 'primary',
    websiteName: 'YIHALEM.DEV',
    websiteDescription: `${fullName} — ${profilePayload.professionalTitle}`,
    seoTitle: `${fullName} — ${profilePayload.professionalTitle}`,
    seoDescription: profilePayload.shortIntroduction,
    contactEmail: email,
    socialLinks: { github, linkedin },
    footerText: 'Built with React, Express, MongoDB & Tailwind CSS.',
    copyrightText: `© ${new Date().getFullYear()} ${fullName}. All rights reserved.`,
    sectionVisibility: {
      hero: true,
      about: true,
      featuredProjects: true,
      skills: true,
      experience: false,
      education: false,
      certifications: false,
      achievements: false,
      contact: true,
    },
    navigationLinks: [
      { label: 'Home', path: '/', isVisible: true, displayOrder: 0 },
      { label: 'About', path: '/about', isVisible: true, displayOrder: 1 },
      { label: 'Skills', path: '/skills', isVisible: true, displayOrder: 2 },
      { label: 'Projects', path: '/projects', isVisible: true, displayOrder: 3 },
      { label: 'Experience', path: '/experience', isVisible: false, displayOrder: 4 },
      { label: 'Education', path: '/education', isVisible: false, displayOrder: 5 },
      { label: 'Contact', path: '/contact', isVisible: true, displayOrder: 6 },
    ],
  };

  if (refresh || (await WebsiteSettings.countDocuments()) === 0) {
    await WebsiteSettings.findOneAndUpdate(
      { key: 'primary' },
      { $set: settingsPayload },
      { upsert: true, new: true }
    );
    console.log('[Seed] Configured WebsiteSettings (Experience, Certificates & Achievements hidden)');
  }

  if (refresh) {
    // Remove placeholder experience, certificates, achievements, and old sample projects
    await Promise.all([
      Experience.deleteMany({}),
      Certificate.deleteMany({}),
      Achievement.deleteMany({}),
      Project.deleteMany({}),
      ProjectCategory.deleteMany({}),
      Education.deleteMany({}),
    ]);
  }

  if (refresh || (await Education.countDocuments()) === 0) {
    await Education.create({
      institutionName: 'University (Software Engineering Program)',
      degree: 'B.Sc. in Software Engineering',
      fieldOfStudy: 'Software Engineering',
      location: personal.location || 'Ethiopia',
      startDate: new Date('2022-09-01'),
      isCurrent: true,
      description:
        'Studying software architecture, data structures & algorithms, database systems, web engineering, and object-oriented software design.',
      achievements: [
        'Building full-stack MERN projects alongside coursework',
      ],
      displayOrder: 0,
      isVisible: true,
    });
    console.log('[Seed] Created Education record (Software Engineering Student)');
  }

  if (refresh || (await ProjectCategory.countDocuments()) === 0) {
    const techNames = Array.from(
      new Set(rawProjects.flatMap((p) => p.technologies || ['React', 'Node.js', 'Express.js', 'MongoDB']))
    );

    const techDocs = [];
    for (let i = 0; i < techNames.length; i += 1) {
      const name = techNames[i];
      const slug = slugify(name);
      const existingTech = await Technology.findOneAndUpdate(
        { slug },
        { $setOnInsert: { name, slug, displayOrder: i } },
        { upsert: true, new: true }
      );
      techDocs.push(existingTech);
    }

    const techByName = new Map(techDocs.map((t) => [t.name.toLowerCase(), t._id]));

    for (let i = 0; i < rawProjects.length; i += 1) {
      const item = rawProjects[i];
      const catName = item.category || 'Full-Stack Web';
      const catSlug = slugify(catName);
      const catDoc = await ProjectCategory.findOneAndUpdate(
        { slug: catSlug },
        { $setOnInsert: { name: catName, slug: catSlug, displayOrder: i } },
        { upsert: true, new: true }
      );

      const cleanGithub =
        item.githubUrl && !item.githubUrl.startsWith('REPLACE_WITH') ? item.githubUrl : '';
      const cleanLive =
        item.liveUrl && !item.liveUrl.startsWith('REPLACE_WITH') ? item.liveUrl : '';
      const cleanFeatures = (item.features || []).filter(
        (f) => !f.toLowerCase().includes('only list features')
      );

      await Project.create({
        title: item.title,
        slug: item.slug || slugify(item.title),
        shortDescription: item.description,
        fullDescription: item.description,
        category: catDoc._id,
        technologies: (item.technologies || [])
          .map((t) => techByName.get(t.toLowerCase()))
          .filter(Boolean),
        features: cleanFeatures,
        githubUrl: cleanGithub,
        liveDemoUrl: cleanLive,
        projectStatus: 'in_progress',
        publicationStatus: 'published',
        isFeatured: Boolean(item.featured),
        displayOrder: i,
        publishedAt: new Date(),
      });
    }
    console.log(`[Seed] Created ${rawProjects.length} personalized projects from personal info/projects.json`);
  }

  if ((await SkillCategory.countDocuments()) === 0) {
    const skillCats = await SkillCategory.insertMany([
      { name: 'Programming Languages', slug: 'programming-languages', displayOrder: 0 },
      { name: 'Frontend Development', slug: 'frontend-development', displayOrder: 1 },
      { name: 'Backend Development', slug: 'backend-development', displayOrder: 2 },
      { name: 'Databases & Tools', slug: 'databases-tools', displayOrder: 3 },
    ]);

    await Skill.insertMany([
      { name: 'JavaScript (ES6+)', category: skillCats[0]._id, isFeatured: true, displayOrder: 0 },
      { name: 'React.js', category: skillCats[1]._id, isFeatured: true, displayOrder: 0 },
      { name: 'Tailwind CSS', category: skillCats[1]._id, isFeatured: true, displayOrder: 1 },
      { name: 'Node.js', category: skillCats[2]._id, isFeatured: true, displayOrder: 0 },
      { name: 'Express.js', category: skillCats[2]._id, isFeatured: true, displayOrder: 1 },
      { name: 'MongoDB & Mongoose', category: skillCats[3]._id, isFeatured: true, displayOrder: 0 },
      { name: 'Git & GitHub', category: skillCats[3]._id, isFeatured: false, displayOrder: 1 },
    ]);
    console.log('[Seed] Created Skill Categories and Skills');
  }
}

async function runSeed() {
  const refresh = process.argv.includes('--refresh');
  try {
    await connectDatabase(env.MONGODB_URI);
    await seedAdmin();
    await seedPortfolioContent({ refresh });
    console.log('[Seed] Completed successfully');
  } catch (err) {
    console.error('[Seed] Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

runSeed();
