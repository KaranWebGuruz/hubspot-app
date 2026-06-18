// const express  = require('express');
// const isAuthenticated = require('../middleware/isAuthenticated');
// const hs       = require('../services/hubspotService');
// const { createLog, getLogsByUser, getLogById } = require('../data/associationLogs');

// const router = express.Router();

// // Supported object pairs
// const OBJECTS = ['contacts', 'companies', 'deals', 'tickets'];

// // ─── GET /associate ───────────────────────────────────────────────────────────
// // Main page — step 1: pick from/to objects
// router.get('/', isAuthenticated, (req, res) => {
//   if (!req.user.hubspot?.accessToken) {
//     req.session.flashError = 'Please connect your HubSpot account first.';
//     return res.redirect('/dashboard');
//   }
//   res.render('associate', {
//     step:     'setup',
//     objects:  OBJECTS,
//     error:    req.session.assocError || null,
//     logs:     getLogsByUser(req.user.id)
//   });
//   delete req.session.assocError;
// });

// // ─── POST /associate/properties ───────────────────────────────────────────────
// // Step 2: user picked fromObject + toObject → load their properties + labels
// router.post('/properties', isAuthenticated, async (req, res) => {
//   const { fromObject, toObject } = req.body;
//   if (!fromObject || !toObject || fromObject === toObject) {
//     req.session.assocError = 'Please select two different object types.';
//     return res.redirect('/associate');
//   }

//   const token = req.user.hubspot.accessToken;
//   try {
//     const [fromProps, toProps, labels] = await Promise.all([
//       hs.getProperties(token, fromObject),
//       hs.getProperties(token, toObject),
//       hs.getAssociationLabels(token, fromObject, toObject)
//     ]);

//     res.render('associate', {
//       step:       'configure',
//       objects:    OBJECTS,
//       fromObject,
//       toObject,
//       fromProps,
//       toProps,
//       labels,
//       error:      null,
//       logs:       getLogsByUser(req.user.id)
//     });
//   } catch (err) {
//     console.error('Properties fetch error:', err?.response?.data || err.message);
//     req.session.assocError = 'Failed to load properties from HubSpot. Please try again.';
//     res.redirect('/associate');
//   }
// });

// // ─── POST /associate/run ──────────────────────────────────────────────────────
// // Step 3: run the actual association
// router.post('/run', isAuthenticated, async (req, res) => {
//   const { fromObject, toObject, fromProperty, toProperty, labelTypeId, labelCategory, labelName } = req.body;
//   const token = req.user.hubspot.accessToken;

//   try {
//     // Fetch all records from both sides (only the match properties we need)
//     const [fromRecords, toRecords] = await Promise.all([
//       hs.getAllRecords(token, fromObject, [fromProperty]),
//       hs.getAllRecords(token, toObject,   [toProperty])
//     ]);

//     // Build lookup: propertyValue → [records] for the "to" side
//     const toIndex = {};
//     for (const rec of toRecords) {
//       const val = (rec.properties[toProperty] || '').toString().trim().toLowerCase();
//       if (!val) continue;
//       if (!toIndex[val]) toIndex[val] = [];
//       toIndex[val].push(rec);
//     }

//     // Run associations
//     const results = [];
//     for (const fromRec of fromRecords) {
//       const val = (fromRec.properties[fromProperty] || '').toString().trim().toLowerCase();
//       const fromName = fromRec.properties.name || fromRec.properties.firstname
//         ? `${fromRec.properties.firstname || ''} ${fromRec.properties.lastname || ''}`.trim() || fromRec.id
//         : fromRec.id;

//       if (!val) {
//         results.push({ fromId: fromRec.id, fromName, matchValue: '—', status: 'no_match', reason: 'Empty property' });
//         continue;
//       }

//       const matches = toIndex[val] || [];
//       if (matches.length === 0) {
//         results.push({ fromId: fromRec.id, fromName, matchValue: val, status: 'no_match', reason: 'No matching record found' });
//         continue;
//       }

