import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.resolve(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images (jpeg, jpg, png) and PDF files are allowed'));
  }
});

// Upload single file
router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  
  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(201).json({ 
    url: fileUrl,
    filename: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size
  });
});

// Upload multiple files (for rider documents)
router.post('/upload-multiple', upload.array('files', 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: 'No files uploaded' });
  }
  
  const files = (req.files as Express.Multer.File[]).map(file => ({
    url: `/uploads/${file.filename}`,
    filename: file.filename,
    originalName: file.originalname,
    size: file.size
  }));
  
  res.status(201).json({ files });
});

// Base64 upload endpoint (for mobile compatibility)
router.post('/upload-base64', async (req, res) => {
  try {
    const { data, filename } = req.body as { data?: string; filename?: string };
    if (!data || typeof data !== 'string' || !data.startsWith('data:')) {
      return res.status(400).json({ message: 'Invalid image data' });
    }
    // data URL: data:<mime>;base64,<payload>
    const commaIndex = data.indexOf(',');
    const header = data.substring(0, commaIndex);
    const base64 = data.substring(commaIndex + 1);
    const match = /^data:(.+);base64$/.exec(header);
    const mime = match?.[1] ?? 'application/octet-stream';
    let ext = mime.split('/')[1] || 'bin';
    if (filename && filename.includes('.')) {
      const parts = filename.split('.');
      const fromName = parts[parts.length - 1];
      if (fromName) ext = fromName.toLowerCase();
    }
    const uploadsDir = path.resolve(__dirname, '../../uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
    const filePath = path.join(uploadsDir, fileName);
    const buffer = Buffer.from(base64, 'base64');
    fs.writeFile(filePath, buffer, (err: any) => {
      if (err) {
        console.error('Upload write failed', err);
        return res.status(500).json({ message: 'Failed to save file' });
      }
      const url = `/uploads/${fileName}`;
      return res.status(201).json({ url, filename: fileName });
    });
  } catch (e) {
    res.status(500).json({ message: 'Failed to upload file' });
  }
});

export default router;


