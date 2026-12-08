const crypto = require("crypto");

// Cloudinary uploads happen straight from the browser, so the API secret only
// ever lives in the server environment: the client asks for a signature here
// and posts the file to Cloudinary with it.
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

const isConfigured = () => Boolean(cloudName && apiKey && apiSecret);

// Cloudinary signs the alphabetically sorted parameters joined with "&",
// followed by the API secret.
const signParams = (params) => {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return crypto.createHash("sha1").update(toSign + apiSecret).digest("hex");
};

const buildUploadSignature = (folder) => {
  const params = { folder, timestamp: Math.round(Date.now() / 1000) };
  return {
    cloudName,
    apiKey,
    folder: params.folder,
    timestamp: params.timestamp,
    signature: signParams(params),
  };
};

module.exports = { isConfigured, buildUploadSignature };
