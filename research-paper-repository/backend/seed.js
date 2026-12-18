// Adds one admin, one student and sample papers. Safe to run again.
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Paper = require('./models/ResearchPaper');
const { dir } = require('./middleware/upload');

function makePdf(text) {
  const stream = `BT /F1 14 Tf 50 750 Td (${text}) Tj ET`;
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objs.map((o, i) => {
    const at = pdf.length;
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return String(at).padStart(10, '0') + ' 00000 n ';
  });
  const xref = pdf.length;
  return pdf + `xref\n0 6\n0000000000 65535 f \n${offsets.join('\n')}\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
}

const samples = [
  ['Indexing Strategies for Document Databases', ['A. Sample', 'B. Demo'], 2025, 'Databases', ['mongodb', 'indexing']],
  ['A Survey of Deep Learning in Medical Imaging', ['C. Example'], 2024, 'Artificial Intelligence', ['deep learning', 'radiology']],
  ['Congestion Control in Modern Transport Protocols', ['D. Placeholder', 'A. Sample'], 2023, 'Computer Networks', ['tcp', 'quic']],
  ['Feature Selection for Student Performance Prediction', ['E. Test'], 2025, 'Data Science', ['machine learning', 'education']],
];

(async () => {
  const { ADMIN_EMAIL, SEED_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !SEED_PASSWORD || SEED_PASSWORD.length < 8) throw new Error('Set ADMIN_EMAIL and SEED_PASSWORD (8+ chars) in .env');
  await connectDB();
  const password = await bcrypt.hash(SEED_PASSWORD, 10);
  const upsert = (email, name, role) => User.findOneAndUpdate(
    { email: email.toLowerCase() }, { $set: { name, role, password } }, { upsert: true, returnDocument: 'after' });
  await upsert(ADMIN_EMAIL, 'Repository Admin', 'admin');
  const student = await upsert('student@example.com', 'Demo Student', 'student');
  for (const [i, [title, authors, publicationYear, category, keywords]] of samples.entries()) {
    if (await Paper.exists({ title })) continue;
    const pdfUrl = `sample-${i + 1}.pdf`;
    fs.writeFileSync(path.join(dir, pdfUrl), makePdf(title));
    await Paper.create({ title, authors, publicationYear, category, keywords, pdfUrl, uploadedBy: student._id,
      journal: 'Sample Journal (test data)', abstract: `Fictional test record about ${keywords.join(' and ')}.`,
      status: i === 3 ? 'pending' : 'approved' });
  }
  await Promise.all([User.syncIndexes(), Paper.syncIndexes()]);
  console.log('Sample data ready');
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
