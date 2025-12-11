import { onAuthStateChanged, auth, getDoc, db, doc } from "./firebase.js";

let currentUser = null;
let storedUserInfo = JSON.parse(sessionStorage.getItem("user")) || {};

const fecthCurrentUser = async () => {
  return new Promise((res, rej) => {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        window.location.href = "/pages/login/login.html";
      }

      try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        const userDetails = await userSnap.data();
        currentUser = { uid: user.uid, ...storedUserInfo, ...userDetails };
        res(currentUser);
      } catch (error) {
        res(error);
      }
    });
  });
};

export default fecthCurrentUser;
