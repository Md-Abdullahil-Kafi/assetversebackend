const Asset = require('../models/Asset');
const AssignedAsset = require('../models/AssignedAsset');


// GET /api/assets?company=xyz&page=1&limit=10
const getAssets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const assets = await Asset.find({ hrEmail: req.user.email })
      .skip(skip)
      .limit(limit)
      .sort({ dateAdded: -1 });

    const total = await Asset.countDocuments({ hrEmail: req.user.email });

    res.json({
      assets,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};




// POST /api/assets
const addAsset = async (req, res) => {
  const { productName, productImage, productType, productQuantity } = req.body;

  const asset = new Asset({
    productName,
    productImage,
    productType,
    productQuantity,
    availableQuantity: productQuantity,
    dateAdded: new Date(),
    hrEmail: req.user.email,
    companyName: req.user.companyName
  });

  await asset.save();
  res.status(201).json(asset);
};

// PUT /api/assets/:id
const updateAsset = async (req, res) => {
  const asset = await Asset.findOne({ _id: req.params.id, hrEmail: req.user.email });
  if (!asset) return res.status(404).json({ message: "Asset not found" });

  Object.assign(asset, req.body);
  await asset.save();
  res.json(asset);
};

// DELETE /api/assets/:id
const deleteAsset = async (req, res) => {
  await Asset.findOneAndDelete({ _id: req.params.id, hrEmail: req.user.email });
  res.json({ message: "Asset deleted" });
};

const approveReturn = async (req, res) => {
  try {
    const { requestId } = req.body; // AssignedAsset _id

    const assignedAsset = await AssignedAsset.findById(requestId);
    if (!assignedAsset) return res.status(404).json({ message: "Request not found" });

    if (assignedAsset.status !== "return_requested") {
      return res.status(400).json({ message: "Not a return request" });
    }

    // return approve করা
    assignedAsset.status = "returned";
    assignedAsset.returnApprovedDate = new Date();
    await assignedAsset.save();

    // inventory-এ asset ফিরে যাবে (quantity +1)
    await Asset.findByIdAndUpdate(assignedAsset.assetId, { $inc: { quantity: 1 } });

    res.json({ message: "Return approved successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const rejectReturn = async (req, res) => {
  try {
    const { requestId } = req.body;

    const assignedAsset = await AssignedAsset.findById(requestId);
    if (!assignedAsset || assignedAsset.status !== "return_requested") {
      return res.status(400).json({ message: "Invalid return request" });
    }

    // reject করলে status "assigned" ফিরে যাবে (employee keep করবে)
    assignedAsset.status = "assigned";
    assignedAsset.returnRequestDate = null; // optional
    await assignedAsset.save();

    res.json({ message: "Return request rejected" });
  } catch (err) {
    console.error("Reject return error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


const returnAssetRequest = async (req, res) => {
  try {
    const { assetId } = req.body;
    const employeeEmail = req.user.email;

    const assignedAsset = await AssignedAsset.findOne({
      _id: assetId,
      employeeEmail,
      status: "assigned",
      assetType: "Returnable"
    });

    if (!assignedAsset) {
      return res.status(404).json({ message: "Asset not found or not returnable" });
    }

    assignedAsset.status = "return_requested";
    assignedAsset.returnRequestDate = new Date();
    await assignedAsset.save();

    res.json({ message: "Return request sent successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



const getReturnRequests = async (req, res) => {
  try {
    const hrEmail = req.user.email;

    const requests = await AssignedAsset.find({
      hrEmail,
      status: "return_requested"
    })
    .populate("assetId", "assetName assetType")
    .populate({
      path: "employeeEmail",
      select: "name email profileImage"
    })
    .sort({ returnRequestDate: -1 });

    const formatted = requests.map(r => ({
      _id: r._id,
      employeeName: r.employeeEmail?.name || "Unknown",
      employeeEmail: r.employeeEmail?.email || "Unknown",
      employeeImage: r.employeeEmail?.profileImage || "https://i.pravatar.cc/150",
      assetName: r.assetId?.assetName || "Unknown Asset",
      assetType: r.assetId?.assetType || "Unknown",
      requestDate: r.requestDate,
      returnRequestDate: r.returnRequestDate,
    }));

    res.json({ requests: formatted || [] }); // always array return করবে
  } catch (err) {
    console.error("Get return requests error:", err);
    res.status(500).json({ message: "Server error" });
  }
};



const getAvailableAssets = async (req, res) => {
  try {
    const assets = await Asset.find({ availableQuantity: { $gt: 0 } });
    res.json(assets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAssets, addAsset, updateAsset, deleteAsset, getAvailableAssets, returnAssetRequest, getReturnRequests, approveReturn, rejectReturn };
