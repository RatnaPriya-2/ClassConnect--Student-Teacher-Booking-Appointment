import showNotification from "../../scripts/showNotification.js";
import {
  db,
  auth,
  createUserWithEmailAndPassword,
  setDoc,
  doc,
} from "../../scripts/firebase.js";

let role = null;
let isLoading = false;

let roleInputs = document.querySelectorAll(".role-card input");
let dropdowns = document.querySelectorAll(".custom-dropdown");
let rolesContainer = document.querySelector(".roles-container");
let rollNumberInput = document.querySelector("#roll-number-input");
let allInputs = document.querySelectorAll("input");
let teacherInputBlock = document.querySelector(".teacher-input-block");

let loader = document.querySelector(".loading");
let registrationForm = document.querySelector("form");

rolesContainer.addEventListener("change", (e) => {
  console.log(e.target.value);
  role = e.target.value;
  if (role === "student") {
    rollNumberInput.style.display = "flex";
    teacherInputBlock.style.display = "flex";
  } else {
    rollNumberInput.style.display = "none";
    teacherInputBlock.style.display = "none";
  }
});
console.log(rollNumberInput);

const inputValidation = (input) => {
  input.addEventListener("beforeinput", (e) => {
    if (e.data === null) return;
    if (!/[0-9]/.test(e.data)) {
      e.preventDefault();
    }
  });
  input.addEventListener("input", () => {
    input.value = input.value.replace(/[^0-9]/g, "").slice(0, 10);
  });
};

allInputs.forEach((input) => {
  if (input.name === "phone" || input.name === "rollNumber") {
    inputValidation(input);
  }
});

dropdowns.forEach((dropdown) => {
  let hiddenInput = dropdown.querySelector(".hidden-input");
  let selected = dropdown.querySelector(".selected");
  let dropdownBlock = dropdown.querySelector(".dropdown-list");
  let list = dropdown.querySelectorAll(".dropdown-list li");

  selected.addEventListener("click", () => {
    dropdownBlock.style.display =
      dropdownBlock.style.display === "none" ? "block" : "none";
  });

  list.forEach((li) => {
    li.addEventListener("click", () => {
      let placeholder = selected.querySelector("span");
      placeholder.innerText = li.textContent;
      hiddenInput.value = li.textContent;
      hiddenInput.dispatchEvent(new Event("change"));

      dropdownBlock.style.display = "none";
      placeholder.classList.remove("placeholder");
    });
  });

  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target)) {
      dropdownBlock.style.display = "none";
    }
  });
});

const submitRegisteredData = async (e) => {
  e.preventDefault();
  if (!role) {
    showNotification("Please select a role to continue");
    return;
  }
  isLoading = true;
  if (isLoading) loader.classList.add("show-loading");

  let registerOrder = ["name", "email", "phone", "rollNumber", "department"];

  let formData = new FormData(registrationForm);

  let userInfo = {};

  registerOrder.forEach((detail) => {
    userInfo[detail] = formData.get(detail);
  });

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      userInfo.email,
      formData.get("password")
    );
    let user = await userCredential.user;

    const userRef = doc(db, "users", user.uid);
    const studentRef = doc(db, "students", user.uid);

    let { name, email, phone } = userInfo;
    if (role === "admin") {
      await setDoc(userRef, { name, email, phone, role });
      showNotification("Registered Successfully");
      setTimeout(() => {
        window.location.href = "../login/login.html";
      }, 2000);
    } else {
      await setDoc(userRef, {
        ...userInfo,
        id: user.uid,
        status: "pending",
        appointments: [],
        role,
      });
      await setDoc(studentRef, {
        ...userInfo,
        id: user.uid,
        status: "pending",
        appointments: [],
      });
      showNotification("Registered Successfully");
      setTimeout(() => {
        window.location.href = "../login/login.html";
      }, 2000);
    }
  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
      showNotification(
        "This email is already registered. Try logging in instead."
      );
    } else {
      console.error(error);
      showNotification("Something went wrong" + ";" + error.message);
    }
  }
  registrationForm.reset();
  roleInputs.forEach((input) => (input.checked = false));
  let departmentPlaceholder = document.querySelector(".selected span");
  departmentPlaceholder.innerText = "Select Department";
  departmentPlaceholder.classList.add("placeholder");
  role = null;
  loader.classList.remove("show-loading");
  isLoading = false;
};

registrationForm.addEventListener("submit", submitRegisteredData);
