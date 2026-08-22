import multer from "multer";
import path from "path";
import fs from "fs";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads");

function storageFor(subdir: string) {
    const dest = path.join(UPLOAD_ROOT, subdir);
    fs.mkdirSync(dest, { recursive: true });
    return multer.diskStorage({
        destination: (_req, _file, cb) => cb(null, dest),
        filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`),
    });
}

const imageFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
    if (/^image\/(png|jpe?g|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error("Only PNG/JPG/WEBP files are allowed."));
};

export const avatarUpload = multer({ storage: storageFor("avatars"), limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: imageFilter });
export const companyLogoUpload = multer({ storage: storageFor("logos"), limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: imageFilter });

export const sickLeaveAttachmentUpload = multer({
    storage: storageFor("leave-attachments"),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (/^(image\/(png|jpe?g)|application\/pdf)$/.test(file.mimetype)) cb(null, true);
        else cb(new Error("Only PNG/JPG/PDF files are allowed."));
    },
});
