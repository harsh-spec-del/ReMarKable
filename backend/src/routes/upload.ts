import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { uploadMultiple } from '../middleware/upload';
import { saveFile } from '../config/storage';
import { sendSuccess } from '../utils/response';

const router = Router();

router.post('/files', authenticate, uploadMultiple, async (req, res, next) => {
  try {
    const files = (req.files as Express.Multer.File[]) || [];
    const stored = await Promise.all(files.map((f) => saveFile(f.buffer, f.originalname)));

    sendSuccess(
      res,
      {
        files: stored.map((f, i) => ({
          fileName: files[i].originalname,
          originalName: files[i].originalname,
          fileType: files[i].mimetype,
          fileSize: files[i].size,
          filePath: f.key,
          url: f.url,
        })),
      },
      201
    );
  } catch (error) {
    next(error);
  }
});

export default router;
