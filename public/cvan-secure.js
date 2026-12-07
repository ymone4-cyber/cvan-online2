/* Redirect cleartext page requests before the application initializes. */
(function () {
  "use strict";
  if (window.location.protocol === "http:" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
    window.location.replace("https:" + window.location.href.slice(window.location.protocol.length));
  }
})();
