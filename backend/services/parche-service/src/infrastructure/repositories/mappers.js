'use strict';

/** Convierte documentos lean de Mongo en read models para la API. */

function geo(location) {
  return location ? { lat: location.coordinates[1], lng: location.coordinates[0] } : null;
}

function base(doc) {
  const { _id, __v, ...rest } = doc;
  return { id: String(_id), ...rest };
}

const toPlaceView = (doc) => doc && { ...base(doc), location: geo(doc.location) };
const toEventView = (doc) => doc && { ...base(doc), location: geo(doc.location) };
const toProfileView = (doc) => doc && base(doc);
const toContentView = (doc) => doc && base(doc);
const toWallPostView = (doc) => doc && { ...base(doc), target: { ...doc.target, id: String(doc.target.id) } };

module.exports = { toPlaceView, toEventView, toProfileView, toContentView, toWallPostView };
