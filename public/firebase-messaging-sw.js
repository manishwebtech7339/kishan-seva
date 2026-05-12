self.addEventListener("notificationclick", (event) => {
  const targetPath = event.notification?.data?.link || "/home";

  event.notification.close();

  event.waitUntil(
    (async () => {
      const absoluteUrl = new URL(targetPath, self.location.origin).href;
      const clientList = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of clientList) {
        if (client.url === absoluteUrl && "focus" in client) {
          return client.focus();
        }
      }

      if (self.clients.openWindow) {
        return self.clients.openWindow(absoluteUrl);
      }

      return undefined;
    })(),
  );
});

importScripts("https://www.gstatic.com/firebasejs/12.12.1/firebase-app-compat.js");
importScripts(
  "https://www.gstatic.com/firebasejs/12.12.1/firebase-messaging-compat.js",
);

firebase.initializeApp({
  apiKey: "AIzaSyDEvkmK2J31d6XIX6X-0rShGJW1OavJI0A",
  authDomain: "kisankalyan-32aa8.firebaseapp.com",
  projectId: "kisankalyan-32aa8",
  storageBucket: "kisankalyan-32aa8.firebasestorage.app",
  messagingSenderId: "108954371478",
  appId: "1:108954371478:web:40ee0e2bd51ff3377a09b7",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notification = payload.notification || {};
  const data = payload.data || {};
  const notificationTitle = notification.title || "Kisan Kalyan";
  const notificationOptions = {
    body: notification.body || "",
    icon: "/logo.webp",
    data: {
      ...data,
      link: payload.fcmOptions?.link || data.link || "/home",
    },
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
