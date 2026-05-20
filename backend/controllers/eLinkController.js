import ELink from '../models/ELink.js';

export const getELinks = async (req, res) => {
  try {
    const eLinks = await ELink.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(eLinks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllELinks = async (req, res) => {
  try {
    const eLinks = await ELink.find().sort({ createdAt: -1 });
    res.json(eLinks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createELink = async (req, res) => {
  try {
    const { title, linkUrl, description } = req.body;
    const eLink = await ELink.create({ title, linkUrl, description });
    res.status(201).json({ message: 'E-Link created', eLink });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateELink = async (req, res) => {
  try {
    const { title, linkUrl, description } = req.body;
    const eLink = await ELink.findByIdAndUpdate(
      req.params.id,
      { title, linkUrl, description },
      { new: true }
    );
    res.json({ message: 'E-Link updated', eLink });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteELink = async (req, res) => {
  try {
    await ELink.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'E-Link deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getELinkById = async (req, res) => {
  try {
    const eLink = await ELink.findById(req.params.id);
    if (!eLink) {
      return res.status(404).json({ message: 'E-Link not found' });
    }
    res.json(eLink);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
