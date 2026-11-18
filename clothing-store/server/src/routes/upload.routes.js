const router = require('express').Router();
const upload = require('../middleware/upload.middleware');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

// Upload single image
router.post('/image', verifyToken, isAdmin, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        
        // Return the file path that can be used to access the image
        // The path should be relative to the server URL, e.g., /uploads/filename.ext
        const imageUrl = `/uploads/${req.file.filename}`;
        
        res.status(200).json({ 
            message: 'Image uploaded successfully',
            url: imageUrl
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Server error during upload', error: error.message });
    }
});

// Upload multiple images
router.post('/images', verifyToken, isAdmin, upload.array('images', 5), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded' });
        }
        
        const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
        
        res.status(200).json({ 
            message: 'Images uploaded successfully',
            urls: imageUrls
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Server error during upload', error: error.message });
    }
});

module.exports = router;
