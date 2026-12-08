const parcelEvents = require("../events/parcelEvents");

let isRegistered = false;

const registerNotificationListener = () => {
  if (isRegistered) return;
  isRegistered = true;

  parcelEvents.on("parcel-booked", async ({ trackingId, destinationCity, email }) => {
    try {
      console.log(
        `[NOTIFY] start | ${new Date().toISOString()} | trackingId=${trackingId} | to=${email}`
      );

      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(
        `[NOTIFY] done | ${new Date().toISOString()} | trackingId=${trackingId} | destination=${destinationCity}`
      );
    } catch (err) {
      console.error(
        `[NOTIFY] error | ${new Date().toISOString()} | trackingId=${trackingId} | ${err.message}`
      );
    }
  });
};

module.exports = registerNotificationListener;
