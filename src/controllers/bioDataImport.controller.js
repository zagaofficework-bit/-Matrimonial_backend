const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { ALLOWED_MIME_TYPES } = require('../middlewares/documentUpload.middleware');
const { parseDocument } = require('../services/documentParser.service');
const { extractProfileFields } = require('../services/bioDataFieldMatcher.service');

const previewBioDataImport = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No file was uploaded.', 'NO_FILE_UPLOADED');
  }

  const fileType = ALLOWED_MIME_TYPES[req.file.mimetype];
  const parsedData = await parseDocument(req.file.buffer, fileType);
  const extractedFields = extractProfileFields(parsedData);

  if (Object.keys(extractedFields).length === 0) {
    return sendSuccess(
      res,
      200,
      'File was read, but no recognizable fields were found. You will need to fill it in manually.',
      { extractedFields: {} }
    );
  }

  return sendSuccess(
    res,
    200,
    'These fields were extracted. Please review and save them via PUT /api/profile/me.',
    { extractedFields }
  );
});

module.exports = { previewBioDataImport };