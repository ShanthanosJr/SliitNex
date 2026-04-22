const sliitVerify = (req, res, next) => {
    const { sliitId } = req.body;
    if (sliitId) {
        const regex = /^IT\d{8}$/i;
        if (!regex.test(sliitId)) {
            return res.status(400).json({ success: false, message: 'Invalid SLIIT ID format. Please use ITXXXXXXXX (e.g., IT21000000)' });
        }
    }
    next();
};

module.exports = { sliitVerify };
