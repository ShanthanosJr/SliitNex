const Contract = require('../../models/Contract');

// @desc  Get my contracts (active and completed)
// @route GET /api/synergy/contracts
exports.getMyContracts = async (req, res) => {
    try {
        const contracts = await Contract.find({
            $or: [
                { owner: req.user._id },
                { helper: req.user._id }
            ]
        })
        .populate('owner', 'firstName lastName profilePicture')
        .populate('helper', 'firstName lastName profilePicture')
        .populate('project', 'title status')
        .populate('bounty', 'title status rewardPoints')
        .sort({ agreedAt: -1 });

        res.json({ success: true, contracts });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Mark contract as completed
// @route PATCH /api/synergy/contracts/:id/complete
exports.completeContract = async (req, res) => {
    try {
        const contract = await Contract.findById(req.params.id);
        if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });

        // Only owner can complete? Or both? Usually owner/lead.
        if (contract.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project/bounty owner can complete the contract' });
        }

        contract.status = 'completed';
        contract.completedAt = Date.now();
        await contract.save();

        res.json({ success: true, contract });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Cancel contract
// @route PATCH /api/synergy/contracts/:id/cancel
exports.cancelContract = async (req, res) => {
    try {
        const contract = await Contract.findById(req.params.id);
        if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });

        if (contract.owner.toString() !== req.user._id.toString() && 
            contract.helper.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        contract.status = 'cancelled';
        await contract.save();

        res.json({ success: true, contract });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
