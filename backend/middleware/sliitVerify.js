const sliitVerify = (req, res, next) => {
    const { sliitId } = req.body;
    if (sliitId) {
        const regex = /^SLIIT\/202[0-9]\/[0-9]{3}$/;
        if (!regex.test(sliitId)) {
            return res.status(400).json({ success: false, message: 'Invalid SLIIT ID format. Please use SLIIT/202X/XXX' });
        }
    }
    next();
};

module.exports = { sliitVerify };