//       for (const toRec of matches) {
//         const toName = toRec.properties.dealname || toRec.properties.name ||
//           `${toRec.properties.firstname || ''} ${toRec.properties.lastname || ''}`.trim() || toRec.id;
//         try {
//           await hs.createAssociation(
//             token,
//             fromObject, fromRec.id,
//             toObject,   toRec.id,
//             parseInt(labelTypeId),
//             labelCategory
//           );
//           results.push({ fromId: fromRec.id, fromName, toId: toRec.id, toName, matchValue: val, status: 'associated' });
//         } catch (e) {
//           results.push({ fromId: fromRec.id, fromName, toId: toRec.id, toName, matchValue: val, status: 'failed', reason: e?.response?.data?.message || e.message });
//         }
//       }
//     }

//     const log = createLog({
//       userId: req.user.id,
//       fromObject,
//       toObject,
//       matchProperty: `${fromProperty} → ${toProperty}`,
//       labelName,
//       results
//     });

//     res.render('associate', {
//       step:      'result',
//       objects:   OBJECTS,
//       log,
//       error:     null,
//       logs:      getLogsByUser(req.user.id)
//     });

//   } catch (err) {
//     console.error('Association run error:', err?.response?.data || err.message);
//     req.session.assocError = 'Association run failed: ' + (err?.response?.data?.message || err.message);
//     res.redirect('/associate');
//   }
// });

// // ─── GET /associate/log/:id ───────────────────────────────────────────────────
// // View a past log in detail
// router.get('/log/:id', isAuthenticated, (req, res) => {
//   const log = getLogById(req.params.id);
//   if (!log || log.userId !== req.user.id) return res.redirect('/associate');

//   res.render('associate', {
//     step:    'result',
//     objects: OBJECTS,
//     log,
//     error:   null,
//     logs:    getLogsByUser(req.user.id)
//   });
// });

// module.exports = router;

const express         = require('express');
const isAuthenticated = require('../middleware/isAuthenticated');
const hs              = require('../services/hubspotService');
const AssociationLog  = require('../models/AssociationLog');
const LogRecord       = require('../models/LogRecord');
const { ensureHubspotToken } = require('../services/hubspotAuth');


const router = express.Router();

const OBJECTS = ['contacts', 'companies', 'deals', 'tickets'];
const OBJECT_LABELS = {
  contacts: 'Contact',
  companies: 'Company',
  deals: 'Deal',
  tickets: 'Ticket'
};

const formatObjectLabel = (objectName) => OBJECT_LABELS[objectName] || (objectName ? objectName.charAt(0).toUpperCase() + objectName.slice(1) : '');

const buildDefaultAssociationName = (fromObject, toObject, date = new Date()) => {
  const datePart = new Date(date).toISOString().slice(0, 10);
  return `${formatObjectLabel(fromObject)} -> ${formatObjectLabel(toObject)} - ${datePart}`;
};

