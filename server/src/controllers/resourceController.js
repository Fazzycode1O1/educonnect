const Resource = require('../models/Resource');
const Community = require('../models/Community');
const cloudinary = require('../config/cloudinary');
const { addReputation } = require('../utils/reputation');

const uploadToCloudinary = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
    stream.end(buffer);
  });

// POST /api/resources
exports.uploadResource = async (req, res, next) => {
  try {
    const { title, description, communityId, tags } = req.body;
    if (!title || !communityId) return res.status(400).json({ success: false, message: 'title and communityId are required.' });
    if (!req.file) return res.status(400).json({ success: false, message: 'A file is required.' });

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'educonnect/resources',
      resource_type: 'auto',
      public_id: `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`,
    });

    const parsedTags = tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())) : [];

    const resource = await Resource.create({
      uploaderId: req.user.id,
      title,
      description,
      fileUrl: result.secure_url,
      fileType: req.file.mimetype,
      communityId,
      tags: parsedTags,
    });

    await Community.findByIdAndUpdate(communityId, { $addToSet: { resources: resource._id } });
    addReputation(req.user.id, 15);
    res.status(201).json({ success: true, resource });
  } catch (err) { next(err); }
};

// GET /api/resources
exports.getResources = async (req, res, next) => {
  try {
    const filter = req.query.communityId ? { communityId: req.query.communityId } : {};
    const resources = await Resource.find(filter)
      .populate('uploaderId', 'name profileImage')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: resources.length, resources });
  } catch (err) { next(err); }
};

// GET /api/resources/:id
exports.getResourceById = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id).populate('uploaderId', 'name profileImage');
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    res.json({ success: true, resource });
  } catch (err) { next(err); }
};

// POST /api/resources/:id/download
exports.downloadResource = async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    res.json({ success: true, fileUrl: resource.fileUrl, downloads: resource.downloads });
  } catch (err) { next(err); }
};

// POST /api/resources/:id/rate
exports.rateResource = async (req, res, next) => {
  try {
    const { rating } = req.body;
    if (rating === undefined || rating < 0 || rating > 5) return res.status(400).json({ success: false, message: 'Rating must be between 0 and 5.' });

    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { rating },
      { new: true, runValidators: true }
    );
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    res.json({ success: true, rating: resource.rating });
  } catch (err) { next(err); }
};
