const EventEmitter = require("events");

// Shared EventEmitter instance for parcel lifecycle events
const parcelEvents = new EventEmitter();

module.exports = parcelEvents;
