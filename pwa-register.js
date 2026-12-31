
/* القرآن المبين - PWA Registration */

(() => {
  "use strict";

  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {

    navigator.serviceWorker.register("./sw.js", {
      scope: "./"
    })
    .then((registration) => {
      console.log("تم تسجيل تطبيق القرآن المبين بنجاح");
    })
    .catch((error) => {
      console.error("فشل تسجيل PWA:", error);
    });

  }, { once: true });

})();
