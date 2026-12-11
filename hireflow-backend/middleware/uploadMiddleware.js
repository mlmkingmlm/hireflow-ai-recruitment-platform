
import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        "text/csv",
        "application/vnd.ms-excel",
        "application/csv",
        "text/plain"
    ];

    const isCsv = file.originalname.toLowerCase().endsWith(".csv");

    if (!isCsv || !allowedMimeTypes.includes(file.mimetype)) {
        return cb(new Error("Only CSV files are allowed"));
    }

    cb(null, true);
};

const uploadCSV = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

export default uploadCSV;
