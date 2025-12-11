import {
  auth,
  signInWithEmailAndPassword,
  doc,
  db,
  getDoc,
  signOut,
} from "../../scripts/firebase.js";

import showNotification from "../../scripts/showNotification.js";

let role = null;
let isLoading = false;

let loginForm = document.querySelector(".login-form form");

let loader = document.querySelector(".loading");

const navigate = (role) => {
  setTimeout(() => {
    window.location.href = `/pages/${role}Pages/${role}Layout/${role}Layout.html`;
  }, 500);
};

let userInfo = {
  name: "",
  email: "",
  phone: "",
  registeredOn: "",
  lastLogin: "",
};
const submitLoginData = async (e) => {
  e.preventDefault();
  isLoading = true;
  if (isLoading) loader.classList.add("show-loading");
  const formData = new FormData(loginForm);
  const email = formData.get("email");
  const password = formData.get("password");

  try {
    let userCredentials = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    let user = userCredentials.user;
    let userRef = doc(db, "users", user.uid);
    let userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      let userDetails = userSnap.data();
      console.log(userDetails);

      if (userDetails.status === "pending") {
        showNotification("Your account is not approved yet.");
        signOut(auth);
        return;
      }
      if (userDetails.status === "rejected") {
        showNotification("Your registration was rejected.");
        auth.signOut();
        return;
      }
      if (userDetails.status === "Inactive") {
        showNotification("Your account is inactive. Contact admin.");
        auth.signOut();
        return;
      }
      userInfo.name = userDetails.username;
      userInfo.email = userDetails.email;
      userInfo.phone = userDetails.phone;

      userInfo.registeredOn = new Date(
        user.metadata.creationTime
      ).toLocaleDateString();
      userInfo.lastLogin = new Date(
        user.metadata.lastSignInTime
      ).toLocaleString();
      sessionStorage.setItem("user", JSON.stringify(userInfo));
      showNotification("Logged In Successfully");
      navigate(userDetails.role);
    }
  } catch (error) {
    if (error.code === "auth/wrong-password") {
      showNotification("Incorrect password!");
    } else if (error.code === "auth/user-not-found") {
      showNotification("No user found with this email!");
    } else {
      showNotification(error);
      console.log(error);
    }
  } finally {
    loader.classList.remove("show-loading");
    isLoading = false;
    role = null;
    loginForm.reset();
  }
};

loginForm.addEventListener("submit", submitLoginData);
// googleLoginBtn.addEventListener("click", googleLogin);
