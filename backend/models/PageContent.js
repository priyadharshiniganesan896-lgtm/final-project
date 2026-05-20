import mongoose from 'mongoose';

const pageContentSchema = new mongoose.Schema({
  page: { type: String, required: true, unique: true },
  sections: {
    hero: {
      title: { type: String },
      subtitle: { type: String },
      images: [{ type: String }],
      carousel: [{ type: String }],
      slider: [{ type: String }]
    },
    introduction: {
      title: { type: String },
      content: { type: String }
    },
    history: {
      title: { type: String },
      content: { type: String }
    },
    visionMission: {
      vision: { type: String },
      mission: { type: String }
    },
    infrastructure: {
      title: { type: String },
      content: { type: String },
      facilities: [{ type: String }]
    },
    quickLinks: [{
      title: { type: String },
      url: { type: String }
    }]
  },
  header: {
    collegeName: { type: String, default: 'Trinity College' },
    tagline: { type: String, default: 'Arts & Science College' },
    phone: { type: String, default: '+91 1234567890' },
    email: { type: String, default: 'info@trinitycollege.edu' }
  },
  footer: {
    about: { type: String, default: 'Committed to providing quality education and fostering academic excellence since 1995.' },
    address: { type: String, default: '123 Education Avenue, City, State - 123456' },
    quickLinks: [{ title: { type: String }, url: { type: String } }],
    socialLinks: [{ platform: { type: String }, url: { type: String } }]
  }
}, { timestamps: true });

export default mongoose.model('PageContent', pageContentSchema);