const parseDateBoundary = (value, endOfDay = false) => {
  if (!value) return null;
  const boundary = new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`);
  return Number.isNaN(boundary.getTime()) ? null : boundary;
};

const filterLogRows = (rows, status) => {
  if (status === 'associated') return rows.filter((row) => row.status === 'associated');
  if (status === 'failed') return rows.filter((row) => row.status === 'failed');
  if (status === 'not_matched') return rows.filter((row) => row.status === 'no_match');
  return rows;
};

const summarizeRows = (rows) => ({
  totalMatched: rows.filter((row) => row.status === 'associated').length,
  totalFailed: rows.filter((row) => row.status === 'failed').length,
  totalSkipped: rows.filter((row) => row.status === 'no_match').length
});

// ─── GET /associate ───────────────────────────────────────────────────────────
router.get('/', isAuthenticated, async (req, res) => {
  if (!req.user.hubspot?.accessToken) {
    req.session.flashError = 'Please connect your HubSpot account first.';
    return res.redirect('/dashboard');
  }

  try {
    await ensureHubspotToken(req.user);
  } catch (refreshErr) {
    console.error('HubSpot token refresh failed on associate page:', refreshErr?.response?.data || refreshErr.message);
    req.session.flashError = 'HubSpot token expired and could not be refreshed. Please reconnect HubSpot.';
    return res.redirect('/dashboard');
  }

  const logs = await AssociationLog.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .select('-results')   // don't load full result rows in sidebar
    .lean();

  res.render('associate', {
    step: 'setup', objects: OBJECTS,
    error: req.session.assocError || null,
    logs
  });
  delete req.session.assocError;
});

// ─── POST /associate/properties ───────────────────────────────────────────────
router.post('/properties', isAuthenticated, async (req, res) => {
  const { fromObject, toObject } = req.body;
  if (!fromObject || !toObject || fromObject === toObject) {
    req.session.assocError = 'Please select two different object types.';
    return res.redirect('/associate');
  }

  const token = req.user.hubspot.accessToken;
  try {
    const [fromProps, toProps, labels] = await Promise.all([
      hs.getProperties(token, fromObject),
      hs.getProperties(token, toObject),
      hs.getAssociationLabels(token, fromObject, toObject)
    ]);

    const logs = await AssociationLog.find({ userId: req.user._id })
      .sort({ createdAt: -1 }).select('-results').lean();

    res.render('associate', {
      step: 'configure', objects: OBJECTS,
      fromObject, toObject, fromProps, toProps, labels,
      defaultAssociationName: buildDefaultAssociationName(fromObject, toObject),
      error: null, logs
    });
  } catch (err) {
    console.error('Properties fetch error:', err?.response?.data || err.message);
    req.session.assocError = 'Failed to load properties from HubSpot. Please try again.';
    res.redirect('/associate');
  }
});

// ─── POST /associate/run ──────────────────────────────────────────────────────
router.post('/run', isAuthenticated, async (req, res) => {
  const { fromObject, toObject, fromProperty, toProperty, labelTypeId, labelCategory, labelName, associationName } = req.body;
  try {
    await ensureHubspotToken(req.user);
  } catch (refreshErr) {
    console.error('HubSpot token refresh failed before association run:', refreshErr?.response?.data || refreshErr.message);
    req.session.assocError = 'HubSpot token expired and could not be refreshed. Please reconnect HubSpot.';
    return res.redirect('/associate');
  }
  const freshToken = req.user.hubspot.accessToken;
  const resolvedAssociationName = (associationName || buildDefaultAssociationName(fromObject, toObject)).trim();

  // console.log('Starting association run with:', { fromObject, toObject, fromProperty, toProperty, labelTypeId, labelCategory, labelName }); 
  // return false; // TEMP
  try {
    const [fromRecords, toRecords] = await Promise.all([
      hs.getAllRecords(freshToken, fromObject, [fromProperty]),
      hs.getAllRecords(freshToken, toObject,   [toProperty])
    ]);


    // Build lookup map: value → [toRecords]
    const toIndex = {};
    for (const rec of toRecords) {
      const val = (rec.properties[toProperty] || '').toString().trim().toLowerCase();
      if (!val) continue;
      if (!toIndex[val]) toIndex[val] = [];
      toIndex[val].push(rec);
    }

    const results = [];
    for (const fromRec of fromRecords) {
      const val      = (fromRec.properties[fromProperty] || '').toString().trim().toLowerCase();
      const fromName = (`${fromRec.properties.firstname || ''} ${fromRec.properties.lastname || ''}`).trim()
                       || fromRec.properties.name || fromRec.properties.dealname || fromRec.id;

      if (!val) {
        results.push({ fromId: fromRec.id, fromName, matchValue: '—', status: 'no_match', reason: 'Empty property' });
        continue;
      }

      const matches = toIndex[val] || [];
      if (matches.length === 0) {
        results.push({ fromId: fromRec.id, fromName, matchValue: val, status: 'no_match', reason: 'No matching record found' });
        continue;
      }
      
      for (const toRec of matches) {
        const toName = toRec.properties.dealname || toRec.properties.name
          || (`${toRec.properties.firstname || ''} ${toRec.properties.lastname || ''}`).trim() || toRec.id;

        try {
          await hs.createAssociation(freshToken, fromObject, fromRec.id, toObject, toRec.id, parseInt(labelTypeId), labelCategory);
          results.push({ fromId: fromRec.id, fromName, toId: toRec.id, toName, matchValue: val, status: 'associated' });
        } catch (e) {
          results.push({ fromId: fromRec.id, fromName, toId: toRec.id, toName, matchValue: val, status: 'failed', reason: e?.response?.data?.message || e.message });
        }
      }
    }
    // console.log(from);
    //  return false; // TEMP
    // Save summary log to MongoDB
    const log = await AssociationLog.create({
      userId:        req.user._id,
      fromObject,
      targetObject:  toObject,
      associationName: resolvedAssociationName,
      matchProperty: `${fromProperty} → ${toProperty}`,
      labelName:     labelName || 'Unlabeled',
      totalMatched:  results.filter(r => r.status === 'associated').length,
      totalFailed:   results.filter(r => r.status === 'failed').length,
      totalSkipped:  results.filter(r => r.status === 'no_match').length
    });

    // Persist each result row separately
    if (results.length) {
      await LogRecord.insertMany(results.map(result => ({
        logId:      log._id,
        fromId:     result.fromId,
        fromName:   result.fromName,
        toId:       result.toId,
        toName:     result.toName,
        matchValue: result.matchValue,
        status:     result.status,
        reason:     result.reason
      })));
    }

    const logs = await AssociationLog.find({ userId: req.user._id })
      .sort({ createdAt: -1 }).lean();

    const resultRows = await LogRecord.find({ logId: log._id }).lean();

    res.render('associate', {
      step: 'result', objects: OBJECTS,
      log: { ...log.toObject(), results: resultRows },
      error: null, logs
    });

  } catch (err) {
    console.error('Association run error:', err?.response?.data || err.message);
    req.session.assocError = 'Association run failed: ' + (err?.response?.data?.message || err.message);
    res.redirect('/associate');
  }
});

// ─── GET /associate/log/:id ───────────────────────────────────────────────────
router.get('/log/:id', isAuthenticated, async (req, res) => {
  const log = await AssociationLog.findOne({ _id: req.params.id, userId: req.user._id }).lean();
  if (!log) return res.redirect('/associate');

  const status = req.query.status || 'all';
  const results = await LogRecord.find({ logId: log._id }).lean();
  const filteredResults = filterLogRows(results, status);
  const summary = summarizeRows(filteredResults);
  const logs = await AssociationLog.find({ userId: req.user._id })
    .sort({ createdAt: -1 }).lean();

  res.render('associate', {
    step: 'result', objects: OBJECTS,
    log: { ...log, ...summary, results: filteredResults },
    error: null,
    logs,
    detailView: true,
    statusFilter: status
  });
});

router.get('/reports', isAuthenticated, async (req, res) => {
  const { fromDate, toDate, name = '' } = req.query;
  const createdAt = {};
  const startBoundary = parseDateBoundary(fromDate, false);
  const endBoundary = parseDateBoundary(toDate, true);

  if (startBoundary) createdAt.$gte = startBoundary;
  if (endBoundary) createdAt.$lte = endBoundary;

  const query = { userId: req.user._id };
  if (Object.keys(createdAt).length > 0) {
    query.createdAt = createdAt;
  }

  let logs = await AssociationLog.find(query).sort({ createdAt: -1 }).lean();

  const nameSearch = name.trim().toLowerCase();
  if (nameSearch) {
    logs = logs.filter((log) => {
      const associationName = (log.associationName || '').toLowerCase();
      const fromObject = (log.fromObject || '').toLowerCase();
      const targetObject = (log.targetObject || '').toLowerCase();
      const labelName = (log.labelName || '').toLowerCase();
      return associationName.includes(nameSearch)
        || fromObject.includes(nameSearch)
        || targetObject.includes(nameSearch)
        || labelName.includes(nameSearch);
    });
  }

  const summary = logs.reduce((acc, log) => {
    acc.total += 1;
    acc.associated += log.totalMatched || 0;
    acc.notMatched += log.totalSkipped || 0;
    acc.failed += log.totalFailed || 0;
    return acc;
  }, { total: 0, associated: 0, notMatched: 0, failed: 0 });

  res.render('associationReports', {
    logs,
    summary,
    filters: {
      fromDate: fromDate || '',
      toDate: toDate || '',
      name
    }
  });
});

module.exports = router;
