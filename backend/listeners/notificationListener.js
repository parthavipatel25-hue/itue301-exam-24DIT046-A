const parcelEvents = require("../events/parcelEvents");

let isRegistered = false;

// Register asynchronous notification listeners once at server startup
const registerNotificationListeners = () => {
  if (isRegistered) {
    return;
  }

  parcelEvents.on("parcel-booked", (payload) => {
    try {
      const { trackingId, destinationCity, customerEmail } = payload || {};
      const startTimestamp = new Date().toISOString();

      console.log(
        `[NOTIFY] start | ${startTimestamp} | trackingId=${trackingId} | destinationCity=${destinationCity} | customerEmail=${customerEmail}`
      );

      // Simulate non-blocking 2-second SMS dispatch
      setTimeout(() => {
        try {
          const doneTimestamp = new Date().toISOString();
          console.log(
            `[NOTIFY] done | ${doneTimestamp} | trackingId=${trackingId} | destinationCity=${destinationCity} | customerEmail=${customerEmail}`
          );
        } catch (timerErr) {
          console.error(
            `[NOTIFY] error during completion: ${timerErr.message}`
          );
        }
      }, 2000);
    } catch (err) {
      console.error(`[NOTIFY] listener error: ${err.message}`);
    }
  });

  parcelEvents.on("error", (err) => {
    console.error(`[NOTIFY] EventEmitter error: ${err.message}`);
  });

  isRegistered = true;
};

module.exports = {
  registerNotificationListeners,
};
