import fecthCurrentUser from "../../../scripts/authState.js";
import { db, doc, getDoc, updateDoc } from "../../../scripts/firebase.js";
import showNotification from "../../../scripts/showNotification.js";

const profile = async () => {
  const capitalise = (word) => word[0].toUpperCase() + word.slice(1);
  let userName = document.querySelector(".user-info span");
  let userInfoBlocks = document.querySelectorAll(".info-detail");
  let phoneEl = document.querySelector("[data-field='phone']");
  let phoneInput = document.querySelector(".phone-input");
  let loader = document.querySelector(".loading");

  let isLoading = false;
  let currentUser = await fecthCurrentUser();

  const fetchUserDetails = async () => {
    try {
      userName.innerText = capitalise(currentUser.name);

      userInfoBlocks.forEach((block) => {
        let field = block.dataset.field;
        if (field === "name") {
          block.innerText = capitalise(currentUser[field]);
        } else {
          block.innerText = currentUser[field];
        }
        block.classList.remove("skeleton");
      });
    } catch (error) {
      showNotification(error.message);
    }
  };

  fetchUserDetails();

  /************ Edit Phone ************/
  let editPhoneBtn = document.querySelector(".phone-edit-btn");
  let savePhoneBtn = document.querySelector(".phone-save-btn");

  const editPhoneNumber = () => {
    phoneInput.value = currentUser.phone;
    phoneEl.classList.add("hidden");
    phoneInput.classList.remove("hidden");
    editPhoneBtn.classList.add("hidden");
    savePhoneBtn.classList.remove("hidden");
  };

  const savePhoneNumber = async () => {
    let newPhoneNumber = phoneInput.value;
    console.log(newPhoneNumber);

    if (!newPhoneNumber) {
      showNotification("Phone number cannot be empty");
      return;
    }

    isLoading = true;
    loader.classList.add("show-loading");

    try {
      console.log(currentUser);
      const userRef = doc(db, "users", currentUser.uid);
      const studentRef = doc(db, "students", currentUser.uid);
      let getStu = await getDoc(studentRef);

      console.log(getStu.data());
      await updateDoc(userRef, { phone: newPhoneNumber });
      await updateDoc(studentRef, { phone: newPhoneNumber });

      isLoading = false;
      loader.classList.remove("show-loading");

      currentUser.phone = newPhoneNumber;
      phoneEl.innerText = newPhoneNumber;
      sessionStorage.setItem("user", JSON.stringify(currentUser));

      showNotification("Phone number updated successfully");

      phoneEl.classList.remove("hidden");
      phoneInput.classList.add("hidden");
      editPhoneBtn.classList.remove("hidden");
      savePhoneBtn.classList.add("hidden");
    } catch (error) {
      isLoading = false;
      loader.classList.remove("show-loading");
      console.log(error.code);
      showNotification(error.code);
    }
  };

  editPhoneBtn.addEventListener("click", editPhoneNumber);
  savePhoneBtn.addEventListener("click", savePhoneNumber);
};

export default profile;
