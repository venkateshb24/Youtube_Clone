function sendResponse(res, payload = {}, statusCode = 200) {
  return res.status(statusCode).json({
    success: statusCode < 400,
    ...payload,
  });
}

module.exports = { sendResponse };
