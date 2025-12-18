const Asset = require('../models/Asset');
const Request = require('../models/Request');

const getHRAnalytics = async (req, res) => {
  try {
    const hrEmail = req.user.email;

    // Pie Chart: Returnable vs Non-returnable
    const assetStats = await Asset.aggregate([
      { $match: { hrEmail } },
      {
        $group: {
          _id: "$productType",
          count: { $sum: "$productQuantity" }
        }
      }
    ]);

    // Bar Chart: Top 5 most requested assets
    const topAssets = await Request.aggregate([
      { $match: { hrEmail, requestStatus: "approved" } },
      { $group: { _id: "$assetName", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      pieData: assetStats.map(item => ({
        name: item._id,
        value: item.count
      })),
      barData: topAssets.map(item => ({
        name: item._id,
        requests: item.count
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getHRAnalytics };