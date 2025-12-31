import { onAuthStateChanged, auth, getDoc, db, doc } from "./firebase.js";

const fetchCurrentUser = async () => {
  return new Promise((res, rej) => {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        window.location.href = "/pages/login/login.html";
      }

      try {
        console.log(user);
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        const userDetails = await userSnap.data();
        userDetails.registeredOn = new Date(
          user.metadata.creationTime
        ).toLocaleDateString();
        userDetails.lastLogin = new Date(
          user.metadata.lastSignInTime
        ).toLocaleString();
        console.log(userDetails);

        res({ uid: user.uid, ...userDetails });
      } catch (error) {
        res(error);
      }
    });
  });
};

export default fetchCurrentUser;
