import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

export const firebaseConfig = {
  apiKey: "AIzaSyDEvkmK2J31d6XIX6X-0rShGJW1OavJI0A",
  authDomain: "kisankalyan-32aa8.firebaseapp.com",
  projectId: "kisankalyan-32aa8",
  storageBucket: "kisankalyan-32aa8.firebasestorage.app",
  messagingSenderId: "108954371478",
  appId: "1:108954371478:web:40ee0e2bd51ff3377a09b7",
  measurementId: "G-DKV0908F28"
};

export const firebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const firebaseAuth =
  typeof window === "undefined" ? null : getAuth(firebaseApp);
  
export const analytics = async () => {
  if (typeof window !== "undefined") {
    const supported = await isSupported();

    if (supported) {
      return getAnalytics(firebaseApp);
    }
  }

  return null;
};
