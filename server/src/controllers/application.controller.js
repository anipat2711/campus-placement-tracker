import Application from '../models/Application.model.js';

export async function createApplication(req, res) {
  const {
    company,
    role,
    status,
    type,
    location,
    salary,
    jobUrl,
    notes,
    appliedDate,
    deadlineDate,
  } = req.body;

  if (!company || !role) {
    return res.status(400).json({ success: false, message: 'Company and role are required' });
  }

  // Auto-stamp the applied date when created directly in the "applied" state.
  const resolvedAppliedDate =
    appliedDate || (status === 'applied' ? new Date() : undefined);

  const application = await Application.create({
    userId: req.user.id,
    company,
    role,
    status,
    type,
    location,
    salary,
    jobUrl,
    notes,
    appliedDate: resolvedAppliedDate,
    deadlineDate,
    timeline: [{ status: status || 'wishlist', date: new Date() }],
  });

  return res.status(201).json({ success: true, data: application });
}

export async function getApplications(req, res) {
  const { status, sort = 'createdAt', order = 'desc' } = req.query;

  const filter = { userId: req.user.id };
  if (status) filter.status = status;

  const sortObj = { [sort]: order === 'asc' ? 1 : -1 };

  const docs = await Application.find(filter).sort(sortObj);

  return res.status(200).json({ success: true, data: docs, count: docs.length });
}

export async function getApplicationById(req, res) {
  const doc = await Application.findOne({ _id: req.params.id, userId: req.user.id });

  if (!doc) {
    return res.status(404).json({ success: false, message: 'Application not found' });
  }

  return res.status(200).json({ success: true, data: doc });
}

export async function updateApplication(req, res) {
  const doc = await Application.findOne({ _id: req.params.id, userId: req.user.id });

  if (!doc) {
    return res.status(404).json({ success: false, message: 'Application not found' });
  }

  const {
    company,
    role,
    status,
    type,
    location,
    salary,
    jobUrl,
    notes,
    appliedDate,
    deadlineDate,
    statusNote,
  } = req.body;

  if (status && status !== doc.status) {
    doc.timeline.push({ status, date: new Date(), note: statusNote || '' });
    if (status === 'applied' && !doc.appliedDate) {
      doc.appliedDate = new Date();
    }
  }

  // Apply only the fields that were actually provided.
  if (company !== undefined) doc.company = company;
  if (role !== undefined) doc.role = role;
  if (status !== undefined) doc.status = status;
  if (type !== undefined) doc.type = type;
  if (location !== undefined) doc.location = location;
  if (salary !== undefined) doc.salary = salary;
  if (jobUrl !== undefined) doc.jobUrl = jobUrl;
  if (notes !== undefined) doc.notes = notes;
  if (appliedDate !== undefined) doc.appliedDate = appliedDate;
  if (deadlineDate !== undefined) doc.deadlineDate = deadlineDate;

  const updated = await doc.save();

  return res.status(200).json({ success: true, data: updated });
}

export async function deleteApplication(req, res) {
  const doc = await Application.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

  if (!doc) {
    return res.status(404).json({ success: false, message: 'Application not found' });
  }

  return res.status(200).json({ success: true, message: 'Application deleted' });
}

export async function getApplicationStats(req, res) {
  const result = await Application.aggregate([
    { $match: { userId: req.user._id } },
    {
      $group: {
        _id: null,
        wishlist: { $sum: { $cond: [{ $eq: ['$status', 'wishlist'] }, 1, 0] } },
        applied: { $sum: { $cond: [{ $eq: ['$status', 'applied'] }, 1, 0] } },
        oa: { $sum: { $cond: [{ $eq: ['$status', 'oa'] }, 1, 0] } },
        interview: { $sum: { $cond: [{ $eq: ['$status', 'interview'] }, 1, 0] } },
        offered: { $sum: { $cond: [{ $eq: ['$status', 'offered'] }, 1, 0] } },
        rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
        withdrawn: { $sum: { $cond: [{ $eq: ['$status', 'withdrawn'] }, 1, 0] } },
        total: { $sum: 1 },
      },
    },
    { $project: { _id: 0 } },
  ]);

  const stats =
    result[0] || {
      wishlist: 0,
      applied: 0,
      oa: 0,
      interview: 0,
      offered: 0,
      rejected: 0,
      withdrawn: 0,
      total: 0,
    };

  return res.status(200).json({ success: true, data: stats });
}
