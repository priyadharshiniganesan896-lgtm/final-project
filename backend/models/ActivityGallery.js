import mongoose from 'mongoose';

const activityGallerySchema = new mongoose.Schema({
  activity_name: {
    type: String,
    enum: ['NSS', 'NCC', 'JRC', 'YRC', 'NGC'],
    required: true
  },
  activity_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CollegeActivity'
  },
  title: {
    type: String,
    required: true
  },
  image_url: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

const ActivityGallery = mongoose.model('ActivityGallery', activityGallerySchema);

export default ActivityGallery;
