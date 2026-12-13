const mongoose = require('mongoose');
let bucket;
const getBucket = () => {
  if (!bucket) bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'covers' });
  return bucket;
};
const saveBuffer = (buffer, filename, contentType) =>
  new Promise((resolve, reject) => {
    const stream = getBucket().openUploadStream(filename, { contentType });
    stream.on('finish', () => resolve(stream.id));
    stream.on('error', reject);
    stream.end(buffer);
  });
module.exports = { getBucket, saveBuffer };
